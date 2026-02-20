// src/api/notificationApi.ts
import apiClient from './apiClient';

export interface Notification {
  _id: string;
  user: string;
  type: string;
  title: string;
  message: string;
  data?: {
    bookingId?: string;
    messageId?: string;
    paymentId?: string;
    reviewId?: string;
    professionalId?: string;
    clientId?: string;
    amount?: number;
    url?: string;
    metadata?: any;
  };
  isRead: boolean;
  readAt?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  source: 'system' | 'user' | 'booking' | 'payment' | 'message' | 'review';
  actions?: Array<{
    label: string;
    action: string;
    url?: string;
    style?: 'primary' | 'secondary' | 'danger';
  }>;
  groupKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<string, { total: number; unread: number }>;
  period: string;
}

export interface NotificationTypes {
  [key: string]: {
    name: string;
    description: string;
    icon: string;
    priority: string;
  };
}

export interface GetNotificationsParams {
  page?: number;
  limit?: number;
  type?: string;
  isRead?: boolean;
  priority?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface NotificationResponse {
  notifications: Notification[];
  unreadCount: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

class NotificationApi {
  /**
   * Get all notifications for the authenticated user
   */
  async getNotifications(params: GetNotificationsParams = {}): Promise<NotificationResponse> {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.type) queryParams.append('type', params.type);
    if (params.isRead !== undefined) queryParams.append('isRead', params.isRead.toString());
    if (params.priority) queryParams.append('priority', params.priority);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const response = await apiClient.get(`/notifications?${queryParams.toString()}`);
    return response.data.data;
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(): Promise<{ unreadCount: number }> {
    const response = await apiClient.get('/notifications/unread-count');
    return response.data.data;
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId: string): Promise<Notification> {
    const response = await apiClient.put(`/notifications/${notificationId}/read`);
    return response.data.data;
  }

  /**
   * Mark a notification as unread
   */
  async markAsUnread(notificationId: string): Promise<Notification> {
    const response = await apiClient.put(`/notifications/${notificationId}/unread`);
    return response.data.data;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<{ modifiedCount: number; unreadCount: number }> {
    const response = await apiClient.put('/notifications/mark-all-read');
    return response.data.data;
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    await apiClient.delete(`/notifications/${notificationId}`);
  }

  /**
   * Delete all read notifications
   */
  async deleteReadNotifications(): Promise<{ deletedCount: number }> {
    const response = await apiClient.delete('/notifications/delete-read');
    return response.data.data;
  }

  /**
   * Get notification statistics
   */
  async getNotificationStats(days: number = 30): Promise<NotificationStats> {
    const response = await apiClient.get(`/notifications/stats?days=${days}`);
    return response.data.data;
  }

  /**
   * Get notification types and their descriptions
   */
  async getNotificationTypes(): Promise<NotificationTypes> {
    const response = await apiClient.get('/notifications/types');
    return response.data.data;
  }

  /**
   * Update notification preferences (placeholder for future implementation)
   */
  async updateNotificationPreferences(preferences: any): Promise<any> {
    const response = await apiClient.put('/notifications/preferences', preferences);
    return response.data.data;
  }
}

export const notificationApi = new NotificationApi();
