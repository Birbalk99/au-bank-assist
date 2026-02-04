import { useRef, useEffect } from 'react';
import { MessageSquare } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { TypingIndicator } from './TypingIndicator';
import { MessageSkeleton } from './MessageSkeleton';
import { InlineError } from './InlineError';
import type { ChatSession } from '@/types/chat';
import type { AppError } from '@/lib/errors';
import { appConfig } from '@/config/app';

interface ChatContainerProps {
  session: ChatSession;
  isTyping: boolean;
  error: AppError | null;
  onSendMessage: (content: string, attachments?: File[]) => void;
  onClearError: () => void;
  onRetry: () => void;
  canRetry: boolean;
}

export function ChatContainer({ 
  session, 
  isTyping, 
  error,
  onSendMessage,
  onClearError,
  onRetry,
  canRetry,
}: ChatContainerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevMessageCountRef = useRef(session.messages.length);
  const hasMessages = session.messages.length > 0;

  const enableAutoScroll = appConfig.features.enableAutoScroll;
  const enableTypingIndicator = appConfig.features.enableTypingIndicator;

  // Auto-scroll only when new message arrives (not on every render)
  useEffect(() => {
    if (!enableAutoScroll) return;

    const currentCount = session.messages.length;
    const prevCount = prevMessageCountRef.current;

    // Only scroll if message count increased
    if (currentCount > prevCount && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }

    prevMessageCountRef.current = currentCount;
  }, [session.messages.length, enableAutoScroll]);

  // Also scroll when typing indicator appears
  useEffect(() => {
    if (!enableAutoScroll) return;
    
    if (isTyping && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isTyping, enableAutoScroll]);

  // Find last error message for retry functionality
  const lastMessage = session.messages[session.messages.length - 1];
  const lastMessageIsError = lastMessage?.isError;

  return (
    <div className="flex flex-col h-full">
      {!hasMessages ? (
        /* Empty State - Centered Input */
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-6">
            <MessageSquare className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground mb-2">
            IT Help Desk AI
          </h1>
          <p className="text-muted-foreground mb-8 text-center max-w-md">
            Describe your IT issue and I'll help you troubleshoot and resolve it.
          </p>
          
          {/* Global error display */}
          {error && (
            <div className="w-full max-w-2xl mb-4">
              <InlineError 
                message={error.message} 
                onDismiss={onClearError}
              />
            </div>
          )}
          
          <ChatInput 
            onSend={onSendMessage} 
            centered 
          />
        </div>
      ) : (
        /* Chat Mode - Messages with bottom input */
        <>
          <ScrollArea 
            ref={scrollRef}
            className="flex-1 px-6 py-4 chat-scrollbar"
          >
            <div className="max-w-3xl mx-auto space-y-6">
              {session.messages.map((message, index) => (
                <ChatMessage 
                  key={message.id} 
                  message={message}
                  onRetry={onRetry}
                  showRetry={
                    message.isError && 
                    index === session.messages.length - 1 && 
                    canRetry
                  }
                />
              ))}
              {enableTypingIndicator && isTyping && <TypingIndicator />}
            </div>
          </ScrollArea>

          {/* Fixed bottom input */}
          <div className="border-t border-border bg-background px-6 py-4">
            <div className="max-w-3xl mx-auto">
              {/* Error display above input */}
              {error && !lastMessageIsError && (
                <div className="mb-3">
                  <InlineError 
                    message={error.message} 
                    onDismiss={onClearError}
                  />
                </div>
              )}
              
              <ChatInput 
                onSend={onSendMessage}
                disabled={isTyping}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
