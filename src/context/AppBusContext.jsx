import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../api/apiClient';
import { useAuth } from './AuthContext';

/**
 * Multi-Page Communication Bus:
 * Shares live badges (pending leaves, announcements), cross-page navigation context
 * (e.g. clicking "View Team" on DepartmentsPage filters EmployeesPage),
 * global search handoff, and real-time toast notifications across all routes.
 */
const AppBusContext = createContext(null);

export function AppBusProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [toasts, setToasts] = useState([]);
  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [crossPageMessage, setCrossPageMessage] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const syncGlobalBadges = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const summary = await api.get('/dashboard/summary');
      setPendingLeaveCount(summary.pendingLeaves || 0);
      setRecentAnnouncements(summary.recentAnnouncements || []);
    } catch {
      // silent background sync
    }
  }, [isAuthenticated]);

  const broadcastChange = useCallback((eventName, payload = null) => {
    setCrossPageMessage({ eventName, payload, ts: Date.now() });
    setRefreshTick((t) => t + 1);
    syncGlobalBadges();
  }, [syncGlobalBadges]);

  useEffect(() => {
    syncGlobalBadges();
  }, [syncGlobalBadges]);

  return (
    <AppBusContext.Provider
      value={{
        toasts,
        notify,
        dismissToast,
        pendingLeaveCount,
        recentAnnouncements,
        crossPageMessage,
        refreshTick,
        broadcastChange,
        syncGlobalBadges,
      }}
    >
      {children}
    </AppBusContext.Provider>
  );
}

export function useAppBus() {
  return useContext(AppBusContext);
}
