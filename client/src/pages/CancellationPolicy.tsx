import { Link } from "wouter";
import { ArrowLeft, User, Users } from "lucide-react";
import { useState } from "react";
import Footer from "@/components/Footer";
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

export default function CancellationPolicy() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'clients' | 'professionals'>('clients');

  const ClientContent = () => (
    <div className="space-y-6">
      {/* Free Cancellation */}
      <div className="bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('cancellation.freeCancellation')}</h3>
        <p className="text-gray-700 leading-relaxed mb-2">{t('cancellation.freeCancellationDesc')}</p>
        <p className="text-gray-500 text-sm">{t('cancellation.refundsExcludeFees')}</p>
      </div>

      {/* Last Minute Cancellations */}
      <div className="bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('cancellation.lastMinuteCancellations')}</h3>
        <p className="text-gray-700 leading-relaxed mb-6">{t('cancellation.lastMinuteCancellationsDesc')}</p>
        
        <div className="space-y-6">
          <div>
            <h4 className="font-semibold text-gray-900 text-lg mb-3">{t('cancellation.bookingsWithDeposits')}</h4>
            <p className="text-gray-700 leading-relaxed">{t('cancellation.depositNonRefundable')}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 text-lg mb-3">{t('cancellation.fullyPaidBookings')}</h4>
            <p className="text-gray-700 leading-relaxed">{t('cancellation.fullyPaidBookingsDesc')}</p>
          </div>
        </div>
      </div>

      {/* No Shows */}
      <div className="bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('cancellation.noShows')}</h3>
        <p className="text-gray-700 leading-relaxed mb-6">{t('cancellation.noShowsDesc')}</p>
        
        <div className="space-y-6">
          <div>
            <h4 className="font-semibold text-gray-900 text-lg mb-3">{t('cancellation.bookingsWithDeposits')}</h4>
            <p className="text-gray-700 leading-relaxed">{t('cancellation.noShowDepositCharge')}</p>
          </div>
          
          <div>
            <h4 className="font-semibold text-gray-900 text-lg mb-3">{t('cancellation.fullyPaidBookingsTitle')}</h4>
            <p className="text-gray-700 leading-relaxed">{t('cancellation.noShowFullyPaid')}</p>
          </div>
        </div>
      </div>

      {/* Professional No Show */}
      <div className="bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('cancellation.ifProfessionalCancels')}</h3>
        <p className="text-gray-700 leading-relaxed mb-2">{t('cancellation.ifProfessionalCancelsDesc')}</p>
        <p className="text-gray-500 text-sm">{t('cancellation.refundsExcludeFees')}</p>
      </div>

      {/* Refund Processing Times */}
      <div className="bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('cancellation.refundProcessingTimes')}</h3>
        <p className="text-gray-700 leading-relaxed mb-4">{t('cancellation.refundProcessingTimesDesc')}</p>
        <p className="text-gray-500 text-sm">{t('cancellation.refundProcessingTimesNote')}</p>
      </div>

      {/* Disputes and Service Issues */}
      <div className="bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('cancellation.disputesServiceIssues')}</h3>
        <div className="space-y-4 text-gray-700 leading-relaxed">
          <p>{t('cancellation.disputesServiceIssuesText1')}</p>
          
          <p>{t('cancellation.disputesServiceIssuesText2')}</p>
          
          <p>{t('cancellation.disputesServiceIssuesText3')}</p>
        </div>
      </div>
    </div>
  );

  const ProfessionalContent = () => (
    <div className="space-y-6">
      {/* Professional Cancellations */}
      <div className="bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('cancellation.professionalCancellations')}</h3>
        <div className="space-y-4">
          <p className="text-gray-700 leading-relaxed">{t('cancellation.professionalCancellationsText1')}</p>
          <p className="text-gray-700 leading-relaxed">{t('cancellation.professionalCancellationsText2')}</p>
        </div>
      </div>

      {/* Subscription Cancellations */}
      <div className="bg-white p-8 rounded-xl" style={{ border: `1px solid ${colors.pink}` }}>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('cancellation.subscriptionCancellations')}</h3>
        <div className="space-y-4">
          <p className="text-gray-700 leading-relaxed">{t('cancellation.subscriptionCancellationsText1')}</p>
          <p className="text-gray-700 leading-relaxed">{t('cancellation.subscriptionCancellationsText2')}</p>
          <p className="text-gray-700 leading-relaxed">{t('cancellation.subscriptionCancellationsText3')}</p>
          <p className="text-gray-700 leading-relaxed">{t('cancellation.subscriptionCancellationsText4')}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="pt-16 pb-12" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">{t('cancellation.cancellationPolicy')}</h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Tabs */}
        <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-200 overflow-x-auto">
          <div className="flex gap-4 sm:gap-6 min-w-max">
            <button
              onClick={() => setActiveTab('clients')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'clients'
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('cancellation.forClients')}
            </button>
            <button
              onClick={() => setActiveTab('professionals')}
              className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'professionals'
                  ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {t('cancellation.forProfessionals')}
            </button>
          </div>
        </div>

        {/* Content */}
        <div>
          {activeTab === 'clients' ? <ClientContent /> : <ProfessionalContent />}

          {/* Footer Note */}
          <div className="mt-16 p-6 rounded-xl" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)', border: `1px solid ${colors.pink}` }}>
            <p className="text-gray-700 text-center">
              {t('cancellation.questionsAboutPolicy')}{' '}
              <Link href="/contact" className="font-medium" style={{ color: colors.pink }} onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }} onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}>
                {t('cancellation.contactUs')}
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}