import { Plus, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { ChatSession } from '@/types/chat';
import { cn } from '@/lib/utils';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
}

export function Sidebar({ sessions, activeSessionId, onNewChat, onSelectSession }: SidebarProps) {
  return (
    <aside className="fixed top-14 left-0 bottom-0 w-64 bg-sidebar border-r border-sidebar-border shadow-sidebar z-40">
      <div className="flex flex-col h-full">
        {/* New Chat Button */}
        <div className="p-3">
          <Button 
            onClick={onNewChat}
            className="w-full justify-start gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
        </div>

        {/* Session List */}
        <ScrollArea className="flex-1 px-3">
          <div className="space-y-1 pb-4">
            {sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-colors",
                  "text-sm font-medium truncate",
                  session.id === activeSessionId
                    ? "bg-primary/10 text-primary"
                    : "text-sidebar-foreground hover:bg-secondary"
                )}
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">
                  {session.messages.length > 0 ? session.title : 'New Chat'}
                </span>
              </button>
            ))}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-3 border-t border-sidebar-border">
          <div className="text-xs text-muted-foreground text-center">
            Powered by AU Bank IT
          </div>
        </div>
      </div>
    </aside>
  );
}
