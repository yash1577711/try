// src/hooks/useNotifications.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { notificationApi, Notification, NotificationStats, GetNotificationsParams } from '@/api/notificationApi';

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  stats: NotificationStats | null;
  hasMore: boolean;
  currentPage: number;
  // Actions
  markAsRead: (notificationId: string) => Promise<void>;
  markAsUnread: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  deleteReadNotifications: () => Promise<void>;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  // Real-time updates
  addNotification: (notification: Notification) => void;
  updateNotification: (notificationId: string, updates: Partial<Notification>) => void;
  removeNotification: (notificationId: string) => void;
}

export const useNotifications = (params: GetNotificationsParams = {}): UseNotificationsReturn => {
  const { isAuthenticated } = useSelector((state: any) => state.auth);
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isInitializedRef = useRef(false);

  // Load notifications
  const loadNotifications = useCallback(async (page: number = 1, append: boolean = false) => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await notificationApi.getNotifications({
        ...params,
        page,
        limit: 20
      });
      
      if (append) {
        setNotifications(prev => [...prev, ...response.notifications]);
      } else {
        setNotifications(response.notifications);
      }
      
      setUnreadCount(response.unreadCount);
      setHasMore(response.notifications.length === 20);
      setCurrentPage(page);
      
    } catch (err: any) {
      setError(err.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, params]);

  // Load unread count only
  const loadUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await notificationApi.getUnreadCount();
      setUnreadCount(response.unreadCount);
    } catch (err) {
    }
  }, [isAuthenticated]);

  // Load notification stats
  const loadStats = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const statsData = await notificationApi.getNotificationStats(30);
      setStats(statsData);
    } catch (err) {
    }
  }, [isAuthenticated]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await notificationApi.markAsRead(notificationId);
      
      setNotifications(prev => 
        prev.map(notification => 
          notification._id === notificationId 
            ? { ...notification, isRead: true, readAt: new Date().toISOString() }
            : notification
        )
      );
      
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err: any) {
      setError(err.message || 'Failed to mark notification as read');
      throw err;
    }
  }, []);

  // Mark notification as unread
  const markAsUnread = useCallback(async (notificationId: string) => {
    try {
      await notificationApi.markAsUnread(notificationId);
      
      setNotifications(prev => 
        prev.map(notification => 
          notification._id === notificationId 
            ? { ...notification, isRead: false, readAt: undefined }
            : notification
        )
      );
      
      setUnreadCount(prev => prev + 1);
    } catch (err: any) {
      setError(err.message || 'Failed to mark notification as unread');
      throw err;
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    try {
      await notificationApi.markAllAsRead();
      
      setNotifications(prev => 
        prev.map(notification => ({ 
          ...notification, 
          isRead: true, 
          readAt: new Date().toISOString() 
        }))
      );
      
      setUnreadCount(0);
    } catch (err: any) {
      setError(err.message || 'Failed to mark all notifications as read');
      throw err;
    }
  }, []);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await notificationApi.deleteNotification(notificationId);
      
      setNotifications(prev => {
        const notification = prev.find(n => n._id === notificationId);
        const wasUnread = notification && !notification.isRead;
        
        if (wasUnread) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
        
        return prev.filter(n => n._id !== notificationId);
      });
    } catch (err: any) {
      setError(err.message || 'Failed to delete notification');
      throw err;
    }
  }, []);

  // Delete all read notifications
  const deleteReadNotifications = useCallback(async () => {
    try {
      await notificationApi.deleteReadNotifications();
      
      setNotifications(prev => prev.filter(notification => !notification.isRead));
    } catch (err: any) {
      setError(err.message || 'Failed to delete read notifications');
      throw err;
    }
  }, []);

  // Load more notifications
  const loadMore = useCallback(async () => {
    if (!hasMore || loading) return;
    await loadNotifications(currentPage + 1, true);
  }, [hasMore, loading, currentPage, loadNotifications]);

  // Refresh notifications
  const refresh = useCallback(async () => {
    await loadNotifications(1, false);
    await loadStats();
  }, [loadNotifications, loadStats]);

  // Real-time notification management
  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);
    if (!notification.isRead) {
      setUnreadCount(prev => prev + 1);
    }
  }, []);

  const updateNotification = useCallback((notificationId: string, updates: Partial<Notification>) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification._id === notificationId 
          ? { ...notification, ...updates }
          : notification
      )
    );
  }, []);

  const removeNotification = useCallback((notificationId: string) => {
    setNotifications(prev => {
      const notification = prev.find(n => n._id === notificationId);
      const wasUnread = notification && !notification.isRead;
      
      if (wasUnread) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      return prev.filter(n => n._id !== notificationId);
    });
  }, []);

  // Setup polling for real-time updates
  const setupPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }
    
    // Poll for unread count every 30 seconds
    pollingIntervalRef.current = setInterval(() => {
      loadUnreadCount();
    }, 30000);
  }, [loadUnreadCount]);

  const clearPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  // Initialize notifications
  useEffect(() => {
    if (isAuthenticated && !isInitializedRef.current) {
      isInitializedRef.current = true;
      loadNotifications(1, false);
      loadStats();
      setupPolling();
    } else if (!isAuthenticated) {
      isInitializedRef.current = false;
      setNotifications([]);
      setUnreadCount(0);
      setStats(null);
      clearPolling();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearPolling();
    };
  }, [clearPolling]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    stats,
    hasMore,
    currentPage,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    deleteNotification,
    deleteReadNotifications,
    loadMore,
    refresh,
    addNotification,
    updateNotification,
    removeNotification
  };
};
