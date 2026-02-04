/**
 * Centralized Error Handling System
 * Provides error categorization, user-friendly messages, and error utilities
 */

// Error Categories
export enum ErrorCategory {
  NETWORK = 'NETWORK',
  AI_RESPONSE = 'AI_RESPONSE',
  VALIDATION = 'VALIDATION',
  TIMEOUT = 'TIMEOUT',
  UPLOAD = 'UPLOAD',
  SESSION = 'SESSION',
  UNKNOWN = 'UNKNOWN',
}

// Error severity levels
export enum ErrorSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical',
}

// Structured error type
export interface AppError {
  id: string;
  category: ErrorCategory;
  severity: ErrorSeverity;
  message: string; // User-friendly message
  technicalMessage?: string; // For logging only, never shown to users
  timestamp: Date;
  retryable: boolean;
  dismissed?: boolean;
}

// User-friendly error messages by category
const userMessages: Record<ErrorCategory, string> = {
  [ErrorCategory.NETWORK]: 'Unable to connect. Please check your connection and try again.',
  [ErrorCategory.AI_RESPONSE]: 'AI could not generate a response. Please try again.',
  [ErrorCategory.VALIDATION]: 'Please check your input and try again.',
  [ErrorCategory.TIMEOUT]: 'Request timed out. Please try again.',
  [ErrorCategory.UPLOAD]: 'File upload failed. Please try again.',
  [ErrorCategory.SESSION]: 'Session error occurred. Your data has been preserved.',
  [ErrorCategory.UNKNOWN]: 'Something went wrong. Please try again.',
};

// Generate unique error ID
const generateErrorId = () => `err_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

/**
 * Create a standardized AppError object
 */
export function createError(
  category: ErrorCategory,
  options?: {
    customMessage?: string;
    technicalMessage?: string;
    severity?: ErrorSeverity;
    retryable?: boolean;
  }
): AppError {
  return {
    id: generateErrorId(),
    category,
    severity: options?.severity ?? ErrorSeverity.ERROR,
    message: options?.customMessage ?? userMessages[category],
    technicalMessage: options?.technicalMessage,
    timestamp: new Date(),
    retryable: options?.retryable ?? true,
  };
}

/**
 * Categorize an error from its type/message
 */
export function categorizeError(error: unknown): ErrorCategory {
  if (!error) return ErrorCategory.UNKNOWN;

  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();

  if (message.includes('network') || message.includes('fetch') || message.includes('connection')) {
    return ErrorCategory.NETWORK;
  }
  if (message.includes('timeout') || message.includes('timed out')) {
    return ErrorCategory.TIMEOUT;
  }
  if (message.includes('upload') || message.includes('file')) {
    return ErrorCategory.UPLOAD;
  }
  if (message.includes('validation') || message.includes('invalid')) {
    return ErrorCategory.VALIDATION;
  }
  if (message.includes('ai') || message.includes('response') || message.includes('generate')) {
    return ErrorCategory.AI_RESPONSE;
  }
  if (message.includes('session')) {
    return ErrorCategory.SESSION;
  }

  return ErrorCategory.UNKNOWN;
}

/**
 * Handle an error safely - logs technical details, returns user-safe error
 */
export function handleError(error: unknown, context?: string): AppError {
  const category = categorizeError(error);
  const technicalMessage = error instanceof Error ? error.message : String(error);

  // Log technical details (in production, send to monitoring service)
  console.error(`[${category}]${context ? ` ${context}:` : ''}`, technicalMessage);

  return createError(category, { technicalMessage });
}

/**
 * Check if an error is retryable
 */
export function isRetryableError(error: AppError): boolean {
  // Network, timeout, and AI response errors are typically retryable
  const retryableCategories = [
    ErrorCategory.NETWORK,
    ErrorCategory.TIMEOUT,
    ErrorCategory.AI_RESPONSE,
  ];
  return retryableCategories.includes(error.category) && error.retryable;
}

/**
 * Validation utilities
 */
export const validation = {
  isEmptyMessage: (content: string): boolean => {
    return !content || content.trim().length === 0;
  },

  isValidImageType: (file: File, allowedTypes: string[]): boolean => {
    return allowedTypes.includes(file.type);
  },

  isWithinSizeLimit: (file: File, maxSizeMB: number): boolean => {
    const maxBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxBytes;
  },

  validateImageUpload: (
    files: File[],
    currentCount: number,
    maxCount: number,
    allowedTypes: string[],
    maxSizeMB: number
  ): { valid: File[]; errors: string[] } => {
    const errors: string[] = [];
    const valid: File[] = [];

    const remainingSlots = maxCount - currentCount;

    if (files.length > remainingSlots) {
      errors.push(`Maximum ${maxCount} images allowed. ${remainingSlots} slot(s) remaining.`);
    }

    const filesToProcess = files.slice(0, remainingSlots);

    for (const file of filesToProcess) {
      if (!validation.isValidImageType(file, allowedTypes)) {
        errors.push(`"${file.name}" is not a supported format. Use PNG, JPG, or JPEG.`);
        continue;
      }
      if (!validation.isWithinSizeLimit(file, maxSizeMB)) {
        errors.push(`"${file.name}" exceeds ${maxSizeMB}MB limit.`);
        continue;
      }
      valid.push(file);
    }

    return { valid, errors };
  },
};
