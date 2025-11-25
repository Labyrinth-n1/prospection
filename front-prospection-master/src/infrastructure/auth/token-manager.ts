/**
 * Token Manager Service
 * Handles OAuth2 Bearer token storage, retrieval, and validation
 */

const TOKEN_KEY = 'leadpath_access_token';
const TOKEN_EXPIRY_KEY = 'leadpath_token_expiry';

export class TokenManager {
  /**
   * Get the stored access token
   * @returns The access token or null if not found
   */
  getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error getting token from localStorage:', error);
      return null;
    }
  }

  /**
   * Store the access token and its expiry
   * @param token - The OAuth2 Bearer token
   * @param expiresInSeconds - Token expiration time in seconds (default: 1 year)
   */
  setToken(token: string, expiresInSeconds: number = 31536000): void {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      
      // Calculate expiry timestamp (1 year from now by default)
      const expiryDate = new Date();
      expiryDate.setSeconds(expiryDate.getSeconds() + expiresInSeconds);
      localStorage.setItem(TOKEN_EXPIRY_KEY, expiryDate.toISOString());
    } catch (error) {
      console.error('Error setting token in localStorage:', error);
    }
  }

  /**
   * Clear the stored token and expiry
   */
  clearToken(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_EXPIRY_KEY);
    } catch (error) {
      console.error('Error clearing token from localStorage:', error);
    }
  }

  /**
   * Check if the stored token is valid (exists and not expired)
   * @returns True if token is valid, false otherwise
   */
  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    const expiry = this.getTokenExpiry();
    if (!expiry) {
      return false;
    }

    // Check if token has expired
    return new Date() < expiry;
  }

  /**
   * Get the token expiry date
   * @returns The expiry date or null if not found
   */
  getTokenExpiry(): Date | null {
    try {
      const expiryString = localStorage.getItem(TOKEN_EXPIRY_KEY);
      if (!expiryString) {
        return null;
      }
      return new Date(expiryString);
    } catch (error) {
      console.error('Error getting token expiry from localStorage:', error);
      return null;
    }
  }
}

/**
 * Singleton instance of TokenManager
 * Use this throughout the application
 */
export const tokenManager = new TokenManager();
