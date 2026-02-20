import React from "react";
import { Link } from "wouter";
import GuidePageLayout from "../../components/help/GuidePageLayout";
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Info: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function ManagingBookingsGuide() {
  const { t } = useLanguage();
  
  return (
    <GuidePageLayout
      title={t('helpCenter.guides.managingBookings.title')}
      description={t('helpCenter.guides.managingBookings.description')}
    >
      <h2 id="for-clients">{t('helpCenter.guides.managingBookings.forClientsTitle')}</h2>
      <p>{t('helpCenter.guides.managingBookings.forClientsIntro')}</p>
      
      <h3>{t('helpCenter.guides.managingBookings.viewingTitle')}</h3>
      <p>{t('helpCenter.guides.managingBookings.viewingText')}</p>
      
      <h3>{t('helpCenter.guides.managingBookings.reschedulingTitle')}</h3>
      <p>{t('helpCenter.guides.managingBookings.reschedulingText')}</p>
      
      <h3>{t('helpCenter.guides.managingBookings.cancelingTitle')}</h3>
      <p>{t('helpCenter.guides.managingBookings.cancelingText')} <Link to="/help/cancellation-policy" className="text-purple-600 hover:underline">cancellation policy</Link>.</p>

      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 my-6 rounded-r-lg">
        <div className="flex">
            <div className="flex-shrink-0">
                <Info className="h-5 w-5 text-yellow-500" />
            </div>
            <div className="ml-3">
                <p className="text-sm text-yellow-700">
                    <strong>{t('helpCenter.guides.managingBookings.clientTipTitle')}:</strong> {t('helpCenter.guides.managingBookings.clientTipText')}
                </p>
            </div>
        </div>
      </div>

      <h2 id="for-professionals">{t('helpCenter.guides.managingBookings.forProfessionalsTitle')}</h2>
      <p>{t('helpCenter.guides.managingBookings.forProfessionalsIntro')}</p>
      
      <h3>{t('helpCenter.guides.managingBookings.receivingTitle')}</h3>
      <ol>
          <li><strong>{t('helpCenter.guides.managingBookings.receivingItem1Title')}:</strong> {t('helpCenter.guides.managingBookings.receivingItem1Text')}</li>
          <li><strong>{t('helpCenter.guides.managingBookings.receivingItem2Title')}:</strong> {t('helpCenter.guides.managingBookings.receivingItem2Text')}</li>
          <li><strong>{t('helpCenter.guides.managingBookings.receivingItem3Title')}:</strong> {t('helpCenter.guides.managingBookings.receivingItem3Text')}</li>
      </ol>

      <h3>{t('helpCenter.guides.managingBookings.calendarTitle')}</h3>
      <p>{t('helpCenter.guides.managingBookings.calendarText')}</p>

      <h3>{t('helpCenter.guides.managingBookings.handlingCancellationsTitle')}</h3>
      <p>{t('helpCenter.guides.managingBookings.handlingCancellationsText')} <Link to="/help/cancellation-policy" className="text-purple-600 hover:underline">cancellation policy</Link>.</p>
    </GuidePageLayout>
  );
}