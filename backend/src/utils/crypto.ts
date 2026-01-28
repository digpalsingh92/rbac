/**
 * Crypto Utility
 * 
 * Handles encryption/decryption of API payloads using AES-256-GCM.
 * This adds obfuscation to prevent casual inspection in browser dev tools.
 * 
 * NOTE: This is NOT a substitute for HTTPS. Always use HTTPS in production.
 * The encryption key is shared between frontend and backend.
 */

import crypto from 'crypto';
import { config } from '../config';

// Encryption configuration
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16; // 16 bytes for AES
const AUTH_TAG_LENGTH = 16; // 16 bytes for GCM auth tag

// Get encryption key from config (32 bytes for AES-256)
function getEncryptionKey(): Buffer {
  const key = config.encryptionKey || 'default-encryption-key-32-chars!';
  // Ensure key is exactly 32 bytes
  return Buffer.from(key.padEnd(32, '0').slice(0, 32));
}

/**
 * Encrypt data using AES-256-GCM
 * 
 * @param data - Data to encrypt (will be JSON stringified)
 * @returns Encrypted string in format: iv:authTag:encryptedData (all base64)
 */
export function encrypt(data: any): string {
  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    const jsonString = JSON.stringify(data);
    let encrypted = cipher.update(jsonString, 'utf8', 'base64');
    encrypted += cipher.final('base64');
    
    const authTag = cipher.getAuthTag();
    
    // Combine IV, auth tag, and encrypted data
    // Format: iv:authTag:encryptedData (all base64 encoded)
    return `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted}`;
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypt data using AES-256-GCM
 * 
 * @param encryptedString - Encrypted string in format: iv:authTag:encryptedData
 * @returns Decrypted and parsed data
 */
export function decrypt(encryptedString: string): any {
  try {
    const key = getEncryptionKey();
    
    // Split the encrypted string
    const parts = encryptedString.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted data format');
    }
    
    const iv = Buffer.from(parts[0], 'base64');
    const authTag = Buffer.from(parts[1], 'base64');
    const encryptedData = parts[2];
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
    decrypted += decipher.final('utf8');
    
    return JSON.parse(decrypted);
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data');
  }
}

/**
 * Check if a string is encrypted (has the expected format)
 */
export function isEncrypted(data: string): boolean {
  if (typeof data !== 'string') return false;
  const parts = data.split(':');
  return parts.length === 3;
}
