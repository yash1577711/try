import React from "react";
import { Link } from "wouter";
import GuidePageLayout from "../../components/help/GuidePageLayout";
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Sparkles: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.9 4.8-4.8 1.9 4.8 1.9L12 21l1.9-4.8 4.8-1.9-4.8-1.9L12 3z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function ProPlanGuide() {
  const { t } = useLanguage();

  return (
    <GuidePageLayout
      title={t('helpCenter.guides.proPlan.title')}
      description={t('helpCenter.guides.proPlan.description')}
    >
        <p>{t('helpCenter.guides.proPlan.intro')}</p>
        
        <div className="my-8 p-6 bg-purple-50 border border-purple-200 rounded-lg">
            <p className="font-bold text-purple-800 text-lg">{t('helpCenter.guides.proPlan.keyBenefitTitle')}</p>
            <p className="text-purple-700 mt-1">{t('helpCenter.guides.proPlan.keyBenefitText')}</p>
        </div>

        <h2 id="pro-features">{t('helpCenter.guides.proPlan.proFeaturesTitle')}</h2>

        <h3>{t('helpCenter.guides.proPlan.visibilityTitle')}</h3>
        <ul>
            <li><strong>{t('helpCenter.guides.proPlan.visibilityItem1Title')}:</strong> {t('helpCenter.guides.proPlan.visibilityItem1Text')}</li>
            <li><strong>{t('helpCenter.guides.proPlan.visibilityItem2Title')}:</strong> {t('helpCenter.guides.proPlan.visibilityItem2Text')}</li>
        </ul>

        <h3>{t('helpCenter.guides.proPlan.analyticsTitle')}</h3>
        <ul>
            <li><strong>{t('helpCenter.guides.proPlan.analyticsItem1Title')}:</strong> {t('helpCenter.guides.proPlan.analyticsItem1Text')}</li>
            <li><strong>{t('helpCenter.guides.proPlan.analyticsItem2Title')}:</strong> {t('helpCenter.guides.proPlan.analyticsItem2Text')}</li>
            <li><strong>{t('helpCenter.guides.proPlan.analyticsItem3Title')}:</strong> {t('helpCenter.guides.proPlan.analyticsItem3Text')}</li>
            <li><strong>{t('helpCenter.guides.proPlan.analyticsItem4Title')}:</strong> {t('helpCenter.guides.proPlan.analyticsItem4Text')}</li>
        </ul>
        
        <h3>{t('helpCenter.guides.proPlan.homepageTitle')}</h3>
        <ul>
            <li>{t('helpCenter.guides.proPlan.homepageItem1')}</li>
            <li>{t('helpCenter.guides.proPlan.homepageItem2')}</li>
        </ul>
        
        <h3>{t('helpCenter.guides.proPlan.productTitle')}</h3>
        <ul>
            <li>{t('helpCenter.guides.proPlan.productItem1')}</li>
            <li>{t('helpCenter.guides.proPlan.productItem2')}</li>
        </ul>
        
        <div className="mt-12 text-center p-8 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('helpCenter.guides.proPlan.ctaTitle')}</h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">{t('helpCenter.guides.proPlan.ctaText')}</p>
            <Link to="/pro-onboarding/plan-selection">
                <button className="bg-brand-button text-white px-8 py-3 rounded-full font-semibold text-base hover:opacity-90 transition-opacity shadow-lg flex items-center gap-2 mx-auto">
                    <Sparkles className="w-5 h-5"/>
                    {t('helpCenter.guides.proPlan.ctaButton')}
                </button>
            </Link>
        </div>
    </GuidePageLayout>
  );
}