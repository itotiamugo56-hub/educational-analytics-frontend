import { useState } from 'react';
import { MagnifyingGlassIcon, BellIcon, CommandLineIcon, UserCircleIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { Badge } from '../../components/ui/primitives/Badge';
import { Avatar } from '../../components/ui/primitives/Avatar';
import { useAlertStore } from '../../stores/alertStore';

interface TopBarProps {
  onCommandPalette: () => void;
  user: {
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
}

export const TopBar = ({ onCommandPalette, user }: TopBarProps) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { unreadCount } = useAlertStore();

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Search / Command */}
        <div className="flex-1 max-w-md">
          <button
            onClick={onCommandPalette}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-xl bg-surface-1 hover:bg-surface-2 transition-colors text-text-secondary"
          >
            <CommandLineIcon className="w-4 h-4" />
            <span className="text-sm">Search or type a command...</span>
            <kbd className="ml-auto text-xs px-2 py-0.5 rounded bg-surface-2 text-text-secondary">⌘K</kbd>
          </button>
        </div>

        {/* Right: Actions + User */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-surface-1 transition-colors">
            <BellIcon className="w-5 h-5 text-text-secondary" />
            {unreadCount > 0 && (
              <Badge color="danger" size="sm" className="absolute -top-1 -right-1">
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 p-1 rounded-lg hover:bg-surface-1 transition-colors"
            >
              <Avatar 
                src={user.avatar} 
                fallback={user.name.charAt(0)} 
                size="md"
              />
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium">{user.name}</div>
                <div className="text-xs text-text-secondary">{user.role}</div>
              </div>
              <ChevronDownIcon className="w-4 h-4 text-text-secondary" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-surface-1 rounded-xl shadow-lg border border-border overflow-hidden z-50">
                <div className="p-3 border-b border-border">
                  <div className="font-medium">{user.name}</div>
                  <div className="text-xs text-text-secondary">{user.email}</div>
                </div>
                <div className="p-2">
                  <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-2 transition-colors text-sm">
                    Profile Settings
                  </button>
                  <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-2 transition-colors text-sm">
                    Theme Preferences
                  </button>
                  <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-2 transition-colors text-sm">
                    Help & Support
                  </button>
                  <hr className="my-2 border-border" />
                  <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-danger/10 transition-colors text-sm text-danger">
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};