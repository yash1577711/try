import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Star, ArrowLeft, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LeaveReview() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [review, setReview] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);

  // Get appointment data from URL params or state (simplified for demo)
  const appointment = {
    id: 4,
    stylist: {
      name: "Sophie Chen",
      avatar: "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=150&h=150&fit=crop&crop=face",
      business: "Lash Artist"
    },
    service: "Classic Lash Extensions",
    serviceImage: "https://images.unsplash.com/photo-1583001931096-959e9a1a6223?w=300&h=200&fit=crop",
    date: "2025-06-08",
    price: 120
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newPhotos = Array.from(e.target.files);
      setPhotos(prev => [...prev, ...newPhotos].slice(0, 3)); // Max 3 photos
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (rating === 0) {
      toast({
        title: "Rating Required",
        description: "Please select a star rating before submitting.",
        variant: "destructive"
      });
      return;
    }

    // Submit review logic here
    toast({
      title: "Review Submitted",
      description: "Thank you for your feedback!"
    });
    
    setLocation('/my-appointments');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* Header */}
      <div className="flex items-center mb-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => window.history.back()}
          className="mr-3"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold">Leave a Review</h1>
      </div>

      {/* Appointment Summary */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex space-x-4">
            <img 
              src={appointment.serviceImage} 
              alt={appointment.service}
              className="w-20 h-20 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">{appointment.service}</h3>
              <p className="text-sm text-gray-600">with {appointment.stylist.name}</p>
              <p className="text-sm text-gray-500">{appointment.date}</p>
              <p className="text-lg font-bold text-pink-600 mt-1">${appointment.price}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rating Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">How was your experience?</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex justify-center space-x-2 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="p-1"
              >
                <Star
                  className={`h-10 w-10 ${
                    star <= (hoveredRating || rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="text-center text-sm text-gray-600">
            {rating === 0 && "Tap a star to rate"}
            {rating === 1 && "Poor"}
            {rating === 2 && "Fair"}
            {rating === 3 && "Good"}
            {rating === 4 && "Very Good"}
            {rating === 5 && "Excellent"}
          </p>
        </CardContent>
      </Card>

      {/* Written Review */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Share your thoughts</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <Textarea
            placeholder="Tell others about your experience..."
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows={4}
            className="resize-none"
          />
        </CardContent>
      </Card>

      {/* Photo Upload */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Add Photos (Optional)</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-3 gap-3 mb-4">
            {photos.map((photo, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(photo)}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                />
                <button
                  onClick={() => removePhoto(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                >
                  ×
                </button>
              </div>
            ))}
            {photos.length < 3 && (
              <label className="border-2 border-dashed border-gray-300 rounded-lg h-24 flex flex-col items-center justify-center cursor-pointer hover:border-pink-400">
                <Camera className="h-6 w-6 text-gray-400 mb-1" />
                <span className="text-xs text-gray-500">Add Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-500">You can add up to 3 photos</p>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
        <Button 
          onClick={handleSubmit}
          className="w-full bg-pink-600 hover:bg-pink-700 text-white"
          size="lg"
        >
          Submit Review
        </Button>
      </div>

      <div className="h-20"></div> {/* Spacer for fixed button */}
    </div>
  );
}