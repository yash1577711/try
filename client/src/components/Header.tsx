import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout, switchRole } from "@/app/slices/authSlice";
import { useChatNotifications } from "@/hooks/useChatNotifications";
import { useNotifications } from "@/hooks/useNotifications";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Calendar,
  Heart,
  Wallet,
  Bell,
  Settings,
  Star,
  Users,
  LogOut,
  ChevronDown,
  MessageCircle,
  Gift,
  LayoutDashboard,
  Menu,
  X,
  Globe,
  BarChart3,
  User as UserIcon,
  Briefcase,
  CreditCard,
} from "lucide-react";
import logoImage from "@assets/image_1752300703792.png";
import { AppDispatch, RootState } from "@/app/store";
import { useLanguage } from "@/contexts/LanguageContext";
import { colors } from "@/lib/colors";

export default function Header() {
  const dispatch = useDispatch<AppDispatch>();
  const [, navigate] = useLocation();
  const { isAuthenticated,user } = useSelector(state => state.auth);
  const { unreadCount: chatUnreadCount } = useChatNotifications();
  const { notifications, unreadCount, markAsRead } = useNotifications({ limit: 5 });
  const { language, setLanguage, t } = useLanguage();

  const hasProfessionalRole = user?.roles?.includes('professional');
  const hasBothRoles = user?.roles?.includes('client') && user?.roles?.includes('professional');
  const activeRole = user?.activeRole;
  const isProfessionalView = activeRole === 'professional';

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Helper function to format notification time
  const formatNotificationTime = (createdAt: string) => {
    const now = new Date();
    const notificationTime = new Date(createdAt);
    const diffInMinutes = Math.floor((now.getTime() - notificationTime.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return t('time.justNow');
    if (diffInMinutes < 60) return t('time.minutesAgo').replace('{count}', diffInMinutes.toString());
    if (diffInMinutes < 1440) return t('time.hoursAgo').replace('{count}', Math.floor(diffInMinutes / 60).toString());
    return t('time.daysAgo').replace('{count}', Math.floor(diffInMinutes / 1440).toString());
  };
  
  const handleLanguageToggle = () => {
    setLanguage(language === 'en' ? 'fr' : 'en');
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

  const handleLogout = () => {
    dispatch(logout());
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const handleSwitchRole = (newRole: 'client' | 'professional') => {
    dispatch(switchRole(newRole))
      .unwrap()
      .then(() => {
        setIsMobileMenuOpen(false);
        if (newRole === 'professional') {
          navigate('/dashboard');
        } else {
          navigate('/');
        }
      })
      .catch((error) => {
      });
  };

  return (
    <header
      className="px-2 sm:px-4 md:px-6 lg:px-8 py-2 sm:py-2.5 md:py-3"
      style={{ background: 'rgba(255, 99, 233, 0.2)' }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-1 sm:gap-2 md:gap-3 lg:gap-4 min-w-0">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center flex-shrink-0">
              <img
                src={logoImage}
                alt="TressMee"
                className="h-8 sm:h-10 md:h-12 lg:h-14 w-auto transition-transform hover:scale-105 duration-200 object-contain"
                style={{ filter: 'contrast(1.1) brightness(0.95)', maxWidth: 'none', minWidth: 'auto' }}
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-2 lg:space-x-4 xl:space-x-6 min-w-0 flex-shrink-0">
            <Link
              href="/hairStyle-inspiration"
              className="text-gray-800 hover:text-pink-600 text-[10px] sm:text-xs md:text-sm lg:text-base transition-colors duration-200 whitespace-nowrap flex-shrink-0"
            >
              {t('header.inspiration')}
            </Link>
            <Link
              href="/nailStyle-inspiration"
              className="text-gray-800 hover:text-pink-600 text-[10px] sm:text-xs md:text-sm lg:text-base transition-colors duration-200 whitespace-nowrap flex-shrink-0"
            >
              {t('header.nailIdeas')}
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger className="text-gray-800 hover:text-pink-600 text-[10px] sm:text-xs md:text-sm lg:text-base transition-colors duration-200 flex items-center whitespace-nowrap flex-shrink-0">
                {t('header.resources')}
                <ChevronDown className="ml-0.5 sm:ml-1 h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                className="w-48 p-2 bg-white shadow-md rounded-lg animate-in fade-in duration-200"
              >
                <DropdownMenuItem asChild>
                  <Link
                    href="/help-center"
                    className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md cursor-pointer w-full text-black"
                  >
                    {t('header.helpCenter')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/faq"
                    className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md cursor-pointer w-full text-black"
                  >
                    {t('header.faq')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/blog"
                    className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md cursor-pointer w-full text-black"
                  >
                    {t('header.blog')}
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          {/* Desktop Right Section */}
          <div className="hidden lg:flex items-center space-x-1.5 sm:space-x-2 md:space-x-3 lg:space-x-4 xl:space-x-6 flex-shrink-0">
            {/* Language Toggle Switch */}
            <div className="flex items-center space-x-1 sm:space-x-1.5 md:space-x-2 lg:space-x-2.5 xl:space-x-3 flex-shrink-0">
              <span className={`text-[9px] sm:text-[10px] md:text-xs lg:text-sm xl:text-base transition-colors whitespace-nowrap ${language === 'en' ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>ENG</span>
              <button
                onClick={handleLanguageToggle}
                className="relative w-7 h-3.5 sm:w-8 sm:h-4 md:w-10 md:h-5 lg:w-12 lg:h-6 xl:w-14 xl:h-7 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-1 sm:focus:ring-offset-2 shadow-md border-2 bg-white flex-shrink-0"
                style={{
                  borderColor: '#FF63E9'
                }}
                aria-label={t('header.language')}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4 xl:w-5 xl:h-5 rounded-full transform transition-transform duration-200 ${
                    language === 'en' ? 'translate-x-0' : 'translate-x-2.5 sm:translate-x-3 md:translate-x-4 lg:translate-x-6 xl:translate-x-7'
                  }`}
                  style={{ backgroundColor: '#FF63E9' }}
                />
              </button>
              <span className={`text-[9px] sm:text-[10px] md:text-xs lg:text-sm xl:text-base transition-colors whitespace-nowrap ${language === 'fr' ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>FR</span>
            </div>

            {isAuthenticated ? (
              <>
                <Button
                  onClick={() => navigate('/chat')}
                  variant="ghost"
                  size="sm"
                  className="p-1.5 sm:p-2 md:p-2.5 lg:p-3 relative hover:bg-gray-50 focus:ring-2 focus:ring-pink-600 focus:ring-offset-1 sm:focus:ring-offset-2 rounded-lg"
                  aria-label={t('header.messages')}
                >
                  <MessageCircle className="h-4 w-4 md:h-5 md:w-5 text-pink-600" />
                  {chatUnreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 bg-pink-600 text-white text-[10px] sm:text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center">
                      {chatUnreadCount > 99 ? '99+' : chatUnreadCount}
                    </span>
                  )}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-1.5 sm:p-2 md:p-2.5 lg:p-3 relative hover:bg-gray-50 focus:ring-2 focus:ring-pink-600 focus:ring-offset-1 sm:focus:ring-offset-2 rounded-lg"
                      aria-label={t('header.notifications')}
                    >
                      <Bell className="h-4 w-4 md:h-5 md:w-5 text-gray-600 hover:text-pink-600" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 bg-pink-600 text-white text-[10px] sm:text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-80 p-2 bg-white shadow-md rounded-lg animate-in fade-in duration-200 max-h-96 overflow-y-auto"
                  >
                    <div className="px-3 py-2 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">{t('header.notifications')}</h3>
                        {unreadCount > 0 && (
                          <span className="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded-full">
                            {unreadCount} {t('header.notificationsNew')}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {notifications && notifications.length > 0 ? (
                      <>
                        {notifications && notifications.map((notification) => (
                          <DropdownMenuItem
                            key={notification._id}
                            className={`px-3 py-3 hover:bg-pink-50 rounded-md cursor-pointer text-black border-l-4 ${
                              notification.isRead ? 'border-transparent' : ''
                            }`}
                            style={!notification.isRead ? { borderLeftColor: colors.pink } : {}}
                            onClick={() => handleNotificationClick(notification)}
                          >
                            <div className="flex flex-col w-full">
                              <div className="flex items-start justify-between">
                                <span className={`text-sm font-medium ${notification.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                                  {notification.title}
                                </span>
                                {!notification.isRead && (
                                  <div className="w-2 h-2 rounded-full ml-2 mt-1 flex-shrink-0" style={{ backgroundColor: colors.pink }}></div>
                                )}
                              </div>
                              <span className="text-xs text-gray-600 mt-1 line-clamp-2">
                                {notification.message}
                              </span>
                              <span className="text-xs text-gray-500 mt-1">
                                {formatNotificationTime(notification.createdAt)}
                              </span>
                            </div>
                          </DropdownMenuItem>
                        ))}
                      </>
                    ) : (
                      <DropdownMenuItem className="px-3 py-4 text-gray-500 text-center">
                        <div className="flex flex-col items-center">
                          <Bell className="h-8 w-8 text-gray-300 mb-2" />
                          <span>{t('header.noNotifications')}</span>
                        </div>
                      </DropdownMenuItem>
                    )}
                    
                    {/* Always show "View All Notifications" link */}
                    <div className="px-3 py-2 border-t border-gray-200">
                      <Link href="/notifications">
                        <button 
                          className="w-full text-center text-sm font-medium"
                          style={{ color: colors.pink }}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#E452E1'}
                          onMouseLeave={(e) => e.currentTarget.style.color = colors.pink}
                        >
                          {t('header.viewAllNotifications')}
                        </button>
                      </Link>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div
                      className="flex items-center space-x-1.5 sm:space-x-2 md:space-x-3 cursor-pointer p-1 sm:p-1.5 md:p-2 hover:bg-gray-50 rounded-lg focus:ring-2 focus:ring-pink-600 focus:ring-offset-1 sm:focus:ring-offset-2"
                      aria-label={t('header.userMenu')}
                    >
                      <img
                        src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}`}
                        alt={`${user?.firstName} ${user?.lastName}`}
                        className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full object-cover border-2 border-pink-200 flex-shrink-0"
                      />
                      <div className="text-left hidden lg:block">
                        <p className="font-semibold text-gray-900 text-xs sm:text-sm md:text-base">{`${user?.firstName} ${user?.lastName}`}</p>
                        <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 capitalize">{user?.activeRole}</p>
                      </div>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 p-2 bg-white shadow-md rounded-lg animate-in fade-in duration-200"
                  >
                    {isProfessionalView ? (
                      <>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/dashboard"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <LayoutDashboard className="h-4 w-4 mr-3" />
                            {t('header.dashboard')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/my-profile"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Star className="h-4 w-4 mr-3" />
                            {t('header.myProfile')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/pro-calendar"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Calendar className="h-4 w-4 mr-3" />
                            {t('header.myCalendar')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/client-list"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Users className="h-4 w-4 mr-3" />
                            {t('header.myClientList')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/business-insights"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <BarChart3 className="h-4 w-4 mr-3" />
                            {t('header.businessInsights')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/payments"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Wallet className="h-4 w-4 mr-3" />
                            {t('header.paymentsEarnings')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/billing"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <CreditCard className="h-4 w-4 mr-3" />
                            {t('header.billingSubscriptions')}
                          </Link>
                        </DropdownMenuItem>
                        
                        <DropdownMenuItem asChild>
                          <Link
                            href="/pro-settings"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Settings className="h-4 w-4 mr-3" />
                            {t('header.settings')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {hasBothRoles && (
                          <>
                            <DropdownMenuItem
                              onClick={() => handleSwitchRole('client')}
                              className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                            >
                              <UserIcon className="h-4 w-4 mr-3" />
                              {t('header.switchToClient')}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem asChild>
                          <button
                            onClick={handleLogout}
                            className="flex items-center px-3 py-2 hover:bg-pink-50 rounded-md cursor-pointer w-full text-red-600"
                            aria-label={t('header.logout')}
                          >
                            <LogOut className="h-4 w-4 mr-3" />
                            {t('header.logout')}
                          </button>
                        </DropdownMenuItem>
                      </>
                    ) : (
                      <>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/my-appointments"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Calendar className="h-4 w-4 mr-3" />
                            {t('header.myAppointments')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/favorites"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Heart className="h-4 w-4 mr-3" />
                            {t('header.favorites')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/pro-on-promotion"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Star className="h-4 w-4 mr-3" />
                            {t('header.proOnPromotions')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/wallet"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Wallet className="h-4 w-4 mr-3" />
                            {t('header.wallet')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/rewards"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Gift className="h-4 w-4 mr-3" />
                            {t('header.tressmeeRewards')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/invite-and-earn"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Gift className="h-4 w-4 mr-3" />
                            {t('header.referFriends')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/profile"
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                          >
                            <Settings className="h-4 w-4 mr-3" />
                            {t('header.settings')}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {hasBothRoles && (
                          <>
                            <DropdownMenuItem
                              onClick={() => handleSwitchRole('professional')}
                              className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                            >
                              <Briefcase className="h-4 w-4 mr-3" />
                              {t('header.switchToProfessional')}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem asChild>
                          <button
                            onClick={handleLogout}
                            className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-red-600"
                            aria-label={t('header.logout')}
                          >
                            <LogOut className="h-4 w-4 mr-3" />
                            {t('header.logout')}
                          </button>
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
                {!hasBothRoles && (
                  <Link href="/become-stylist">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 sm:h-9 md:h-10 border-gray-300 hover:bg-gray-50 text-black focus:ring-2 focus:ring-pink-600 focus:ring-offset-1 sm:focus:ring-offset-2 rounded-lg text-xs sm:text-sm md:text-base px-2 sm:px-3 md:px-4"
                    >
                      <span className="hidden lg:inline">{t('header.becomeBeautyPro')}</span>
                      <span className="lg:hidden">{t('header.becomeBeautyPro').split(' ')[0]}</span>
                    </Button>
                  </Link>
                )}
              </>
            ) : (
          <div className="flex items-center space-x-1 sm:space-x-1.5 md:space-x-2 lg:space-x-3 xl:space-x-4 flex-shrink-0 flex-wrap gap-1 md:gap-0">
                <Link href="/signup" className="flex-shrink-0">
                  <button 
                    className="bg-white rounded-full px-1.5 sm:px-2 md:px-3 lg:px-4 xl:px-6 py-1 sm:py-1.5 md:py-2 text-[9px] sm:text-[10px] md:text-xs lg:text-sm xl:text-base font-semibold hover:bg-pink-50 transition-colors duration-200 shadow-md border whitespace-nowrap min-h-[32px] sm:min-h-[36px] md:min-h-[40px] flex items-center justify-center"
                    style={{ 
                      color: '#FF63E9', 
                      borderColor: '#FF63E9',
                      borderWidth: '1px'
                    }}
                  >
                    {t('header.signup')}
                  </button>
                </Link>
                <Link href="/login" className="flex-shrink-0">
                  <button 
                    className="bg-white rounded-full px-1.5 sm:px-2 md:px-3 lg:px-4 xl:px-6 py-1 sm:py-1.5 md:py-2 text-[9px] sm:text-[10px] md:text-xs lg:text-sm xl:text-base font-semibold hover:bg-pink-50 transition-colors duration-200 shadow-md border whitespace-nowrap min-h-[32px] sm:min-h-[36px] md:min-h-[40px] flex items-center justify-center"
                    style={{ 
                      color: '#FF63E9', 
                      borderColor: '#FF63E9',
                      borderWidth: '1px'
                    }}
                  >
                    {t('header.login')}
                  </button>
                </Link>
                <Link href="/become-stylist" className="flex-shrink-0">
                  <button 
                    className="text-white rounded-full px-1.5 sm:px-2 md:px-3 lg:px-4 xl:px-6 py-1 sm:py-1.5 md:py-2 text-[9px] sm:text-[10px] md:text-xs lg:text-sm xl:text-base font-semibold hover:opacity-90 transition-opacity duration-200 shadow-md whitespace-nowrap min-h-[32px] sm:min-h-[36px] md:min-h-[40px] flex items-center justify-center"
                    style={{ backgroundColor: '#FF63E9' }}
                  >
                    <span className="hidden xl:inline">{t('header.becomeBeautyPro')}</span>
                    <span className="hidden lg:inline xl:hidden">Pro</span>
                    <span className="lg:hidden">Pro</span>
                  </button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Right Section */}
          <div className="lg:hidden flex items-center space-x-1 sm:space-x-2">
            {isAuthenticated && (
              <>
                <Button
                  onClick={() => navigate('/chat')}
                  variant="ghost"
                  size="sm"
                  className="p-1.5 sm:p-2 relative hover:bg-gray-50 focus:ring-2 focus:ring-pink-600 focus:ring-offset-1 sm:focus:ring-offset-2 rounded-lg"
                  aria-label={t('header.messages')}
                >
                  <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 text-pink-600" />
                  {chatUnreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 bg-pink-600 text-white text-[10px] sm:text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center">
                      {chatUnreadCount > 99 ? '99+' : chatUnreadCount}
                    </span>
                  )}
                </Button>
                <Button
                  onClick={() => navigate('/notifications')}
                  variant="ghost"
                  size="sm"
                  className="p-1.5 sm:p-2 relative hover:bg-gray-50 focus:ring-2 focus:ring-pink-600 focus:ring-offset-1 sm:focus:ring-offset-2 rounded-lg"
                  aria-label={t('header.notifications')}
                >
                  <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600 hover:text-pink-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 bg-pink-600 text-white text-[10px] sm:text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="p-1.5 sm:p-2 bg-gray-50 hover:bg-gray-100 focus:ring-2 focus:ring-pink-600 focus:ring-offset-1 sm:focus:ring-offset-2 rounded-lg"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? t('header.closeMenu') : t('header.openMenu')}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="fixed top-0 right-0 h-full w-[85vw] sm:w-80 md:w-96 bg-white shadow-xl z-50 lg:hidden transform transition-transform duration-300 ease-in-out rounded-l-lg">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b border-pink-200">
                <h2 className="text-lg font-semibold text-gray-900">{t('header.menu')}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2 hover:bg-gray-50 focus:ring-2 focus:ring-pink-600 focus:ring-offset-2 rounded-lg"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label={t('header.closeMenu')}
                >
                  <X className="h-6 w-6 text-gray-600" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {isAuthenticated ? (
                  <>
                    <div className="border-b border-pink-200 pb-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}`}
                          alt={`${user?.firstName} ${user?.lastName}`}
                          className="w-12 h-12 rounded-full object-cover border-2 border-pink-200"
                        />
                        <div>
                          <p className="font-semibold text-gray-900">{`${user?.firstName} ${user?.lastName}`}</p>
                          <p className="text-sm text-gray-500 capitalize">{user?.activeRole}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {isProfessionalView ? (
                        <>
                          <Link
                            href="/dashboard"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <LayoutDashboard className="h-5 w-5 mr-3" />
                            {t('header.dashboard')}
                          </Link>
                          <Link
                            href="/pro-calendar"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Calendar className="h-5 w-5 mr-3" />
                            {t('header.myCalendar')}
                          </Link>
                          <Link
                            href="/client-list"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Users className="h-5 w-5 mr-3" />
                            {t('header.myClientList')}
                          </Link>
                          <Link
                            href="/business-insights"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <BarChart3 className="h-5 w-5 mr-3" />
                            {t('header.businessInsights')}
                          </Link>
                          <Link
                            href="/payments"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Wallet className="h-5 w-5 mr-3" />
                            {t('header.paymentsEarnings')}
                          </Link>
                          <Link
                            href="/my-profile"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Star className="h-5 w-5 mr-3" />
                            {t('header.myProfile')}
                          </Link>
                          <Link
                            href="/pro-settings"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Settings className="h-5 w-5 mr-3" />
                            {t('header.settings')}
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link
                            href="/my-appointments"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Calendar className="h-5 w-5 mr-3" />
                            {t('header.myAppointments')}
                          </Link>
                          <Link
                            href="/favorites"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Heart className="h-5 w-5 mr-3" />
                            {t('header.favorites')}
                          </Link>
                          <Link
                            href="/pro-on-promotion"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Star className="h-5 w-5 mr-3" />
                            {t('header.proOnPromotions')}
                          </Link>
                          <Link
                            href="/wallet"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Wallet className="h-5 w-5 mr-3" />
                            {t('header.wallet')}
                          </Link>
                          <Link
                            href="/rewards"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Gift className="h-5 w-5 mr-3" />
                            {t('header.tressmeeRewards')}
                          </Link>
                          <Link
                            href="/invite-and-earn"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Gift className="h-5 w-5 mr-3" />
                            {t('header.referFriends')}
                          </Link>
                          <Link
                            href="/profile"
                            className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Settings className="h-5 w-5 mr-3" />
                            {t('header.settings')}
                          </Link>
                        </>
                      )}
                    </div>
                    <div className="py-2 border-t border-pink-200">
                      <Link
                        href="/hairStyle-inspiration"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.inspiration')}
                      </Link>
                      <Link
                        href="/nailStyle-inspiration"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.nailIdeas')}
                      </Link>
                      <Link
                        href="/help-center"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.helpCenter')}
                      </Link>
                      <Link
                        href="/faq"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.faq')}
                      </Link>
                      <Link
                        href="/blog"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.blog')}
                      </Link>
                    </div>
                    {!isProfessionalView && (
                      <div className="py-2 border-t border-pink-200">
                        <Link
                          href="/become-stylist"
                          className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {t('header.becomeBeautyPro')}
                        </Link>
                      </div>
                    )}
                    <div className="py-3 px-3 border-t border-pink-200">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900 font-semibold text-sm sm:text-base">{t('header.language')}</span>
                        <div className="flex items-center space-x-2 sm:space-x-3">
                          <span className={`text-xs sm:text-sm transition-colors ${language === 'en' ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>ENG</span>
                          <button
                            onClick={handleLanguageToggle}
                            className="relative w-10 h-5 sm:w-12 sm:h-6 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 shadow-md border-2 bg-white"
                            style={{
                              borderColor: '#FF63E9'
                            }}
                            aria-label={t('header.language')}
                          >
                            <span
                              className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transform transition-transform duration-200 ${
                                language === 'en' ? 'translate-x-0' : 'translate-x-4 sm:translate-x-6'
                              }`}
                              style={{ backgroundColor: '#FF63E9' }}
                            />
                          </button>
                          <span className={`text-xs sm:text-sm transition-colors ${language === 'fr' ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>FR</span>
                        </div>
                      </div>
                    </div>
                    <div className="py-2 border-t border-pink-200">
                      {hasBothRoles && (
                        <>
                          {isProfessionalView ? (
                            <button
                              onClick={() => handleSwitchRole('client')}
                              className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                            >
                              <UserIcon className="h-5 w-5 mr-3" />
                              {t('header.switchToClient')}
                            </button>
                          ) : (
                            <button
                              onClick={() => handleSwitchRole('professional')}
                              className="flex items-center px-3 py-2 rounded-md cursor-pointer w-full text-black"
                            >
                              <Briefcase className="h-5 w-5 mr-3" />
                              {t('header.switchToProfessional')}
                            </button>
                          )}
                        </>
                      )}
                      <button
                        onClick={handleLogout}
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md cursor-pointer w-full text-red-600"
                        aria-label={t('header.logout')}
                      >
                        <LogOut className="h-5 w-5 mr-3" />
                        {t('header.logout')}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Link
                        href="/hairStyle-inspiration"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.inspiration')}
                      </Link>
                      <Link
                        href="/nailStyle-inspiration"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.nailIdeas')}
                      </Link>
                      <Link
                        href="/help-center"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.helpCenter')}
                      </Link>
                      <Link
                        href="/faq"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.faq')}
                      </Link>
                      <Link
                        href="/blog"
                        className="flex items-center px-3 py-2 hover:bg-gray-50 rounded-md text-black"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {t('header.blog')}
                      </Link>
                    </div>
                    <div className="py-3 px-3 border-t border-pink-200">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900 font-semibold text-sm sm:text-base">{t('header.language')}</span>
                        <div className="flex items-center space-x-2 sm:space-x-3">
                          <span className={`text-xs sm:text-sm transition-colors ${language === 'en' ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>ENG</span>
                          <button
                            onClick={handleLanguageToggle}
                            className="relative w-10 h-5 sm:w-12 sm:h-6 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 shadow-md border-2 bg-white"
                            style={{
                              borderColor: '#FF63E9'
                            }}
                            aria-label={t('header.language')}
                          >
                            <span
                              className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transform transition-transform duration-200 ${
                                language === 'en' ? 'translate-x-0' : 'translate-x-4 sm:translate-x-6'
                              }`}
                              style={{ backgroundColor: '#FF63E9' }}
                            />
                          </button>
                          <span className={`text-xs sm:text-sm transition-colors ${language === 'fr' ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>FR</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 space-y-3 border-t border-pink-200 flex flex-col" >
                      <Link href="/signup">
                        <button
                          className="w-full h-10 bg-white rounded-full font-semibold hover:bg-pink-50 transition-colors duration-200 shadow-md border focus:ring-2 focus:ring-pink-600 focus:ring-offset-2"
                          style={{ 
                            color: '#FF63E9', 
                            borderColor: '#FF63E9',
                            borderWidth: '1px'
                          }}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {t('header.signUpAsClient')}
                        </button>
                      </Link>
                      <Link href="/login">
                        <button
                          className="w-full h-10 bg-white rounded-full font-semibold hover:bg-pink-50 transition-colors duration-200 shadow-md border focus:ring-2 focus:ring-pink-600 focus:ring-offset-2"
                          style={{ 
                            color: '#FF63E9', 
                            borderColor: '#FF63E9',
                            borderWidth: '1px'
                          }}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {t('header.login')}
                        </button>
                      </Link>
                      <Link href="/become-stylist">
                        <button
                          className="w-full h-10 text-white rounded-full font-semibold hover:opacity-90 transition-opacity duration-200 shadow-md focus:ring-2 focus:ring-pink-600 focus:ring-offset-2"
                          style={{ backgroundColor: '#FF63E9' }}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {t('header.becomeBeautyPro')}
                        </button>
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}