import React, { useEffect, useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import proReferralApi from '../api/proReferralApi';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Gift: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect width="20" height="5" x="2" y="7"/><line x1="12" x2="12" y1="22" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg></Icon>;
const ArrowRight: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></Icon>;
const Check: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></Icon>;

export default function ProInvite() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute('/pro-invite/:code');
  const code = match ? params?.code : null;
  const [referrerName, setReferrerName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Redirect if route doesn't match
  useEffect(() => {
    if (!match) {
      setLocation('/professional-signup');
    }
  }, [match, setLocation]);

  // Fetch referrer info
  const { data: referrerData } = useQuery({
    queryKey: ['proReferrerInfo', code],
    queryFn: async () => {
      if (!code) throw new Error('No referral code provided');
      const data = await proReferralApi.getProReferrerInfo(code);
      setReferrerName(data.referrerName);
      return data;
    },
    enabled: !!code,
    onSuccess: () => {
      // Store referral code in localStorage for registration
      if (code) {
        localStorage.setItem('proReferralCode', code);
      }
      setIsLoading(false);
    },
    onError: () => {
      setIsLoading(false);
    }
  });

  const handleSignUp = () => {
    // Navigate to professional signup page with referral code in URL parameter
    // This ensures the code persists even if localStorage is cleared
    if (code) {
      setLocation(`/professional-signup?ref=${code}`);
    } else {
      setLocation('/professional-signup');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!referrerData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto px-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Referral Link</h1>
          <p className="text-gray-600 mb-6">This referral link is not valid. Please check the link and try again.</p>
          <button
            onClick={() => setLocation('/professional-signup')}
            className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Sign Up Anyway
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-12 text-center">
          <Gift className="w-16 h-16 text-pink-600 mx-auto mb-6" />
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {referrerName} invited you to join TressMee!
          </h1>
          
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl p-6 mb-8 border-2 border-pink-200">
            <p className="text-lg font-semibold text-gray-800 mb-4">
              Special Benefits for You:
            </p>
            <div className="space-y-3 text-left">
              <div className="flex items-start gap-3">
                <Check className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900">1 Month FREE Pro Membership</p>
                  <p className="text-sm text-gray-600">Unlock all premium features and visibility benefits</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900">$50 CAD Social Media Promotion Boost</p>
                  <p className="text-sm text-gray-600">Get professionally boosted on TressMee's official social media channels</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-center gap-3 text-gray-700">
              <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">1</div>
              <p className="text-left">Sign up as a beauty professional</p>
            </div>
            <div className="flex items-center justify-center gap-3 text-gray-700">
              <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">2</div>
              <p className="text-left">Complete your business profile and verification</p>
            </div>
            <div className="flex items-center justify-center gap-3 text-gray-700">
              <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">3</div>
              <p className="text-left">Subscribe to Pro membership (no charge during free period)</p>
            </div>
            <div className="flex items-center justify-center gap-3 text-gray-700">
              <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold">4</div>
              <p className="text-left">Enjoy your free month and social media boost!</p>
            </div>
          </div>

          <button
            onClick={handleSignUp}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-lg transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-lg"
          >
            Sign Up as Pro
            <ArrowRight className="w-5 h-5" />
          </button>

          <p className="text-xs text-gray-500 mt-6">
            * Free membership activates when you subscribe. Payment details are required but no charge will be made during the free period.
          </p>
        </div>
      </div>
    </div>
  );
}

