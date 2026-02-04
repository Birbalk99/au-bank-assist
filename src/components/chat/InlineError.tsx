import { X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InlineErrorProps {
  message: string;
  onDismiss?: () => void;
  className?: string;
}

/**
 * Inline error component for subtle, non-blocking error display
 */
export function InlineError({ message, onDismiss, className }: InlineErrorProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg",
        "bg-destructive/10 border border-destructive/20",
        "text-sm text-destructive",
        "animate-in fade-in-0 slide-in-from-top-1 duration-200",
        className
      )}
      role="alert"
    >
      <AlertCircle className="w-4 h-4 flex-shrink-0" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="p-0.5 rounded hover:bg-destructive/20 transition-colors"
          aria-label="Dismiss error"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
