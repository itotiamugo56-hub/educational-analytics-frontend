// src/hooks/useDashboardState.ts
import { useState, useEffect, useRef } from 'react';

interface SavedState {
  expandedCards: string[];
  activeZone: 'exploration' | 'deep';
  scrollPosition: number;
}

export const useDashboardState = () => {
  const [savedState, setSavedState] = useState<SavedState | null>(null);
  const isRestoring = useRef(false);
  const isSaving = useRef(false);

  const restoreState = () => {
    if (isRestoring.current) return;
    isRestoring.current = true;
    
    try {
      const stored = localStorage.getItem('dashboard_state');
      if (stored) {
        const parsed = JSON.parse(stored);
        setSavedState(parsed);
        // Restore scroll position
        setTimeout(() => {
          window.scrollTo(0, parsed.scrollPosition || 0);
        }, 100);
      }
    } catch (e) {
      console.error('Failed to restore dashboard state', e);
    } finally {
      isRestoring.current = false;
    }
  };

  const saveState = (state: SavedState) => {
    if (isSaving.current) return;
    isSaving.current = true;
    
    try {
      localStorage.setItem('dashboard_state', JSON.stringify(state));
      setSavedState(state);
    } catch (e) {
      console.error('Failed to save dashboard state', e);
    } finally {
      isSaving.current = false;
    }
  };

  return { savedState, restoreState, saveState };
};