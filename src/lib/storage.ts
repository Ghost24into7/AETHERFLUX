// ============================================================================
// AETHERFLUX - Encrypted IndexedDB Storage
// Zero Trust, E2EE, Local-First Storage Layer
// ============================================================================

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { AetherCrypto } from './crypto';
import { CacheEntry, StorageOptions } from '@/types';

// Database Schema
interface AetherDB extends DBSchema {
  users: {
    key: string;
    value: {
      id: string;
      data: string; // Encrypted JSON
      createdAt: number;
      updatedAt: number;
    };
  };
  watchHistory: {
    key: string;
    value: {
      userId: string;
      data: string; // Encrypted JSON
      timestamp: number;
    };
    indexes: { 'by-user': string; 'by-timestamp': number };
  };
  recommendations: {
    key: string;
    value: {
      userId: string;
      contextHash: string;
      data: string; // Encrypted JSON
      timestamp: number;
      expiresAt: number;
    };
    indexes: { 'by-user': string; 'by-expiry': number };
  };
  vault: {
    key: string;
    value: {
      userId: string;
      itemId: string;
      data: string; // Encrypted JSON
      size: number;
      createdAt: number;
    };
    indexes: { 'by-user': string };
  };
  conversations: {
    key: string;
    value: {
      userId: string;
      data: string; // Encrypted JSON
      timestamp: number;
    };
    indexes: { 'by-user': string };
  };
  cache: {
    key: string;
    value: {
      data: string; // Encrypted JSON
      timestamp: number;
      expiresAt: number;
      size: number;
    };
    indexes: { 'by-expiry': number };
  };
}

export class AetherStorage {
  private db: IDBPDatabase<AetherDB> | null = null;
  private encryptionKey: CryptoKey | null = null;
  private readonly DB_NAME = 'aetherflux';
  private readonly DB_VERSION = 1;

