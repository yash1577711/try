import React from "react";
import GuidePageLayout from "../../components/help/GuidePageLayout";
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Info: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function GettingStartedGuide() {
  const { t } = useLanguage();
  
  return (
    <GuidePageLayout
      title={t('helpCenter.guides.gettingStarted.title')}
      description={t('helpCenter.guides.gettingStarted.description')}
    >
      <h2 id="for-clients">{t('helpCenter.guides.gettingStarted.forClientsTitle')}</h2>
      <p>{t('helpCenter.guides.gettingStarted.forClientsIntro')}</p>
      <ol>
        <li><strong>{t('helpCenter.guides.gettingStarted.step1Title')}:</strong> {t('helpCenter.guides.gettingStarted.step1Text')}</li>
        <li><strong>{t('helpCenter.guides.gettingStarted.step2Title')}:</strong> {t('helpCenter.guides.gettingStarted.step2Text')}</li>
        <li><strong>{t('helpCenter.guides.gettingStarted.step3Title')}:</strong> {t('helpCenter.guides.gettingStarted.step3Text')}</li>
        <li><strong>{t('helpCenter.guides.gettingStarted.step4Title')}:</strong> {t('helpCenter.guides.gettingStarted.step4Text')}</li>
      </ol>

      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 my-6 rounded-r-lg">
        <div className="flex">
            <div className="flex-shrink-0">
                <Info className="h-5 w-5 text-blue-500" />
            </div>
            <div className="ml-3">
                <p className="text-sm text-blue-700">
                    <strong>{t('helpCenter.guides.gettingStarted.tipTitle')}:</strong> {t('helpCenter.guides.gettingStarted.tipText')}
                </p>
            </div>
        </div>
      </div>

      <h2 id="for-professionals">{t('helpCenter.guides.gettingStarted.forProfessionalsTitle')}</h2>
      <p>{t('helpCenter.guides.gettingStarted.forProfessionalsIntro')}</p>
      <h3>{t('helpCenter.guides.gettingStarted.proStep1Title')}</h3>
      <ul>
        <li>{t('helpCenter.guides.gettingStarted.proStep1Item1')}</li>
        <li>{t('helpCenter.guides.gettingStarted.proStep1Item2')}</li>
      </ul>
      
      <h3>{t('helpCenter.guides.gettingStarted.proStep2Title')}</h3>
      <ul>
        <li>{t('helpCenter.guides.gettingStarted.proStep2Item1')}</li>
        <li>{t('helpCenter.guides.gettingStarted.proStep2Item2')}</li>
      </ul>

      <h3>{t('helpCenter.guides.gettingStarted.proStep3Title')}</h3>
      <ul>
        <li>{t('helpCenter.guides.gettingStarted.proStep3Item1')}</li>
        <li>{t('helpCenter.guides.gettingStarted.proStep3Item2')}</li>
      </ul>

      <h3>{t('helpCenter.guides.gettingStarted.proStep4Title')}</h3>
      <ul>
        <li>{t('helpCenter.guides.gettingStarted.proStep4Item1')}</li>
        <li>{t('helpCenter.guides.gettingStarted.proStep4Item2')}</li>
      </ul>
      
      <h3>{t('helpCenter.guides.gettingStarted.proStep5Title')}</h3>
      <ul>
        <li>{t('helpCenter.guides.gettingStarted.proStep5Item1')}</li>
        <li>{t('helpCenter.guides.gettingStarted.proStep5Item2')}</li>
      </ul>
      
      <h3>{t('helpCenter.guides.gettingStarted.proStep6Title')}</h3>
      <ul>
        <li>{t('helpCenter.guides.gettingStarted.proStep6Item1')}</li>
      </ul>
      
      <h3>{t('helpCenter.guides.gettingStarted.proStep7Title')}</h3>
      <ul>
        <li><strong>{t('helpCenter.guides.gettingStarted.proStep7Item1')}</strong></li>
        <li><strong>{t('helpCenter.guides.gettingStarted.proStep7Item2')}</strong></li>
      </ul>
      
      <h3>{t('helpCenter.guides.gettingStarted.proStep8Title')}</h3>
      <ul>
        <li>{t('helpCenter.guides.gettingStarted.proStep8Item1')}</li>
        <li>{t('helpCenter.guides.gettingStarted.proStep8Item2')}</li>
      </ul>
    </GuidePageLayout>
  );
}