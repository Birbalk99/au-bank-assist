import { Building2, Settings } from 'lucide-react';
import type { ChatSession } from '@/types/chat';

interface NavbarProps {
  activeSession: ChatSession | null;
}

export function Navbar({ activeSession }: NavbarProps) {
  // Generate session identifier - use session ID prefix or "New Chat"
  const getSessionDisplayName = () => {
    if (!activeSession) return null;
    if (activeSession.messages.length === 0) return 'New Chat';
    // Show session title without the full query text
    return `Session ${activeSession.id.substring(0, 8).toUpperCase()}`;
  };

  const sessionName = getSessionDisplayName();

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-navbar border-b border-navbar-border shadow-navbar z-50">
      <div className="flex items-center justify-between h-full px-4">
        {/* Left section - Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 bg-primary rounded-lg">
            <Building2 className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground leading-tight">
              AU Bank
            </span>
            <span className="text-xs text-muted-foreground leading-tight">
              IT Help Desk AI
            </span>
          </div>
        </div>

        {/* Center section - Session identifier only */}
        <div className="hidden md:flex items-center">
          {sessionName && (
            <span className="text-sm font-medium text-muted-foreground">
              {sessionName}
            </span>
          )}
        </div>

        {/* Right section - Settings */}
        <div className="flex items-center gap-2">
          <button 
            className="flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
