import { useState, useEffect, useRef } from "react";
import Footer from "@/components/Footer";
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const FileText: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function PrivacyPolicy() {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>("introduction");
  const mainContentRef = useRef<HTMLDivElement>(null);

  const sections = [
    { id: "introduction", title: t('privacy.introduction') || "Introduction" },
    { id: "what-info", title: t('privacy.whatInfoWeCollect') },
    { id: "how-we-use", title: t('privacy.howWeUseInfo') },
    { id: "when-we-share", title: t('privacy.whenWeShareInfo') },
    { id: "cookies", title: t('privacy.cookiesTechnology') },
    { id: "third-party", title: t('privacy.thirdPartyLinks') },
    { id: "audience", title: t('privacy.generalAudiencePlatform') },
    { id: "security", title: t('privacy.dataSecurity') },
    { id: "your-choices", title: t('privacy.yourChoices') },
    { id: "international-transfer", title: t('privacy.internationalTransfer') },
    { id: "law-25", title: t('privacy.yourRightsQuebecLaw25') },
    { id: "changes", title: t('privacy.changesToPolicy') },
  ];

  useEffect(() => {
    const handleScroll = () => {
        let current = '';
        const sectionsElements = sections.map(s => document.getElementById(s.id));
        
        for (const section of sectionsElements) {
            if (section) {
                const sectionTop = section.offsetTop;
                if (window.scrollY >= sectionTop - 150) {
                    current = section.id;
                }
            }
        }
        setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const top = element.offsetTop - 80; // Adjusted for sticky header
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="pt-16 pb-12" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">{t('privacy.privacyPolicy')}</h1>
            <p className="mt-4 text-lg text-gray-600">{t('privacy.lastUpdated')}</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <main ref={mainContentRef} className="space-y-6">
              
              <section id="introduction" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">1. {t('privacy.introduction')}</h2>
                <p className="text-gray-700 leading-relaxed mb-4">{t('privacy.introductionText1')}</p>
                <p className="text-gray-700 leading-relaxed">{t('privacy.introductionText2')}</p>
              </section>

              <section id="what-info" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">2. {t('privacy.whatInfoWeCollect')}?</h2>
                <p className="text-gray-700 leading-relaxed mb-4"><strong>{t('privacy.personalInformation')}</strong> {t('privacy.personalInformationDesc')}</p>
                <ul className="list-disc pl-6 space-y-2 mb-4 text-gray-700">
                  <li>{t('privacy.personalInfoItem1')}</li>
                  <li>{t('privacy.personalInfoItem2')}</li>
                  <li>{t('privacy.personalInfoItem3')}</li>
                  <li>{t('privacy.personalInfoItem4')}</li>
                  <li>{t('privacy.personalInfoItem5')}</li>
                </ul>
                <p className="text-gray-700 leading-relaxed mb-4"><strong>{t('privacy.usageInformation')}</strong> {t('privacy.usageInformationDesc')}</p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li>{t('privacy.usageInfoItem1')}</li>
                  <li>{t('privacy.usageInfoItem2')}</li>
                  <li>{t('privacy.usageInfoItem3')}</li>
                  <li>{t('privacy.usageInfoItem4')}</li>
                </ul>
              </section>

              <section id="how-we-use" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">3. {t('privacy.howWeUseInfo')}?</h2>
                <p className="text-gray-700 leading-relaxed mb-4">{t('privacy.howWeUseInfoDesc')}</p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li>{t('privacy.howWeUseItem1')}</li>
                  <li>{t('privacy.howWeUseItem2')}</li>
                  <li>{t('privacy.howWeUseItem3')}</li>
                  <li>{t('privacy.howWeUseItem4')}</li>
                  <li>{t('privacy.howWeUseItem5')}</li>
                  <li>{t('privacy.howWeUseItem6')}</li>
                  <li>{t('privacy.howWeUseItem7')}</li>
                  <li>{t('privacy.howWeUseItem8')}</li>
                </ul>
              </section>

              <section id="when-we-share" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">4. {t('privacy.whenWeShareInfo')}?</h2>
                <p className="text-gray-700 leading-relaxed mb-4">{t('privacy.whenWeShareInfoDesc')}</p>
                <ul className="list-disc pl-6 space-y-2 mb-4 text-gray-700">
                  <li><strong>{t('privacy.whenWeShareItem1').split(':')[0]}:</strong> {t('privacy.whenWeShareItem1').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.whenWeShareItem2').split(':')[0]}:</strong> {t('privacy.whenWeShareItem2').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.whenWeShareItem3').split(':')[0]}:</strong> {t('privacy.whenWeShareItem3').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.whenWeShareItem4').split(':')[0]}:</strong> {t('privacy.whenWeShareItem4').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.whenWeShareItem5').split(':')[0]}:</strong> {t('privacy.whenWeShareItem5').split(':').slice(1).join(':').trim()}</li>
                </ul>
                <p className="text-gray-700 leading-relaxed">{t('privacy.whenWeShareNote')}</p>
              </section>

              <section id="cookies" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">5. {t('privacy.cookiesTechnology')}</h2>
                <p className="text-gray-700 leading-relaxed mb-4">{t('privacy.cookiesTechnologyDesc')}</p>
                <ul className="list-disc pl-6 space-y-2 mb-4 text-gray-700">
                  <li>{t('privacy.cookiesItem1')}</li>
                  <li>{t('privacy.cookiesItem2')}</li>
                  <li>{t('privacy.cookiesItem3')}</li>
                  <li>{t('privacy.cookiesItem4')}</li>
                </ul>
                <p className="text-gray-700 leading-relaxed">{t('privacy.cookiesNote')}</p>
              </section>

              <section id="third-party" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">6. {t('privacy.thirdPartyLinks')}</h2>
                <p className="text-gray-700 leading-relaxed">{t('privacy.thirdPartyLinksText')}</p>
              </section>

              <section id="audience" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">7. {t('privacy.generalAudiencePlatform')}</h2>
                <p className="text-gray-700 leading-relaxed">{t('privacy.generalAudiencePlatformText')}</p>
              </section>

              <section id="security" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">8. {t('privacy.dataSecurity')}</h2>
                <p className="text-gray-700 leading-relaxed mb-4">{t('privacy.dataSecurityText1')}</p>
                <p className="text-gray-700 leading-relaxed mb-4">{t('privacy.dataSecurityText2')}</p>
                <ul className="list-disc pl-6 space-y-2 mb-4 text-gray-700">
                  <li>{t('privacy.dataSecurityItem1')}</li>
                  <li>{t('privacy.dataSecurityItem2')}</li>
                  <li>{t('privacy.dataSecurityItem3')}</li>
                  <li>{t('privacy.dataSecurityItem4')}</li>
                  <li>{t('privacy.dataSecurityItem5')}</li>
                </ul>
                <p className="text-gray-700 leading-relaxed">{t('privacy.dataSecurityText3')}</p>
              </section>

              <section id="your-choices" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">9. {t('privacy.yourChoices')}</h2>
                <p className="text-gray-700 leading-relaxed mb-4">{t('privacy.yourChoicesDesc')}</p>
                <ul className="list-disc pl-6 space-y-2 mb-4 text-gray-700">
                  <li><strong>{t('privacy.yourChoicesItem1').split(':')[0]}:</strong> {t('privacy.yourChoicesItem1').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.yourChoicesItem2').split(':')[0]}:</strong> {t('privacy.yourChoicesItem2').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.yourChoicesItem3').split(':')[0]}:</strong> {t('privacy.yourChoicesItem3').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.yourChoicesItem4').split(':')[0]}:</strong> {t('privacy.yourChoicesItem4').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.yourChoicesItem5').split(':')[0]}:</strong> {t('privacy.yourChoicesItem5').split(':').slice(1).join(':').trim()}</li>
                  <li><strong>{t('privacy.yourChoicesItem6').split(':')[0]}:</strong> {t('privacy.yourChoicesItem6').split(':').slice(1).join(':').trim()}</li>
                </ul>
                <p className="text-gray-700 leading-relaxed">{t('privacy.yourChoicesNote')}</p>
              </section>

              <section id="international-transfer" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">10. {t('privacy.internationalTransfer')}</h2>
                <p className="text-gray-700 leading-relaxed">{t('privacy.internationalTransferText')}</p>
              </section>

              <section id="law-25" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">11. {t('privacy.yourRightsQuebecLaw25')}</h2>
                <p className="text-gray-700 leading-relaxed mb-4">{t('privacy.yourRightsQuebecLaw25Desc')}</p>
                <ul className="list-disc pl-6 space-y-2 mb-4 text-gray-700">
                  <li>{t('privacy.law25Item1')}</li>
                  <li>{t('privacy.law25Item2')}</li>
                  <li>{t('privacy.law25Item3')}</li>
                  <li>{t('privacy.law25Item4')}</li>
                  <li>{t('privacy.law25Item5')}</li>
                  <li>{t('privacy.law25Item6')}</li>
                  <li>{t('privacy.law25Item7')}</li>
                </ul>
                <p className="text-gray-700 leading-relaxed">{t('privacy.law25Note')}</p>
              </section>

              <section id="changes" className="scroll-mt-24 bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">12. {t('privacy.changesToPolicy')}</h2>
                <p className="text-gray-700 leading-relaxed">{t('privacy.changesToPolicyText')}</p>
              </section>
        </main>
      </div>
      <Footer />
    </div>
  );
}