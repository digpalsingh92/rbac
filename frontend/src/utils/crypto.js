/**
 * Frontend Crypto Utility
 * 
 * Handles encryption/decryption of API payloads using Web Crypto API.
 * Must match the backend encryption format (AES-256-GCM).
 * 
 * NOTE: The encryption key is embedded in frontend code and can be
 * extracted by determined users. This is security through obscurity,
 * not true security. Always use HTTPS for actual security.
 */

// Must match the backend encryption key
const ENCRYPTION_KEY = 'rbac-demo-secret-key-32-chars!!';

/**
 * Convert string to ArrayBuffer
 */
function stringToArrayBuffer(str) {
  const encoder = new TextEncoder();
  return encoder.encode(str);
}

/**
 * Convert ArrayBuffer to string
 */
function arrayBufferToString(buffer) {
  const decoder = new TextDecoder();
  return decoder.decode(buffer);
}

/**
 * Convert ArrayBuffer to Base64
 */
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Convert Base64 to ArrayBuffer
 */
function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Get the encryption key as CryptoKey
 */
async function getKey() {
  // Ensure key is exactly 32 bytes (256 bits for AES-256)
  const keyString = ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32);
  const keyBuffer = stringToArrayBuffer(keyString);
  
  return crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt data using AES-256-GCM
 * 
 * @param {any} data - Data to encrypt (will be JSON stringified)
 * @returns {Promise<string>} Encrypted string in format: iv:authTag:encryptedData
 */
export async function encrypt(data) {
  try {
    const key = await getKey();
    
    // Generate random IV (16 bytes)
    const iv = crypto.getRandomValues(new Uint8Array(16));
    
    // Convert data to JSON string, then to ArrayBuffer
    const jsonString = JSON.stringify(data);
    const dataBuffer = stringToArrayBuffer(jsonString);
    
    // Encrypt with AES-GCM
    const encryptedBuffer = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv,
        tagLength: 128, // 16 bytes auth tag
      },
      key,
      dataBuffer
    );
    
    // The encrypted buffer contains the ciphertext + auth tag at the end
    const encryptedArray = new Uint8Array(encryptedBuffer);
    const ciphertext = encryptedArray.slice(0, encryptedArray.length - 16);
    const authTag = encryptedArray.slice(encryptedArray.length - 16);
    
    // Format: iv:authTag:encryptedData (all base64)
    const ivBase64 = arrayBufferToBase64(iv);
    const authTagBase64 = arrayBufferToBase64(authTag);
    const ciphertextBase64 = arrayBufferToBase64(ciphertext);
    
    return `${ivBase64}:${authTagBase64}:${ciphertextBase64}`;
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypt data using AES-256-GCM
 * 
 * @param {string} encryptedString - Encrypted string in format: iv:authTag:encryptedData
 * @returns {Promise<any>} Decrypted and parsed data
 */
export async function decrypt(encryptedString) {
  try {
    const key = await getKey();
    
    // Split the encrypted string
    const parts = encryptedString.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted data format');
    }
    
    const iv = new Uint8Array(base64ToArrayBuffer(parts[0]));
    const authTag = new Uint8Array(base64ToArrayBuffer(parts[1]));
    const ciphertext = new Uint8Array(base64ToArrayBuffer(parts[2]));
    
    // Combine ciphertext and auth tag (AES-GCM expects them together)
    const encryptedData = new Uint8Array(ciphertext.length + authTag.length);
    encryptedData.set(ciphertext);
    encryptedData.set(authTag, ciphertext.length);
    
    // Decrypt
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
        tagLength: 128,
      },
      key,
      encryptedData
    );
    
    // Convert to string and parse JSON
    const decryptedString = arrayBufferToString(decryptedBuffer);
    return JSON.parse(decryptedString);
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data');
  }
}

/**
 * Check if data appears to be encrypted
 */
export function isEncrypted(data) {
  if (typeof data !== 'string') return false;
  const parts = data.split(':');
  return parts.length === 3;
}
