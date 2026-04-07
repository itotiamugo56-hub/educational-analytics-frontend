// src/layouts/DashboardLayout/index.tsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { AwarenessZone } from './AwarenessZone';
import { ActionZone } from './ActionZone';
import { ExplorationZone } from './ExplorationZone';
import { DeepZone } from './DeepZone';
import { CommandPalette } from '../../components/actions/CommandPalette';
import { useDashboardData } from '../../hooks/useDashboardData';
import { usePersonalization } from '../../hooks/usePersonalization';
import { useDashboardState } from '../../hooks/useDashboardState';
import { Skeleton } from '../../components/ui/primitives/Skeleton';

export const DashboardLayout = () => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const { data, isLoading, error, refetch } = useDashboardData();
  const { personalization, updatePreference } = usePersonalization();
  const { savedState, restoreState, saveState } = useDashboardState();
  
  const [expandedCards, setExpandedCards] = useState<string[]>(savedState?.expandedCards || []);
  const [activeZone, setActiveZone] = useState<'exploration' | 'deep'>(savedState?.activeZone || 'exploration');
  const isInitialMount = useRef(true);

  // Restore saved state on mount only once
  useEffect(() => {
    restoreState();
  }, []); // Empty dependency array - run once on mount

  // Update local state when savedState changes from restore
  useEffect(() => {
    if (savedState && isInitialMount.current) {
      setExpandedCards(savedState.expandedCards);
      setActiveZone(savedState.activeZone);
      isInitialMount.current = false;
    }
  }, [savedState]);

  // Save state on unmount only
  useEffect(() => {
    return () => {
      saveState({
        expandedCards,
        activeZone,
        scrollPosition: window.scrollY,
      });
    };
  }, [expandedCards, activeZone]); // Only re-run when these change

  // Keyboard shortcut for command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={refetch} />;

  const handleExpandCard = (id: string) => {
    setExpandedCards(prev => 
      prev.includes(id) ? prev.filter((c: string) => c !== id) : [...prev, id]
    );
  };

  const handleCardClick = (id: string) => {
    setActiveZone('deep');
  };

  // Transform commands to match CommandPalette expected format
  const transformedCommands = (data?.commands || []).map((cmd: any) => ({
    id: cmd.id,
    category: cmd.category,
    label: cmd.label,
    shortcut: cmd.shortcut,
    action: cmd.action,
    keywords: cmd.keywords,
  }));

  // Ensure data has default values to prevent undefined errors
  const safeData = data || {
    user: { name: 'User', email: '', role: 'headteacher' },
    metrics: [],
    alerts: [],
    actions: [],
    insights: [],
    recent: [],
    commands: []
  };

  return (
    <div className="dashboard min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar personalization={personalization} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        <TopBar 
          onCommandPalette={() => setIsCommandPaletteOpen(true)}
          user={safeData.user}
        />
        
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-350 mx-auto px-6 py-6">
            {/* Awareness Zone - Always visible */}
            <AwarenessZone 
              metrics={safeData.metrics as any[]}
              alerts={safeData.alerts as any[]}
              role={safeData.user.role}
            />
            
            {/* Action Zone - Context-aware */}
            <ActionZone 
              actions={safeData.actions}
              role={safeData.user.role}
              recentActions={personalization.frequentActions}
            />
            
            {/* Exploration Zone - Main content */}
            <AnimatePresence mode="wait">
              {activeZone === 'exploration' && (
                <motion.div
                  key="exploration"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <ExplorationZone 
                    insights={safeData.insights}
                    recent={safeData.recent}
                    expandedCards={expandedCards}
                    onExpandCard={handleExpandCard}
                    onCardClick={handleCardClick}
                  />
                </motion.div>
              )}
              
              {activeZone === 'deep' && (
                <motion.div
                  key="deep"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <DeepZone 
                    onBack={() => setActiveZone('exploration')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
      
      {/* Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        commands={transformedCommands}
      />
    </div>
  );
};

// Skeleton Component
const DashboardSkeleton = () => (
  <div className="dashboard min-h-screen bg-background">
    <div className="w-64 border-r border-border p-4">
      <Skeleton height="40px" className="mb-8" />
      <div className="space-y-4">
        <Skeleton height="32px" />
        <Skeleton height="32px" />
        <Skeleton height="32px" />
      </div>
    </div>
    <div className="flex-1 p-6">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Skeleton height="100px" />
        <Skeleton height="100px" />
        <Skeleton height="100px" />
        <Skeleton height="100px" />
      </div>
      <Skeleton height="60px" className="mb-6" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton height="300px" />
        <Skeleton height="300px" />
      </div>
    </div>
  </div>
);

// Error Component
const DashboardError = ({ error, onRetry }: { error: any; onRetry: () => void }) => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center max-w-md p-8">
      <div className="text-5xl mb-4">⚠️</div>
      <h2 className="text-xl font-semibold mb-2">Unable to load dashboard</h2>
      <p className="text-text-secondary mb-6">{error?.message || 'Please check your connection'}</p>
      <button 
        onClick={onRetry}
        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
      >
        Try Again
      </button>
    </div>
  </div>
);