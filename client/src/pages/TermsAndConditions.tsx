import Footer from "@/components/Footer";
import { useState, useEffect, useRef } from "react";
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const FileText: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg></Icon>;
const CheckCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></Icon>;
const Scale: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 16 3-8 3 8c-2 2-4 2-6 0"/><path d="m2 16 3-8 3 8c-2 2-4 2-6 0"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg></Icon>;
const Users: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></Icon>;
const Shield: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></Icon>;
const CreditCard: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg></Icon>;
const Mail: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></Icon>;
const Clock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function TermsAndConditions() {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>("introduction");
  const mainContentRef = useRef<HTMLDivElement>(null);

  const sections = [
    { id: "introduction", title: t('terms.introduction') },
    { id: "definitions", title: t('terms.definitions') },
    { id: "acceptance", title: t('terms.acceptanceOfTerms') },
    { id: "platform-role", title: t('terms.platformRole') },
    { id: "accounts", title: t('terms.userAccounts') },
    { id: "professional-services", title: t('terms.professionalServices') },
    { id: "client-responsibilities", title: t('terms.clientResponsibilities') },
    { id: "prohibited-conduct", title: t('terms.prohibitedConduct') },
    { id: "content", title: t('terms.contentGuidelines') },
    { id: "payment", title: t('terms.payment') },
    { id: "travel-fees", title: t('terms.travelFees') },
    { id: "subscription", title: t('terms.subscriptionPlans') },
    { id: "trial", title: t('terms.freeTrial') },
    { id: "deposits", title: t('terms.depositsNoShow') },
    { id: "refunds", title: t('terms.refundPolicy') },
    { id: "disclaimers", title: t('terms.disclaimers') },
    { id: "liability", title: t('terms.limitationOfLiability') },
    { id: "indemnification", title: t('terms.indemnification') },
    { id: "partnership", title: t('terms.noPartnership') },
    { id: "third-party", title: t('terms.thirdPartyWebsites') },
    { id: "changes", title: t('terms.changesToTerms') },
    { id: "messaging", title: t('terms.commercialMessaging') },
    { id: "language", title: t('terms.language') },
    { id: "governing", title: t('terms.governingLaw') },
    { id: "severability", title: t('terms.severability') },
  ];

  useEffect(() => {
    const handleScroll = () => {
        let current = '';
        const sectionsElements = sections.map(s => document.getElementById(s.id));
        
        for (const section of sectionsElements) {
            if (section) {
                const sectionTop = section.offsetTop;
                // Use a threshold of 150px from the top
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
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">{t('terms.termsOfService') || 'Terms of Service'}</h1>
            <p className="mt-4 text-lg text-gray-600">{t('terms.lastUpdated')}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          <aside className="hidden lg:block lg:col-span-3">
            <nav className="sticky top-24">
              <ul className="space-y-1">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      onClick={(e) => handleNavClick(e, section.id)}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                        activeSection === section.id
                          ? 'text-white font-semibold'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                      style={activeSection === section.id ? { backgroundColor: colors.pink } : {}}
                    >
                      <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${activeSection === section.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>{index + 1}</span>
                      <span className="truncate">{section.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <main className="lg:col-span-9" ref={mainContentRef}>
            <div className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-li:text-gray-700 prose-strong:text-gray-800 space-y-12">
              
              <section id="introduction" className="scroll-mt-24">
                <h2>1. {t('terms.introduction')}</h2>
                <p>{t('terms.introductionText1')}</p>
                <p>{t('terms.introductionText2')}</p>
              </section>

              <section id="definitions" className="scroll-mt-24">
                <h2>2. {t('terms.definitions')}</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li><strong>"Platform":</strong> {t('terms.definitionPlatform')}</li>
                  <li><strong>"Professionals":</strong> {t('terms.definitionProfessionals')}</li>
                  <li><strong>"Clients":</strong> {t('terms.definitionClients')}</li>
                  <li><strong>"Users":</strong> {t('terms.definitionUsers')}</li>
                  <li><strong>"Services":</strong> {t('terms.definitionServices')}</li>
                </ul>
              </section>

              <section id="acceptance" className="scroll-mt-24">
                <h2>3. {t('terms.acceptanceOfTerms')}</h2>
                <p>{t('terms.acceptanceText')}</p>
              </section>

              <section id="platform-role" className="scroll-mt-24">
                <h2>4. {t('terms.platformRoleAndDispute')}</h2>
                <h3>{t('terms.platformRole')}</h3>
                <p>{t('terms.platformRoleText')}</p>
                <h3>{t('terms.noServiceGuarantees')}</h3>
                <p>{t('terms.noServiceGuaranteesText')}</p>
                <h3>{t('terms.disputeResolution')}</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>{t('terms.disputeResolutionText1')}</li>
                  <li>{t('terms.disputeResolutionText2')}</li>
                  <li>{t('terms.disputeResolutionText3')}</li>
                  <li>{t('terms.disputeResolutionText4')}</li>
                </ul>
              </section>
              
              <section id="accounts" className="scroll-mt-24">
                <h2>5. {t('terms.userAccounts')}</h2>
                <h3>{t('terms.accountRegistration')}</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>{t('terms.accountRegistrationText1')}</li>
                  <li>{t('terms.accountRegistrationText2')}</li>
                  <li>{t('terms.accountRegistrationText3')}</li>
                </ul>
                 <h3>{t('terms.professionalVerification')}</h3>
                <ul className="list-disc pl-6 space-y-2">
                  <li>{t('terms.professionalVerificationText1')}</li>
                  <li>{t('terms.professionalVerificationText2')}</li>
                  <li>{t('terms.professionalVerificationText3')}</li>
                </ul>
              </section>
              
              <section id="professional-services" className="scroll-mt-24">
                <h2>6. {t('terms.professionalServices')}</h2>
                <h3>{t('terms.serviceStandards')}</h3>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.serviceStandardsText1')}</li>
                    <li>{t('terms.serviceStandardsText2')}</li>
                    <li>{t('terms.serviceStandardsText3')}</li>
                </ul>
                <h3>{t('terms.schedulingAvailability')}</h3>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.schedulingAvailabilityText1')}</li>
                    <li>{t('terms.schedulingAvailabilityText2')}</li>
                </ul>
              </section>
              
              <section id="client-responsibilities" className="scroll-mt-24">
                <h2>7. {t('terms.clientResponsibilities')}</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.clientResponsibilitiesText1')}</li>
                    <li>{t('terms.clientResponsibilitiesText2')}</li>
                    <li>{t('terms.clientResponsibilitiesText3')}</li>
                    <li>{t('terms.clientResponsibilitiesText4')}</li>
                    <li>{t('terms.clientResponsibilitiesText5')}</li>
                </ul>
              </section>

              <section id="prohibited-conduct" className="scroll-mt-24">
                <h2>8. {t('terms.prohibitedConduct')}</h2>
                <h3>{t('terms.prohibitedActivities')}</h3>
                <p>{t('terms.prohibitedActivitiesText')}</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.prohibitedActivitiesItem1')}</li>
                    <li>{t('terms.prohibitedActivitiesItem2')}</li>
                    <li>{t('terms.prohibitedActivitiesItem3')}</li>
                    <li>{t('terms.prohibitedActivitiesItem4')}</li>
                    <li>{t('terms.prohibitedActivitiesItem5')}</li>
                </ul>
                <h3>{t('terms.circumventionProhibited')}</h3>
                <p>{t('terms.circumventionProhibitedText')}</p>
              </section>
              
              <section id="content" className="scroll-mt-24">
                <h2>9. {t('terms.contentGuidelines')}</h2>
                <p>{t('terms.contentGuidelinesText')}</p>
              </section>

              <section id="payment" className="scroll-mt-24">
                <h2>10. {t('terms.payment')}</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.paymentText1')}</li>
                    <li>{t('terms.paymentText2')}</li>
                </ul>
              </section>

              <section id="travel-fees" className="scroll-mt-24">
                <h2>11. {t('terms.travelFees')}</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.travelFeesText1')}</li>
                    <li>{t('terms.travelFeesText2')}</li>
                    <li>{t('terms.travelFeesText3')}</li>
                </ul>
              </section>

              <section id="subscription" className="scroll-mt-24">
                <h2>12. {t('terms.subscriptionPlans')}</h2>
                <h3>{t('terms.freePlan')}</h3>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.freePlanText1')}</li>
                    <li>{t('terms.freePlanText2')}</li>
                    <li>{t('terms.freePlanText3')}</li>
                </ul>
                <h3 className="mt-4">{t('terms.proPlan')}</h3>
                <p>{t('terms.proPlanPricingText')}</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.proPlanPricing1')}</li>
                    <li>{t('terms.proPlanPricing2')}</li>
                </ul>
                <p className="mt-4">{t('terms.proPlanFeaturesText')}</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.proPlanFeature1')}</li>
                    <li>{t('terms.proPlanFeature2')}</li>
                    <li>{t('terms.proPlanFeature3')}</li>
                    <li>{t('terms.proPlanFeature4')}</li>
                    <li>{t('terms.proPlanFeature5')}</li>
                </ul>
                <p className="mt-4">{t('terms.proPlanNoCommission')}</p>
              </section>

              <section id="trial" className="scroll-mt-24">
                <h2>13. {t('terms.freeTrial')}</h2>
                <p>{t('terms.freeTrialText1')}</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.freeTrialText2')}</li>
                    <li>{t('terms.freeTrialText3')}</li>
                </ul>
                <p>{t('terms.freeTrialEndText')}</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.freeTrialEndText1')}</li>
                    <li>{t('terms.freeTrialEndText2')}</li>
                </ul>
              </section>

              <section id="deposits" className="scroll-mt-24">
                <h2>14. {t('terms.depositsNoShow')}</h2>
                <p>{t('terms.depositsNoShowText1')}</p>
                <p>{t('terms.depositsNoShowText2')}</p>
                <p>{t('terms.depositsNoShowText3')}</p>
                <p>{t('terms.depositsNoShowText4')}</p>
              </section>
              
              <section id="refunds" className="scroll-mt-24">
                <h2>15. {t('terms.refundPolicy')}</h2>
                <h3>{t('terms.serviceRefunds')}</h3>
                <ul className="list-disc pl-6 space-y-2">
                    <li><strong>{t('terms.serviceRefundsMore24h')}</strong><br />{t('terms.serviceRefundsMore24hText')}</li>
                    <li><strong>{t('terms.serviceRefundsLess24h')}</strong><br />{t('terms.serviceRefundsLess24hText')}</li>
                    <li><strong>{t('terms.serviceRefundsNoShow')}</strong><br />{t('terms.serviceRefundsNoShowText')}</li>
                </ul>
                <p>{t('terms.serviceRefundsNote')}</p>
                <h3 className="mt-4">{t('terms.subscriptionRefunds')}</h3>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.subscriptionRefundsText1')}</li>
                    <li>{t('terms.subscriptionRefundsText2')}</li>
                    <li>{t('terms.subscriptionRefundsText3')}</li>
                </ul>
              </section>
              
              <section id="disclaimers" className="scroll-mt-24">
                <h2>16. {t('terms.disclaimers')}</h2>
                <p>{t('terms.disclaimersText')}</p>
              </section>

              <section id="liability" className="scroll-mt-24">
                <h2>17. {t('terms.limitationOfLiability')}</h2>
                <p>{t('terms.limitationOfLiabilityText')}</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.limitationOfLiabilityItem1')}</li>
                    <li>{t('terms.limitationOfLiabilityItem2')}</li>
                    <li>{t('terms.limitationOfLiabilityItem3')}</li>
                </ul>
              </section>

              <section id="indemnification" className="scroll-mt-24">
                <h2>18. {t('terms.indemnification')}</h2>
                <p>{t('terms.indemnificationText')}</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>{t('terms.indemnificationItem1')}</li>
                    <li>{t('terms.indemnificationItem2')}</li>
                    <li>{t('terms.indemnificationItem3')}</li>
                </ul>
              </section>
              
              <section id="partnership" className="scroll-mt-24">
                <h2>19. {t('terms.noPartnership')}</h2>
                <p>{t('terms.noPartnershipText')}</p>
              </section>

              <section id="third-party" className="scroll-mt-24">
                <h2>20. {t('terms.thirdPartyWebsites')}</h2>
                <p>{t('terms.thirdPartyWebsitesText')}</p>
              </section>

              <section id="changes" className="scroll-mt-24">
                <h2>21. {t('terms.changesToTerms')}</h2>
                <p>{t('terms.changesToTermsText')}</p>
              </section>

              <section id="messaging" className="scroll-mt-24">
                <h2>22. {t('terms.commercialMessaging')}</h2>
                <p>{t('terms.commercialMessagingText1')}</p>
                <p>{t('terms.commercialMessagingText2')}</p>
              </section>

              <section id="language" className="scroll-mt-24">
                <h2>23. {t('terms.language')}</h2>
                <p>{t('terms.languageText')}</p>
              </section>

              <section id="governing" className="scroll-mt-24">
                <h2>24. {t('terms.governingLawAndDispute')}</h2>
                <p>{t('terms.governingLawText1')}</p>
                <p>{t('terms.governingLawText2')}</p>
                <p>{t('terms.governingLawText3')}</p>
                <p>{t('terms.governingLawText4')}</p>
              </section>
              
              <section id="severability" className="scroll-mt-24">
                <h2>25. {t('terms.severability')}</h2>
                <p>{t('terms.severabilityText')}</p>
              </section>

            </div>
          </main>
        </div>
      </div>
        <Footer/>
    </div>
  );
}