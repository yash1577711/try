import { useState } from "react";
import { Heart, MapPin, Star, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFavorites, useToggleFavorite } from "@/hooks/use-favorites";
import type { Class } from "@shared/schema";

interface ClassCardProps {
  classData: Class;
  onViewDetails: (id: number) => void;
  onShare: (classData: Class) => void;
}

export function ClassCard({ classData, onViewDetails, onShare }: ClassCardProps) {
  const { data: favorites = [] } = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const [isLoading, setIsLoading] = useState(false);

  const isFavorited = favorites.includes(classData.id);
  const hasAvailableSpots = classData.availableSpots > 0;
  const isAlmostFull = classData.availableSpots <= 3 && classData.availableSpots > 0;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLoading(true);
    try {
      await toggleFavorite.mutateAsync({
        classId: classData.id,
        isAdd: !isFavorited,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShare(classData);
  };

  const handleViewDetails = () => {
    onViewDetails(classData.id);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <img 
        src={classData.image} 
        alt={classData.title}
        className="w-full h-40 object-cover"
      />
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-1">{classData.title}</h4>
            <p className="text-sm text-gray-600 mb-2">with {classData.instructor}</p>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="p-2 rounded-lg hover:bg-gray-100"
            onClick={handleToggleFavorite}
            disabled={isLoading}
          >
            <Heart className={cn(
              "h-4 w-4",
              isFavorited ? "fill-warning text-warning" : "text-gray-400"
            )} />
          </Button>
        </div>
        
        <div className="flex items-center space-x-4 mb-3">
          <div className="flex items-center space-x-1">
            <Star className="h-3 w-3 fill-warning text-warning" />
            <span className="text-sm font-medium text-gray-900">{classData.rating}</span>
            <span className="text-sm text-gray-500">({classData.reviewCount})</span>
          </div>
          <div className="flex items-center space-x-1">
            <MapPin className="h-3 w-3 text-gray-400" />
            <span className="text-sm text-gray-600">{classData.location}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 mb-3">
          <div className="flex items-center space-x-1">
            <div className={cn(
              "w-2 h-2 rounded-full",
              hasAvailableSpots 
                ? isAlmostFull 
                  ? "bg-warning" 
                  : "bg-available"
                : "bg-unavailable"
            )} />
            <span className={cn(
              "text-sm font-medium",
              hasAvailableSpots 
                ? isAlmostFull 
                  ? "text-warning" 
                  : "text-available"
                : "text-unavailable"
            )}>
              {hasAvailableSpots 
                ? `${classData.availableSpots} spots left`
                : "Full - Join waitlist"
              }
            </span>
          </div>
          <span className="text-sm text-gray-400">•</span>
          <span className="text-sm text-gray-600">{Math.round(classData.duration / 60)} hour{classData.duration > 60 ? 's' : ''}</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-gray-900">${classData.price}</span>
            <span className="text-sm text-gray-600">/person</span>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="icon"
              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
              onClick={handleShare}
            >
              <Share2 className="h-4 w-4 text-gray-600" />
            </Button>
            <Button 
              className={cn(
                "px-4 py-2 rounded-lg font-medium text-sm",
                hasAvailableSpots 
                  ? "bg-primary text-white hover:bg-primary/90"
                  : "bg-gray-300 text-gray-600 cursor-not-allowed"
              )}
              onClick={handleViewDetails}
              disabled={!hasAvailableSpots}
            >
              {hasAvailableSpots ? "View Details" : "Join Waitlist"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
