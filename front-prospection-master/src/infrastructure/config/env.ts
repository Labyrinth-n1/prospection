/**
 * Typed environment variables configuration
 * Provides type-safe access to environment variables with validation
 */

interface EnvironmentVariables {
  apiBaseUrl: string;
  appName: string;
  appVersion: string;
  isDevelopment: boolean;
  isProduction: boolean;
}

/**
 * Validates that required environment variables are present
 * @throws Error if required variables are missing
 */
function validateEnv(): void {
  const required = ['VITE_API_BASE_URL', 'VITE_APP_NAME'];
  const missing = required.filter((key) => !import.meta.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }
}

/**
 * Get typed environment variables
 * @returns Typed environment configuration object
 */
function getEnv(): EnvironmentVariables {
  validateEnv();

  return {
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string,
    appName: import.meta.env.VITE_APP_NAME as string,
    appVersion: (import.meta.env.VITE_APP_VERSION as string) || '1.0.0',
    isDevelopment: import.meta.env.DEV as boolean,
    isProduction: import.meta.env.PROD as boolean,
  };
}

/**
 * Typed environment variables
 * Use this throughout the application for type-safe environment access
 */
export const env = getEnv();

/**
 * Export individual variables for convenience
 */
export const { apiBaseUrl, appName, appVersion, isDevelopment, isProduction } = env;
