import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';
import contactApi from '@/api/contactApi';
import { Loader2 } from 'lucide-react';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, className, style }) => <div className={className} style={style}>{children}</div>;
const MessageCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg></Icon>;
const Send: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></Icon>;
const Mail: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></Icon>;
const Phone: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></Icon>;
const Clock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></Icon>;
const HelpCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg></Icon>;
const BookOpen: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></Icon>;
const ArrowRight: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></Icon>;
const ChevronDown: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className={`w-full h-12 px-4 border rounded-lg shadow-sm focus:outline-none transition-colors ${props.className}`} style={{ borderColor: colors.pink, borderWidth: '1px' }} onFocus={(e) => { e.target.style.borderColor = colors.pink; e.target.style.boxShadow = `0 0 0 2px rgba(255, 99, 233, 0.2)`; }} onBlur={(e) => { e.target.style.boxShadow = ''; }} />
);
const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea {...props} className={`w-full px-4 py-3 border rounded-lg shadow-sm focus:outline-none transition-colors ${props.className}`} style={{ borderColor: colors.pink, borderWidth: '1px' }} onFocus={(e) => { e.target.style.borderColor = colors.pink; e.target.style.boxShadow = `0 0 0 2px rgba(255, 99, 233, 0.2)`; }} onBlur={(e) => { e.target.style.boxShadow = ''; }} />
);
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className, ...props }) => (
  <button {...props} className={`inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-300 ${className}`}>{children}</button>
);

