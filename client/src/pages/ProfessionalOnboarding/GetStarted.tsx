import React from 'react';
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';

interface Props {
  onNext: () => void;
}

const GetStarted: React.FC<Props> = ({ onNext }) => {
  const { t } = useLanguage();
  
  return (
    <div className="text-center space-y-3 sm:space-y-4 px-4">
      <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-black">
        {t('onboarding.welcomeToTressMeePro')}
      </h1>
      <p className="text-sm sm:text-base text-black">
        {t('onboarding.readyToExpandBusiness')}
      </p>
      <p className="text-base sm:text-lg" style={{ color: colors.pink }}>
        {t('onboarding.setupInMinutes')}
      </p>
      <div className="mt-4 sm:mt-6 md:mt-8">
        <button
          onClick={onNext}
          className="font-normal py-2.5 sm:py-3 px-4 sm:px-6 md:px-8 rounded-lg hover:opacity-90 transition-opacity text-sm sm:text-base md:text-lg w-full sm:w-auto min-h-[44px]"
          style={{
            backgroundColor: 'rgba(255, 99, 233, 0.2)', // Pink with 20% opacity
            border: 'none',
            color: colors.pink, // Pink text
          }}
        >
          {t('onboarding.getStarted')}
        </button>
      </div>
    </div>
  );
};

export default GetStarted;