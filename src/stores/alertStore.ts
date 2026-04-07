import { create } from 'zustand';

interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info' | 'success';
  message: string;
  read: boolean;
  createdAt: Date;
  action?: () => void;
}

interface AlertStore {
  alerts: Alert[];
  unreadCount: number;
  addAlert: (alert: Omit<Alert, 'read' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  dismissAlert: (id: string) => void;
  clearAlerts: () => void;
}

export const useAlertStore = create<AlertStore>((set: (partial: Partial<AlertStore> | ((state: AlertStore) => Partial<AlertStore>)) => void) => ({
  alerts: [],
  unreadCount: 0,
  
  addAlert: (alert: Omit<Alert, 'read' | 'createdAt'>) => set((state: AlertStore) => {
    const newAlert: Alert = {
      ...alert,
      read: false,
      createdAt: new Date(),
    };
    return {
      alerts: [newAlert, ...state.alerts].slice(0, 50),
      unreadCount: state.unreadCount + 1
    };
  }),
  
  markAsRead: (id: string) => set((state: AlertStore) => {
    const alert = state.alerts.find((a: Alert) => a.id === id);
    const wasUnread = alert && !alert.read;
    return {
      alerts: state.alerts.map((a: Alert) => 
        a.id === id ? { ...a, read: true } : a
      ),
      unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount
    };
  }),
  
  markAllAsRead: () => set((state: AlertStore) => ({
    alerts: state.alerts.map((a: Alert) => ({ ...a, read: true })),
    unreadCount: 0
  })),
  
  dismissAlert: (id: string) => set((state: AlertStore) => {
    const alert = state.alerts.find((a: Alert) => a.id === id);
    const wasUnread = alert && !alert.read;
    return {
      alerts: state.alerts.filter((a: Alert) => a.id !== id),
      unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount
    };
  }),
  
  clearAlerts: () => set({ alerts: [], unreadCount: 0 })
}));