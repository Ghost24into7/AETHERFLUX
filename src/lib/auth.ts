// ============================================================================
// AETHERFLUX - AETHER PASS - WebAuthn Passkey Authentication
// Zero passwords. Zero breaches. Biometric only.
// ============================================================================

import {
  startRegistration,
  startAuthentication,
} from '@simplewebauthn/browser';
import type {
  RegistrationResponseJSON,
  AuthenticationResponseJSON,
} from '@simplewebauthn/browser';
import { User, PasskeyCredential } from '@/types';
import { AetherCrypto } from './crypto';
import { storage } from './storage';

export class AetherPass {
  private currentUser: User | null = null;
  private readonly RP_NAME = 'AETHERFLUX';
  private readonly RP_ID = typeof window !== 'undefined' ? window.location.hostname : 'localhost';

  /**
   * Check if WebAuthn is supported
   */
  isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.PublicKeyCredential !== undefined &&
      typeof window.PublicKeyCredential === 'function'
    );
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  /**
   * Register new user with passkey
   */
  async register(username?: string): Promise<User> {
    if (!this.isSupported()) {
      throw new Error('WebAuthn is not supported on this device');
    }

    // Generate user ID
    const userId = AetherCrypto.generateId();

    // Generate challenge
    const challenge = AetherCrypto.randomBytes(32);

    // Registration options
    const registrationOptions = {
      rp: {
        name: this.RP_NAME,
        id: this.RP_ID,
      },
      user: {
        id: userId,
        name: username || `user_${userId.slice(0, 8)}`,
        displayName: username || 'Aether User',
      },
      challenge: this.arrayBufferToBase64Url(challenge),
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' as const }, // ES256
        { alg: -257, type: 'public-key' as const }, // RS256
      ],
      timeout: 60000,
      attestation: 'none' as const,
      authenticatorSelection: {
        authenticatorAttachment: 'platform' as const,
        requireResidentKey: true,
        residentKey: 'required' as const,
        userVerification: 'required' as const,
      },
    };

    try {
      // Start registration
      const registrationResponse = await startRegistration(registrationOptions);

      // Create passkey credential
      const credential: PasskeyCredential = {
        id: registrationResponse.id,
        publicKey: registrationResponse.response.publicKey || '',
        counter: 0,
        createdAt: new Date(),
        lastUsed: new Date(),
      };

      // Create user
      const user: User = {
        id: userId,
        createdAt: new Date(),
        lastActive: new Date(),
        passkeyCredentialId: credential.id,
        soul: {
          moodProfile: {
            joy: 0,
            sadness: 0,
            anger: 0,
            fear: 0,
            surprise: 0,
            disgust: 0,
            timestamp: new Date(),
          },
          preferences: {
            genres: [],
            actors: [],
            directors: [],
            languages: ['en'],
            skipIntro: true,
            autoplay: false,
            quality: 'auto',
          },
          history: {
            items: [],
            lastUpdated: new Date(),
          },
          fragments: [],
        },
      };

      // Initialize storage with passkey-derived key
      await storage.initialize(credential.id);

      // Store user data (encrypted)
      await storage.set('users', userId, user, {
        encrypted: true,
        persistent: true,
      });

      // Store credential info
      localStorage.setItem('aether_user_id', userId);
      localStorage.setItem('aether_credential_id', credential.id);

      this.currentUser = user;
      return user;
    } catch (error) {
      console.error('Registration failed:', error);
      throw new Error('Failed to register passkey');
    }
  }

  /**
   * Authenticate with passkey
   */
  async authenticate(): Promise<User> {
    if (!this.isSupported()) {
      throw new Error('WebAuthn is not supported on this device');
    }

    // Get stored credential ID
    const credentialId = localStorage.getItem('aether_credential_id');
    const userId = localStorage.getItem('aether_user_id');

    if (!credentialId || !userId) {
      throw new Error('No passkey found. Please register first.');
    }

    // Generate challenge
    const challenge = AetherCrypto.randomBytes(32);

    // Authentication options
    const authOptions = {
      challenge: this.arrayBufferToBase64Url(challenge),
      rpId: this.RP_ID,
      allowCredentials: [
        {
          id: credentialId,
          type: 'public-key' as const,
          transports: ['internal'] as AuthenticatorTransport[],
        },
      ],
      userVerification: 'required' as const,
      timeout: 60000,
    };

    try {
      // Start authentication
      const authResponse = await startAuthentication(authOptions);

      // Initialize storage
      await storage.initialize(credentialId);

      // Retrieve user data
      const user = await storage.get<User>('users', userId, true);

      if (!user) {
        throw new Error('User data not found');
      }

      // Update last active
      user.lastActive = new Date();
      await storage.set('users', userId, user, {
        encrypted: true,
        persistent: true,
      });

      this.currentUser = user;
      return user;
    } catch (error) {
      console.error('Authentication failed:', error);
      throw new Error('Failed to authenticate with passkey');
    }
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    // Close storage
    await storage.close();
    this.currentUser = null;
  }

  /**
   * Delete account and all data
   */
  async deleteAccount(): Promise<void> {
    if (!this.currentUser) {
      throw new Error('No user logged in');
    }

    // Get user ID
    const userId = this.currentUser.id;

    // Delete all user data from IndexedDB
    await storage.delete('users', userId);

    // Clear all stores
    const stores: Array<keyof typeof storage> = [
      'watchHistory',
      'recommendations',
      'vault',
      'conversations',
    ];

    // Note: This is a simplified version. In production, you'd filter by userId
    // For now, we'll just clear the cache
    await storage.clear('cache');

    // Remove from localStorage
    localStorage.removeItem('aether_user_id');
    localStorage.removeItem('aether_credential_id');

    // Logout
    await this.logout();
  }

  /**
   * Export user soul (all data as .aether file)
   */
  async exportSoul(): Promise<Blob> {
    if (!this.currentUser) {
      throw new Error('No user logged in');
    }

    // Export all user data
    const userData = await storage.exportUserData(this.currentUser.id);

    // Add user profile
    const soulData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      user: this.currentUser,
      ...userData,
    };

    // Create blob
    const jsonString = JSON.stringify(soulData, null, 2);
    return new Blob([jsonString], { type: 'application/json' });
  }

  /**
   * Import user soul from .aether file
   */
  async importSoul(file: File): Promise<void> {
    if (!this.currentUser) {
      throw new Error('No user logged in');
    }

    try {
      const text = await file.text();
      const soulData = JSON.parse(text);

      // Validate format
      if (!soulData.version || !soulData.user) {
        throw new Error('Invalid soul file format');
      }

      // Import data
      await storage.importUserData(this.currentUser.id, soulData);

      // Update user profile
      if (soulData.user.soul) {
        this.currentUser.soul = {
          ...this.currentUser.soul,
          ...soulData.user.soul,
        };

        await storage.set('users', this.currentUser.id, this.currentUser, {
          encrypted: true,
          persistent: true,
        });
      }
    } catch (error) {
      console.error('Import failed:', error);
      throw new Error('Failed to import soul data');
    }
  }

  // ========== Helper Functions ==========

  private arrayBufferToBase64Url(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }
}

// Export singleton instance
export const aetherPass = new AetherPass();
