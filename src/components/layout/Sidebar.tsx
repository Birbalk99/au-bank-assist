import { useState } from 'react';
import { Plus, MessageSquare, PanelLeftClose, PanelLeft, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { ChatSession } from '@/types/chat';
import { cn } from '@/lib/utils';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  isCollapsed: boolean;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onToggleCollapse: () => void;
}

export function Sidebar({ 
  sessions, 
  activeSessionId, 
  isCollapsed,
  onNewChat, 
  onSelectSession,
  onDeleteSession,
  onToggleCollapse 
}: SidebarProps) {
  const [hoveredSessionId, setHoveredSessionId] = useState<string | null>(null);

  const handleDelete = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation(); // Prevent selecting the session
    onDeleteSession(sessionId);
  };

  return (
    <aside 
      className={cn(
        "fixed top-14 left-0 bottom-0 bg-sidebar border-r border-sidebar-border shadow-sidebar z-40 transition-all duration-300",
        isCollapsed ? "w-0 overflow-hidden" : "w-64"
      )}
    >
      <div className="flex flex-col h-full w-64">
        {/* Toggle & New Chat Button */}
        <div className="p-3 flex items-center gap-2">
          <Button 
            onClick={onNewChat}
            className="flex-1 justify-start gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="flex-shrink-0 text-sidebar-foreground hover:bg-secondary"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </Button>
        </div>

        {/* Session List */}
        <ScrollArea className="flex-1 px-3">
          <div className="space-y-1 pb-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="relative group"
                onMouseEnter={() => setHoveredSessionId(session.id)}
                onMouseLeave={() => setHoveredSessionId(null)}
              >
                <button
                  onClick={() => onSelectSession(session.id)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-colors",
                    "text-sm font-medium",
                    session.id === activeSessionId
                      ? "bg-primary/10 text-primary"
                      : "text-sidebar-foreground hover:bg-secondary"
                  )}
                >
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className={cn(
                    "truncate flex-1",
                    hoveredSessionId === session.id && sessions.length > 1 ? "pr-6" : ""
                  )}>
                    {session.messages.length > 0 ? session.title : 'New Chat'}
                  </span>
                </button>
                
                {/* Delete button - shown on hover, only if more than 1 session */}
                {sessions.length > 1 && hoveredSessionId === session.id && (
                  <button
                    onClick={(e) => handleDelete(e, session.id)}
                    className={cn(
                      "absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md",
                      "text-muted-foreground hover:text-destructive hover:bg-destructive/10",
                      "transition-colors opacity-0 group-hover:opacity-100",
                      "focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring"
                    )}
                    aria-label={`Delete ${session.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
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

// Separate expand button for when sidebar is collapsed
export function SidebarExpandButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onClick}
      className="fixed top-16 left-2 z-50 bg-background border border-border shadow-sm hover:bg-secondary"
      aria-label="Expand sidebar"
    >
      <PanelLeft className="w-4 h-4" />
    </Button>
  );
}
