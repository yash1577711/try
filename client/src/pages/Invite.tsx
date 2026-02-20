import React, { useEffect, useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import referralApi from '../api/referralApi';
import { colors } from '../lib/colors';
import Loader from '../components/Loader';
import { useLanguage } from '../contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Gift: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect width="20" height="5" x="2" y="7"/><line x1="12" x2="12" y1="22" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg></Icon>;
const ArrowRight: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></Icon>;

export default function Invite() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute('/invite/:code');
  const code = match ? params?.code : null;
  const [referrerName, setReferrerName] = useState<string>('');
  
  // Debug logging
  useEffect(() => {
  }, [match, code, params]);
  
  // Redirect if route doesn't match
  useEffect(() => {
    if (!match) {
      setLocation('/signup');
    }
  }, [match, setLocation]);

  // Fetch referrer info
  const { data: referrerData, isLoading, isError, error } = useQuery({
    queryKey: ['referrerInfo', code],
    queryFn: async () => {
      if (!code) {
        throw new Error('No referral code provided');
      }
      try {
        const data = await referralApi.getReferrerInfo(code);
        setReferrerName(data.referrerName);
        // Store referral code in localStorage for registration
        localStorage.setItem('referralCode', code);
        return data;
      } catch (err) {
        throw err;
      }
    },
    enabled: !!code && !!match,
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handleSignUp = () => {
    // Navigate to signup page with referral code in URL parameter
    // This ensures the code persists even if localStorage is cleared
    if (code) {
      setLocation(`/signup?ref=${code}`);
    } else {
      setLocation('/signup');
    }
  };

  // Show loading state only if we have a code and query is loading
  if ((isLoading && code) || (!code && match)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader size="lg" />
      </div>
    );
  }

  // Show error state if query failed or no data after loading
  if (isError || (!isLoading && code && !referrerData)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto px-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{t('invite.invalidLink')}</h1>
          <p className="text-gray-600 mb-6">
            {error?.response?.data?.message || error?.message || t('invite.invalidLinkDesc')}
          </p>
          <button
            onClick={() => setLocation('/signup')}
            className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            {t('invite.signUpAnyway')}
          </button>
        </div>
      </div>
    );
  }
  
  // If no code and route doesn't match, redirect (handled by useEffect)
  if (!code || !match) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-3 sm:px-4 md:px-6 py-8 sm:py-12">
      <div className="max-w-5xl w-full">
        {/* Main White Card with Pink Border and Shadow */}
        <div 
          className="bg-white rounded-lg p-5 sm:p-6 md:p-8 lg:p-10"
          style={{
            border: '1px solid rgba(255, 99, 233, 0.25)', // Light pink border with opacity
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' // Soft shadow
          }}
        >
          {/* Header - Centered, Large, Bold, Dark Gray/Black */}
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-6 sm:mb-8 text-center">
            {t('invite.invitedYouToJoin').replace('{name}', referrerName || 'Batteries Expert')}
          </h1>
          
          {/* Main Content - Two Column Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 md:gap-8">
            {/* Left Section - Discount Offer Box */}
            <div 
              className="rounded-lg p-4 sm:p-5 md:p-6 flex flex-col justify-between min-h-[140px] sm:min-h-[150px] md:min-h-[160px]"
              style={{
                backgroundColor: 'rgba(255, 99, 233, 0.08)', // Light pink background
                border: '1px solid rgba(255, 99, 233, 0.25)', // Light pink border
                boxShadow: '0 1px 4px rgba(0, 0, 0, 0.08)' // Subtle shadow
              }}
            >
              {/* Discount Text - Large, Bold, Dark Gray/Black */}
              <p className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-0">
                {t('invite.enjoyDiscount')}
              </p>
              
              {/* Signup Button - Pink Gradient, White Text, Rounded */}
              <button
                onClick={handleSignUp}
                className="w-full text-white font-semibold py-2 sm:py-2.5 px-4 sm:px-5 rounded-lg transition-all shadow-md hover:shadow-lg text-sm sm:text-base mt-0"
                style={{
                  background: `linear-gradient(to bottom, ${colors.pink}, rgba(228, 82, 225, 0.95))`, // Pink gradient (lighter at top #FF63E9, darker at bottom #E452E1)
                }}
              >
                {t('invite.signupNow')}
              </button>
            </div>

            {/* Right Section - Steps List */}
            <div className="flex flex-col justify-center space-y-4 sm:space-y-5 md:space-y-6 mt-4 md:mt-0">
              {/* Step 1 */}
              <div className="flex items-center gap-3 sm:gap-4">
                <div 
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: colors.pink }} // Solid pink circle
                >
                  <span className="text-white font-bold text-sm sm:text-base">1</span>
                </div>
                <p 
                  className="font-bold text-sm sm:text-base md:text-lg"
                  style={{ color: colors.pink }} // Bold pink text
                >
                  {t('invite.step1')}
                </p>
              </div>

              {/* Step 2 */}
              <div className="flex items-center gap-3 sm:gap-4">
                <div 
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: colors.pink }} // Solid pink circle
                >
                  <span className="text-white font-bold text-sm sm:text-base">2</span>
                </div>
                <p 
                  className="font-bold text-sm sm:text-base md:text-lg"
                  style={{ color: colors.pink }} // Bold pink text
                >
                  {t('invite.step2')}
                </p>
              </div>

              {/* Step 3 */}
              <div className="flex items-center gap-3 sm:gap-4">
                <div 
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: colors.pink }} // Solid pink circle
                >
                  <span className="text-white font-bold text-sm sm:text-base">3</span>
                </div>
                <p 
                  className="font-bold text-sm sm:text-base md:text-lg"
                  style={{ color: colors.pink }} // Bold pink text
                >
                  {t('invite.step3')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

