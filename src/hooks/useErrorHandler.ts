import { useState, useCallback } from 'react';
import { AppError, createError, ErrorCategory, ErrorSeverity } from '@/lib/errors';

interface UseErrorHandlerReturn {
  errors: AppError[];
  addError: (error: AppError) => void;
  dismissError: (errorId: string) => void;
  clearErrors: () => void;
  createAndAddError: (category: ErrorCategory, customMessage?: string) => AppError;
  hasErrors: boolean;
  latestError: AppError | null;
}

/**
 * Hook for managing error state in components
 */
export function useErrorHandler(): UseErrorHandlerReturn {
  const [errors, setErrors] = useState<AppError[]>([]);

  const addError = useCallback((error: AppError) => {
    setErrors(prev => [...prev, error]);
  }, []);

  const dismissError = useCallback((errorId: string) => {
    setErrors(prev => prev.map(e => 
      e.id === errorId ? { ...e, dismissed: true } : e
    ));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const createAndAddError = useCallback((category: ErrorCategory, customMessage?: string): AppError => {
    const error = createError(category, { customMessage });
    setErrors(prev => [...prev, error]);
    return error;
  }, []);

  const activeErrors = errors.filter(e => !e.dismissed);

  return {
    errors: activeErrors,
    addError,
    dismissError,
    clearErrors,
    createAndAddError,
    hasErrors: activeErrors.length > 0,
    latestError: activeErrors[activeErrors.length - 1] || null,
  };
}
