// src/App.tsx

// TypeScript declarations for analytics globals
declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
    ttq?: any;
    TiktokAnalyticsObject?: string;
  }
}

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route, useLocation, Redirect } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import CookieConsent from "@/components/CookieConsent";
import Header from "@/components/Header";
import { LocationProvider } from './contexts/LocationContext'; // <-- IMPORT THE PROVIDER
import { ToastProvider } from './contexts/ToastContext'; // <-- IMPORT THE TOAST PROVIDER
import { SocketProvider } from './contexts/SocketContext'; // <-- IMPORT THE SOCKET PROVIDER
import { LanguageProvider } from './contexts/LanguageContext'; // <-- IMPORT THE LANGUAGE PROVIDER

// Import Redux Provider, store, and hooks
import { Provider, useSelector } from 'react-redux';
import { store } from './app/store';
import { useEffect } from 'react';

// Import your Protected Route components
import ProtectedRoute from "@/routes/ProtectedRoute";

// Help Pages
import HelpCenter from "./pages/help/HelpCenter";
import HairSalonLanding from  "./pages/HairSalonLanding";
import GettingStartedGuide from "./pages/help/GettingStartedGuide";
import StripePayoutGuide from "./pages/help/StripePayoutGuide";
import ManagingBookingsGuide from "./pages/help/ManagingBookingsGuide";
import CancellationPolicy from "./pages/help/CancellationPolicy";
import FreePlanGuide from './pages/help/FreePlanGuide';
import ProPlanGuide from './pages/help/ProPlanGuide';
import ReviewManagementGuide from './pages/help/ReviewManagementGuide';
import PlatformFeesGuide from './pages/help/PlatformFeesGuide';
import DepositGuide from './pages/help/DepositGuide';

// Import ALL your page components
import HomePage from "@/pages/HomePage";
import HairStyleInspiration from "@/pages/HairStyleInspiration";
import NailStyleInspiration from "@/pages/NailStyleInspiration";
import SearchResults from "@/pages/SearchResults";
import ProfessionalProfile from "@/pages/ProfessionalProfile";
import ContactProfessional from "@/pages/ContactProfessional";
import ProfessionalProfileForm from "@/pages/ProfessionalOnboarding/ProfessionalProfileForm";
import ProfessionalAvailability from "@/pages/ProfessionalOnboarding/ProfessionalAvailability";
import ProfessionalPlan from "@/pages/ProfessionalOnboarding/ProfessionalPlan";
import Booking from "@/pages/Booking";
import Payment from "@/pages/Payment";
import PaymentEscrow from "@/pages/PaymentEscrow";
import PaymentSuccess from "@/pages/PaymentSuccess";
import BookingConfirmation from "@/pages/BookingConfirmation";
import Confirmation from "@/pages/Confirmation";
import Checkout from "@/pages/Checkout";
import ServiceCompletion from "@/pages/ServiceCompletion";
import BecomeAStylist from "@/pages/BecomeAStylist";
import SubscriptionSelection from "@/pages/SubscriptionSelection";
import ErrorHandlingTest from "@/components/ErrorHandlingTest";
import GetStartedSignup from "@/pages/GetStartedSignup";
import EmailSignup from "@/pages/EmailSignup";
import Login from "@/pages/Login";
import ProfessionalLogin from "@/pages/ProfessionalLogin";
import Signup from "@/pages/ClientSignup";
import ProfessionalSignup from "@/pages/ProfessionalSignup";
import PhoneVerification from "@/pages/PhoneVerification";
import ProfessionalServices from "@/pages/ProfessionalOnboarding/ProfessionalServices";
import GoogleCallback from "@/pages/GoogleCallback";
import Blog from "@/pages/Blog";
import BlogArticle from "@/pages/BlogArticle";
import TermsAndConditions from "@/pages/TermsAndConditions";
import ProConfirmation from "@/pages/ProConfirmation";
import MyAppointments from "@/pages/MyAppointments";
import MyWallet from "@/pages/MyWallet";
import Resources from "@/pages/Resources";
import FAQ from "@/pages/FAQ";
import MyFavorites from "@/pages/MyFavorites";
import Settings from "@/pages/Settings";
import ChangePassword from "@/pages/ChangePassword";
import EmailPreferences from "@/pages/EmailPreferences";
import InviteAndEarn from "@/pages/InviteAndEarn";
import InvitePro from "@/pages/InvitePro";
import ReferAPro from "@/pages/ReferAPro";
import Invite from "@/pages/Invite";
import ProInvite from "@/pages/ProInvite";
import ProfileViewers from "@/pages/ProfileViewers";
import ProOnPromotion from "@/pages/ProOnPromotion";
import LeaveReview from "@/pages/LeaveReview";
import CancelAppointment from "@/pages/CancelAppointment";
import RescheduleAppointment from "@/pages/RescheduleAppointment";
import Rewards from "@/pages/Rewards";
import ClientDashboard from "@/pages/ClientDashboard";
import ClientOverview from "@/pages/ClientOverview";
import ClientRevenue from "@/pages/ClientRevenue";
import ClientStats from "@/pages/ClientStats";
import Support from "@/pages/Support";
import ProDashboard from "@/pages/ProDashboard";
import ProProducts from "@/pages/ProProducts";
import ClientList from "@/pages/ClientList";
import Payments from "@/pages/Payments";
import MyGallery from "@/pages/MyGallery";
import MyReviews from "@/pages/MyReviews";
import ProSettings from "@/pages/ProSettings";
import ProfileSaved from "@/pages/ProfileSaved";
import ContactUs from "@/pages/ContactUs";
import ProDashboardPro from "@/pages/ProDashboardPro";
import ProDashboardFree from "@/pages/ProDashboardFree";
import HelpCenterClients from "@/pages/HelpCenterClients";
import HelpCenterProfessionals from "@/pages/HelpCenterProfessionals";

