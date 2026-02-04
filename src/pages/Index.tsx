import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar, SidebarExpandButton } from '@/components/layout/Sidebar';
import { ChatContainer } from '@/components/chat/ChatContainer';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useChatStore } from '@/hooks/useChatStore';
import { cn } from '@/lib/utils';
import { appConfig } from '@/config/app';

const Index = () => {
  const {
    sessions,
    activeSession,
    activeSessionId,
    isTyping,
    isValidUser,
    error,
    pendingRetry,
    createSession,
    selectSession,
    deleteSession,
    sendMessage,
    clearError,
    retryLastMessage,
  } = useChatStore();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => setIsSidebarCollapsed(prev => !prev);

  // Block usage if no valid user
  if (!isValidUser) {
    return (
      <div className="min-h-screen bg-surface-sunken flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-xl font-semibold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground">Valid user authentication required.</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-surface-sunken">
        {/* Navbar - Fixed top */}
        <Navbar activeSession={activeSession} />

        {/* Sidebar - Fixed left */}
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          isCollapsed={isSidebarCollapsed}
          onNewChat={createSession}
          onSelectSession={selectSession}
          onDeleteSession={deleteSession}
          onToggleCollapse={toggleSidebar}
        />

        {/* Expand button when sidebar is collapsed */}
        {isSidebarCollapsed && (
          <SidebarExpandButton onClick={toggleSidebar} />
        )}

        {/* Main Content - Offset for navbar and sidebar */}
        <main 
          className={cn(
            "pt-14 h-screen transition-all duration-300",
            isSidebarCollapsed ? "pl-0" : "pl-64"
          )}
        >
          <ErrorBoundary>
            <div className="h-full bg-background">
              <ChatContainer
                session={activeSession}
                isTyping={isTyping}
                error={error}
                onSendMessage={sendMessage}
                onClearError={clearError}
                onRetry={retryLastMessage}
                canRetry={!!pendingRetry}
              />
            </div>
          </ErrorBoundary>
        </main>
      </div>
    </ErrorBoundary>
  );
};

export default Index;
