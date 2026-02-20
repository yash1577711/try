import Footer from "@/components/Footer";
import React, { useState, useMemo, useEffect } from "react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { colors } from '@/lib/colors';
import faqApi from '@/api/faqApi';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string, style?: React.CSSProperties}> = ({ children, className, style }) => <div className={className} style={style}>{children}</div>;
const Plus: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></Icon>;
const Minus: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full"><line x1="5" y1="12" x2="19" y2="12"/></svg></Icon>;
const MessageCircle: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg></Icon>;
// --- END INLINE ICONS ---

// FIX: Define an inline 'Button' component to resolve 'Cannot find name' errors.
// --- START INLINE UI COMPONENTS ---
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className, ...props }) => (
  <button className={`inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 ${className}`} {...props}>{children}</button>
);
// --- END INLINE UI COMPONENTS ---

interface FAQItem {
  _id: string;
  question: string;
  answer: string;
  category: 'client' | 'professional';
  group: string;
  order: number;
  isActive: boolean;
}

const FaqItem = ({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) => (
    <div className="border-b border-gray-200 w-full">
        <div className="flex w-full">
            {/* Pink vertical bar */}
            <div 
                className="flex-shrink-0 w-0.5 sm:w-1"
                style={{ 
                    backgroundColor: colors.pink,
                    borderRadius: '4px'
                }}
            />
            
            <button
                onClick={onToggle}
                className="flex-1 flex items-start gap-2 sm:gap-3 md:gap-4 py-3 sm:py-4 md:py-6 px-2 sm:px-3 md:px-6 text-left hover:bg-gray-50 transition-colors w-full"
            >
                {/* Question and Answer */}
                <div className="flex-1 w-full min-w-0">
                    <div className="flex items-start sm:items-center justify-between w-full gap-2 sm:gap-4">
                        <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 pr-1 sm:pr-2 md:pr-4 flex-1 break-words" style={{ fontFamily: 'sans-serif' }}>
                            {item.question}
                        </h3>
                        <div className="flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 rounded-full bg-gray-200 flex items-center justify-center mt-0.5 sm:mt-0">
                            {isOpen ? (
                                <Minus className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 text-gray-600" />
                            ) : (
                                <Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 text-gray-600" />
                            )}
                        </div>
                    </div>
                    {isOpen && (
                        <p className="mt-3 sm:mt-4 text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed pr-1 sm:pr-2 md:pr-12 whitespace-pre-line w-full break-words" style={{ fontFamily: 'sans-serif' }}>
                            {item.answer}
                        </p>
                    )}
                </div>
            </button>
        </div>
    </div>
);

export default function FAQ() {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<"Client" | "Professionals">("Client");
  const [openItems, setOpenItems] = useState<string[]>([]);
  const [faqData, setFaqData] = useState<FAQItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'TressMee FAQs | Beauty Booking Help & Support';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Find answers to common questions about booking beauty services, payments, professionals, and using TressMee in Canada.');
    }
    
    // Update Open Graph tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogTitle) ogTitle.setAttribute('content', 'TressMee FAQs | Beauty Booking Help & Support');
    if (ogDescription) ogDescription.setAttribute('content', 'Find answers to common questions about booking beauty services, payments, professionals, and using TressMee in Canada.');
    if (ogUrl) ogUrl.setAttribute('content', 'https://tressmee.com/faq');
    
    // Update Twitter tags
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    if (twitterTitle) twitterTitle.setAttribute('content', 'TressMee FAQs | Beauty Booking Help & Support');
    if (twitterDescription) twitterDescription.setAttribute('content', 'Find answers to common questions about booking beauty services, payments, professionals, and using TressMee in Canada.');
    if (twitterUrl) twitterUrl.setAttribute('content', 'https://tressmee.com/faq');
    
    // Update canonical URL
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', 'https://tressmee.com/faq');
  }, []);

  // Fetch FAQs from API
  useEffect(() => {
    const fetchFAQs = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await faqApi.getFAQItems();
        if (response?.data?.data?.items) {
          const items = response.data.data.items;
          setFaqData(items);
          // Open first client FAQ by default
          const firstClientFAQ = items.find(item => item.category === 'client' && item.isActive);
          if (firstClientFAQ) {
            setOpenItems([firstClientFAQ._id]);
          }
        } else {
          setFaqData([]);
        }
      } catch (err) {
        console.error('Error fetching FAQs:', err);
        setError('Failed to load FAQs. Please try again later.');
        setFaqData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFAQs();
  }, []);

  const filteredFAQs = useMemo(() => {
    const categoryFilter = selectedCategory === "Client" ? "client" : "professional";
    const filtered = faqData.filter(item => item.category === categoryFilter && item.isActive);
    // Sort by group order, then by order within group
    return filtered.sort((a, b) => {
      if (a.group !== b.group) {
        // Sort groups by the order of their first item
        const orderA = filtered.find(item => item.group === a.group)?.order || 0;
        const orderB = filtered.find(item => item.group === b.group)?.order || 0;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        return a.group.localeCompare(b.group);
      }
      return a.order - b.order;
    });
  }, [selectedCategory, faqData]);

  const groupedFAQs = useMemo(() => {
    return filteredFAQs.reduce((acc, item) => {
      (acc[item.group] = acc[item.group] || []).push(item);
      return acc;
    }, {} as Record<string, FAQItem[]>);
  }, [filteredFAQs]);

  // Get group order dynamically from available groups
  const groupOrder = useMemo(() => {
    const groups = Object.keys(groupedFAQs);
    // Sort groups by the order of their first item
    return groups.sort((a, b) => {
      const orderA = groupedFAQs[a]?.[0]?.order || 0;
      const orderB = groupedFAQs[b]?.[0]?.order || 0;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return a.localeCompare(b);
    });
  }, [groupedFAQs]);

  // Open first item when category changes
  useEffect(() => {
    if (!isLoading && filteredFAQs.length > 0) {
      const firstFAQ = filteredFAQs[0];
      if (firstFAQ && !openItems.includes(firstFAQ._id)) {
        setOpenItems([firstFAQ._id]);
      }
    }
  }, [selectedCategory, filteredFAQs]);

  const toggleItem = (id: string) => {
    setOpenItems(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  return (
    <div className="min-h-screen bg-white w-full">
      <div className="relative pt-12 sm:pt-16 md:pt-20 pb-8 sm:pb-12 md:pb-16 w-full">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 text-center">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4 w-full break-words">{t('faq.frequentlyAskedQuestions')}</h1>
          <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-6 sm:mb-8 w-full break-words">
            {t('faq.findAnswers')}
          </p>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 pb-8 sm:pb-12 md:pb-16">
        <div className="mb-6 sm:mb-8 md:mb-10 flex justify-center w-full">
          <div className="flex bg-white rounded-full p-1 sm:p-1.5 shadow-md w-full max-w-xs sm:max-w-sm" style={{ border: `1px solid ${colors.pink}` }}>
            {["Client", "Professionals"].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`flex-1 px-3 sm:px-4 md:px-6 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-full transition-colors ${selectedCategory === category ? "text-white" : "text-gray-600 hover:text-gray-900"}`}
                style={selectedCategory === category ? { backgroundColor: colors.pink } : {}}
              >
                {category === "Client" ? t('faq.client') : t('faq.professionals')}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-600">Loading FAQs...</div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-red-600">{error}</div>
          </div>
        ) : filteredFAQs.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-600">No FAQs available at the moment.</div>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8 md:space-y-10 w-full">
            {groupOrder.map(groupName => {
              const items = groupedFAQs[groupName];
              if (!items || items.length === 0) return null;
              return (
                <div key={groupName} className="w-full">
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 mb-3 sm:mb-4 w-full break-words" style={{ fontFamily: 'sans-serif' }}>
                    {groupName}
                  </h2>
                  <div className="bg-white overflow-hidden w-full">
                    {items.map(item => (
                      <FaqItem key={item._id} item={item} isOpen={openItems.includes(item._id)} onToggle={() => toggleItem(item._id)} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-12 sm:mt-16 md:mt-20 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 lg:p-10 text-center w-full" style={{ background: `linear-gradient(to right, rgba(255, 99, 233, 0.1), rgba(163, 71, 221, 0.1))`, border: `1px solid ${colors.pink}` }}>
          <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 w-full break-words">{t('faq.stillNeedHelp')}</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 w-full break-words">
            {t('faq.supportTeamAvailable')}
          </p>
          <Link to="/contact" className="inline-block w-full sm:w-auto">
            <Button className="text-white px-6 sm:px-8 py-2.5 sm:py-3 text-sm sm:text-base shadow-lg hover:opacity-90 w-full sm:w-auto" style={{ backgroundColor: colors.pink }}>
              {t('faq.contactSupport')}
            </Button>
          </Link>
        </div>
      </div>
      <Footer/>
    </div>
  );
}