import ManagingAppointmentsGuide from "@/pages/ManagingAppointmentsGuide";
import PayoutSetupGuide from "@/pages/PayoutSetupGuide";
import FreePlanWelcome from "@/pages/FreePlanWelcome";
import CheckoutSuccess from "@/pages/ProfessionalOnboarding/CheckoutSuccess";
import StylistProfile from "@/pages/StylistProfile";
import Discussion from "@/pages/Discussion";
import AboutUs from "@/pages/AboutUs";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Careers from "@/pages/Careers";
import NotFound from "@/pages/NotFound";
import SignupSuccess from "@/pages/SignupSuccess";
import TestEmailFlow from "@/pages/TestEmailFlow";
import Profile from "@/pages/profile";
import DashboardRouter from "@/pages/DashboardRouter";
import ProAnalyticsConversion from "@/pages/ProAnalyticsConversion";
import ProAnalyticsPeakHours from "@/pages/ProAnalyticsPeakHours";
import ProAnalyticsClientRetention from "@/pages/ProAnalyticsClientRetention";
import ProProfileViewers from "@/pages/ProProfileViewers";
import BusinessInsights from "@/pages/BusinessInsights";
import { setupInterceptors } from './api/apiClient'; // <-- IMPORT THE SETUP FUNCTION
import OAuthCallbackPage from "@/features/auth/OAuthCallbackPage";
import ForgotPasswordPage from "@/features/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/features/auth/ResetPasswordPage";
import ProfessionalDetails from "@/pages/ProfessionalOnboarding/ProfessionalDetails";
import CalendarPage from "./pages/CalendarPage";
import MyProfile from "./pages/profile/MyProfile";
import OnboardingWizard from "./pages/ProfessionalOnboarding/OnboardingWizard";
import ChatPage from "./pages/ChatPage";
import ModernChatPage from "./pages/ModernChatPage";
import BillingPage from "./pages/BillingPage";
import AllNotifications from "./pages/AllNotifications";
import ProtectedProRoute from "./routes/ProtectedProRoute";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 1 } },
});

