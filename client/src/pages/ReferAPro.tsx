import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import proReferralApi, { ProReferralHistoryItem } from '../api/proReferralApi';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Copy: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></Icon>;
const Check: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></Icon>;
const Share2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg></Icon>;
const Gift: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect width="20" height="5" x="2" y="7"/><line x1="12" x2="12" y1="22" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg></Icon>;

// --- START INLINE UI COMPONENTS ---
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline'|'ghost', children: React.ReactNode }> = ({ children, className, variant, ...props }) => {
    let baseClasses = 'inline-flex items-center justify-center font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 px-4 py-2 text-sm';
    if (variant === 'outline') baseClasses += ' border border-gray-300 bg-transparent hover:bg-gray-100';
    else if (variant === 'ghost') baseClasses += ' hover:bg-gray-100';
    else baseClasses += ' bg-gray-900 text-white hover:bg-gray-800';
    return <button className={`${baseClasses} ${className}`} {...props}>{children}</button>
};
// --- END INLINE UI COMPONENTS ---

export default function ReferAPro() {
  const [copied, setCopied] = useState(false);
  const [referralLink, setReferralLink] = useState('');
  const [referralCode, setReferralCode] = useState('');

  // Fetch referral link
  const { data: referralData, isLoading: isLoadingLink } = useQuery({
    queryKey: ['proReferralLink'],
    queryFn: async () => {
      const data = await proReferralApi.getMyProReferralLink();
      setReferralLink(data.referralLink);
      setReferralCode(data.referralCode);
      return data;
    }
  });

  // Fetch referral history
  const { data: historyData, isLoading: isLoadingHistory } = useQuery({
    queryKey: ['proReferralHistory'],
    queryFn: async () => {
      return await proReferralApi.getProReferralHistory();
    }
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (platform: 'whatsapp' | 'sms' | 'email') => {
    const message = `Hey, you should check this out on TressMee, a super easy way to book hair services and all kind of beauty services.\n\nJoin as a beauty professional and get 1 month FREE Pro membership + $50 CAD social media promotion boost.\n\n${referralLink}`;
    
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    } else if (platform === 'sms') {
      window.open(`sms:?body=${encodeURIComponent(message)}`, '_blank');
    } else if (platform === 'email') {
      window.open(`mailto:?subject=Check out TressMee&body=${encodeURIComponent(message)}`, '_blank');
    }
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusClasses = (status: string) => {
    if (status.includes('Completed')) return 'bg-green-100 text-green-800';
    if (status.includes('Registered')) return 'bg-blue-100 text-blue-800';
    if (status.includes('Invite Sent')) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  if (isLoadingLink) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-3">Refer a Beauty Pro</h1>
          <p className="text-lg text-gray-600">Help grow the TressMee community and reward other professionals.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-12">
          {/* Referral Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center">
            <Gift className="w-12 h-12 text-pink-600 mx-auto mb-4" />
            <p className="text-gray-700 font-medium mb-4">
              When an invited beauty professional completes registration and verification:
            </p>
            <div className="bg-pink-50 rounded-lg p-4 mb-4">
              <p className="text-sm font-semibold text-pink-900 mb-2">They Receive:</p>
              <ul className="text-left text-sm text-gray-700 space-y-1">
                <li>✓ 1 month FREE Pro Membership</li>
                <li>✓ $50 CAD social media promotion boost</li>
              </ul>
            </div>
            <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-4 my-6">
              <p className="text-gray-500 text-sm mb-1">Your Referral Link</p>
              <p className="text-sm font-mono text-gray-800 break-all">{referralLink}</p>
            </div>
            <div className="flex gap-2 mb-4">
              <Button onClick={handleCopy} className="flex-1 bg-pink-600 hover:bg-pink-700 text-white">
                {copied ? <><Check className="h-5 w-5 mr-2" /> Copied!</> : <><Copy className="h-5 w-5 mr-2" /> Copy Link</>}
              </Button>
              <Button onClick={() => handleShare('whatsapp')} variant="outline" className="flex-1">
                <Share2 className="h-5 w-5 mr-2" /> Share
              </Button>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => handleShare('sms')} variant="ghost" className="flex-1 text-sm">
                SMS
              </Button>
              <Button onClick={() => handleShare('email')} variant="ghost" className="flex-1 text-sm">
                Email
              </Button>
            </div>
          </div>

          {/* How it Works */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 text-center md:text-left">How it Works</h2>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-pink-100 text-pink-600 rounded-full font-bold text-lg">1</div>
              <div>
                <h3 className="font-semibold text-gray-800">Share Your Link</h3>
                <p className="text-gray-600">Send your unique referral link to other beauty professionals.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full font-bold text-lg">2</div>
              <div>
                <h3 className="font-semibold text-gray-800">Pro Signs Up</h3>
                <p className="text-gray-600">The invited pro creates an account and completes their business profile.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-green-100 text-green-600 rounded-full font-bold text-lg">3</div>
              <div>
                <h3 className="font-semibold text-gray-800">Rewards Activated</h3>
                <p className="text-gray-600">They get 1 month free Pro membership and $50 social media boost when they subscribe.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Your Referrals */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Referrals</h2>
          {isLoadingHistory ? (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading referral history...</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              {historyData?.referrals && historyData.referrals.length > 0 ? (
                <div className="divide-y divide-gray-200">
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 hidden md:grid md:grid-cols-12 gap-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <div className="md:col-span-5">Invited Pro</div>
                    <div className="md:col-span-3">Date</div>
                    <div className="md:col-span-2">Reward</div>
                    <div className="md:col-span-2">Status</div>
                  </div>
                  {historyData.referrals.map((ref: ProReferralHistoryItem) => (
                    <div key={ref.id} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-gray-50 transition-colors">
                      <div className="md:col-span-5">
                        <p className="font-semibold text-gray-800">{ref.invitedProName || 'Pending'}</p>
                        <p className="text-sm text-gray-500">{ref.invitedProEmail}</p>
                      </div>
                      <div className="md:col-span-3 text-sm text-gray-600">{formatDate(ref.date)}</div>
                      <div className="md:col-span-2 text-left font-semibold text-pink-600">{ref.rewards}</div>
                      <div className="md:col-span-2 flex items-center justify-start md:justify-end">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClasses(ref.status)}`}>
                          {ref.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p>No referrals yet. Start sharing your link to help grow the community!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

