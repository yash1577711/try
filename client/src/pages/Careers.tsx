import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, className, style }) => <div className={className} style={style}>{children}</div>;
const Briefcase: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg></Icon>;
const Code: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg></Icon>;
const Megaphone: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg></Icon>;
const ArrowRight: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></Icon>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;

// --- MOCK DATA ---
const getJobOpenings = (t: (key: string) => string) => [
  // No open positions at this time
];

// --- HELPER HOOK & COMPONENT ---
const useOnScreen = (ref: React.RefObject<HTMLElement>) => {
  const [isIntersecting, setIntersecting] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIntersecting(entry.isIntersecting), { threshold: 0.1 });
    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }
    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [ref]);
  return isIntersecting;
};

const AnimatedSection: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => {
    const ref = useRef<HTMLDivElement>(null);
    const isVisible = useOnScreen(ref);
    return (
        <div ref={ref} className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'} ${className}`}>
            {children}
        </div>
    );
};

export default function Careers() {
  const { t } = useLanguage();
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [applyingFor, setApplyingFor] = useState('');
  const jobOpenings = getJobOpenings(t);

  const handleApply = (title: string) => {
    setApplyingFor(title);
    setShowResumeModal(true);
  };
  
  const handleGeneralApply = () => {
    setApplyingFor(t('careers.generalApplication'));
    setShowResumeModal(true);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative pt-24 pb-16" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            {t('careers.heroTitle')}
          </h1>
          <p className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            {t('careers.heroSubtitle')}
          </p>
        </div>
      </div>

      {/* Vision Section */}
      <div className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <AnimatedSection className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-justify">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('careers.ourVision')}</h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-4">
                {t('careers.visionText1')}
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                {t('careers.visionText2')} <span className="font-semibold" style={{ color: colors.pink }}>{t('careers.visionHighlight')}</span>
              </p>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-pink-300 to-purple-300 rounded-2xl blur-lg opacity-30 transform -rotate-2"></div>
              <img 
                src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600&h=400&fit=crop" 
                alt="Diverse team collaborating" 
                className="relative w-full rounded-2xl shadow-xl"
              />
            </div>
          </AnimatedSection>
        </div>
      </div>

      {/* Open Roles Section */}
      <div className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="space-y-6">
            {jobOpenings.length > 0 ? (
              jobOpenings.map((job, index) => (
                <AnimatedSection key={index}>
                  <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row items-start md:items-center gap-6 hover:shadow-xl transition-all duration-300" style={{ border: `1px solid ${colors.pink}` }}>
                    <div className="flex-shrink-0 w-16 h-16 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
                      {job.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                        <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                        <div className="flex items-center gap-3 text-sm mt-2 sm:mt-0">
                          <span className="font-semibold text-gray-700">{job.location}</span>
                          <span className="text-gray-500">•</span>
                          <span className="text-gray-500">{job.type}</span>
                        </div>
                      </div>
                      <p className="text-gray-600 mt-2">{job.description}</p>
                    </div>
                    <button onClick={() => handleApply(job.title)} className="bg-white font-semibold px-6 py-2 rounded-full transition-colors w-full md:w-auto" style={{ border: `1px solid ${colors.pink}`, color: colors.pink }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white';
                      }}
                    >
                      {t('careers.applyNow')}
                    </button>
                  </div>
                </AnimatedSection>
              ))
            ) : (
              <AnimatedSection>
                <div className="bg-white p-12 rounded-xl shadow-lg text-center" style={{ border: `1px solid ${colors.pink}` }}>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{t('careers.noOpenPositions')}</h3>
                  <p className="text-lg text-gray-600">{t('careers.noOpenPositionsDesc')}</p>
                </div>
              </AnimatedSection>
            )}
          </div>
        </div>
      </div>

      {/* Get In Touch Section */}
      <div className="py-20" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-4xl mx-auto px-4 text-center">
          <AnimatedSection>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('careers.dontSeeRole')}</h2>
            <p className="text-lg text-gray-600 mb-8">
              {t('careers.dontSeeRoleDesc')}
            </p>
            <button onClick={handleGeneralApply} className="text-white font-bold py-3 px-8 rounded-full hover:opacity-90 transition-opacity text-lg shadow-lg flex items-center gap-2 mx-auto" style={{ backgroundColor: colors.pink }}>
              {t('careers.sendYourResume')} <ArrowRight className="w-5 h-5" />
            </button>
          </AnimatedSection>
        </div>
      </div>

      {/* Resume Modal */}
      {showResumeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={() => setShowResumeModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto transform transition-all animate-in fade-in-0 zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">{t('careers.applyNow')}</h3>
              <button onClick={() => setShowResumeModal(false)} className="text-gray-400 hover:text-gray-600 p-2 rounded-full -mr-2"><X /></button>
            </div>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('careers.applyingFor')}</label>
                <input type="text" readOnly value={applyingFor} className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-800 font-semibold" />
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('careers.fullName')} *</label><input type="text" required className="w-full px-4 py-2 border rounded-lg" style={{ borderColor: colors.pink, borderWidth: '1px' }} onFocus={(e) => { e.target.style.borderColor = colors.pink; e.target.style.boxShadow = `0 0 0 2px rgba(255, 99, 233, 0.2)`; }} onBlur={(e) => { e.target.style.boxShadow = ''; }}/></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('careers.email')} *</label><input type="email" required className="w-full px-4 py-2 border rounded-lg" style={{ borderColor: colors.pink, borderWidth: '1px' }} onFocus={(e) => { e.target.style.borderColor = colors.pink; e.target.style.boxShadow = `0 0 0 2px rgba(255, 99, 233, 0.2)`; }} onBlur={(e) => { e.target.style.boxShadow = ''; }}/></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('careers.resumeCV')} *</label><input type="file" accept=".pdf,.doc,.docx" required className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold" style={{ '--file-bg': 'rgba(255, 99, 233, 0.1)', '--file-color': colors.pink } as React.CSSProperties}/></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('careers.message')}</label><textarea rows={4} className="w-full px-4 py-2 border rounded-lg resize-none" style={{ borderColor: colors.pink, borderWidth: '1px' }} placeholder={t('careers.messagePlaceholder')} onFocus={(e) => { e.target.style.borderColor = colors.pink; e.target.style.boxShadow = `0 0 0 2px rgba(255, 99, 233, 0.2)`; }} onBlur={(e) => { e.target.style.boxShadow = ''; }}></textarea></div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowResumeModal(false)} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 font-semibold">{t('careers.cancel')}</button>
                <button type="submit" className="px-6 py-2 text-white rounded-full hover:opacity-90 font-semibold" style={{ backgroundColor: colors.pink }}>{t('careers.submitApplication')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <Footer />
    </div>
  );
}
