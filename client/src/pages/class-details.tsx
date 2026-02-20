import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { ArrowLeft, MapPin, Clock, Users, Star, Heart, Share2, Calendar, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShareModal } from "@/components/share-modal";
import { useClass, useBookClass } from "@/hooks/use-classes";
import { useFavorites, useToggleFavorite } from "@/hooks/use-favorites";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function ClassDetails() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/class/:id");
  const { toast } = useToast();
  
  const classId = params?.id ? parseInt(params.id) : 0;
  const { data: classData, isLoading } = useClass(classId);
  const { data: favorites = [] } = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const bookClass = useBookClass();

  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<string>("");

  if (!match || !classId) {
    setLocation("/");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse">
          <div className="h-64 bg-gray-200"></div>
          <div className="p-4">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!classData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Class not found</h2>
          <Button onClick={() => setLocation("/")}>Go back home</Button>
        </div>
      </div>
    );
  }

  const isFavorited = favorites.includes(classData.id);
  const hasAvailableSpots = classData.availableSpots > 0;
  const isAlmostFull = classData.availableSpots <= 3 && classData.availableSpots > 0;

  const handleBack = () => {
    setLocation("/");
  };

  const handleToggleFavorite = async () => {
    try {
      await toggleFavorite.mutateAsync({
        classId: classData.id,
        isAdd: !isFavorited,
      });
      toast({
        title: isFavorited ? "Removed from favorites" : "Added to favorites",
        description: isFavorited ? "Class removed from your favorites" : "Class added to your favorites",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update favorites",
        variant: "destructive",
      });
    }
  };

  const handleShare = () => {
    setShareModalOpen(true);
  };

  const handleBookClass = async () => {
    if (!selectedSchedule) {
      toast({
        title: "Please select a time",
        description: "Choose a session time before booking",
        variant: "destructive",
      });
      return;
    }

    try {
      await bookClass.mutateAsync({
        classId: classData.id,
        status: hasAvailableSpots ? "confirmed" : "waitlist",
      });
      
      toast({
        title: hasAvailableSpots ? "Booking confirmed!" : "Added to waitlist",
        description: hasAvailableSpots 
          ? "You've successfully booked this class" 
          : "You'll be notified when a spot becomes available",
      });
      
      setLocation("/bookings");
    } catch (error) {
      toast({
        title: "Booking failed",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  };

  const formatScheduleDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header with image */}
      <div className="relative">
        <img 
          src={classData.image} 
          alt={classData.title}
          className="w-full h-64 object-cover"
        />
        <div className="absolute top-4 left-4">
          <Button 
            variant="outline" 
            size="icon"
            className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm"
            onClick={handleBack}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
        <div className="absolute top-4 right-4 flex space-x-2">
          <Button 
            variant="outline" 
            size="icon"
            className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm"
            onClick={handleToggleFavorite}
            disabled={toggleFavorite.isPending}
          >
            <Heart className={cn(
              "h-5 w-5",
              isFavorited ? "fill-warning text-warning" : "text-gray-600"
            )} />
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm"
            onClick={handleShare}
          >
            <Share2 className="h-5 w-5 text-gray-600" />
          </Button>
        </div>
      </div>

      {/* Class info */}
      <div className="bg-white -mt-6 relative z-10 rounded-t-3xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{classData.title}</h1>
            <p className="text-lg text-gray-600">with {classData.instructor}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">${classData.price}</div>
            <div className="text-sm text-gray-600">per person</div>
          </div>
        </div>

        {/* Rating and location */}
        <div className="flex items-center space-x-6 mb-6">
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 fill-warning text-warning" />
            <span className="font-medium text-gray-900">{classData.rating}</span>
            <span className="text-gray-500">({classData.reviewCount} reviews)</span>
          </div>
          <div className="flex items-center space-x-1">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600">{classData.location}</span>
          </div>
        </div>

        {/* Quick info */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-gray-50 rounded-xl">
            <Clock className="h-6 w-6 text-primary mx-auto mb-2" />
            <div className="text-sm font-medium text-gray-900">{Math.round(classData.duration / 60)} hours</div>
            <div className="text-xs text-gray-600">Duration</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-xl">
            <Users className="h-6 w-6 text-primary mx-auto mb-2" />
            <div className="text-sm font-medium text-gray-900">{classData.totalSpots} max</div>
            <div className="text-xs text-gray-600">Class size</div>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-xl">
            <div className={cn(
              "w-6 h-6 rounded-full mx-auto mb-2",
              hasAvailableSpots 
                ? isAlmostFull 
                  ? "bg-warning" 
                  : "bg-available"
                : "bg-unavailable"
            )} />
            <div className={cn(
              "text-sm font-medium",
              hasAvailableSpots 
                ? isAlmostFull 
                  ? "text-warning" 
                  : "text-available"
                : "text-unavailable"
            )}>
              {hasAvailableSpots ? `${classData.availableSpots} left` : "Full"}
            </div>
            <div className="text-xs text-gray-600">Availability</div>
          </div>
        </div>

        {/* Schedule selection */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Select a session</h3>
          <div className="space-y-2">
            {(classData.schedule as string[]).map((sessionTime, index) => (
              <button
                key={index}
                className={cn(
                  "w-full p-4 rounded-xl border-2 text-left transition-colors",
                  selectedSchedule === sessionTime
                    ? "border-primary bg-primary/5"
                    : "border-gray-200 hover:border-gray-300"
                )}
                onClick={() => setSelectedSchedule(sessionTime)}
              >
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-medium text-gray-900">
                      {formatScheduleDate(sessionTime)}
                    </div>
                    <div className="text-sm text-gray-600">
                      {classData.address}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">About this class</h3>
          <p className="text-gray-600 leading-relaxed">{classData.description}</p>
        </div>

        {/* What to expect */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">What to expect</h3>
          <p className="text-gray-600 leading-relaxed">{classData.whatToExpect}</p>
        </div>

        {/* Requirements */}
        {classData.requirements && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
            <p className="text-gray-600 leading-relaxed">{classData.requirements}</p>
          </div>
        )}

        {/* Instructor */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Your instructor</h3>
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-lg font-semibold text-gray-600">
                {classData.instructor.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 mb-1">{classData.instructor}</h4>
              <p className="text-gray-600 text-sm leading-relaxed">{classData.instructorBio}</p>
            </div>
          </div>
        </div>

        {/* Contact info */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Contact</h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600">{classData.contactEmail}</span>
            </div>
            {classData.contactPhone && (
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">{classData.contactPhone}</span>
              </div>
            )}
          </div>
        </div>

        {/* Book button */}
        <Button 
          className={cn(
            "w-full py-4 text-lg font-semibold rounded-xl",
            hasAvailableSpots && selectedSchedule
              ? "bg-primary text-white hover:bg-primary/90"
              : !hasAvailableSpots
                ? "bg-warning text-white hover:bg-warning/90"
                : "bg-gray-300 text-gray-600 cursor-not-allowed"
          )}
          onClick={handleBookClass}
          disabled={bookClass.isPending || (!hasAvailableSpots && !selectedSchedule) || (!selectedSchedule)}
        >
          {bookClass.isPending 
            ? "Booking..." 
            : hasAvailableSpots 
              ? "Book Now" 
              : "Join Waitlist"
          }
        </Button>
      </div>

      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        classData={classData}
      />
    </div>
  );
}
