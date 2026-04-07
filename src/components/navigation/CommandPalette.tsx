import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, DocumentIcon, UsersIcon, AcademicCapIcon } from '@heroicons/react/24/outline';

interface Command {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string[];
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  commands?: Command[];
  onSearch?: (query: string) => void;
}

const defaultCommands: Command[] = [
  {
    id: 'dashboard',
    label: 'Go to Dashboard',
    description: 'View main overview',
    icon: <DocumentIcon className="w-5 h-5" />,
    shortcut: ['⌘', 'D'],
    action: () => (window.location.href = '/'),
  },
  {
    id: 'students',
    label: 'Search Students',
    description: 'Find student by name or ID',
    icon: <UsersIcon className="w-5 h-5" />,
    shortcut: ['⌘', 'S'],
    action: () => console.log('Search students'),
  },
  {
    id: 'classes',
    label: 'Browse Classes',
    description: 'View all classes',
    icon: <AcademicCapIcon className="w-5 h-5" />,
    shortcut: ['⌘', 'C'],
    action: () => (window.location.href = '/classes'),
  },
];

export const CommandPalette = ({ open, onClose, commands = defaultCommands, onSearch }: CommandPaletteProps) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredCommands = commands.filter(
    cmd =>
      cmd.label.toLowerCase().includes(query.toLowerCase()) ||
      cmd.description?.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onClose();
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      }
      if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
        onClose();
      }
    };

    if (open) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, filteredCommands, selectedIndex, onClose]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    onSearch?.(query);
  }, [query, onSearch]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: -20 }}
          transition={{ type: 'spring', damping: 25 }}
          className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className="bg-background rounded-xl shadow-2xl border border-border overflow-hidden">
            {/* Search Input */}
            <div className="p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <MagnifyingGlassIcon className="w-5 h-5 text-text-secondary" />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search commands, students, classes..."
                  className="flex-1 bg-transparent outline-none text-text-primary placeholder:text-text-secondary"
                  autoFocus
                />
                <kbd className="px-2 py-1 text-xs bg-surface-1 rounded text-text-secondary">ESC</kbd>
              </div>
            </div>

            {/* Results */}
            <div className="max-h-96 overflow-y-auto">
              {filteredCommands.length === 0 ? (
                <div className="p-8 text-center text-text-secondary">No results found</div>
              ) : (
                <div className="p-2">
                  {filteredCommands.map((cmd, idx) => (
                    <button
                      key={cmd.id}
                      onClick={() => {
                        cmd.action();
                        onClose();
                      }}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                        idx === selectedIndex ? 'bg-surface-1' : 'hover:bg-surface-1/50'
                      }`}
                      onMouseEnter={() => setSelectedIndex(idx)}
                    >
                      <div className="text-text-secondary">{cmd.icon}</div>
                      <div className="flex-1 text-left">
                        <div className="font-medium text-text-primary">{cmd.label}</div>
                        {cmd.description && (
                          <div className="text-sm text-text-secondary">{cmd.description}</div>
                        )}
                      </div>
                      {cmd.shortcut && (
                        <div className="flex gap-1">
                          {cmd.shortcut.map((key, i) => (
                            <kbd key={i} className="px-2 py-1 text-xs bg-surface-1 rounded text-text-secondary">
                              {key}
                            </kbd>
                          ))}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};