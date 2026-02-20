// /src/components/profile/ReviewsTab.tsx
import React, { useState } from 'react';
import { Review, Compliments, ProfileData } from '../../pages/profile/profileTypes';
import reviewApi from "@/api/reviewApi";
import { useLanguage } from "@/contexts/LanguageContext";
import { colors } from '@/lib/colors';

// --- INLINE ICONS & UI ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Star: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></Icon>;
const Reply: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg></Icon>;
const Send: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></Icon>;
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className, ...props }) => <button className={`flex items-center justify-center font-semibold rounded-lg transition-colors ${className}`} {...props}>{children}</button>;
const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => <textarea {...props} className={`w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-600 ${props.className}`} />;

interface ReviewsProps {
  reviews: Review[];
  compliments: Compliments | null;
  profileData: ProfileData | null;
  fetchProfileData: () => Promise<void>;
}

const calculateRatingDistribution = (reviews: Review[]) => {
    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (!reviews) return { distribution, percentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
    reviews.forEach(review => {
        const rating = Math.round(review.rating);
        if (rating >= 1 && rating <= 5) { distribution[rating]++; }
    });
    const total = reviews.length;
    if (total === 0) return { distribution, percentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
    const percentages = { 5: (distribution[5] / total) * 100, 4: (distribution[4] / total) * 100, 3: (distribution[3] / total) * 100, 2: (distribution[2] / total) * 100, 1: (distribution[1] / total) * 100 };
    return { distribution, percentages };
};
const ReviewsTab: React.FC<ReviewsProps> = ({ reviews, compliments, profileData, fetchProfileData }) => {
  const { t, language } = useLanguage();
  const { percentages: ratingPercentages } = calculateRatingDistribution(reviews);
  const [replyingToReview, setReplyingToReview] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  
  const formatDate = (dateString: string) => {
    // Parse the date string to avoid timezone issues
    const [year, month, day] = dateString.split('-').map(Number);
    const localDate = new Date(year, month - 1, day); // month is 0-based
    return localDate.toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const handleReplyToReview = async (bookingId: string) => {
    if (!replyText.trim()) return;
    try {
      await reviewApi.replyToReview(bookingId, { replyText });
      await fetchProfileData(); // Refresh data to show the new reply
      setReplyingToReview(null);
      setReplyText('');
    } catch (err) {
      alert(t('reviewsTab.errorPostingReply'));
    }
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-4 sm:p-6">
      <div className="space-y-6 sm:space-y-8">
        {/* Rating And Reviews Section */}
        <div className="bg-white rounded-lg p-4 sm:p-6 border" style={{ borderColor: colors.pink }}>
          <h3 className="text-xl sm:text-2xl font-bold text-black mb-4 sm:mb-6">Rating And Reviews</h3>
          <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-8">
            <div className="text-center sm:text-left w-full sm:w-auto">
              <div className="text-4xl sm:text-6xl font-extrabold text-black">{compliments?.averageRating.toFixed(1) || '0.0'}</div>
              <div className="flex justify-center sm:justify-start mt-2 gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-5 h-5 sm:w-6 sm:h-6 ${i < Math.round(compliments?.averageRating || 0) ? 'text-yellow-400' : 'text-gray-300'}`} 
                  />
                ))}
              </div>
            </div>
            <div className="w-full flex-1">
              <div className="space-y-2 sm:space-y-3">
                {[5, 4, 3, 2, 1].map(star => (
                  <div key={star} className="flex items-center gap-2 sm:gap-3">
                    <span className="text-xs sm:text-sm font-medium text-gray-700 w-12 sm:w-16">{star} Star</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-3 relative overflow-hidden">
                      <div 
                        className="h-3 rounded-full transition-all"
                        style={{ 
                          width: `${ratingPercentages[star as keyof typeof ratingPercentages]}%`,
                          backgroundColor: colors.pink
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Client Reviews Section */}
        <div className="space-y-4 sm:space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold text-black">Client Reviews</h2>
        {reviews.length === 0 ? (
          <div className="text-center py-12 sm:py-16 bg-gray-50 rounded-lg border-2 border-dashed">
            <p className="text-base sm:text-lg text-gray-600 font-medium">{t('reviewsTab.noReviewsYet')}</p>
            <p className="text-sm sm:text-base text-gray-500 mt-2">{t('reviewsTab.keepProvidingService')}</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border border-gray-100">
              <div className="flex items-start gap-3 sm:gap-4">
                <img 
                  src={review.client.avatar || `https://ui-avatars.com/api/?name=${review.client.firstName}+${review.client.lastName}`} 
                  alt={review.client.firstName} 
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover flex-shrink-0" 
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-base sm:text-lg font-bold text-black mb-1">{review.client.firstName} {review.client.lastName}</h4>
                  
                  {/* Overall Rating with Stars */}
                  <div className="flex items-center gap-1.5 sm:gap-2 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 sm:w-5 sm:h-5 ${i < Math.round(review.rating) ? 'text-yellow-400' : 'text-gray-300'}`} />
                    ))}
                    <span className="text-xs sm:text-sm font-medium text-gray-700">{review.rating.toFixed(1)}</span>
                  </div>

                  {/* Services */}
                  {review.services && review.services.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-1">
                        <span className="font-medium">Services:</span>{' '}
                        <span className="text-gray-500">
                          {review.services.map((service, index) => (
                            <span key={index}>
                              {service.name}
                              {index < review.services!.length - 1 && ', '}
                            </span>
                          ))}
                        </span>
                      </p>
                    </div>
                  )}

                  {/* Performance Metrics */}
                  {(review.serviceQuality !== undefined || review.communication !== undefined || review.valueForMoney !== undefined || review.punctuality !== undefined || review.cleanliness !== undefined || review.wouldRecommend !== undefined) && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {review.serviceQuality !== undefined && (
                        <span 
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                          style={{ backgroundColor: colors.pink }}
                        >
                          Service Quality {review.serviceQuality}/5
                        </span>
                      )}
                      {review.communication !== undefined && (
                        <span 
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                          style={{ backgroundColor: colors.pink }}
                        >
                          Communication {review.communication}/5
                        </span>
                      )}
                      {review.valueForMoney !== undefined && (
                        <span 
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                          style={{ backgroundColor: colors.pink }}
                        >
                          Value for money {review.valueForMoney}/5
                        </span>
                      )}
                      {review.rating !== undefined && (
                        <span 
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                          style={{ backgroundColor: colors.pink }}
                        >
                          Services {Math.round(review.rating)}/5
                        </span>
                      )}
                      {review.punctuality !== undefined && (
                        <span 
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                          style={{ backgroundColor: colors.pink }}
                        >
                          Punctuality {review.punctuality}/5
                        </span>
                      )}
                      {review.cleanliness !== undefined && (
                        <span 
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                          style={{ backgroundColor: colors.pink }}
                        >
                          Cleanliness {review.cleanliness}/5
                        </span>
                      )}
                      {review.wouldRecommend !== undefined && (
                        <span 
                          className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                          style={{ backgroundColor: colors.pink }}
                        >
                          Would Recommend {review.wouldRecommend ? 'Yes' : 'No'}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Review Comment */}
                  {review.comment && (
                    <div className="mt-4">
                      <h5 className="font-bold text-black mb-2">Review</h5>
                      <p className="text-gray-600 leading-relaxed">{review.comment}</p>
                    </div>
                  )}

                  {/* Professional Reply */}
                  {review.professionalReply && review.professionalReply.text && (
                    <div className="mt-4 p-4 rounded-lg border" style={{ borderColor: colors.pink }}>
                      <h5 className="font-bold text-black mb-2">Reply</h5>
                      <p className="text-gray-600 leading-relaxed">{review.professionalReply.text}</p>
                    </div>
                  )}

                  {/* Reply Button */}
                  {(!review.professionalReply || !review.professionalReply.text) && (
                    <button 
                      onClick={() => { setReplyingToReview(review._id); setReplyText(''); }} 
                      className="mt-4 text-sm font-semibold p-2 rounded-lg flex items-center gap-2"
                      style={{ color: colors.pink }}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#E452E1'}
                      onMouseLeave={(e) => e.currentTarget.style.color = colors.pink}
                    >
                      <Reply className="w-4 h-4" />{t('reviewsTab.respond')}
                    </button>
                  )}

                  {/* Reply Form */}
                  {replyingToReview === review._id && (
                    <div className="mt-3 bg-gray-50 p-3 rounded-lg">
                      <Textarea 
                        placeholder={t('reviewsTab.writeResponse').replace('{name}', review.client.firstName)} 
                        value={replyText} 
                        onChange={(e) => setReplyText(e.target.value)} 
                        className="w-full mb-3 min-h-[80px] resize-none" 
                      />
                      <div className="flex justify-end space-x-2">
                        <Button 
                          onClick={() => { setReplyingToReview(null); setReplyText(''); }} 
                          className="text-sm px-4 py-2 border border-gray-300 rounded-lg"
                        >
                          {t('common.cancel')}
                        </Button>
                        <Button 
                          className="text-white text-sm px-4 py-2 rounded-lg flex items-center" 
                          style={{ backgroundColor: colors.pink }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
                          onClick={() => handleReplyToReview(review.bookingId || review._id)}
                        >
                          <Send className="w-4 h-4 mr-2" />{t('reviewsTab.send')}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        </div>
      </div>
    </div>
  );
};
export default ReviewsTab;