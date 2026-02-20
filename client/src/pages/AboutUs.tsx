import React, { useEffect } from 'react';
import Footer from "@/components/Footer";
import { Link } from 'wouter';
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, className, style }) => <div className={className} style={style}>{children}</div>;
const Heart: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg></Icon>;
const Shield: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></Icon>;
const Zap: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></Icon>;
const Star: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></Icon>;
const Users: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function AboutUs() {
  const { t } = useLanguage();
  
  useEffect(() => {
    document.title = 'About TressMee | Beauty Services Marketplace in Canada';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Learn about TressMee, a Canadian beauty services platform connecting clients with trusted beauty professionals across Canada.');
    }
    
    // Update Open Graph tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogTitle) ogTitle.setAttribute('content', 'About TressMee | Beauty Services Marketplace in Canada');
    if (ogDescription) ogDescription.setAttribute('content', 'Learn about TressMee, a Canadian beauty services platform connecting clients with trusted beauty professionals across Canada.');
    if (ogUrl) ogUrl.setAttribute('content', 'https://tressmee.com/about');
    
    // Update Twitter tags
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    if (twitterTitle) twitterTitle.setAttribute('content', 'About TressMee | Beauty Services Marketplace in Canada');
    if (twitterDescription) twitterDescription.setAttribute('content', 'Learn about TressMee, a Canadian beauty services platform connecting clients with trusted beauty professionals across Canada.');
    if (twitterUrl) twitterUrl.setAttribute('content', 'https://tressmee.com/about');
    
    // Update canonical URL
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', 'https://tressmee.com/about');
  }, []);
  
  const values = [
    { icon: <Zap className="h-8 w-8" style={{ color: colors.pink }} />, title: t('aboutUs.flexibilityFirst'), description: t('aboutUs.flexibilityFirstDesc') },
    { icon: <Users className="h-8 w-8" style={{ color: colors.pink }} />, title: t('aboutUs.empowerPeople'), description: t('aboutUs.empowerPeopleDesc') },
    { icon: <Star className="h-8 w-8" style={{ color: colors.pink }} />, title: t('aboutUs.sparkDiscovery'), description: t('aboutUs.sparkDiscoveryDesc') },
    { icon: <Shield className="h-8 w-8" style={{ color: colors.pink }} />, title: t('aboutUs.buildTrust'), description: t('aboutUs.buildTrustDesc') },
    { icon: <Heart className="h-8 w-8" style={{ color: colors.pink }} />, title: t('aboutUs.innovateBoldly'), description: t('aboutUs.innovateBoldlyDesc') },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative pt-24 pb-16" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            {t('aboutUs.aboutTressMee')}
          </h1>
        </div>
      </div>
           

      {/* Mission Section */}
      <div className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-justify">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('aboutUs.ourMission')}</h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                {t('aboutUs.introText')}
              </p>
              <p className="text-lg text-gray-600 leading-relaxed mb-4">
                {t('aboutUs.missionText')}
              </p>
              <p className="text-lg font-semibold" style={{ color: colors.pink }}>
                {t('aboutUs.missionHighlight')}
              </p>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-pink-300 to-purple-300 rounded-2xl blur-lg opacity-30 transform -rotate-2"></div>
              <img 
                src="/WhatsApp%20Image%202025-12-23%20at%2011.50.25.jpeg" 
                alt="Beauty professional working" 
                className="relative w-full rounded-2xl shadow-xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('aboutUs.ourValues')}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            {values.map((value, index) => (
              <div key={index} className="text-center p-6 bg-white rounded-xl shadow-lg transform transition-transform hover:-translate-y-2" style={{ border: `1px solid ${colors.pink}` }}>
                <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>{value.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why TressMee Section */}
      <div className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
             <div className="relative order-2 md:order-1">
              <div className="absolute inset-0 bg-gradient-to-r from-pink-300 to-purple-300 rounded-2xl blur-lg opacity-30 transform rotate-2"></div>
              <img 
                src="/WhatsApp%20Image%202025-12-23%20at%2011.36.04.jpeg" 
                alt="Professional hair styling" 
                className="relative w-full rounded-2xl shadow-xl"
              />
            </div>
            <div className="order-1 md:order-2 text-justify">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('aboutUs.whyTressMee')}</h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-4">
                {t('aboutUs.whyTressMeeText1')}
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                {t('aboutUs.whyTressMeeText2')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="py-20" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('aboutUs.joinOurCommunity')}</h2>
          <p className="text-lg text-gray-600 mb-8">
            {t('aboutUs.joinOurCommunityDesc')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/become-stylist">
              <button className="text-white px-8 py-3 rounded-full font-semibold transition-transform hover:scale-105 shadow-lg w-full sm:w-auto" style={{ backgroundColor: colors.pink }}>
                {t('aboutUs.becomeAProfessional')}
              </button>
            </Link>
            <Link to="/">
              <button className="bg-white px-8 py-3 rounded-full font-semibold transition-colors w-full sm:w-auto" style={{ border: `1px solid ${colors.pink}`, color: colors.pink }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                {t('aboutUs.findServices')}
              </button>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