setupInterceptors(store);

// Component to record pending profile visits after login
function ProfileVisitRecorder() {
  const { isAuthenticated, user } = useSelector((state: any) => state.auth);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Record any pending profile visits from localStorage
      const recordPendingVisits = async () => {
        try {
          const { recordPendingProfileVisits } = await import('@/utils/recordPendingProfileVisits');
          await recordPendingProfileVisits();
        } catch (err) {
          console.error('Failed to record pending profile visits:', err);
        }
      };
      
      recordPendingVisits();
    }
  }, [isAuthenticated, user]);

  return null;
}

function Router() {
  const [location] = useLocation();
  const { isAuthenticated } = useSelector(state => state.auth);
  const noHeaderPagesForGuests = [
    '/login', '/professional-login', '/signup', '/professional-signup', '/reset-password/:token', 
    '/phone-verification', '/professional-details', '/professional-services', 
    '/professional-profile-form', '/professional-availability', '/professional-plan', 
    '/professional-payment', '/profile-saved', '/free-plan-welcome','/forgot-password','/auth/callback'
  ];

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  // Determine if the header should be shown  
  const showHeader = isAuthenticated || !noHeaderPagesForGuests.includes(location);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {showHeader && <Header />}
      <ProfileVisitRecorder />
      <main className="flex-1">
        <Switch>
          {/* =================================================================== */}
          {/* ======================= PUBLIC ROUTES ============================= */}
          {/* =================================================================== */}
          <Route path="/" component={HomePage} />
          {/* Redirect legacy style/category URLs to home */}
          <Route path="/balayage"><Redirect to="/" /></Route>
          <Route path="/bantu-knots-styles"><Redirect to="/" /></Route>
          <Route path="/braids-styles"><Redirect to="/" /></Route>
          <Route path="/cornrows-styles"><Redirect to="/" /></Route>
          <Route path="/crochet-braids-styles"><Redirect to="/" /></Route>
          <Route path="/eccentric-hairstyles"><Redirect to="/" /></Route>
          <Route path="/hair-care-color"><Redirect to="/" /></Route>
          <Route path="/hair-color"><Redirect to="/" /></Route>
          <Route path="/hair-extension-styles"><Redirect to="/" /></Route>
          <Route path="/hair-relaxing"><Redirect to="/" /></Route>
          <Route path="/kids-braids-and-twists"><Redirect to="/" /></Route>
          <Route path="/kids-cornrows"><Redirect to="/" /></Route>
          <Route path="/kids-twists"><Redirect to="/" /></Route>
          <Route path="/locs-universe"><Redirect to="/" /></Route>
          <Route path="/prom-hairstyles"><Redirect to="/" /></Route>
          <Route path="/traditional-makeup-styles"><Redirect to="/" /></Route>
          <Route path="/weave-styles"><Redirect to="/" /></Route>
          <Route path="/hairsalonssydney" component={HairSalonLanding} />


          <Route path="/wedding-hairstyles"><Redirect to="/" /></Route>
          <Route path="/wig-install-styles"><Redirect to="/" /></Route>
          <Route path="/login" component={Login} />
           <Route path="/verify-phone" component={PhoneVerification} />
            <Route path="/auth/callback" component={OAuthCallbackPage} />
            <Route path="/forgot-password" component={ForgotPasswordPage} />
            <Route path="/reset-password/:token" component={ResetPasswordPage} />
          
          <Route path="/signup" component={Signup} />
          <Route path="/professional-login" component={ProfessionalLogin} />
          <Route path="/professional-signup" component={ProfessionalSignup} />
          {/* <Route path="/phone-verification" component={PhoneVerification} /> */}
          <Route path="/get-started"><Redirect to="/professional-signup" /></Route>
          <Route path="/get-started-signup" component={GetStartedSignup} />
          <Route path="/email-signup" component={EmailSignup} />
          <Route path="/become-stylist" component={BecomeAStylist} />
          <Route path="/subscription-selection"><ProtectedProRoute><SubscriptionSelection /></ProtectedProRoute></Route>
          <Route path="/test-errors" component={ErrorHandlingTest} />
          <Route path="/hairStyle-inspiration" component={HairStyleInspiration} />
          <Route path="/nailStyle-inspiration" component={NailStyleInspiration} />
          <Route path="/search" component={SearchResults} />
          <Route path="/search-results" component={SearchResults} />
          <Route path="/beauty-pro/:id" component={StylistProfile} />
          {/* <Route path="/professional/:id" component={ProfessionalProfile} /> */}
          {/* <Route path="/contact-professional/:id" component={ContactProfessional} /> */}
          <Route path="/auth/google/callback" component={GoogleCallback} />
          <Route path="/blog" component={Blog} />
          <Route path="/blog/:slug" component={BlogArticle} />
          <Route path="/terms" component={TermsAndConditions} />
          <Route path="/terms-and-conditions" component={TermsAndConditions} />
          <Route path="/resources" component={Resources} />
          <Route path="/faq" component={FAQ} />
          <Route path="/contact" component={ContactUs} />
          <Route path="/contact-us" component={ContactUs} />
          <Route path="/about" component={AboutUs} />
          <Route path="/about-us" component={AboutUs} />
          <Route path="/privacy" component={PrivacyPolicy} />
          <Route path="/privacy-policy" component={PrivacyPolicy} />
          <Route path="/careers" component={Careers} />
          <Route path="/cancellation-policy" component={CancellationPolicy} />
          <Route path="/help-center" component={HelpCenter} />
          <Route path="/help-center-clients" component={HelpCenterClients} />
          <Route path="/help-center-professionals" component={HelpCenterProfessionals} />

          <Route path="/help/getting-started-guide" component={GettingStartedGuide} />
          <Route path="/help/stripe-payout-setup" component={StripePayoutGuide} />
          <Route path="/help/managing-appointments" component={ManagingAppointmentsGuide} />
          <Route path="/help/managing-bookings" component={ManagingBookingsGuide} />
          <Route path="/help/payout-setup" component={PayoutSetupGuide} />
          <Route path="/help/free-plan" component={FreePlanGuide} />
          <Route path="/help/pro-plan" component={ProPlanGuide} />
          <Route path="/help/getting-reviews" component={ReviewManagementGuide} />
          <Route path="/help/platform-fees" component={PlatformFeesGuide} />
          <Route path="/help/deposits" component={DepositGuide} />

          {/* Help Pages */}
          <Route path="/help" component={HelpCenter } />
          <Route path="/help/guides/getting-started" component={GettingStartedGuide} />
          <Route path="/help/guides/stripe-payouts" component={StripePayoutGuide } />
          <Route path="/help/guides/managing-bookings" component={ManagingBookingsGuide } />
          <Route path="/help/cancellation-policy" component={CancellationPolicy } />
          <Route path="/help/guides/free-plan" component={FreePlanGuide } />
          <Route path="/help/guides/pro-plan" component={ProPlanGuide } />
          <Route path="/help/guides/review-management" component={ReviewManagementGuide } />
          <Route path="/help/guides/platform-fees" component={PlatformFeesGuide} />
          <Route path="/help/guides/deposits" component={DepositGuide } />


          <Route path="/signup-success" component={SignupSuccess} />
          <Route path="/test-email-flow" component={TestEmailFlow} />

          {/* =================================================================== */}
          {/* ================= PROTECTED CLIENT ROUTES ========================= */}
          {/* =================================================================== */}
          <Route path="/my-appointments/:id?"><ProtectedRoute><MyAppointments /></ProtectedRoute></Route>
          <Route path="/wallet"><ProtectedRoute><MyWallet /></ProtectedRoute></Route>
          <Route path="/favorites"><ProtectedRoute><MyFavorites /></ProtectedRoute></Route>
          <Route path="/notifications"><ProtectedRoute><AllNotifications /></ProtectedRoute></Route>
          {/* <Route path="/settings"><ProtectedRoute><Settings /></ProtectedRoute></Route> */}
          <Route path="/change-password"><ProtectedRoute><ChangePassword /></ProtectedRoute></Route>
          <Route path="/email-preferences"><ProtectedRoute><EmailPreferences /></ProtectedRoute></Route>
          {/* Public invite landing pages */}
          <Route path="/invite/:code" component={Invite} />
          <Route path="/pro-invite/:code" component={ProInvite} />
          
          {/* Protected referral dashboard pages */}
          <Route path="/invite-friends"><ProtectedRoute><InviteAndEarn /></ProtectedRoute></Route>
          <Route path="/invite"><ProtectedRoute><InviteAndEarn /></ProtectedRoute></Route>
          <Route path="/invite-and-earn"><ProtectedRoute><InviteAndEarn /></ProtectedRoute></Route>
          <Route path="/profile"><ProtectedRoute><Profile /></ProtectedRoute></Route>
          <Route path="/leave-review"><ProtectedRoute><LeaveReview /></ProtectedRoute></Route>
          <Route path="/cancel-appointment/:appointmentId"><ProtectedRoute><CancelAppointment /></ProtectedRoute></Route>
          <Route path="/reschedule-appointment/:appointmentId"><ProtectedRoute><RescheduleAppointment /></ProtectedRoute></Route>
          <Route path="/rewards"><ProtectedRoute><Rewards /></ProtectedRoute></Route>
          <Route path="/client-dashboard"><ProtectedRoute><ClientDashboard /></ProtectedRoute></Route>
          <Route path="/client-overview"><ProtectedRoute><ClientOverview /></ProtectedRoute></Route>
          <Route path="/client-revenue"><ProtectedRoute><ClientRevenue /></ProtectedRoute></Route>
          <Route path="/client-stats"><ProtectedRoute><ClientStats /></ProtectedRoute></Route>
          <Route path="/support"><ProtectedRoute><Support /></ProtectedRoute></Route>
          <Route path="/booking/:professionalId/:serviceId"><ProtectedRoute><Booking /></ProtectedRoute></Route>
          {/* <Route path="/booking"><ProtectedRoute><Booking /></ProtectedRoute></Route> */}
          <Route path="/payment/:bookingId"><ProtectedRoute><Payment /></ProtectedRoute></Route>
          <Route path="/payment"><ProtectedRoute><Payment /></ProtectedRoute></Route>
          <Route path="/payment-escrow"><ProtectedRoute><PaymentEscrow /></ProtectedRoute></Route>
          <Route path="/payment-success"><ProtectedRoute><PaymentSuccess /></ProtectedRoute></Route>
          <Route path="/confirmation/:bookingId"><ProtectedRoute><BookingConfirmation /></ProtectedRoute></Route>
          <Route path="/confirmation"><ProtectedRoute><Confirmation /></ProtectedRoute></Route>
          <Route path="/checkout"><ProtectedRoute><Checkout /></ProtectedRoute></Route>
          <Route path="/service-completion/:bookingId"><ProtectedRoute><ServiceCompletion /></ProtectedRoute></Route>

          {/* =================================================================== */}
          {/* ================ PROTECTED PROFESSIONAL ROUTES ==================== */}
          {/* =================================================================== */}
          <Route path="/pro-confirmation"><ProtectedProRoute><ProConfirmation /></ProtectedProRoute></Route>
          <Route path="/refer-a-pro"><ProtectedProRoute><ReferAPro /></ProtectedProRoute></Route>
          <Route path="/invite-pro"><ProtectedProRoute><InvitePro /></ProtectedProRoute></Route>
          <Route path="/profile-viewers"><ProtectedProRoute><ProfileViewers /></ProtectedProRoute></Route>
          <Route path="/promotions" component={ProOnPromotion} />
          <Route path="/pro-on-promotion" component={ProOnPromotion} />

          {/* Dashboards */}
          <Route path="/dashboard"><ProtectedProRoute><DashboardRouter /></ProtectedProRoute></Route>
          <Route path="/pro-dashboard"><ProtectedProRoute><DashboardRouter /></ProtectedProRoute></Route>
          <Route path="/dashboard-free"><ProtectedProRoute><ProDashboardFree /></ProtectedProRoute></Route>
          <Route path="/dashboard-pro"><ProtectedProRoute><ProDashboardPro /></ProtectedProRoute></Route>

          <Route path="/pro-calendar"><ProtectedProRoute><CalendarPage/></ProtectedProRoute></Route>
          <Route path="/pro-products"><ProtectedProRoute><ProProducts /></ProtectedProRoute></Route>
          <Route path="/client-list"><ProtectedProRoute><ClientList /></ProtectedProRoute></Route>
          <Route path="/payments"><ProtectedProRoute><Payments /></ProtectedProRoute></Route>
          <Route path="/my-profile"><ProtectedProRoute><MyProfile/></ProtectedProRoute></Route>
          <Route path="/my-gallery"><ProtectedProRoute><MyGallery /></ProtectedProRoute></Route>
          <Route path="/my-reviews"><ProtectedProRoute><MyReviews /></ProtectedProRoute></Route>
          <Route path="/pro-settings"><ProtectedProRoute><ProSettings /></ProtectedProRoute></Route>
          <Route path="/profile-saved"><ProtectedProRoute><ProfileSaved /></ProtectedProRoute></Route>

          <Route path="/onboarding">
                        <ProtectedProRoute>
                            <OnboardingWizard />
                        </ProtectedProRoute>
          </Route>

          {/* Onboarding Steps for Professionals */}
          <Route path="/professional-details"><ProtectedProRoute><ProfessionalDetails /></ProtectedProRoute></Route>
          {/* THis component is on boarding services page */}
          <Route path="/professional-services"><ProtectedProRoute><ProfessionalServices /></ProtectedProRoute></Route>
          {/* This component is onboarding profile form with gallery */}
          <Route path="/professional-profile-form"><ProtectedProRoute><ProfessionalProfileForm /></ProtectedProRoute></Route>

          {/* This component is onboarding availability selection */}
          <Route path="/professional-availability"><ProtectedProRoute><ProfessionalAvailability /></ProtectedProRoute></Route>
          <Route path="/professional-plan"><ProtectedProRoute><ProfessionalPlan /></ProtectedProRoute></Route>
          <Route path="/checkout-success"><ProtectedProRoute><CheckoutSuccess /></ProtectedProRoute></Route>
          <Route path="/free-plan-welcome"><ProtectedProRoute><FreePlanWelcome /></ProtectedProRoute></Route>
          <Route path="/pro-analytics/conversion"><ProtectedProRoute><ProAnalyticsConversion /></ProtectedProRoute></Route>
          <Route path="/pro-analytics/peak-hours"><ProtectedProRoute><ProAnalyticsPeakHours /></ProtectedProRoute></Route>
          <Route path="/pro-analytics/client-retention"><ProtectedProRoute><ProAnalyticsClientRetention /></ProtectedProRoute></Route>
          <Route path="/analytics/profile-views"><ProtectedProRoute><ProProfileViewers /></ProtectedProRoute></Route>
          <Route path="/business-insights"><ProtectedProRoute><BusinessInsights /></ProtectedProRoute></Route>
          <Route path="/chat"><ProtectedRoute><ModernChatPage/> </ProtectedRoute></Route>
          <Route path="/billing"><ProtectedRoute><BillingPage /></ProtectedRoute></Route>
          <Route path="/chat/:id"><ProtectedProRoute><Discussion /></ProtectedProRoute></Route>
          <Route path="/chat/:professionalId"><ProtectedProRoute><Discussion /></ProtectedProRoute></Route>

          {/* =================================================================== */}
          {/* ======================= ADMIN ROUTES ============================= */}
          {/* =================================================================== */}
          {/* Admin panel is now a completely separate application */}
          {/* Access it at http://localhost:3001 (or your admin panel URL) */}

          {/* Fallback for any route not matched */}
          <Route component={NotFound} />
        </Switch>
      </main>
      {/* <Footer /> */}
    </div>
  );
}

