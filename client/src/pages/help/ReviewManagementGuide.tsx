import React from "react";
import GuidePageLayout from "../../components/help/GuidePageLayout";
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const CheckCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function ReviewManagementGuide() {
  const { t } = useLanguage();
  
  return (
    <GuidePageLayout
      title={t('helpCenter.guides.reviewManagement.title')}
      description={t('helpCenter.guides.reviewManagement.description')}
    >
      <p>{t('helpCenter.guides.reviewManagement.intro')}</p>

      <h2 id="requesting-reviews">{t('helpCenter.guides.reviewManagement.requestingTitle')}</h2>
      <p>{t('helpCenter.guides.reviewManagement.requestingIntro')}</p>
      <ul>
        <li><strong>{t('helpCenter.guides.reviewManagement.requestingItem1Title')}:</strong> {t('helpCenter.guides.reviewManagement.requestingItem1Text')}</li>
        <li><strong>{t('helpCenter.guides.reviewManagement.requestingItem2Title')}:</strong> {t('helpCenter.guides.reviewManagement.requestingItem2Text')}</li>
        <li><strong>{t('helpCenter.guides.reviewManagement.requestingItem3Title')}:</strong> {t('helpCenter.guides.reviewManagement.requestingItem3Text')}</li>
      </ul>

      <h2 id="managing-profile">{t('helpCenter.guides.reviewManagement.managingTitle')}</h2>
      <p>{t('helpCenter.guides.reviewManagement.managingIntro')}</p>
      <ul>
        <li><strong>{t('helpCenter.guides.reviewManagement.managingItem1Title')}:</strong> {t('helpCenter.guides.reviewManagement.managingItem1Text')}</li>
        <li><strong>{t('helpCenter.guides.reviewManagement.managingItem2Title')}:</strong> {t('helpCenter.guides.reviewManagement.managingItem2Text')}</li>
        <li><strong>{t('helpCenter.guides.reviewManagement.managingItem3Title')}:</strong> {t('helpCenter.guides.reviewManagement.managingItem3Text')}</li>
      </ul>

      <h2 id="responding-to-reviews">{t('helpCenter.guides.reviewManagement.respondingTitle')}</h2>
      <p>{t('helpCenter.guides.reviewManagement.respondingIntro')}</p>
      <ul>
        <li><strong>{t('helpCenter.guides.reviewManagement.respondingPositiveTitle')}:</strong> {t('helpCenter.guides.reviewManagement.respondingPositiveText')}</li>
        <li><strong>{t('helpCenter.guides.reviewManagement.respondingNegativeTitle')}:</strong> {t('helpCenter.guides.reviewManagement.respondingNegativeText')}</li>
      </ul>
      
      <h2 id="best-practices">{t('helpCenter.guides.reviewManagement.bestPracticesTitle')}</h2>
      <p>{t('helpCenter.guides.reviewManagement.bestPracticesIntro')}</p>
       <ul>
        <li><strong>{t('helpCenter.guides.reviewManagement.bestPractice1')}</strong></li>
        <li><strong>{t('helpCenter.guides.reviewManagement.bestPractice2')}</strong></li>
        <li><strong>{t('helpCenter.guides.reviewManagement.bestPractice3')}</strong></li>
        <li><strong>{t('helpCenter.guides.reviewManagement.bestPractice4')}</strong></li>
      </ul>
      
      <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
        <h3 className="font-bold text-green-800 text-lg">{t('helpCenter.guides.reviewManagement.successTipTitle')}</h3>
        <p className="text-green-700 mt-1">
          {t('helpCenter.guides.reviewManagement.successTipText')}
        </p>
      </div>
    </GuidePageLayout>
  );
}