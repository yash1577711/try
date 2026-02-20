import React, { useRef, useState } from 'react';
import Footer from '../Footer';
import { colors } from '@/lib/colors';

interface GuidePageLayoutProps {
  title: string;
  description: string;
  children?: React.ReactNode;
  showTabs?: boolean;
  clientContent?: React.ReactNode;
  professionalContent?: React.ReactNode;
}

const GuidePageLayout: React.FC<GuidePageLayoutProps> = ({ 
  title, 
  description, 
  children, 
  showTabs = false,
  clientContent,
  professionalContent 
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'clients' | 'professionals'>('clients');

  return (
    <div className="min-h-screen bg-white">
      {/* Page Header */}
      <div className="pt-16 pb-12" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">{title}</h1>
          <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">{description}</p>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {showTabs && clientContent && professionalContent ? (
          <>
            {/* Tabs */}
            <div className="mb-4 sm:mb-6 pb-3 sm:pb-4">
              <div className="flex w-full">
                <button
                  onClick={() => setActiveTab('clients')}
                  className={`flex-1 text-xs sm:text-sm font-semibold transition-colors text-center ${
                    activeTab === 'clients'
                      ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  For Clients
                </button>
                <button
                  onClick={() => setActiveTab('professionals')}
                  className={`flex-1 text-xs sm:text-sm font-semibold transition-colors text-center ${
                    activeTab === 'professionals'
                      ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  For Professionals
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <main>
              <div ref={contentRef} className="guide-prose bg-white p-8 sm:p-12 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
                {activeTab === 'clients' ? clientContent : professionalContent}
              </div>
            </main>
          </>
        ) : (
          <main>
            <div ref={contentRef} className="guide-prose bg-white p-8 sm:p-12 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
              {children}
            </div>
          </main>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default GuidePageLayout;