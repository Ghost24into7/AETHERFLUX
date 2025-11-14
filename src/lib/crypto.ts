// ============================================================================
// AETHERFLUX - Encryption Utilities
// ============================================================================

/**
 * AES-256-GCM encryption/decryption using Web Crypto API
 * All keys derived from user's passkey
 * Zero server access to plaintext data
 */

export class AetherCrypto {
  private static readonly ALGORITHM = 'AES-GCM';
  private static readonly KEY_LENGTH = 256;
  private static readonly IV_LENGTH = 12;
  private static readonly SALT_LENGTH = 16;
  private static readonly ITERATIONS = 100000;

  /**
   * Derive encryption key from passkey credential
   */
  static async deriveKey(
    passkeyId: string,
    salt?: Uint8Array
  ): Promise<{ key: CryptoKey; salt: Uint8Array }> {
    // Generate salt if not provided
    const keySalt = salt || globalThis.crypto.getRandomValues(new Uint8Array(this.SALT_LENGTH));

    // Convert passkey to key material
    const keyMaterial = await globalThis.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(passkeyId),
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );

    // Derive AES-GCM key
    const key = await globalThis.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: keySalt,
        iterations: this.ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: this.ALGORITHM, length: this.KEY_LENGTH },
      false,
      ['encrypt', 'decrypt']
    );

    return { key, salt: keySalt };
  }

  /**
   * Encrypt data with AES-256-GCM
   */
  static async encrypt(
    data: string | ArrayBuffer,
    key: CryptoKey
  ): Promise<{ encrypted: ArrayBuffer; iv: Uint8Array }> {
    // Generate IV
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(this.IV_LENGTH));

    // Convert string to ArrayBuffer if needed
    const dataBuffer = typeof data === 'string' 
      ? new TextEncoder().encode(data) 
      : data;

    // Encrypt
    const encrypted = await globalThis.crypto.subtle.encrypt(
      {
        name: this.ALGORITHM,
        iv: iv,
      },
      key,
      dataBuffer
    );

    return { encrypted, iv };
  }

  /**
   * Decrypt data with AES-256-GCM
   */
  static async decrypt(
    encryptedData: ArrayBuffer,
    key: CryptoKey,
    iv: Uint8Array
  ): Promise<ArrayBuffer> {
    try {
      const decrypted = await globalThis.crypto.subtle.decrypt(
        {
          name: this.ALGORITHM,
          iv: iv,
        },
        key,
        encryptedData
      );

      return decrypted;
    } catch (error) {
      throw new Error('Decryption failed: Invalid key or corrupted data');
    }
  }

  /**
   * Encrypt and encode to Base64 (for storage)
   */
  static async encryptToString(
    data: string,
    key: CryptoKey
  ): Promise<string> {
    const { encrypted, iv } = await this.encrypt(data, key);

    // Combine IV and encrypted data
    const combined = new Uint8Array(iv.length + encrypted.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(encrypted), iv.length);

    // Convert to Base64
    return this.arrayBufferToBase64(combined.buffer);
  }

  /**
   * Decrypt from Base64 string
   */
  static async decryptFromString(
    encryptedString: string,
    key: CryptoKey
  ): Promise<string> {
    // Decode from Base64
    const combined = this.base64ToArrayBuffer(encryptedString);

    // Extract IV and encrypted data
    const iv = new Uint8Array(combined, 0, this.IV_LENGTH);
    const encrypted = combined.slice(this.IV_LENGTH);

    // Decrypt
    const decrypted = await this.decrypt(encrypted, key, iv);

    // Convert to string
    return new TextDecoder().decode(decrypted);
  }

  /**
   * Hash data (for cache keys, integrity checks)
   */
  static async hash(data: string): Promise<string> {
    const buffer = new TextEncoder().encode(data);
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', buffer);
    return this.arrayBufferToHex(hashBuffer);
  }

  /**
   * Generate random ID
   */
  static generateId(): string {
    return globalThis.crypto.randomUUID();
  }

  /**
   * Secure random bytes
   */
  static randomBytes(length: number): Uint8Array {
    return globalThis.crypto.getRandomValues(new Uint8Array(length));
  }

  // ========== Helper Functions ==========

  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private static arrayBufferToHex(buffer: ArrayBuffer): string {
    return Array.from(new Uint8Array(buffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * Securely wipe sensitive data from memory
   */
  static wipe(data: Uint8Array | ArrayBuffer): void {
    const array = data instanceof ArrayBuffer 
      ? new Uint8Array(data) 
      : data;
    
    // Overwrite with random data
    globalThis.crypto.getRandomValues(array);
    
    // Overwrite with zeros
    array.fill(0);
  }
}

// Export singleton instance
export const aetherCrypto = AetherCrypto;
