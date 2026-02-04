import { User, Bot } from 'lucide-react';
import type { Message } from '@/types/chat';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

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
          isUser ? "bg-primary" : "bg-secondary"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-primary-foreground" />
        ) : (
          <Bot className="w-4 h-4 text-secondary-foreground" />
        )}
      </div>

      {/* Message Content */}
      <div
        className={cn(
          "max-w-[70%] rounded-2xl px-4 py-3 shadow-message",
          isUser 
            ? "bg-chat-user text-chat-user-foreground rounded-tr-sm" 
            : "bg-chat-ai text-chat-ai-foreground rounded-tl-sm",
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

        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {message.content}
          {message.isStreaming && (
            <span className="inline-block w-1 h-4 ml-0.5 bg-current animate-pulse" />
          )}
        </p>
        
        {/* Timestamp */}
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
      </div>
    </div>
  );
}
