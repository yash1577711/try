import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import chatApi from '../api/chatApi';

export const useChatNotifications = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated } = useSelector(state => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      loadUnreadCount();
      
      // Refresh unread count every 30 seconds
      const interval = setInterval(loadUnreadCount, 30000);
      
      return () => clearInterval(interval);
    } else {
      setUnreadCount(0);
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const loadUnreadCount = async () => {
    try {
      const response = await chatApi.getUnreadCount();
      setUnreadCount(response.data.data.unreadCount || 0);
    } catch (error) {
      setUnreadCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  return { unreadCount, isLoading, refreshUnreadCount: loadUnreadCount };
};
