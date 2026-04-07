import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DashboardState {
  // Layout
  sidebarCollapsed: boolean;
  activeZone: 'exploration' | 'deep';
  expandedCards: string[];
  
  // Preferences
  defaultView: 'grid' | 'list';
  showQuickStats: boolean;
  showRecentAlerts: boolean;
  
  // User behavior
  frequentActions: string[];
  lastVisited: Record<string, string>;
  
  // Actions
  setSidebarCollapsed: (collapsed: boolean) => void;
  setActiveZone: (zone: 'exploration' | 'deep') => void;
  toggleExpandedCard: (cardId: string) => void;
  setDefaultView: (view: 'grid' | 'list') => void;
  trackAction: (actionId: string) => void;
  trackVisit: (path: string) => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      activeZone: 'exploration',
      expandedCards: [],
      defaultView: 'grid',
      showQuickStats: true,
      showRecentAlerts: true,
      frequentActions: [],
      lastVisited: {},
      
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      
      setActiveZone: (zone) => set({ activeZone: zone }),
      
      toggleExpandedCard: (cardId) => set((state) => ({
        expandedCards: state.expandedCards.includes(cardId)
          ? state.expandedCards.filter(id => id !== cardId)
          : [...state.expandedCards, cardId]
      })),
      
      setDefaultView: (view) => set({ defaultView: view }),
      
      trackAction: (actionId) => set((state) => {
        const newActions = [actionId, ...state.frequentActions.filter(a => a !== actionId)].slice(0, 10);
        return { frequentActions: newActions };
      }),
      
      trackVisit: (path) => set((state) => ({
        lastVisited: { ...state.lastVisited, [path]: new Date().toISOString() }
      })),
    }),
    {
      name: 'dashboard-storage',
    }
  )
);