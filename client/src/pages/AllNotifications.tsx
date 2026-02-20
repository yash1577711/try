// src/pages/AllNotifications.tsx
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useSelector } from 'react-redux';
import { useNotifications } from '@/hooks/useNotifications';
import { Button } from '@/components/ui/button';
import { colors } from '@/lib/colors';
import Loader from '@/components/Loader';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  Bell,
  Calendar,
  CreditCard,
  MessageCircle,
  Star,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Gift,
  Wallet,
  RefreshCw,
  Filter,
  Search,
  MoreVertical,
  Trash2,
  Eye,
  EyeOff,
  Check,
  X
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { formatDateInTimezone, getBrowserTimezone } from '@/utils/timeUtils';

const notificationIcons = {
  'booking_confirmed': Calendar,
  'booking_cancelled': XCircle,
  'booking_reminder': Bell,
  'payment_received': CreditCard,
  'payment_released': CreditCard,
  'new_message': MessageCircle,
  'review_received': Star,
  'professional_approved': CheckCircle,
  'professional_rejected': XCircle,
  'appointment_completed': CheckCircle,
  'no_show': AlertTriangle,
  'system_announcement': Bell,
  'promotion_available': Gift,
  'wallet_transaction': Wallet,
  'subscription_expired': AlertTriangle,
  'subscription_renewed': RefreshCw,
};

const notificationColors = {
  'booking_confirmed': 'text-green-600 bg-green-100',
  'booking_cancelled': 'text-red-600 bg-red-100',
  'booking_reminder': 'text-blue-600 bg-blue-100',
  'payment_received': 'text-green-600 bg-green-100',
  'payment_released': 'text-green-600 bg-green-100',
  'new_message': 'text-blue-600 bg-blue-100',
  'review_received': 'text-yellow-600 bg-yellow-100',
  'professional_approved': 'text-green-600 bg-green-100',
  'professional_rejected': 'text-red-600 bg-red-100',
  'appointment_completed': 'text-green-600 bg-green-100',
  'no_show': 'text-orange-600 bg-orange-100',
  'system_announcement': 'text-purple-600 bg-purple-100',
  'promotion_available': 'text-pink-600 bg-pink-100',
  'wallet_transaction': 'text-indigo-600 bg-indigo-100',
  'subscription_expired': 'text-red-600 bg-red-100',
  'subscription_renewed': 'text-green-600 bg-green-100',
};

