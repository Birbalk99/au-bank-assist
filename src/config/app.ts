/**
 * Application Configuration
 * Centralized configuration for the IT Help Desk AI application
 */

export const appConfig = {
  // User Configuration
  // This userId is mandatory for chat usage. In production, this should come from auth system.
  defaultUserId: 'user_placeholder_001',

  // Chat Configuration
  maxImageUploadCount: 5,
  allowedImageTypes: ['image/png', 'image/jpeg', 'image/jpg'] as string[],
  maxImageSizeMB: 5,

  // API Configuration (placeholders for future backend integration)
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'https://api.placeholder.com',
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      // Auth headers will be added dynamically
    },
  },

  // CORS Configuration (for backend reference)
  cors: {
    allowedOrigins: [
      'https://aubank.internal.com',
      'https://helpdesk.aubank.com',
      // Add production origins here
    ],
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-User-ID'],
  },

  // Session Configuration
  session: {
    maxIdleDurationMs: 30 * 60 * 1000, // 30 minutes
    titleMaxLength: 30,
  },

  // Error Handling Configuration
  errorHandling: {
    maxRetryCount: 3,
    responseTimeoutMs: 30000,
    retryDelayMs: 1000,
  },

  // Feature Flags
  features: {
    enableTypingIndicator: true,
    enableImageUpload: true,
    enableMessageTimestamps: true,
    enableAutoScroll: true,
  },
} as const;

// Type exports for type safety
export type AppConfig = typeof appConfig;

// Validation helper
export function validateUserId(userId: string | null | undefined): boolean {
  return Boolean(userId && userId.trim().length > 0);
}

// API helper for building request headers
export function getApiHeaders(userId: string): Record<string, string> {
  return {
    ...appConfig.api.headers,
    'X-User-ID': userId,
  };
}
