import React from "react";
import { Link } from "wouter";
import GuidePageLayout from "../../components/help/GuidePageLayout";
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Shield: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function StripePayoutGuide() {
  const { t } = useLanguage();
  
  return (
    <GuidePageLayout
        title={t('helpCenter.guides.stripePayout.title')}
        description={t('helpCenter.guides.stripePayout.description')}
    >
        <h2 id="overview">{t('helpCenter.guides.stripePayout.overviewTitle')}</h2>
        <p>{t('helpCenter.guides.stripePayout.overviewText')}</p>
        
        <h2 id="setup-steps">{t('helpCenter.guides.stripePayout.setupTitle')}</h2>
        <ol>
            <li>
                <strong>{t('helpCenter.guides.stripePayout.step1Title')}:</strong>
                <p>{t('helpCenter.guides.stripePayout.step1Text')}</p>
            </li>
            <li>
                <strong>{t('helpCenter.guides.stripePayout.step2Title')}:</strong>
                <p>{t('helpCenter.guides.stripePayout.step2Text')}</p>
            </li>
            <li>
                <strong>{t('helpCenter.guides.stripePayout.step3Title')}:</strong>
                <p>{t('helpCenter.guides.stripePayout.step3Text')}</p>
                <ul>
                    <li>{t('helpCenter.guides.stripePayout.step3Item1')}</li>
                    <li>{t('helpCenter.guides.stripePayout.step3Item2')}</li>
                    <li>{t('helpCenter.guides.stripePayout.step3Item3')}</li>
                    <li>{t('helpCenter.guides.stripePayout.step3Item4')}</li>
                </ul>
            </li>
            <li>
                <strong>{t('helpCenter.guides.stripePayout.step4Title')}:</strong>
                <p>{t('helpCenter.guides.stripePayout.step4Text')}</p>
            </li>
            <li>
                <strong>{t('helpCenter.guides.stripePayout.step5Title')}:</strong>
                <p>{t('helpCenter.guides.stripePayout.step5Text')}</p>
            </li>
        </ol>

        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 my-6 rounded-r-lg">
            <div className="flex">
                <div className="flex-shrink-0">
                    <Shield className="h-5 w-5 text-blue-500" />
                </div>
                <div className="ml-3">
                    <p className="text-sm text-blue-700">
                        <strong>{t('helpCenter.guides.stripePayout.securityTitle')}:</strong> {t('helpCenter.guides.stripePayout.securityText')}
                    </p>
                </div>
            </div>
        </div>
        
        <h2 id="faq">{t('helpCenter.guides.stripePayout.faqTitle')}</h2>
        <h3>{t('helpCenter.guides.stripePayout.faq1Question')}</h3>
        <p>{t('helpCenter.guides.stripePayout.faq1Answer')}</p>
        <h3>{t('helpCenter.guides.stripePayout.faq2Question')}</h3>
        <p>{t('helpCenter.guides.stripePayout.faq2Answer')} <Link to="/help/guides/platform-fees" className="text-purple-600 hover:underline">Platform Fees Guide</Link>.</p>
        <h3>{t('helpCenter.guides.stripePayout.faq3Question')}</h3>
        <p>{t('helpCenter.guides.stripePayout.faq3Answer')}</p>
    </GuidePageLayout>
  );
}