export default function AllNotifications() {
  const { t } = useLanguage();
  const [, navigate] = useLocation();
  const { user } = useSelector((state: any) => state.auth);
  const {
    notifications,
    unreadCount,
    loading,
    error,
    stats,
    hasMore,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    deleteNotification,
    deleteReadNotifications,
    loadMore,
    refresh
  } = useNotifications({ limit: 20 });

  const isProfessionalView = user?.activeRole === 'professional';

  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);

  // Filter notifications based on current filters
  const filteredNotifications = (notifications || []).filter(notification => {
    const matchesFilter = filter === 'all' || 
      (filter === 'unread' && !notification.isRead) ||
      (filter === 'read' && notification.isRead);
    
    const matchesType = typeFilter === 'all' || notification.type === typeFilter;
    
    const matchesSearch = searchQuery === '' || 
      notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesType && matchesSearch;
  });

  // Format notification time
  const formatNotificationTime = (createdAt: string) => {
    const now = new Date();
    const notificationTime = new Date(createdAt);
    const diffInMinutes = Math.floor((now.getTime() - notificationTime.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return t('notificationsPage.justNow');
    if (diffInMinutes < 60) return t('notificationsPage.minAgo').replace('{minutes}', diffInMinutes.toString());
    if (diffInMinutes < 1440) return t('notificationsPage.hoursAgo').replace('{hours}', Math.floor(diffInMinutes / 60).toString());
    if (diffInMinutes < 10080) return t('notificationsPage.daysAgo').replace('{days}', Math.floor(diffInMinutes / 1440).toString());
    
    return formatDateInTimezone(notificationTime, getBrowserTimezone());
  };

  // Handle notification click
  const handleNotificationClick = async (notification: any) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }
    
    // Navigate based on user role and notification type
    if (notification.data?.url) {
      // If notification has a specific URL, use it
      // Strip any appointment ID from the URL to avoid 404 errors
      let url = notification.data.url;
      // If URL is like /my-appointments/{id}, strip the ID
      if (url.startsWith('/my-appointments/') && url !== '/my-appointments') {
        url = '/my-appointments';
      }
      navigate(url);
    } else if (notification.type?.includes('booking') || notification.data?.bookingId) {
      // Booking-related notifications: redirect based on role
      if (isProfessionalView) {
        // Professional: go to professional calendar/appointments
        navigate('/pro-calendar');
      } else {
        // Client: go to client appointments
        navigate('/my-appointments');
      }
    } else {
      // Default navigation based on role
      if (isProfessionalView) {
        navigate('/dashboard');
      } else {
        navigate('/my-appointments');
      }
    }
  };

  // Handle bulk actions
  const handleBulkMarkAsRead = async () => {
    for (const notificationId of selectedNotifications) {
      await markAsRead(notificationId);
    }
    setSelectedNotifications([]);
  };

  const handleBulkMarkAsUnread = async () => {
    for (const notificationId of selectedNotifications) {
      await markAsUnread(notificationId);
    }
    setSelectedNotifications([]);
  };

  const handleBulkDelete = async () => {
    for (const notificationId of selectedNotifications) {
      await deleteNotification(notificationId);
    }
    setSelectedNotifications([]);
  };

  // Toggle notification selection
  const toggleNotificationSelection = (notificationId: string) => {
    setSelectedNotifications(prev => 
      prev.includes(notificationId) 
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  // Select all visible notifications
  const selectAllVisible = () => {
    setSelectedNotifications(filteredNotifications.map(n => n._id));
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedNotifications([]);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
            <div className="text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{t('notificationsPage.title')}</h1>
              <p className="mt-2 text-xs sm:text-sm" style={{ color: colors.pink }}>
                {unreadCount > 0 ? t('notificationsPage.unreadCount').replace('{count}', unreadCount.toString()) : t('notificationsPage.allCaughtUp')}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <Button
                onClick={refresh}
                variant="outline"
                size="sm"
                disabled={loading}
                className="hover:bg-pink-50 text-xs sm:text-sm w-full sm:w-auto"
                style={{ borderColor: colors.pink, color: colors.pink }}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                {t('notificationsPage.refresh')}
              </Button>
              {unreadCount > 0 && (
                <Button
                  onClick={markAllAsRead}
                  variant="outline"
                  size="sm"
                  className="hover:bg-pink-50 text-xs sm:text-sm w-full sm:w-auto"
                  style={{ borderColor: colors.pink, color: colors.pink }}
                >
                  <Check className="h-4 w-4 mr-2" />
                  {t('notificationsPage.markAllRead')}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="bg-white p-3 sm:p-4 rounded-lg text-center" style={{ border: `1px solid ${colors.pink}` }}>
              <Bell className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2" style={{ color: colors.pink }} />
              <p className="text-xs sm:text-sm font-medium text-gray-500">{t('notificationsPage.total')}</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats?.total || 0}</p>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg text-center" style={{ border: `1px solid ${colors.pink}` }}>
              <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2" style={{ color: colors.pink }} />
              <p className="text-xs sm:text-sm font-medium text-gray-500">{t('notificationsPage.unread')}</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats?.unread || 0}</p>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg text-center" style={{ border: `1px solid ${colors.pink}` }}>
              <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2" style={{ color: colors.pink }} />
              <p className="text-xs sm:text-sm font-medium text-gray-500">{t('notificationsPage.read')}</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{(stats?.total || 0) - (stats?.unread || 0)}</p>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg text-center" style={{ border: `1px solid ${colors.pink}` }}>
              <Calendar className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2" style={{ color: colors.pink }} />
              <p className="text-xs sm:text-sm font-medium text-gray-500">{t('notificationsPage.last30Days')}</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats?.total || 0}</p>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white p-3 sm:p-4 rounded-lg border border-gray-200 mb-4 sm:mb-6">
          <div className="flex flex-col gap-3 sm:gap-4">
            {/* Search */}
            <div className="w-full">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={t('notificationsPage.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-pink-500 focus:border-transparent text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              {/* Filter by read status */}
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilter('all')}
                  className={filter === 'all' ? '' : 'hover:bg-pink-50 border-gray-200 bg-white text-xs sm:text-sm'}
                  style={filter === 'all' ? { backgroundColor: colors.pink, color: 'white', borderColor: colors.pink } : { backgroundColor: 'white', color: colors.pink }}
                >
                  {t('notificationsPage.all')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilter('unread')}
                  className={filter === 'unread' ? '' : 'hover:bg-pink-50 border-gray-200 bg-white text-xs sm:text-sm'}
                  style={filter === 'unread' ? { backgroundColor: colors.pink, color: 'white', borderColor: colors.pink } : { backgroundColor: 'white', color: colors.pink }}
                >
                  {t('notificationsPage.unread')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilter('read')}
                  className={filter === 'read' ? '' : 'hover:bg-pink-50 border-gray-200 bg-white text-xs sm:text-sm'}
                  style={filter === 'read' ? { backgroundColor: colors.pink, color: 'white', borderColor: colors.pink } : { backgroundColor: 'white', color: colors.pink }}
                >
                  {t('notificationsPage.read')}
                </Button>
              </div>

              {/* Filter by type */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="hover:bg-pink-50 border-gray-200 bg-white text-xs sm:text-sm" style={{ color: colors.pink }}>
                    <Filter className="h-4 w-4 mr-2" />
                    {t('notificationsPage.type')}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setTypeFilter('all')}>
                    {t('notificationsPage.allTypes')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setTypeFilter('booking_confirmed')}>
                    {t('notificationsPage.bookingConfirmed')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTypeFilter('booking_cancelled')}>
                    {t('notificationsPage.bookingCancelled')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTypeFilter('payment_received')}>
                    {t('notificationsPage.paymentReceived')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTypeFilter('new_message')}>
                    {t('notificationsPage.newMessage')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTypeFilter('review_received')}>
                    {t('notificationsPage.reviewReceived')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedNotifications.length > 0 && (
          <div className="rounded-lg p-3 sm:p-4 mb-4 sm:mb-6" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)', border: `1px solid ${colors.pink}` }}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <span className="text-xs sm:text-sm font-medium" style={{ color: colors.pink }}>
                {t('notificationsPage.selectedCount').replace('{count}', selectedNotifications.length.toString()).replace('{plural}', selectedNotifications.length !== 1 ? 's' : '')}
              </span>
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <Button
                  onClick={handleBulkMarkAsRead}
                  variant="outline"
                  size="sm"
                  className="hover:bg-pink-50 text-xs sm:text-sm flex-1 sm:flex-none"
                  style={{ borderColor: colors.pink, color: colors.pink }}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {t('notificationsPage.markRead')}
                </Button>
                <Button
                  onClick={handleBulkMarkAsUnread}
                  variant="outline"
                  size="sm"
                  className="hover:bg-pink-50 text-xs sm:text-sm flex-1 sm:flex-none"
                  style={{ borderColor: colors.pink, color: colors.pink }}
                >
                  <EyeOff className="h-4 w-4 mr-2" />
                  {t('notificationsPage.markUnread')}
                </Button>
                <Button
                  onClick={handleBulkDelete}
                  variant="outline"
                  size="sm"
                  className="hover:bg-red-50 text-xs sm:text-sm flex-1 sm:flex-none"
                  style={{ borderColor: '#EF4444', color: '#EF4444' }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t('notificationsPage.delete')}
                </Button>
                <Button
                  onClick={clearSelection}
                  variant="outline"
                  size="sm"
                  className="hover:bg-pink-50 text-xs sm:text-sm flex-1 sm:flex-none"
                  style={{ borderColor: colors.pink, color: colors.pink }}
                >
                  <X className="h-4 w-4 mr-2" />
                  {t('notificationsPage.clear')}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Notifications List */}
        <div className="space-y-4">
          {loading && (!notifications || notifications.length === 0) ? (
            <div className="text-center py-12">
              <Loader size="lg" text={t('notificationsPage.loadingNotifications')} />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={refresh} variant="outline">
                {t('notificationsPage.tryAgain')}
              </Button>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">{t('notificationsPage.noNotificationsFound')}</p>
              <p className="text-gray-400">
                {searchQuery || filter !== 'all' || typeFilter !== 'all' 
                  ? t('notificationsPage.adjustFilters')
                  : t('notificationsPage.allCaughtUpMessage')
                }
              </p>
            </div>
          ) : (
            <>
              {filteredNotifications.map((notification) => {
                const IconComponent = notificationIcons[notification.type as keyof typeof notificationIcons] || Bell;
                const colorClass = notificationColors[notification.type as keyof typeof notificationColors] || 'text-gray-600 bg-gray-100';
                
                return (
                  <div
                    key={notification._id}
                    className={`bg-white rounded-lg border border-gray-200 transition-shadow`}
                    style={{ 
                      borderLeft: notification.isRead ? undefined : `4px solid ${colors.pink}` 
                    }}
                  >
                    <div className="p-3 sm:p-4">
                      <div className="flex items-start gap-2 sm:gap-3">
                        {/* Selection checkbox */}
                        <input
                          type="checkbox"
                          checked={selectedNotifications.includes(notification._id)}
                          onChange={() => toggleNotificationSelection(notification._id)}
                          className="mt-1 h-4 w-4 flex-shrink-0"
                          style={{ accentColor: colors.pink }}
                        />
                        
                        {/* Icon */}
                        <div className={`p-1.5 sm:p-2 rounded-full flex-shrink-0 ${colorClass}`}>
                          <IconComponent className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-0">
                            <div className="flex-1 min-w-0">
                              <h3 className={`text-xs sm:text-sm font-medium ${
                                notification.isRead ? 'text-gray-700' : 'text-gray-900'
                              }`}>
                                {notification.title}
                              </h3>
                              <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">
                                {notification.message}
                              </p>
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 mt-2">
                                <span className="text-xs text-gray-500">
                                  {formatNotificationTime(notification.createdAt)}
                                </span>
                                {notification.priority && (
                                  <span className={`text-xs px-2 py-1 rounded-full inline-block ${
                                    notification.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                                    notification.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                    notification.priority === 'medium' ? 'bg-blue-100 text-blue-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {t(`notificationsPage.priority.${notification.priority}`) || notification.priority}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            {/* Actions */}
                            <div className="flex items-center gap-1 sm:gap-2 sm:ml-4">
                              {!notification.isRead && (
                                <Button
                                  onClick={() => markAsRead(notification._id)}
                                  variant="outline"
                                  size="sm"
                                  className="hover:bg-pink-50 border-0 p-1.5 sm:p-2"
                                  style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)', color: colors.pink }}
                                >
                                  <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                                </Button>
                              )}
                              {notification.isRead && (
                                <Button
                                  onClick={() => markAsUnread(notification._id)}
                                  variant="outline"
                                  size="sm"
                                  className="hover:bg-pink-50 border-0 p-1.5 sm:p-2"
                                  style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)', color: colors.pink }}
                                >
                                  <EyeOff className="h-3 w-3 sm:h-4 sm:w-4" />
                                </Button>
                              )}
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="outline" size="sm" className="hover:bg-pink-50 border-0 p-1.5 sm:p-2" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)', color: colors.pink }}>
                                    <MoreVertical className="h-3 w-3 sm:h-4 sm:w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem onClick={() => handleNotificationClick(notification)}>
                                    {t('notificationsPage.viewDetails')}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => deleteNotification(notification._id)}
                                    className="text-red-600"
                                  >
                                    {t('notificationsPage.delete')}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {/* Load More */}
              {hasMore && (
                <div className="text-center py-6">
                  <Button
                    onClick={loadMore}
                    variant="outline"
                    disabled={loading}
                    className="hover:bg-pink-50"
                    style={{ borderColor: colors.pink, color: colors.pink }}
                  >
                    {loading ? (
                      <>
                        <Loader size="sm" showText={false} />
                        <span className="ml-2">{t('notificationsPage.loading')}</span>
                      </>
                    ) : (
                      t('notificationsPage.loadMore')
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mt-6 sm:mt-8 bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">{t('notificationsPage.quickActions')}</h3>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Button
              onClick={markAllAsRead}
              variant="outline"
              size="sm"
              disabled={unreadCount === 0}
              className="hover:bg-pink-50 text-xs sm:text-sm w-full sm:w-auto"
              style={{ borderColor: colors.pink, color: colors.pink }}
            >
              <Check className="h-4 w-4 mr-2" />
              {t('notificationsPage.markAllAsRead')}
            </Button>
            <Button
              onClick={deleteReadNotifications}
              variant="outline"
              size="sm"
              className="hover:bg-red-50 text-xs sm:text-sm w-full sm:w-auto"
              style={{ borderColor: '#EF4444', color: '#EF4444' }}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {t('notificationsPage.deleteReadNotifications')}
            </Button>
           
          </div>
        </div>
      </div>
    </div>
  );
}
