import { User, Bot, AlertCircle, RefreshCw } from 'lucide-react';
import type { Message } from '@/types/chat';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { appConfig } from '@/config/app';

interface ChatMessageProps {
  message: Message;
  onRetry?: () => void;
  showRetry?: boolean;
}

export function ChatMessage({ message, onRetry, showRetry }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isError = message.isError;
  const showTimestamp = appConfig.features.enableMessageTimestamps;

  return (
    <div
      className={cn(
        "flex gap-3 message-enter",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          isUser 
            ? "bg-primary" 
            : isError 
              ? "bg-destructive/10" 
              : "bg-secondary"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-primary-foreground" />
        ) : isError ? (
          <AlertCircle className="w-4 h-4 text-destructive" />
        ) : (
          <Bot className="w-4 h-4 text-secondary-foreground" />
        )}
      </div>

      {/* Message Content */}
      <div
        className={cn(
          "max-w-[70%] rounded-2xl px-4 py-3",
          isUser 
            ? "bg-chat-user text-chat-user-foreground rounded-tr-sm shadow-message" 
            : isError
              ? "bg-destructive/5 border border-destructive/20 text-foreground rounded-tl-sm"
              : "bg-chat-ai text-chat-ai-foreground rounded-tl-sm shadow-message",
          message.isStreaming && "streaming-text"
        )}
      >
        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-2">
            {message.attachments.map((attachment) => (
              <div 
                key={attachment.id}
                className="w-20 h-20 rounded-lg overflow-hidden border border-border/50"
              >
                <img 
                  src={attachment.url} 
                  alt={attachment.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        <p className={cn(
          "text-sm leading-relaxed whitespace-pre-wrap",
          isError && "text-destructive"
        )}>
          {message.content}
          {message.isStreaming && (
            <span className="inline-block w-1 h-4 ml-0.5 bg-current animate-pulse" />
          )}
        </p>

        {/* Retry button for error messages */}
        {isError && showRetry && onRetry && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRetry}
            className="mt-2 h-7 px-2 text-xs gap-1 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <RefreshCw className="w-3 h-3" />
            Retry
          </Button>
        )}
        
        {/* Timestamp */}
        {showTimestamp && (
          <div
            className={cn(
              "text-xs mt-1.5 opacity-60",
              isUser ? "text-right" : "text-left"
            )}
          >
            {message.timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
        )}
      </div>
    </div>
  );
}
