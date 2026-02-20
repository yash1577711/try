import React, { useState, useEffect } from 'react';
import { Play, Plus } from 'lucide-react';
import professionalApi from '@/api/professionalApi';

interface StoryIndicatorProps {
  userId: string;
  profileImageUrl: string;
  size?: 'sm' | 'md' | 'lg';
  onClick: () => void;
}

const StoryIndicator: React.FC<StoryIndicatorProps> = ({ 
  userId, 
  profileImageUrl, 
  size = 'md',
  onClick 
}) => {
  const [hasStories, setHasStories] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkForStories();
  }, [userId]);

  const checkForStories = async () => {
    try {
      const response = await professionalApi.getStories(userId);
      setHasStories((response.data.data || []).length > 0);
    } catch (error) {
      setHasStories(false);
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20 sm:w-24 sm:h-24',
    lg: 'w-32 h-32'
  };

  const ringSizeClasses = {
    sm: 'w-14 h-14',
    md: 'w-22 h-22 sm:w-26 sm:h-26',
    lg: 'w-34 h-34'
  };

  const iconSizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  if (isLoading) {
    return (
      <div className={`${sizeClasses[size]} rounded-full bg-gray-200 animate-pulse`} />
    );
  }

  return (
    <div className="relative cursor-pointer" onClick={onClick}>
      {/* Story Ring */}
      {hasStories && (
        <div className={`absolute inset-0 ${ringSizeClasses[size]} rounded-full bg-gradient-to-tr from-pink-500 via-purple-500 to-pink-500 p-0.5 -m-0.5`}>
          <div className="w-full h-full rounded-full bg-white"></div>
        </div>
      )}
      
      {/* Profile Image */}
      <div className={`relative ${sizeClasses[size]} rounded-full bg-gradient-to-br from-yellow-400 via-orange-400 to-pink-400 p-1 shadow-xl`}>
        <img
          src={profileImageUrl}
          alt="Profile"
          className="w-full h-full rounded-full object-cover bg-white"
        />
        
        {/* Play Icon Overlay */}
        {hasStories && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 rounded-full opacity-0 hover:opacity-100 transition-opacity">
            <div className="bg-white bg-opacity-90 rounded-full p-1">
              <Play className={`${iconSizeClasses[size]} text-pink-600 fill-current`} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryIndicator;
