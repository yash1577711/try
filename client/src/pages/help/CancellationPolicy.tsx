import GuidePageLayout from '@/components/help/GuidePageLayout';
import React from 'react';
import { Link } from 'wouter';
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

export default function CancellationPolicy() {
  const { t } = useLanguage();

  // Helper function to render text with HTML tags
  const renderHtml = (text: string) => {
    return <span dangerouslySetInnerHTML={{ __html: text }} />;
  };

  const clientContent = (
    <>
      <p className="text-gray-700 leading-relaxed mb-6">{t('cancellation.help.clientIntro')}</p>
      
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t('cancellation.help.freeCancellationTitle')}</h3>
          <p className="text-gray-700 leading-relaxed">{renderHtml(t('cancellation.help.freeCancellationText'))}</p>
        </div>
        
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t('cancellation.help.lastMinuteTitle')}</h3>
          <p className="text-gray-700 leading-relaxed mb-4">{renderHtml(t('cancellation.help.lastMinuteIntro'))}</p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>{renderHtml(t('cancellation.help.lastMinuteDeposit'))}</li>
              <li>{renderHtml(t('cancellation.help.lastMinuteFull'))}</li>
          </ul>
        </div>
        
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t('cancellation.help.noShowsTitle')}</h3>
          <p className="text-gray-700 leading-relaxed mb-4">{t('cancellation.help.noShowsIntro')}</p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>{renderHtml(t('cancellation.help.noShowsDeposit'))}</li>
              <li>{renderHtml(t('cancellation.help.noShowsFull'))}</li>
          </ul>
        </div>

        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t('cancellation.help.disputesTitle')}</h3>
          <p className="text-gray-700 leading-relaxed">{renderHtml(t('cancellation.help.disputesText'))}</p>
        </div>
      </div>

      {/* Contact Section */}
      <div className="mt-8 p-6 rounded-lg text-center" style={{ backgroundColor: 'rgb(242, 242, 242)' }}>
        <p className="text-gray-900">
          {t('cancellation.questionsAboutPolicy')} <Link to="/contact" className="font-bold hover:underline" style={{ color: colors.pink }}>{t('cancellation.contactUs')}</Link>
        </p>
      </div>
    </>
  );

  const professionalContent = (
    <>
      <p className="text-gray-700 leading-relaxed mb-6">{t('cancellation.help.professionalIntro')}</p>
      
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t('cancellation.help.professionalCancellationsTitle')}</h3>
          <p className="text-gray-700 leading-relaxed mb-4">{t('cancellation.help.professionalCancellationsIntro')}</p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>{renderHtml(t('cancellation.help.professionalCancellationsSameDay'))}</li>
            <li>{renderHtml(t('cancellation.help.professionalCancellationsAdvance'))}</li>
          </ul>
        </div>
        
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t('cancellation.help.clientNoShowsTitle')}</h3>
          <p className="text-gray-700 leading-relaxed mb-4">{t('cancellation.help.clientNoShowsIntro')}</p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>{t('cancellation.help.clientNoShowsProfessional')}</li>
            <li>{t('cancellation.help.clientNoShowsPlatform')}</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mt-4">{t('cancellation.help.clientNoShowsNote')}</p>
        </div>
        
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">{t('cancellation.help.subscriptionCancellationsTitle')}</h3>
          <p className="text-gray-700 leading-relaxed">{t('cancellation.help.subscriptionCancellationsText')}</p>
        </div>
      </div>

      {/* Contact Section */}
      <div className="mt-8 p-6 rounded-lg text-center" style={{ backgroundColor: 'rgb(242, 242, 242)' }}>
        <p className="text-gray-900">
          {t('cancellation.questionsAboutPolicy')} <Link to="/contact" className="font-bold hover:underline" style={{ color: colors.pink }}>{t('cancellation.contactUs')}</Link>
        </p>
      </div>
    </>
  );

  return (
    <GuidePageLayout
      title={t('cancellation.help.pageTitle')}
      description={t('cancellation.help.pageDescription')}
      showTabs={true}
      clientContent={clientContent}
      professionalContent={professionalContent}
    />
  );
}