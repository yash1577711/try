import React, { useState } from 'react';
import { Star } from 'lucide-react';
import apiClient from '../api/apiClient';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';

interface RatingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  professionalName: string;
  onRated: () => void;
}

const RatingDialog: React.FC<RatingDialogProps> = ({
  isOpen,
  onClose,
  bookingId,
  professionalName,
  onRated
}) => {
  const [overallRating, setOverallRating] = useState(0);
  const [serviceQuality, setServiceQuality] = useState(0);
  const [punctuality, setPunctuality] = useState(0);
  const [communication, setCommunication] = useState(0);
  const [cleanliness, setCleanliness] = useState(0);
  const [valueForMoney, setValueForMoney] = useState(0);
  const [review, setReview] = useState('');
  const [wouldRecommend, setWouldRecommend] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  const ratingCategories = [
    { key: 'serviceQuality', label: t('ratingDialog.serviceQuality'), value: serviceQuality, setter: setServiceQuality },
    { key: 'punctuality', label: t('ratingDialog.punctuality'), value: punctuality, setter: setPunctuality },
    { key: 'communication', label: t('ratingDialog.communication'), value: communication, setter: setCommunication },
    { key: 'cleanliness', label: t('ratingDialog.cleanliness'), value: cleanliness, setter: setCleanliness },
    { key: 'valueForMoney', label: t('ratingDialog.valueForMoney'), value: valueForMoney, setter: setValueForMoney },
  ];

  const StarRating = ({ rating, onRatingChange, label }: { rating: number; onRatingChange: (rating: number) => void; label: string }) => (
    <div className="flex items-center justify-between gap-4">
      <label className="text-sm font-medium text-gray-900 flex-shrink-0">{label}</label>
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onRatingChange(star)}
              className="p-0.5 hover:scale-110 transition-transform"
            >
              <Star
                className={`h-5 w-5 ${
                  star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                }`}
                strokeWidth={1.5}
              />
            </button>
          ))}
        </div>
        <span className="text-sm text-gray-600">{rating}/5</span>
      </div>
    </div>
  );

  const handleSubmit = async () => {
    if (overallRating === 0) {
      setError(t('ratingDialog.provideOverallRating'));
      return;
    }

    if (wouldRecommend === null) {
      setError(t('ratingDialog.indicateRecommendation'));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const ratingData = {
        rating: overallRating,
        review: review.trim(),
        serviceQuality,
        punctuality,
        communication,
        cleanliness,
        valueForMoney,
        wouldRecommend
      };
      
      
      await apiClient.post(`/bookings/${bookingId}/rate`, ratingData);
      
      onRated();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || t('ratingDialog.failedToSubmit'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-[95vw] sm:max-w-md md:max-w-lg lg:max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Content */}
        <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
          {/* Title and Subtitle */}
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">{t('ratingDialog.rateYourExperience')}</h2>
            <p className="text-sm sm:text-base text-gray-700">{t('ratingDialog.howWasService').replace('{name}', professionalName)}</p>
          </div>

          {/* Rating Categories in Two Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Left Column */}
            <div className="space-y-4 sm:space-y-6">
              {/* Overall Rating */}
              <StarRating
                rating={overallRating}
                onRatingChange={setOverallRating}
                label={t('ratingDialog.overallRating')}
              />
              {/* Service Quality */}
              <StarRating
                rating={serviceQuality}
                onRatingChange={setServiceQuality}
                label={t('ratingDialog.serviceQuality')}
              />
              {/* Punctuality */}
              <StarRating
                rating={punctuality}
                onRatingChange={setPunctuality}
                label={t('ratingDialog.punctuality')}
              />
            </div>

            {/* Right Column */}
            <div className="space-y-4 sm:space-y-6">
              {/* Communication */}
              <StarRating
                rating={communication}
                onRatingChange={setCommunication}
                label={t('ratingDialog.communication')}
              />
              {/* Cleanliness */}
              <StarRating
                rating={cleanliness}
                onRatingChange={setCleanliness}
                label={t('ratingDialog.cleanliness')}
              />
              {/* Value for Money */}
              <StarRating
                rating={valueForMoney}
                onRatingChange={setValueForMoney}
                label={t('ratingDialog.valueForMoney')}
              />
            </div>
          </div>

          {/* Recommendation */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {t('ratingDialog.wouldRecommend').replace('{name}', professionalName)}
            </label>
            <div className="space-y-2">
              <label className="flex items-center cursor-pointer gap-2">
                <input
                  type="checkbox"
                  checked={wouldRecommend === true}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setWouldRecommend(true);
                    } else {
                      setWouldRecommend(null);
                    }
                    setError(null);
                  }}
                  className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] border-gray-300 rounded focus:ring-[#FF63E9] focus:ring-2 cursor-pointer flex-shrink-0"
                />
                <span className="text-sm sm:text-base text-gray-700">{t('ratingDialog.yes')}</span>
              </label>
              <label className="flex items-center cursor-pointer gap-2">
                <input
                  type="checkbox"
                  checked={wouldRecommend === false}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setWouldRecommend(false);
                    } else {
                      setWouldRecommend(null);
                    }
                    setError(null);
                  }}
                  className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] border-gray-300 rounded focus:ring-[#FF63E9] focus:ring-2 cursor-pointer flex-shrink-0"
                />
                <span className="text-sm sm:text-base text-gray-700">{t('ratingDialog.no')}</span>
              </label>
            </div>
          </div>

          {/* Review */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900">
              {t('ratingDialog.writeReview')}
            </label>
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder={t('ratingDialog.reviewPlaceholder')}
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF63E9] focus:border-[#FF63E9] resize-none text-gray-900"
              style={{ borderWidth: '1px' }}
              rows={5}
            />
          </div>

          {/* Error message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg" style={{ borderWidth: '1px' }}>
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 sm:px-6 py-2.5 sm:py-3 text-[#FF63E9] font-medium bg-white border border-[#FF63E9] rounded-lg hover:bg-[#FFE5F7] transition-colors text-sm sm:text-base"
              style={{ borderWidth: '1px' }}
            >
              {t('ratingDialog.skipForNow')}
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || overallRating === 0 || wouldRecommend === null}
              className="flex-1 px-4 sm:px-6 py-2.5 sm:py-3 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md text-sm sm:text-base"
              style={{ 
                backgroundColor: colors.pink,
                boxShadow: isSubmitting || overallRating === 0 || wouldRecommend === null ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.15)'
              }}
              onMouseEnter={(e) => {
                if (!e.currentTarget.disabled) {
                  e.currentTarget.style.backgroundColor = '#E452E1';
                }
              }}
              onMouseLeave={(e) => {
                if (!e.currentTarget.disabled) {
                  e.currentTarget.style.backgroundColor = colors.pink;
                }
              }}
            >
              {isSubmitting ? t('ratingDialog.submitting') : t('ratingDialog.submitRating')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RatingDialog;
