import React from "react";
import { Link } from "wouter";
import GuidePageLayout from "../../components/help/GuidePageLayout";
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const CheckCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function FreePlanGuide() {
  const { t } = useLanguage();
  
  const features = [
    { 
      title: t('helpCenter.guides.freePlan.feature1Title'), 
      details: [
        t('helpCenter.guides.freePlan.feature1Detail1'),
        t('helpCenter.guides.freePlan.feature1Detail2'),
        t('helpCenter.guides.freePlan.feature1Detail3'),
        t('helpCenter.guides.freePlan.feature1Detail4')
      ] 
    },
    { 
      title: t('helpCenter.guides.freePlan.feature2Title'), 
      details: [
        t('helpCenter.guides.freePlan.feature2Detail1'),
        t('helpCenter.guides.freePlan.feature2Detail2'),
        t('helpCenter.guides.freePlan.feature2Detail3')
      ] 
    },
    { 
      title: t('helpCenter.guides.freePlan.feature3Title'), 
      details: [
        t('helpCenter.guides.freePlan.feature3Detail1'),
        t('helpCenter.guides.freePlan.feature3Detail2'),
        t('helpCenter.guides.freePlan.feature3Detail3')
      ] 
    },
    { 
      title: t('helpCenter.guides.freePlan.feature4Title'), 
      details: [
        t('helpCenter.guides.freePlan.feature4Detail1'),
        t('helpCenter.guides.freePlan.feature4Detail2'),
        t('helpCenter.guides.freePlan.feature4Detail3')
      ] 
    },
    { 
      title: t('helpCenter.guides.freePlan.feature5Title'), 
      details: [
        t('helpCenter.guides.freePlan.feature5Detail1'),
        t('helpCenter.guides.freePlan.feature5Detail2'),
        t('helpCenter.guides.freePlan.feature5Detail3'),
        t('helpCenter.guides.freePlan.feature5Detail4')
      ] 
    },
    { 
      title: t('helpCenter.guides.freePlan.feature6Title'), 
      details: [
        t('helpCenter.guides.freePlan.feature6Detail1'),
        t('helpCenter.guides.freePlan.feature6Detail2'),
        t('helpCenter.guides.freePlan.feature6Detail3'),
        t('helpCenter.guides.freePlan.feature6Detail4')
      ] 
    }
  ];

  return (
    <GuidePageLayout
      title={t('helpCenter.guides.freePlan.title')}
      description={t('helpCenter.guides.freePlan.description')}
    >
      <p>{t('helpCenter.guides.freePlan.intro')}</p>

      <div className="my-8 p-6 bg-pink-50 border border-pink-200 rounded-lg">
        <p className="font-bold text-pink-800 text-lg">{t('helpCenter.guides.freePlan.keyTermTitle')}</p>
        <p className="text-pink-700 mt-1">{t('helpCenter.guides.freePlan.keyTermText')}</p>
      </div>

      {features.map(feature => (
          <div key={feature.title}>
            <h2 id={feature.title.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}>{feature.title}</h2>
            <ul>
                {feature.details.map((detail, index) => (
                    <li key={index}>{detail}</li>
                ))}
            </ul>
          </div>
      ))}

      <div className="mt-12 text-center p-8 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('helpCenter.guides.freePlan.ctaTitle')}</h2>
        <p className="text-gray-600 mb-6 max-w-2xl mx-auto">{t('helpCenter.guides.freePlan.ctaText')}</p>
        <Link to="/become-a-stylist">
          <button className="bg-brand-button text-white px-8 py-3 rounded-full font-semibold text-base hover:opacity-90 transition-opacity shadow-lg">
            {t('helpCenter.guides.freePlan.ctaButton')}
          </button>
        </Link>
      </div>
    </GuidePageLayout>
  );
}