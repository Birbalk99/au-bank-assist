import { useState, useCallback, useRef } from 'react';
import type { ChatSession, Message } from '@/types/chat';
import { appConfig, validateUserId } from '@/config/app';
import { createError, ErrorCategory, handleError, type AppError } from '@/lib/errors';

const generateId = () => Math.random().toString(36).substring(2, 15);

const createNewSession = (): ChatSession => ({
  id: generateId(),
  title: 'New Chat',
  messages: [],
  createdAt: new Date(),
  updatedAt: new Date(),
});

// Sample AI responses for demo
const sampleResponses = [
  "I understand you're experiencing an IT issue. Let me help you troubleshoot this problem. Could you please provide more details about when this issue started occurring?",
  "Thank you for the information. Based on your description, this appears to be a network connectivity issue. Here are the steps to resolve it:\n\n1. First, try restarting your computer\n2. Check if other devices can connect to the network\n3. If the issue persists, try resetting your network adapter\n\nPlease let me know if these steps help resolve the issue.",
  "I've checked our system logs and found that there might be a configuration issue with your account. I'll need to escalate this to our Level 2 support team. In the meantime, you can try using the web version of the application as a temporary workaround.",
  "The issue you're describing is a known problem that our team is actively working on. A fix is expected to be deployed within the next 24 hours. I apologize for any inconvenience this may cause.",
  "I've successfully resolved your issue. Your access has been restored and you should be able to use all features normally. Is there anything else I can help you with today?",
];

export interface ChatStoreState {
  sessions: ChatSession[];
  activeSession: ChatSession;
  activeSessionId: string;
  isTyping: boolean;
  isValidUser: boolean;
  userId: string;
  error: AppError | null;
  pendingRetry: { content: string; attachments?: File[] } | null;
}

