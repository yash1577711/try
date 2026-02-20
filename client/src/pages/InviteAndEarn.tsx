import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import referralApi, { ReferralHistoryItem } from '../api/referralApi';
import { useLanguage } from '@/contexts/LanguageContext';
import Loader from '@/components/Loader';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Copy: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></Icon>;
const Share2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg></Icon>;

export default function InviteAndEarn() {
  const { t, language } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [referralLink, setReferralLink] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [walletBalance, setWalletBalance] = useState(0);
  const [referralCount, setReferralCount] = useState(0);

  // Check if we're in production
  const isProduction = window.location.hostname !== 'localhost' && 
                       window.location.hostname !== '127.0.0.1' &&
                       window.location.hostname !== '';
  
  // Production domain for referral links
  const productionDomain = 'https://tressmee.com';

  // Fetch referral link and wallet balance
  const { data: referralData, isLoading: isLoadingLink, refetch: refetchWalletBalance } = useQuery({
    queryKey: ['referralLink'],
    queryFn: async () => {
      const data = await referralApi.getMyReferralLink();
      
      // Always use production domain for referral link in production
      let link = data.referralLink;
      if (isProduction && data.referralCode) {
        // Replace any domain with the production domain
        link = `${productionDomain}/invite/${data.referralCode}`;
      } else if (!isProduction && data.referralCode) {
        // In development, use current origin
        link = `${window.location.origin}/invite/${data.referralCode}`;
      }
      
      setReferralLink(link);
      setReferralCode(data.referralCode);
      setWalletBalance(data.walletBalance);
      setReferralCount(data.referralCount);
      return data;
    },
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true
  });

  // Fetch referral history
  const { data: historyData, isLoading: isLoadingHistory } = useQuery({
    queryKey: ['referralHistory'],
    queryFn: async () => {
      return await referralApi.getReferralHistory();
    }
  });

  // Refetch wallet balance when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refetchWalletBalance();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    refetchWalletBalance();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [refetchWalletBalance]);

  const copyToClipboard = async (text: string): Promise<boolean> => {
    // Try modern clipboard API first
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        console.warn('Clipboard API failed, trying fallback:', err);
      }
    }
    
    // Fallback for older browsers and mobile devices
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        return true;
      } else {
        throw new Error('execCommand copy failed');
      }
    } catch (err) {
      console.error('Fallback copy failed:', err);
      return false;
    }
  };

  const handleCopy = async () => {
    if (!referralLink) return;
    
    const success = await copyToClipboard(referralLink);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      // If copy fails, try to select the text so user can manually copy
      const linkElement = document.querySelector('[data-referral-link]') as HTMLElement;
      if (linkElement) {
        const range = document.createRange();
        range.selectNodeContents(linkElement);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    }
  };

  const handleShare = (platform: 'whatsapp' | 'sms' | 'email') => {
    const message = t('inviteAndEarn.shareMessage').replace('{link}', referralLink);
    const subject = t('inviteAndEarn.shareSubject');
    
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    } else if (platform === 'sms') {
      window.open(`sms:?body=${encodeURIComponent(message)}`, '_blank');
    } else if (platform === 'email') {
      window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`, '_blank');
    }
  };
  
  const formatDate = (dateString: string) => {
    const locale = language === 'fr' ? 'fr-CA' : 'en-US';
    return new Date(dateString).toLocaleDateString(locale, {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusClasses = (status: string) => {
    const completedText = t('inviteAndEarn.completed');
    const pendingText = t('inviteAndEarn.pending');
    if (status.includes(completedText) || status.includes('Completed')) return 'bg-green-100 text-green-800';
    if (status.includes('Registered')) return 'bg-blue-100 text-blue-800';
    if (status.includes(pendingText) || status.includes('Pending')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  if (isLoadingLink) {
    return <Loader fullScreen size="lg" text={t('inviteAndEarn.loading')} />;
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 lg:py-12 w-full max-w-7xl">
        {/* Page Header */}
        <div className="text-center mb-6 sm:mb-8 md:mb-10 lg:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
            {t('inviteAndEarn.title')}
          </h1>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {/* Left Section - Referral Dashboard */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-5 md:space-y-6">
            {/* Wallet Balance Card */}
            <div className="rounded-lg p-4 sm:p-5 md:p-6 shadow-sm" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
              <div className="flex items-center justify-between gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-700 mb-1">{t('inviteAndEarn.yourWalletBalance')}</p>
                  <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">$ {walletBalance.toFixed(2)}</p>
                  <p className="text-xs text-gray-600 mt-1">{t('inviteAndEarn.availableForNextBooking')}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-700">{t('inviteAndEarn.referrals')}</p>
                  <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">{referralCount}/5</p>
                </div>
              </div>
            </div>

            {/* Referral History Table */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto -mx-3 sm:mx-0">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
                      <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">{t('inviteAndEarn.friend')}</th>
                      <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">{t('inviteAndEarn.date')}</th>
                      <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">{t('inviteAndEarn.credit')}</th>
                      <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">{t('inviteAndEarn.status')}</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {isLoadingHistory ? (
                      <tr>
                        <td colSpan={4} className="px-3 sm:px-4 py-6 sm:py-8 text-center">
                          <Loader size="md" text={t('inviteAndEarn.loadingReferralHistory')} />
                        </td>
                      </tr>
                    ) : historyData?.referrals && historyData.referrals.length > 0 ? (
                      historyData.referrals.map((ref: ReferralHistoryItem, index: number) => {
                        // Format credit to match image: "$10 Credit" (remove + if present)
                        const formattedCredit = ref.credit ? ref.credit.replace(/^\+/, '') : '$10 Credit';
                        // Format status to match image: show only "Completed" or "Pending"
                        // Check for both English and translated statuses
                        const completedText = t('inviteAndEarn.completed');
                        const pendingText = t('inviteAndEarn.pending');
                        let formattedStatus = ref.status;
                        if (ref.status.includes('Completed') || ref.status.toLowerCase().includes('completed')) {
                          formattedStatus = completedText;
                        } else if (ref.status.includes('Pending') || ref.status.toLowerCase().includes('pending')) {
                          formattedStatus = pendingText;
                        }
                        return (
                          <tr key={ref.id || index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                            <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-900 break-words">{ref.friendEmail || ref.friendName || 'Pending'}</td>
                            <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600 whitespace-nowrap">{formatDate(ref.date)}</td>
                            <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-semibold text-gray-900 whitespace-nowrap">{formattedCredit}</td>
                            <td className="px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm">
                              <span className={`inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClasses(ref.status)}`}>
                                {formattedStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-3 sm:px-4 py-6 sm:py-8 text-center text-gray-500 text-xs sm:text-sm">
                          {t('inviteAndEarn.noReferralsYet')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Section - How It Works & Referral Link */}
          <div className="lg:col-span-1 space-y-4 sm:space-y-5 md:space-y-6">
            {/* How It Works */}
            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-5 md:p-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4 text-center">{t('inviteAndEarn.howItWorks')}</h2>
              <p className="text-xs sm:text-sm text-gray-700 mb-4 sm:mb-5 md:mb-6 text-left">
                {t('inviteAndEarn.howItWorksDesc')}
              </p>
              
              <div className="space-y-4 sm:space-y-5 md:space-y-6">
                {/* Step 1 */}
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full font-bold text-xs sm:text-sm bg-white border-2" style={{ color: '#FF63E9', borderColor: '#FF63E9' }}>
                    1
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold mb-1 text-sm sm:text-base" style={{ color: '#FF63E9' }}>{t('inviteAndEarn.step1Title')}</h3>
                    <p className="text-xs sm:text-sm text-gray-700 break-words">{t('inviteAndEarn.step1Desc')}</p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full font-bold text-xs sm:text-sm bg-white border-2" style={{ color: '#FF63E9', borderColor: '#FF63E9' }}>
                    2
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold mb-1 text-sm sm:text-base" style={{ color: '#FF63E9' }}>{t('inviteAndEarn.step2Title')}</h3>
                    <p className="text-xs sm:text-sm text-gray-700 break-words">{t('inviteAndEarn.step2Desc')}</p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full font-bold text-xs sm:text-sm bg-white border-2" style={{ color: '#FF63E9', borderColor: '#FF63E9' }}>
                    3
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold mb-1 text-sm sm:text-base" style={{ color: '#FF63E9' }}>{t('inviteAndEarn.step3Title')}</h3>
                    <p className="text-xs sm:text-sm text-gray-700 break-words">{t('inviteAndEarn.step3Desc')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Your Referral Link */}
            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-5 md:p-6">
              <div className="flex items-center justify-between mb-2 sm:mb-3 gap-2">
                <label className="block text-xs sm:text-sm text-gray-700 flex-1 min-w-0">{t('inviteAndEarn.yourReferralLink')}</label>
                <div className="flex items-center gap-1 sm:gap-2">
                  <button
                    onClick={() => handleShare('whatsapp')}
                    className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center"
                    title={t('inviteAndEarn.share')}
                  >
                    <Share2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                  </button>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center"
                    title={t('inviteAndEarn.copy')}
                  >
                    {copied ? (
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <Copy className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                    )}
                  </button>
                </div>
              </div>
              <div className="border-2 border-dashed rounded-lg p-3 sm:p-4" style={{ borderColor: 'rgba(255, 99, 233, 0.3)' }}>
                <p 
                  data-referral-link
                  className="text-xs sm:text-sm font-mono break-all select-all cursor-text" 
                  style={{ color: '#FF63E9' }}
                  onClick={(e) => {
                    // Select text on click for easier mobile copying
                    const range = document.createRange();
                    range.selectNodeContents(e.currentTarget);
                    const selection = window.getSelection();
                    if (selection) {
                      selection.removeAllRanges();
                      selection.addRange(range);
                    }
                  }}
                >
                  {referralLink || t('inviteAndEarn.loading')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
