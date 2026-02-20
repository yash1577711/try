// src/components/stylist-profile/ReviewsTab.tsx

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';

// Icons needed for this tab
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Star: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></Icon>;

interface ReviewsTabProps {
    reviews: any[];
    totalReviews: number;
}

const calculateRatingDistribution = (reviews: any[]) => {
    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (!reviews || reviews.length === 0) return { distribution, percentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
    reviews.forEach((review: any) => {
        const rating = Math.round(review.rating || review.overallRating || 0);
        if (rating >= 1 && rating <= 5) { distribution[rating]++; }
    });
    const total = reviews.length;
    if (total === 0) return { distribution, percentages: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } };
    const percentages = { 
        5: (distribution[5] / total) * 100, 
        4: (distribution[4] / total) * 100, 
        3: (distribution[3] / total) * 100, 
        2: (distribution[2] / total) * 100, 
        1: (distribution[1] / total) * 100 
    };
    return { distribution, percentages };
};

const calculateAverageRating = (reviews: any[]) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + (review.rating || review.overallRating || 0), 0);
    return sum / reviews.length;
};

export default function ReviewsTab({ reviews, totalReviews }: ReviewsTabProps) {
    const { t, language } = useLanguage();
    const { percentages: ratingPercentages } = calculateRatingDistribution(reviews);
    const averageRating = calculateAverageRating(reviews);

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString(language === 'fr' ? 'fr-CA' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        } catch {
            return dateString;
        }
    };

    return (
        <div className="bg-white rounded-lg p-6">
            <div className="space-y-8">
                {/* Rating And Reviews Section */}
                {reviews.length > 0 && (
                    <div className="bg-white rounded-lg p-6 border" style={{ borderColor: colors.pink }}>
                        <h3 className="text-2xl font-bold text-black mb-6">Rating And Reviews</h3>
                        <div className="flex flex-col sm:flex-row items-start gap-8">
                            <div className="text-center sm:text-left">
                                <div className="text-6xl font-extrabold text-black">{averageRating.toFixed(1)}</div>
                                <div className="flex justify-center sm:justify-start mt-2 gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star 
                                            key={i} 
                                            className={`w-6 h-6 ${i < Math.round(averageRating) ? 'text-yellow-400' : 'text-gray-300'}`} 
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="w-full flex-1">
                                <div className="space-y-3">
                                    {[5, 4, 3, 2, 1].map(star => (
                                        <div key={star} className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-gray-700 w-16">{star} Star</span>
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
                )}

                {/* Client Reviews Section */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-black">Client Reviews</h2>
                    {reviews.length === 0 ? (
                        <div className="text-center py-16 bg-gray-50 rounded-lg border-2 border-dashed">
                            <p className="text-lg text-gray-600 font-medium">{t('reviewsTab.noReviewsYet') || 'No reviews yet'}</p>
                            <p className="text-gray-500 mt-2">{t('reviewsTab.keepProvidingService') || 'Keep providing great service to get reviews'}</p>
                        </div>
                    ) : (
                        reviews.map((review, index) => {
                            const rating = review.rating || review.overallRating || 0;
                            return (
                                <div key={review._id || index} className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                                    <div className="flex items-start gap-4">
                                        <img 
                                            src={review.client?.avatar || `https://ui-avatars.com/api/?name=${review.client?.firstName || 'User'}+${review.client?.lastName || ''}`} 
                                            alt={review.client?.firstName || 'Client'} 
                                            className="w-14 h-14 rounded-full object-cover flex-shrink-0" 
                                        />
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-lg font-bold text-black mb-1">
                                                {review.client?.firstName || ''} {review.client?.lastName || ''}
                                            </h4>
                                            
                                            {/* Overall Rating with Stars */}
                                            <div className="flex items-center gap-2 mb-2">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} className={`w-5 h-5 ${i < Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'}`} />
                                                ))}
                                                <span className="text-sm font-medium text-gray-700">{rating.toFixed(1)}</span>
                                            </div>

                                            {/* Services */}
                                            {review.services && review.services.length > 0 && (
                                                <div className="mb-4">
                                                    <p className="text-sm text-gray-600 mb-1">
                                                        <span className="font-medium">Services:</span>{' '}
                                                        <span className="text-gray-500">
                                                            {review.services.map((service: any, idx: number) => (
                                                                <span key={idx}>
                                                                    {service.name}
                                                                    {idx < review.services.length - 1 && ', '}
                                                                </span>
                                                            ))}
                                                        </span>
                                                    </p>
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
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}