// Analytics loader component - loads after page load
function AnalyticsLoader() {
  useEffect(() => {
    // Load analytics only after page is fully loaded
    const loadAnalytics = () => {
      // Google Analytics
      if (!window.dataLayer) {
        window.dataLayer = [];
      }
      if (!window.gtag) {
        window.gtag = function() {
          window.dataLayer.push(arguments);
        };
      }
      
      // Load Google Analytics script
      const gtagScript = document.createElement('script');
      gtagScript.async = true;
      gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-68HTL47D7L';
      document.head.appendChild(gtagScript);
      
      gtagScript.onload = () => {
        window.gtag('js', new Date());
        window.gtag('config', 'G-68HTL47D7L');
      };
      
      // TikTok Pixel
      if (!window.ttq) {
        (function(w, d, t) {
          w.TiktokAnalyticsObject = t;
          const ttq = w[t] = w[t] || [];
          ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
          ttq.setAndDefer = function(t, e) {
            t[e] = function() {
              t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
            };
          };
          for (let i = 0; i < ttq.methods.length; i++) {
            ttq.setAndDefer(ttq, ttq.methods[i]);
          }
          ttq.instance = function(t) {
            const e = ttq._i[t] || [];
            for (let n = 0; n < ttq.methods.length; n++) {
              ttq.setAndDefer(e, ttq.methods[n]);
            }
            return e;
          };
          ttq.load = function(e, n) {
            const r = "https://analytics.tiktok.com/i18n/pixel/events.js";
            const o = n && n.partner;
            ttq._i = ttq._i || {};
            ttq._i[e] = [];
            ttq._i[e]._u = r;
            ttq._t = ttq._t || {};
            ttq._t[e] = +new Date;
            ttq._o = ttq._o || {};
            ttq._o[e] = n || {};
            const script = document.createElement("script");
            script.type = "text/javascript";
            script.async = true;
            script.src = r + "?sdkid=" + e + "&lib=" + t;
            const firstScript = document.getElementsByTagName("script")[0];
            firstScript.parentNode.insertBefore(script, firstScript);
          };
          
          ttq.load('D58TLJBC77U7I2651UFG');
          ttq.page();
        })(window, document, 'ttq');
      }
    };
    
    // Load after a short delay to ensure page is interactive
    if (document.readyState === 'complete') {
      setTimeout(loadAnalytics, 100);
    } else {
      window.addEventListener('load', () => {
        setTimeout(loadAnalytics, 100);
      });
    }
  }, []);
  
  return null;
}

// The App component is the TOP-LEVEL component. It sets up all the "Providers"
// for the entire application. This is the correct structure.
function App() {
  return (
    <LanguageProvider>
      <LocationProvider>
        <ToastProvider>
          <Provider store={store}>
            <QueryClientProvider client={queryClient}>
              <SocketProvider>
                <AnalyticsLoader />
                <Router />
                <Toaster />
                <CookieConsent />
              </SocketProvider>
            </QueryClientProvider>
          </Provider>
        </ToastProvider>
      </LocationProvider>
    </LanguageProvider>
  );
}

export default App;
