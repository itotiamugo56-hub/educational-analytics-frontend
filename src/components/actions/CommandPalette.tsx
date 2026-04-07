import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, CommandLineIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

interface Command {
  id: string;
  category: 'navigation' | 'actions' | 'reports' | 'settings';
  label: string;
  shortcut?: string;
  action: () => void;
  keywords: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: Command[];
}

export const CommandPalette = ({ isOpen, onClose, commands }: CommandPaletteProps) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredCommands = useMemo(() => {
    if (!search) return commands;
    const lowerSearch = search.toLowerCase();
    return commands.filter(cmd => 
      cmd.label.toLowerCase().includes(lowerSearch) ||
      cmd.keywords.some(k => k.toLowerCase().includes(lowerSearch))
    );
  }, [commands, search]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: -20 }}
          className="w-full max-w-2xl bg-surface-1 rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Input */}
          <div className="flex items-center gap-3 p-4 border-b border-border">
            <MagnifyingGlassIcon className="w-5 h-5 text-text-secondary" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent outline-none text-text-primary placeholder-text-secondary"
              autoFocus
            />
            <kbd className="text-xs px-2 py-1 rounded bg-surface-2 text-text-secondary">ESC</kbd>
          </div>
          
          {/* Commands List */}
          <div className="max-h-96 overflow-y-auto p-2">
            {filteredCommands.length === 0 ? (
              <div className="text-center py-8 text-text-secondary">
                No commands found
              </div>
            ) : (
              <div className="space-y-1">
                {Object.entries(
                  filteredCommands.reduce((acc, cmd) => {
                    if (!acc[cmd.category]) acc[cmd.category] = [];
                    acc[cmd.category].push(cmd);
                    return acc;
                  }, {} as Record<string, Command[]>)
                ).map(([category, cmds]) => (
                  <div key={category}>
                    <div className="px-3 py-2 text-xs font-medium text-text-secondary uppercase tracking-wider">
                      {category}
                    </div>
                    {cmds.map((cmd, idx) => {
                      const globalIdx = filteredCommands.findIndex(c => c.id === cmd.id);
                      const isSelected = globalIdx === selectedIndex;
                      
                      return (
                        <button
                          key={cmd.id}
                          onClick={() => {
                            cmd.action();
                            onClose();
                          }}
                          className={`
                            w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors
                            ${isSelected ? 'bg-primary/10' : 'hover:bg-surface-2'}
                          `}
                        >
                          <span className="text-sm">{cmd.label}</span>
                          {cmd.shortcut && (
                            <kbd className="text-xs px-2 py-0.5 rounded bg-surface-2 text-text-secondary">
                              {cmd.shortcut}
                            </kbd>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="p-3 border-t border-border text-xs text-text-secondary flex justify-between">
            <span>Navigate with ↑ ↓</span>
            <span>↵ to select</span>
            <span>ESC to close</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};