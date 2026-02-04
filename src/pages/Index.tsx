import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { ChatContainer } from '@/components/chat/ChatContainer';
import { useChatStore } from '@/hooks/useChatStore';

const Index = () => {
  const {
    sessions,
    activeSession,
    activeSessionId,
    isTyping,
    createSession,
    selectSession,
    sendMessage,
  } = useChatStore();

  return (
    <div className="min-h-screen bg-surface-sunken">
      {/* Navbar - Fixed top */}
      <Navbar activeSession={activeSession} />

      {/* Sidebar - Fixed left */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onNewChat={createSession}
        onSelectSession={selectSession}
      />

      {/* Main Content - Offset for navbar and sidebar */}
      <main className="pl-64 pt-14 h-screen">
        <div className="h-full bg-background">
          <ChatContainer
            session={activeSession}
            isTyping={isTyping}
            onSendMessage={sendMessage}
          />
        </div>
      </main>
    </div>
  );
};

export default Index;