  /**
   * Initialize database and set encryption key
   */
  async initialize(passkeyId: string): Promise<void> {
    // Derive encryption key from passkey
    const { key } = await AetherCrypto.deriveKey(passkeyId);
    this.encryptionKey = key;

    // Open IndexedDB
    this.db = await openDB<AetherDB>(this.DB_NAME, this.DB_VERSION, {
      upgrade(db) {
        // Users store
        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'id' });
        }

        // Watch history store
        if (!db.objectStoreNames.contains('watchHistory')) {
          const watchStore = db.createObjectStore('watchHistory', {
            keyPath: 'id',
            autoIncrement: true,
          });
          watchStore.createIndex('by-user', 'userId');
          watchStore.createIndex('by-timestamp', 'timestamp');
        }

        // Recommendations store
        if (!db.objectStoreNames.contains('recommendations')) {
          const recStore = db.createObjectStore('recommendations', {
            keyPath: 'key',
          });
          recStore.createIndex('by-user', 'userId');
          recStore.createIndex('by-expiry', 'expiresAt');
        }

        // Vault store
        if (!db.objectStoreNames.contains('vault')) {
          const vaultStore = db.createObjectStore('vault', {
            keyPath: 'itemId',
          });
          vaultStore.createIndex('by-user', 'userId');
        }

        // Conversations store
        if (!db.objectStoreNames.contains('conversations')) {
          const convStore = db.createObjectStore('conversations', {
            keyPath: 'id',
            autoIncrement: true,
          });
          convStore.createIndex('by-user', 'userId');
        }

        // Cache store
        if (!db.objectStoreNames.contains('cache')) {
          const cacheStore = db.createObjectStore('cache', {
            keyPath: 'key',
          });
          cacheStore.createIndex('by-expiry', 'expiresAt');
        }
      },
    });
  }

  /**
   * Store encrypted data
   */
  async set<T>(
    store: keyof AetherDB,
    key: string,
    data: T,
    options: StorageOptions = { encrypted: true, persistent: true }
  ): Promise<void> {
    if (!this.db || !this.encryptionKey) {
      throw new Error('Storage not initialized');
    }

    let encryptedData: string;
    if (options.encrypted) {
      const jsonData = JSON.stringify(data);
      encryptedData = await AetherCrypto.encryptToString(
        jsonData,
        this.encryptionKey
      );
    } else {
      encryptedData = JSON.stringify(data);
    }

    const entry = {
      data: encryptedData,
      timestamp: Date.now(),
      expiresAt: options.maxSize ? Date.now() + options.maxSize : 0,
      size: new Blob([encryptedData]).size,
    };

    await this.db.put(store as any, { ...entry, key } as any);
  }

  /**
   * Retrieve and decrypt data
   */
  async get<T>(
    store: keyof AetherDB,
    key: string,
    encrypted = true
  ): Promise<T | null> {
    if (!this.db || !this.encryptionKey) {
      throw new Error('Storage not initialized');
    }

    const entry = await this.db.get(store as any, key as any);
    if (!entry) return null;

    let data: T;
    if (encrypted) {
      const decryptedString = await AetherCrypto.decryptFromString(
        entry.data,
        this.encryptionKey
      );
      data = JSON.parse(decryptedString);
    } else {
      data = JSON.parse(entry.data);
    }

    return data;
  }

  /**
   * Delete data
   */
  async delete(store: keyof AetherDB, key: string): Promise<void> {
    if (!this.db) {
      throw new Error('Storage not initialized');
    }

    await this.db.delete(store as any, key as any);
  }

  /**
   * Get all keys in store
   */
  async getAllKeys(store: keyof AetherDB): Promise<string[]> {
    if (!this.db) {
      throw new Error('Storage not initialized');
    }

    const keys = await this.db.getAllKeys(store as any);
    return keys.map(k => String(k));
  }

  /**
   * Clear entire store
   */
  async clear(store: keyof AetherDB): Promise<void> {
    if (!this.db) {
      throw new Error('Storage not initialized');
    }

    await this.db.clear(store as any);
  }

  /**
   * Clean up expired cache entries
   */
  async cleanExpired(): Promise<void> {
    if (!this.db) return;

    const now = Date.now();
    const tx = this.db.transaction('cache', 'readwrite');
    const index = tx.store.index('by-expiry');
    
    let cursor = await index.openCursor();
    while (cursor) {
      if (cursor.value.expiresAt > 0 && cursor.value.expiresAt < now) {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }

    await tx.done;
  }

  /**
   * Get storage size
   */
  async getStorageSize(): Promise<number> {
    if (!this.db) return 0;

    let totalSize = 0;
    const stores: (keyof AetherDB)[] = [
      'users',
      'watchHistory',
      'recommendations',
      'vault',
      'conversations',
      'cache',
    ];

    for (const store of stores) {
      const entries = await this.db.getAll(store as any);
      for (const entry of entries) {
        if ('size' in entry) {
          totalSize += entry.size;
        }
      }
    }

    return totalSize;
  }

  /**
   * Export all user data (for Soul Export)
   */
  async exportUserData(userId: string): Promise<Record<string, any>> {
    if (!this.db || !this.encryptionKey) {
      throw new Error('Storage not initialized');
    }

    const userData: Record<string, any> = {};

    // Export watch history
    const watchHistory = await this.db.getAllFromIndex(
      'watchHistory',
      'by-user',
      userId
    );
    userData.watchHistory = await Promise.all(
      watchHistory.map(async entry => {
        const decrypted = await AetherCrypto.decryptFromString(
          entry.data,
          this.encryptionKey!
        );
        return JSON.parse(decrypted);
      })
    );

    // Export vault items
    const vaultItems = await this.db.getAllFromIndex('vault', 'by-user', userId);
    userData.vault = await Promise.all(
      vaultItems.map(async entry => {
        const decrypted = await AetherCrypto.decryptFromString(
          entry.data,
          this.encryptionKey!
        );
        return JSON.parse(decrypted);
      })
    );

    // Export conversations
    const conversations = await this.db.getAllFromIndex(
      'conversations',
      'by-user',
      userId
    );
    userData.conversations = await Promise.all(
      conversations.map(async entry => {
        const decrypted = await AetherCrypto.decryptFromString(
          entry.data,
          this.encryptionKey!
        );
        return JSON.parse(decrypted);
      })
    );

    return userData;
  }

  /**
   * Import user data (for Soul Import)
   */
  async importUserData(userId: string, data: Record<string, any>): Promise<void> {
    if (!this.db || !this.encryptionKey) {
      throw new Error('Storage not initialized');
    }

    // Import watch history
    if (data.watchHistory) {
      for (const item of data.watchHistory) {
        const encrypted = await AetherCrypto.encryptToString(
          JSON.stringify(item),
          this.encryptionKey
        );
        await this.db.add('watchHistory', {
          userId,
          data: encrypted,
          timestamp: Date.now(),
        } as any);
      }
    }

    // Import vault items
    if (data.vault) {
      for (const item of data.vault) {
        const encrypted = await AetherCrypto.encryptToString(
          JSON.stringify(item),
          this.encryptionKey
        );
        await this.db.put('vault', {
          userId,
          itemId: item.id,
          data: encrypted,
          size: new Blob([encrypted]).size,
          createdAt: Date.now(),
        });
      }
    }

    // Import conversations
    if (data.conversations) {
      for (const conv of data.conversations) {
        const encrypted = await AetherCrypto.encryptToString(
          JSON.stringify(conv),
          this.encryptionKey
        );
        await this.db.add('conversations', {
          userId,
          data: encrypted,
          timestamp: Date.now(),
        } as any);
      }
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
    this.encryptionKey = null;
  }
}

// Export singleton instance
export const storage = new AetherStorage();
