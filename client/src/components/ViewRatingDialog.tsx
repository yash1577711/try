import React from 'react';
import { Star, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';

interface ViewRatingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  rating: {
    overallRating: number;
    review: string;
    serviceQuality: number;
    punctuality: number;
    communication: number;
    cleanliness: number;
    valueForMoney: number;
    wouldRecommend: boolean;
    ratedAt: string;
  };
  professionalName: string;
}

const ViewRatingDialog: React.FC<ViewRatingDialogProps> = ({
  isOpen,
  onClose,
  rating,
  professionalName
}) => {
  const StarDisplay = ({ rating }: { rating: number }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-5 w-5 ${
            star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
          }`}
        />
      ))}
    </div>
  );

  const ratingCategories = [
    { key: 'serviceQuality', label: 'Service Quality', value: rating.serviceQuality },
    { key: 'punctuality', label: 'Punctuality', value: rating.punctuality },
    { key: 'communication', label: 'Communication', value: rating.communication },
    { key: 'cleanliness', label: 'Cleanliness', value: rating.cleanliness },
    { key: 'valueForMoney', label: 'Value for Money', value: rating.valueForMoney },
  ];

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } catch {
      return dateString;
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-md md:max-w-lg lg:max-w-2xl bg-white rounded-xl shadow-lg p-0 max-h-[90vh] overflow-y-auto">
        <DialogHeader className="p-4 sm:p-6 pb-3 sm:pb-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-yellow-100 rounded-lg">
                <Star className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600 fill-current" />
              </div>
              <div>
                <DialogTitle className="text-lg sm:text-xl font-semibold text-gray-900">
                  Your Review
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-gray-600">
                  Review for {professionalName}
                </DialogDescription>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors self-end sm:self-auto"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500" />
            </button>
          </div>
        </DialogHeader>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Overall Rating */}
          <div className="text-center border-b border-gray-200 pb-4">
            <div className="flex justify-center mb-2">
              <StarDisplay rating={rating.overallRating} />
            </div>
            <p className="text-lg font-semibold text-gray-900">
              {rating.overallRating} out of 5
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Rated on {formatDate(rating.ratedAt)}
            </p>
          </div>

          {/* Detailed Ratings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ratingCategories.map((category) => (
              <div key={category.key} className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  {category.label}
                </label>
                <StarDisplay rating={category.value} />
              </div>
            ))}
          </div>

          {/* Recommendation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Would you recommend {professionalName} to others?
            </label>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                rating.wouldRecommend
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {rating.wouldRecommend ? 'Yes' : 'No'}
              </span>
            </div>
          </div>

          {/* Review */}
          {rating.review && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Review
              </label>
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-gray-700 whitespace-pre-wrap">{rating.review}</p>
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-end pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2 text-white font-medium bg-[#FF63E9] rounded-lg hover:bg-[#FF63E9]/90 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewRatingDialog;