export function useChatStore() {
  const [sessions, setSessions] = useState<ChatSession[]>([createNewSession()]);
  const [activeSessionId, setActiveSessionId] = useState<string>(sessions[0].id);
  const [isTyping, setIsTyping] = useState(false);
  const [userId] = useState<string>(appConfig.defaultUserId);
  const [error, setError] = useState<AppError | null>(null);
  const [pendingRetry, setPendingRetry] = useState<{ content: string; attachments?: File[] } | null>(null);
  
  // Track retry count to prevent infinite retries
  const retryCountRef = useRef(0);
  // Track if session operations are in progress to prevent race conditions
  const operationInProgressRef = useRef(false);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  // Validate user has valid userId
  const isValidUser = validateUserId(userId);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const createSession = useCallback(() => {
    // Prevent rapid session creation
    if (operationInProgressRef.current) return;
    
    // Only create new session if current session has at least one message
    const currentSession = sessions.find(s => s.id === activeSessionId);
    if (currentSession && currentSession.messages.length === 0) {
      // Current session is empty, don't create a new one
      return;
    }

    operationInProgressRef.current = true;
    try {
      const newSession = createNewSession();
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      clearError();
    } finally {
      operationInProgressRef.current = false;
    }
  }, [sessions, activeSessionId, clearError]);

  const selectSession = useCallback((sessionId: string) => {
    if (operationInProgressRef.current) return;
    
    // Validate session exists
    const sessionExists = sessions.some(s => s.id === sessionId);
    if (!sessionExists) {
      setError(createError(ErrorCategory.SESSION, {
        customMessage: 'Session not found. Returning to active session.',
      }));
      return;
    }
    
    setActiveSessionId(sessionId);
    clearError();
  }, [sessions, clearError]);

  const sendMessage = useCallback(async (content: string, attachments?: File[]) => {
    // Prevent sending if no valid user
    if (!isValidUser) {
      setError(createError(ErrorCategory.VALIDATION, {
        customMessage: 'Valid user authentication required.',
        retryable: false,
      }));
      return;
    }

    // Prevent sending empty messages
    if (!content.trim() && (!attachments || attachments.length === 0)) {
      return;
    }

    // Prevent sending while already processing
    if (isTyping) return;

    // Clear previous errors
    clearError();
    setPendingRetry(null);

    const userMessage: Message = {
      id: generateId(),
      content,
      role: 'user',
      timestamp: new Date(),
      attachments: attachments?.map(file => ({
        id: generateId(),
        name: file.name,
        type: file.type,
        url: URL.createObjectURL(file),
      })),
    };

    // Store pending message for potential retry
    setPendingRetry({ content, attachments });

    // Update session with user message and title if first message
    setSessions(prev => prev.map(session => {
      if (session.id === activeSessionId) {
        const isFirstMessage = session.messages.length === 0;
        const titleMaxLen = appConfig.session.titleMaxLength;
        return {
          ...session,
          title: isFirstMessage 
            ? content.substring(0, titleMaxLen) + (content.length > titleMaxLen ? '...' : '') 
            : session.title,
          messages: [...session.messages, userMessage],
          updatedAt: new Date(),
        };
      }
      return session;
    }));

    // Simulate AI response with typing effect
    if (appConfig.features.enableTypingIndicator) {
      setIsTyping(true);
    }

    try {
      // Simulate network delay with timeout handling
      const timeoutMs = appConfig.errorHandling.responseTimeoutMs;
      
      await Promise.race([
        new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000)),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Response timeout')), timeoutMs)
        ),
      ]);

      // Simulate random failure for demo (10% chance)
      if (Math.random() < 0.1) {
        throw new Error('AI response generation failed');
      }

      const aiResponse = sampleResponses[Math.floor(Math.random() * sampleResponses.length)];
      
      const aiMessage: Message = {
        id: generateId(),
        content: '',
        role: 'assistant',
        timestamp: new Date(),
        isStreaming: true,
      };

      // Add empty AI message that will stream
      setSessions(prev => prev.map(session => {
        if (session.id === activeSessionId) {
          return {
            ...session,
            messages: [...session.messages, aiMessage],
            updatedAt: new Date(),
          };
        }
        return session;
      }));

      setIsTyping(false);
      retryCountRef.current = 0; // Reset retry count on success
      setPendingRetry(null);

      // Simulate streaming effect
      let currentIndex = 0;
      const streamInterval = setInterval(() => {
        currentIndex += Math.floor(Math.random() * 3) + 1;
        
        if (currentIndex >= aiResponse.length) {
          currentIndex = aiResponse.length;
          clearInterval(streamInterval);
        }

        setSessions(prev => prev.map(session => {
          if (session.id === activeSessionId) {
            return {
              ...session,
              messages: session.messages.map(msg => 
                msg.id === aiMessage.id 
                  ? { 
                      ...msg, 
                      content: aiResponse.substring(0, currentIndex),
                      isStreaming: currentIndex < aiResponse.length 
                    }
                  : msg
              ),
            };
          }
          return session;
        }));
      }, 20);

    } catch (err) {
      setIsTyping(false);
      
      const appError = handleError(err, 'AI Response');
      setError(appError);

      // Add error message to chat as AI response
      const errorMessage: Message = {
        id: generateId(),
        content: appError.message,
        role: 'assistant',
        timestamp: new Date(),
        isError: true,
      };

      setSessions(prev => prev.map(session => {
        if (session.id === activeSessionId) {
          return {
            ...session,
            messages: [...session.messages, errorMessage],
            updatedAt: new Date(),
          };
        }
        return session;
      }));
    }
  }, [activeSessionId, isValidUser, isTyping, clearError]);

  const retryLastMessage = useCallback(() => {
    if (!pendingRetry) return;
    
    if (retryCountRef.current >= appConfig.errorHandling.maxRetryCount) {
      setError(createError(ErrorCategory.AI_RESPONSE, {
        customMessage: 'Maximum retry attempts reached. Please try again later.',
        retryable: false,
      }));
      return;
    }

    retryCountRef.current += 1;

    // Remove the error message before retrying
    setSessions(prev => prev.map(session => {
      if (session.id === activeSessionId) {
        // Remove last message if it's an error
        const messages = [...session.messages];
        if (messages.length > 0 && messages[messages.length - 1].isError) {
          messages.pop();
        }
        // Also remove the user message that will be re-sent
        if (messages.length > 0 && messages[messages.length - 1].role === 'user') {
          messages.pop();
        }
        return { ...session, messages };
      }
      return session;
    }));

    clearError();
    
    // Delay retry slightly
    setTimeout(() => {
      sendMessage(pendingRetry.content, pendingRetry.attachments);
    }, appConfig.errorHandling.retryDelayMs);
  }, [pendingRetry, activeSessionId, clearError, sendMessage]);

  const deleteSession = useCallback((sessionId: string) => {
    if (operationInProgressRef.current) return;
    
    // Prevent deleting the last session
    if (sessions.length <= 1) {
      setError(createError(ErrorCategory.SESSION, {
        customMessage: 'Cannot delete the last session.',
        retryable: false,
      }));
      return;
    }

    operationInProgressRef.current = true;
    try {
      const sessionIndex = sessions.findIndex(s => s.id === sessionId);
      if (sessionIndex === -1) return;

      // If deleting the active session, switch to another one
      if (sessionId === activeSessionId) {
        // Prefer the next session, or the previous if at the end
        const nextSession = sessions[sessionIndex + 1] || sessions[sessionIndex - 1];
        if (nextSession) {
          setActiveSessionId(nextSession.id);
        }
      }

      setSessions(prev => prev.filter(s => s.id !== sessionId));
      clearError();
    } finally {
      operationInProgressRef.current = false;
    }
  }, [sessions, activeSessionId, clearError]);

  return {
    sessions,
    activeSession,
    activeSessionId,
    isTyping,
    isValidUser,
    userId,
    error,
    pendingRetry,
    createSession,
    selectSession,
    deleteSession,
    sendMessage,
    clearError,
    retryLastMessage,
  };
}
