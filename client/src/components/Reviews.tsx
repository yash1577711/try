import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, Clock, Award, Heart, MessageSquare, Reply, Send, Loader2 } from "lucide-react";
import reviewApi from "@/api/reviewApi"; // Using the dedicated API file

// --- INTERFACE DEFINITIONS ---
interface Review {
  _id: string;
  rating: number;
  comment: string;
  client: { firstName: string; lastName: string; avatar?: string };
  createdAt: string;
  professionalReply?: { text: string; date: string };
}

interface Compliments {
    onTimeArrival: string;
    averageRating: string | number;
    totalReviews: number;
    responseRate: string;
}

interface ProfileData {
    userId: { firstName: string; lastName: string };
}

interface ReviewsProps {
  profileData: ProfileData | null; // Keep this prop for displaying the professional's name in replies
}

const Reviews: React.FC<ReviewsProps> = ({ profileData }) => {
  // --- STATE MANAGEMENT ---
  const [reviews, setReviews] = useState<Review[]>([]);
  const [compliments, setCompliments] = useState<Compliments | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replyingToReview, setReplyingToReview] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // --- DATA FETCHING ---
  const fetchReviewData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await reviewApi.getProReviews();
      setReviews(response.data.data.reviews || []);
      setCompliments(response.data.data.compliments || null);
    } catch (err) {
      setError("Failed to load reviews. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewData();
  }, []); // Fetch data when component mounts

  // --- HANDLER FUNCTIONS ---
  const handleReplyToReview = async (reviewId: string) => {
    if (!replyText.trim()) return;
    try {
      await reviewApi.replyToReview(reviewId, { replyText });
      await fetchReviewData(); // Refresh data to show the new reply
      setReplyingToReview(null);
      setReplyText('');
    } catch (err) {
      alert("Error: Could not post reply.");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  // --- RENDER LOGIC ---
  if (isLoading) {
    return <div className="flex justify-center items-center py-20"><Loader2 className="w-12 h-12 animate-spin text-purple-600" /></div>;
  }

  if (error) {
    return <div className="text-center text-red-500 py-20">{error}</div>;
  }

  return (
    <div className="space-y-8 mb-12">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6">Compliments</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3"><Clock className="w-6 h-6 sm:w-8 sm:h-8 text-white" /></div>
            <div className="text-xl sm:text-2xl font-bold text-pink-500 mb-1">{compliments?.onTimeArrival || 'N/A'}</div>
            <p className="text-xs sm:text-sm text-gray-600">On-Time Arrival</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3"><Award className="w-6 h-6 sm:w-8 sm:h-8 text-white" /></div>
            <div className="text-xl sm:text-2xl font-bold text-pink-500 mb-1">{compliments?.averageRating || 'N/A'}</div>
            <p className="text-xs sm:text-sm text-gray-600">Average Rating</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3"><Heart className="w-6 h-6 sm:w-8 sm:h-8 text-white" /></div>
            <div className="text-xl sm:text-2xl font-bold text-pink-500 mb-1">{compliments?.totalReviews || 0}</div>
            <p className="text-xs sm:text-sm text-gray-600">Total Reviews</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3"><MessageSquare className="w-6 h-6 sm:w-8 sm:h-8 text-white" /></div>
            <div className="text-xl sm:text-2xl font-bold text-pink-500 mb-1">{compliments?.responseRate || 'N/A'}</div>
            <p className="text-xs sm:text-sm text-gray-600">Response Rate</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6">Client Reviews</h2>
        <div className="space-y-6">
            {reviews.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No reviews yet. Keep providing great service!</p>
            ) : (
                reviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-100 pb-6 last:border-b-0">
                        <div className="flex items-start">
                            <img src={review.client.avatar || `https://ui-avatars.com/api/?name=${review.client.firstName}+${review.client.lastName}`} alt={`${review.client.firstName}`} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full mr-3 sm:mr-4 object-cover" />
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                                    <h5 className="font-semibold text-gray-900 text-sm sm:text-base">{review.client.firstName} {review.client.lastName}</h5>
                                    <span className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-0">{formatDate(review.createdAt)}</span>
                                </div>
                                <div className="flex items-center mb-2">{[...Array(5)].map((_, i) => (<Star key={i} className={`w-4 h-4 sm:w-5 sm:h-5 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />))}</div>
                                <p className="text-gray-700 leading-relaxed mb-3 text-sm sm:text-base">{review.comment}</p>
                                {review.professionalReply && (
                                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4 mt-3">
                                        <div className="flex items-center justify-between mb-2">
                                            <h6 className="font-semibold text-gray-900 text-sm sm:text-base">Response from {profileData?.userId.firstName}</h6>
                                            <span className="text-xs sm:text-sm text-gray-500">{formatDate(review.professionalReply.date)}</span>
                                        </div>
                                        <p className="text-gray-700 text-sm sm:text-base">{review.professionalReply.text}</p>
                                    </div>
                                )}
                                {!review.professionalReply && (
                                    <Button size="sm" variant="ghost" onClick={() => { setReplyingToReview(review._id); setReplyText(''); }} className="text-pink-600 hover:text-pink-700 hover:bg-pink-50 p-1 sm:p-2 text-xs sm:text-sm"><Reply className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Respond</Button>
                                )}
                                {replyingToReview === review._id && (
                                    <div className="mt-3"><div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                        <Textarea placeholder={`Write your response to ${review.client.firstName}...`} value={replyText} onChange={(e) => setReplyText(e.target.value)} className="w-full mb-3 min-h-[80px] resize-none text-sm" />
                                        <div className="flex justify-end space-x-2">
                                            <Button size="sm" variant="outline" onClick={() => { setReplyingToReview(null); setReplyText(''); }} className="text-xs sm:text-sm">Cancel</Button>
                                            <Button size="sm" className="bg-pink-500 hover:bg-pink-600 text-white text-xs sm:text-sm" onClick={() => handleReplyToReview(review._id)}><Send className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Send Response</Button>
                                        </div>
                                    </div></div>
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

export default Reviews;