const CustomSelect: React.FC<{ options: {value: string; label: string}[], value: string, onValueChange: (value: string) => void, placeholder: string }> = ({ options, value, onValueChange, placeholder }) => {
    const [isOpen, setIsOpen] = useState(false);
    const selectRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find(opt => opt.value === value);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative w-full" ref={selectRef}>
            <button type="button" onClick={() => setIsOpen(!isOpen)} className="w-full h-12 flex items-center justify-between text-left px-4 border rounded-lg shadow-sm bg-white focus:outline-none" style={{ borderColor: colors.pink, borderWidth: '1px' }} onFocus={(e) => { e.currentTarget.style.borderColor = colors.pink; e.currentTarget.style.boxShadow = `0 0 0 2px rgba(255, 99, 233, 0.2)`; }} onBlur={(e) => { e.currentTarget.style.boxShadow = ''; }}>
                <span className={value ? 'text-gray-900' : 'text-gray-500'}>{selectedOption?.label || placeholder}</span>
                <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''} text-pink-600`} />
            </button>
            {isOpen && (
                <div className="absolute z-10 top-full mt-2 w-full max-h-60 overflow-y-auto bg-white rounded-lg shadow-lg animate-in fade-in duration-200" style={{ border: `1px solid ${colors.pink}` }}>
                    <ul className="py-1">
                        {options.map(option => (
                            <li key={option.value} onClick={() => { onValueChange(option.value); setIsOpen(false); }} className="px-4 py-2 text-gray-700 cursor-pointer" style={{ '--hover-bg': 'rgba(255, 99, 233, 0.1)' } as React.CSSProperties} onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>{option.label}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};
// --- END INLINE UI COMPONENTS ---

// --- HELPER HOOK & COMPONENT ---
const useOnScreen = (ref: React.RefObject<HTMLElement>) => {
  const [isIntersecting, setIntersecting] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIntersecting(entry.isIntersecting), { threshold: 0.1 });
    const currentRef = ref.current;
    if (currentRef) { observer.observe(currentRef); }
    return () => { if (currentRef) observer.unobserve(currentRef); };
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

export default function ContactUs() {
  useEffect(() => {
    document.title = 'Contact TressMee | Beauty Services Support Canada';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Get in touch with TressMee for support, partnerships, or general inquiries about beauty services across Canada.');
    }
    
    // Update Open Graph tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogTitle) ogTitle.setAttribute('content', 'Contact TressMee | Beauty Services Support Canada');
    if (ogDescription) ogDescription.setAttribute('content', 'Get in touch with TressMee for support, partnerships, or general inquiries about beauty services across Canada.');
    if (ogUrl) ogUrl.setAttribute('content', 'https://tressmee.com/contact');
    
    // Update Twitter tags
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    if (twitterTitle) twitterTitle.setAttribute('content', 'Contact TressMee | Beauty Services Support Canada');
    if (twitterDescription) twitterDescription.setAttribute('content', 'Get in touch with TressMee for support, partnerships, or general inquiries about beauty services across Canada.');
    if (twitterUrl) twitterUrl.setAttribute('content', 'https://tressmee.com/contact');
    
    // Update canonical URL
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', 'https://tressmee.com/contact');
  }, []);
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "", userType: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Validate required fields
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setError("Please fill in all required fields");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      await contactApi.submitContactForm(formData);
      setSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "", userType: "" });
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccess(false);
      }, 5000);
    } catch (err: any) {
      console.error('Error submitting contact form:', err);
      setError(err.response?.data?.message || err.message || "Failed to send message. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const userTypeOptions = [
    { value: "client", label: t('contactUs.imAClient') },
    { value: "professional", label: t('contactUs.imAProfessional') },
    { value: "general", label: t('contactUs.generalInquiry') }
  ];

  const subjectOptions = [
      { value: 'booking-issue', label: t('contactUs.bookingIssue') },
      { value: 'payment-question', label: t('contactUs.paymentQuestion') },
      { value: 'technical-support', label: t('contactUs.technicalSupport') },
      { value: 'feedback', label: t('contactUs.feedbackSuggestions') },
      { value: 'partnership', label: t('contactUs.partnershipInquiry') },
      { value: 'other', label: t('contactUs.other') },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Header */}
        <AnimatedSection className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{t('contactUs.getInTouch')}</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('contactUs.haveQuestionFeedback')}
          </p>
        </AnimatedSection>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-8" style={{ border: `1px solid ${colors.pink}` }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('contactUs.sendUsMessage')}</h2>
            {success && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800 font-medium">{t('contactUs.thankYouMessageSent')}</p>
              </div>
            )}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="userType" className="block text-sm font-semibold text-gray-700 mb-2">{t('contactUs.iAmA')}</label>
                  <CustomSelect options={userTypeOptions} value={formData.userType} onValueChange={(value) => setFormData({...formData, userType: value})} placeholder={t('contactUs.selectYourRole')} />
                </div>
                <div>
                    <label htmlFor="subject" className="block text-sm font-semibold text-gray-700 mb-2">{t('contactUs.subject')}</label>
                    <CustomSelect options={subjectOptions} value={formData.subject} onValueChange={(value) => setFormData({...formData, subject: value})} placeholder={t('contactUs.howCanWeHelp')} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">{t('contactUs.fullName')}</label><Input id="name" name="name" type="text" value={formData.name} onChange={handleChange} placeholder={t('contactUs.yourName')} required /></div>
                <div><label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">{t('contactUs.emailAddress')}</label><Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder={t('contactUs.yourEmail')} required /></div>
              </div>

              <div><label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">{t('contactUs.message')}</label><Textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder={t('contactUs.describeQuestionIssue')} rows={5} required className="resize-none" /></div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full h-12 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed" 
                style={{ backgroundColor: colors.pink }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = '#E452E1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = colors.pink;
                  }
                }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" /> {t('contactUs.sending') || 'Sending...'}
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" /> {t('contactUs.sendMessage')}
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Contact Info & Links */}
          <AnimatedSection className="space-y-8">
            <div className="bg-white rounded-2xl p-8" style={{ border: `1px solid ${colors.pink}` }}>
              <h3 className="text-xl font-bold text-gray-900 mb-4">{t('contactUs.contactInformation')}</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4"><div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}><Mail className="w-5 h-5 text-pink-600" /></div><div><p className="font-semibold">{t('contactUs.emailUs')}</p><a href="mailto:contact@tressmee.com" className="text-gray-600" style={{ '--hover-color': colors.pink } as React.CSSProperties} onMouseEnter={(e) => { e.currentTarget.style.color = colors.pink; }} onMouseLeave={(e) => { e.currentTarget.style.color = '#4B5563'; }}>contact@tressmee.com</a></div></div>
                <div className="flex items-center gap-4"><div className="bg-gray-100 p-3 rounded-lg"><Clock className="w-5 h-5 text-gray-600" /></div><div><p className="font-semibold">{t('contactUs.businessHours')}</p><p className="text-gray-600">{t('contactUs.monFri9am5pmEST')}</p></div></div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8" style={{ border: `1px solid ${colors.pink}` }}>
              <h3 className="text-xl font-bold text-gray-900 mb-4">{t('contactUs.helpfulResources')}</h3>
              <div className="space-y-3">
                <Link to="/faq" className="group flex justify-between items-center p-3 rounded-lg" onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
                    <div className="flex items-center gap-4"><div className="bg-gray-100 p-3 rounded-lg"><HelpCircle className="w-5 h-5 text-gray-600" /></div><span className="font-semibold text-gray-800">{t('faq.frequentlyAskedQuestions')}</span></div>
                    <ArrowRight className="w-5 h-5 transition-colors text-pink-600" />
                </Link>
                <Link to="/help" className="group flex justify-between items-center p-3 rounded-lg" onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)'; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}>
                    <div className="flex items-center gap-4"><div className="bg-gray-100 p-3 rounded-lg"><BookOpen className="w-5 h-5 text-gray-600" /></div><span className="font-semibold text-gray-800">{t('contactUs.helpCenter')}</span></div>
                    <ArrowRight className="w-5 h-5 transition-colors text-pink-600" />
                </Link>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </div>
      <Footer />
    </div>
  );
}
