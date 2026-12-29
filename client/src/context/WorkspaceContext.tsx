import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type {
  Category, Favourite, Notification, RecentViewItem, SupportTicket,
} from '../types';
import { useAuth } from './AuthContext';

interface WorkspaceValue {
  favourites: Favourite[];
  recentlyViewed: RecentViewItem[];
  notifications: Notification[];
  supportTickets: SupportTicket[];
  unreadCount: number;
  loading: boolean;
  isFavourite: (category: Category, itemId: string) => boolean;
  toggleFavourite: (item: Omit<Favourite, 'id' | 'createdAt'>) => Promise<boolean>;
  recordView: (category: Category, itemId: string) => void;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  refresh: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentViewItem[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setFavourites([]);
      setRecentlyViewed([]);
      setNotifications([]);
      setSupportTickets([]);
      return;
    }
    setLoading(true);
    try {
      const [fav, recent, notif, tickets] = await Promise.allSettled([
        api.get<Favourite[]>('dashboard/favourites'),
        api.get<RecentViewItem[]>('dashboard/recently-viewed'),
        api.get<Notification[]>('dashboard/notifications'),
        api.get<SupportTicket[]>('dashboard/support/tickets'),
      ]);
      if (fav.status === 'fulfilled') setFavourites(fav.value);
      if (recent.status === 'fulfilled') setRecentlyViewed(recent.value);
      if (notif.status === 'fulfilled') setNotifications(notif.value);
      if (tickets.status === 'fulfilled') setSupportTickets(tickets.value);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isFavourite = useCallback(
    (category: Category, itemId: string) => favourites.some((f) => f.category === category && f.itemId === itemId),
    [favourites],
  );

  const toggleFavourite = useCallback(async (item: Omit<Favourite, 'id' | 'createdAt'>) => {
    if (!user) throw new Error('Please sign in to save favourites.');
    const exists = favourites.some((f) => f.category === item.category && f.itemId === item.itemId);
    if (exists) {
      await api.delete(`dashboard/favourites/${item.category}/${encodeURIComponent(item.itemId)}`);
      setFavourites((prev) => prev.filter((f) => !(f.category === item.category && f.itemId === item.itemId)));
      return false;
    }
    const created = await api.post<Favourite>('dashboard/favourites', item);
    setFavourites((prev) => [created, ...prev]);
    return true;
  }, [favourites, user]);

  const recordView = useCallback((category: Category, itemId: string) => {
    if (!user) return;
    api.post('dashboard/recently-viewed', { category, itemId })
      .then(() => {
        api.get<RecentViewItem[]>('dashboard/recently-viewed').then(setRecentlyViewed).catch(() => {});
      })
      .catch(() => {});
  }, [user]);

  const markNotificationRead = useCallback(async (id: string) => {
    await api.patch(`dashboard/notifications/${encodeURIComponent(id)}/read`);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await api.patch('dashboard/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <WorkspaceContext.Provider value={{
      favourites, recentlyViewed, notifications, supportTickets, unreadCount, loading,
      isFavourite, toggleFavourite, recordView, markNotificationRead, markAllNotificationsRead, refresh,
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export const useWorkspace = () => {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
};
