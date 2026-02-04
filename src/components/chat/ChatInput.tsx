import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Send, Plus, X, Image, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { appConfig } from '@/config/app';
import { validation } from '@/lib/errors';
import { InlineError } from './InlineError';

interface ChatInputProps {
  onSend: (message: string, attachments?: File[]) => void;
  disabled?: boolean;
  centered?: boolean;
}

export function ChatInput({ onSend, disabled, centered }: ChatInputProps) {
  const [value, setValue] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [attachmentPreviews, setAttachmentPreviews] = useState<string[]>([]);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isImageUploadEnabled = appConfig.features.enableImageUpload;

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const maxHeight = 200;
      textarea.style.height = Math.min(textarea.scrollHeight, maxHeight) + 'px';
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [value]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      attachmentPreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [attachmentPreviews]);

  // Clear validation error after typing
  useEffect(() => {
    if (value.trim()) {
      setValidationError(null);
    }
  }, [value]);

  const handleSubmit = () => {
    // Validate input
    if (validation.isEmptyMessage(value) && attachments.length === 0) {
      setValidationError('Please enter a message or attach an image.');
      return;
    }

    if (!disabled) {
      onSend(value.trim(), attachments.length > 0 ? attachments : undefined);
      setValue('');
      setAttachments([]);
      setAttachmentPreviews([]);
      setValidationError(null);
      setUploadErrors([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = () => {
    if (!isImageUploadEnabled) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length === 0) return;

    // Validate files
    const { valid, errors } = validation.validateImageUpload(
      files,
      attachments.length,
      appConfig.maxImageUploadCount,
      appConfig.allowedImageTypes,
      appConfig.maxImageSizeMB
    );

    if (errors.length > 0) {
      setUploadErrors(errors);
    }

    if (valid.length > 0) {
      const newPreviews = valid.map(file => URL.createObjectURL(file));
      setAttachments(prev => [...prev, ...valid]);
      setAttachmentPreviews(prev => [...prev, ...newPreviews]);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    URL.revokeObjectURL(attachmentPreviews[index]);
    setAttachments(prev => prev.filter((_, i) => i !== index));
    setAttachmentPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const dismissUploadError = (index: number) => {
    setUploadErrors(prev => prev.filter((_, i) => i !== index));
  };

  const canAddMore = attachments.length < appConfig.maxImageUploadCount;
  const canSend = (value.trim().length > 0 || attachments.length > 0) && !disabled;

  return (
    <div
      className={cn(
        "w-full",
        centered ? "max-w-2xl mx-auto" : ""
      )}
    >
      {/* Upload Errors */}
      {uploadErrors.length > 0 && (
        <div className="space-y-2 mb-2">
          {uploadErrors.map((error, index) => (
            <InlineError
              key={index}
              message={error}
              onDismiss={() => dismissUploadError(index)}
            />
          ))}
        </div>
      )}

      {/* Attachment Previews */}
      {attachments.length > 0 && (
        <div className="flex gap-2 mb-2 flex-wrap">
          {attachmentPreviews.map((preview, index) => (
            <div 
              key={index} 
              className="relative group w-16 h-16 rounded-lg overflow-hidden border border-border bg-muted"
            >
              <img 
                src={preview} 
                alt={attachments[index].name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => removeAttachment(index)}
                className="absolute top-0 right-0 p-0.5 bg-destructive text-destructive-foreground rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove attachment"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div 
        className={cn(
          "relative bg-surface-elevated border rounded-xl shadow-card-subtle transition-colors",
          validationError ? "border-destructive" : "border-border"
        )}
      >
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={appConfig.allowedImageTypes.join(',')}
          multiple
          onChange={handleFileChange}
          className="hidden"
          disabled={!isImageUploadEnabled}
        />

        <div className="flex items-end">
          {/* Attachment button */}
          {isImageUploadEnabled && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleFileSelect}
              disabled={disabled || !canAddMore}
              className={cn(
                "flex-shrink-0 m-1.5 h-8 w-8 rounded-lg",
                "text-muted-foreground hover:text-foreground hover:bg-secondary",
                "disabled:opacity-40 disabled:cursor-not-allowed",
                "focus:ring-2 focus:ring-ring focus:ring-offset-1"
              )}
              aria-label="Add attachment"
            >
              <Plus className="w-4 h-4" />
            </Button>
          )}

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your IT issue..."
            disabled={disabled}
            rows={1}
            className={cn(
              "flex-1 resize-none bg-transparent py-3 pr-12",
              !isImageUploadEnabled && "pl-4",
              "text-sm text-foreground placeholder:text-muted-foreground",
              "focus:outline-none focus:ring-0",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "max-h-[200px] overflow-y-auto chat-scrollbar"
            )}
            aria-label="Chat message input"
            aria-invalid={!!validationError}
          />

          <Button
            onClick={handleSubmit}
            disabled={!canSend}
            size="icon"
            className={cn(
              "flex-shrink-0 m-1.5 h-8 w-8 rounded-lg",
              "bg-primary hover:bg-primary/90 text-primary-foreground",
              "disabled:opacity-40 disabled:cursor-not-allowed",
              "transition-all duration-200",
              "focus:ring-2 focus:ring-ring focus:ring-offset-1"
            )}
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Validation Error */}
      {validationError && (
        <p className="text-xs text-destructive mt-1.5 px-1 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {validationError}
        </p>
      )}

      <div className="flex items-center justify-between mt-2 px-1">
        <p className="text-xs text-muted-foreground">
          {attachments.length > 0 && isImageUploadEnabled && (
            <span className="flex items-center gap-1">
              <Image className="w-3 h-3" />
              {attachments.length}/{appConfig.maxImageUploadCount} images
            </span>
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          Press Enter to send, Shift + Enter for new line
        </p>
      </div>
    </div>
  );
}
