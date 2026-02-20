import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Share, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSelector } from "react-redux";
// @ts-ignore - apiClient is a JavaScript file
import apiClient from "@/api/apiClient";
// @ts-ignore - config is a JavaScript file
import config from "@/config/environment";
import AuthModal from "@/components/AuthModal";
import { useLanguage } from "@/contexts/LanguageContext";

interface InspirationItem {
  _id: string;
  imageUrl: string;
  images?: { url: string }[]; // Optional array for portfolio items with multiple images
  caption?: string;
  category: string;
  tags?: string[];
  likesCount: number;
  canLike?: boolean;
  isPortfolio?: boolean; // Flag to identify portfolio items
  uploader: {
    _id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    businessName?: string;
  };
}

interface StyleInspirationProps {
  category: 'Hair' | 'Nails';
}

// --- IMAGE CAROUSEL COMPONENT ---
function ImageCarousel({ images, fallbackImage, altText, photoLabel }: { images: { url: string }[], fallbackImage: string, altText: string, photoLabel: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  
  const imageUrls = useMemo(() => {
    if (!images || images.length === 0) return [fallbackImage];
    return images.map(img => img.url);
  }, [images, fallbackImage]);
  
  const nextImage = useCallback((e?: React.MouseEvent) => { 
    if (e) {
      e.preventDefault(); 
      e.stopPropagation(); 
    }
    setCurrentIndex(prev => (prev + 1) % imageUrls.length); 
  }, [imageUrls.length]);
  
  const prevImage = useCallback((e?: React.MouseEvent) => { 
    if (e) {
      e.preventDefault(); 
      e.stopPropagation(); 
    }
    setCurrentIndex(prev => (prev - 1 + imageUrls.length) % imageUrls.length); 
  }, [imageUrls.length]);
  
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => { 
    e.currentTarget.src = fallbackImage; 
  };

  // Touch handlers for swipe functionality
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd || imageUrls.length <= 1) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;
    
    if (distance > minSwipeDistance) {
      nextImage();
    } else if (distance < -minSwipeDistance) {
      prevImage();
    }
  }, [touchStart, touchEnd, imageUrls.length, nextImage, prevImage]);

  // Show up to 5 dots
  const dotsToShow = Math.min(5, imageUrls.length);

  return (
    <div 
      className="relative w-full overflow-hidden group rounded-t-lg touch-pan-y"
      style={{ aspectRatio: '4/3' }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex h-full transition-transform ease-in-out duration-500" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
        {imageUrls.map((url, index) => (
          <div key={index} className="w-full h-full flex-shrink-0 bg-gray-100" style={{ minWidth: '100%' }}>
            <img 
              src={url} 
              alt={`${altText} - ${photoLabel} ${index + 1}`} 
              onError={handleImageError} 
              className="w-full h-full object-cover" 
              loading="lazy"
              draggable={false}
            />
          </div>
        ))}
      </div>
      
      {imageUrls.length > 1 && (
        <>
          <button 
            onClick={prevImage} 
            className="hidden sm:block absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-white/90 backdrop-blur-sm text-gray-800 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110 shadow-lg z-30 touch-none"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button 
            onClick={nextImage} 
            className="hidden sm:block absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-white/90 backdrop-blur-sm text-gray-800 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white hover:scale-110 shadow-lg z-30 touch-none"
            aria-label="Next image"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-30">
            {Array.from({ length: dotsToShow }).map((_, i) => {
              // Calculate which image this dot represents
              const dotIndex = i;
              const isActive = currentIndex === dotIndex;
              return (
                <div 
                  key={i} 
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    isActive 
                      ? 'bg-white' 
                      : 'bg-white border border-gray-300'
                  }`} 
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default function StyleInspiration({ category }: StyleInspirationProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const token = useSelector((state: any) => state.auth.token);
  const isAuthenticated = useSelector((state: any) => state.auth.isAuthenticated);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingLikeId, setPendingLikeId] = useState<string | null>(null);

  // Fetch inspiration images
  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/v1/content/inspiration", category],
    queryFn: async () => {
      const response = await apiClient.get(`/content/inspiration`, {
        params: { category }
      });
      return response.data.data as { images: InspirationItem[] };
    },
    staleTime: 30000, // Consider data fresh for 30 seconds to prevent unnecessary refetches
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnMount: false, // Don't refetch on component mount if data exists
  });

  // Fetch user's liked items (only if authenticated)
  const { data: likedIdsData } = useQuery({
    queryKey: ["/api/v1/content/inspiration/likes/me"],
    retry: false,
    enabled: isAuthenticated, // Only fetch if authenticated
    staleTime: 0, // Always consider stale to ensure fresh data after likes
    refetchOnWindowFocus: true, // Refetch when window regains focus
    queryFn: async () => {
      try {
        const response = await apiClient.get('/content/inspiration/likes/me');
        return response.data.data as string[];
      } catch (error: any) {
        // If 401, user is not authenticated - return empty array
        if (error.response?.status === 401) {
          return [];
        }
        return [];
      }
    }
  });

  const likedIds: string[] = likedIdsData || [];

  // Like/Unlike mutation - using direct fetch to avoid React Query cancellation
  const likeMutation = useMutation({
    retry: false,
    mutationFn: async ({ id, isLiked }: { id: string; isLiked: boolean }) => {
      const endpoint = `/content/inspiration/${id}/like`;
      const baseURL = `${config.backendUrl}/api/v1`;
      const fullUrl = `${baseURL}${endpoint}`;
      
      console.log(`[Like] Starting ${isLiked ? 'unlike' : 'like'} for item:`, id);
      console.log(`[Like] Full URL:`, fullUrl);
      
      try {
        const headers: any = {
          'Content-Type': 'application/json',
        };
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        let response;
        if (isLiked) {
          console.log(`[Like] Calling DELETE ${fullUrl}`);
          response = await fetch(fullUrl, {
            method: 'DELETE',
            headers,
            credentials: 'include',
          });
        } else {
          console.log(`[Like] Calling POST ${fullUrl}`);
          response = await fetch(fullUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify({}),
            credentials: 'include',
          });
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `Request failed with status ${response.status}`);
        }

        const responseData = await response.json();
        console.log(`[Like] Response received:`, responseData);
        
        if (responseData?.data && typeof responseData.data.likesCount === 'number') {
          const { likesCount, liked } = responseData.data;
          console.log(`[Like] Success - likesCount: ${likesCount}, liked: ${liked}`);
          return { id, likesCount, liked: liked ?? !isLiked };
        }

        // Try alternative response structure
        if (responseData && typeof responseData.likesCount === 'number') {
          console.log(`[Like] Alternative structure - likesCount: ${responseData.likesCount}`);
          return { 
            id, 
            likesCount: responseData.likesCount, 
            liked: responseData.liked ?? !isLiked 
          };
        }

        console.error('[Like] Unexpected response structure:', responseData);
        throw new Error('Unexpected response format from server');
      } catch (error: any) {
        console.error('[Like] Mutation error:', {
          message: error.message,
          name: error.name,
        });
        throw error;
      }
    },
    onSuccess: (responseData) => {
      const { id, likesCount, liked } = responseData;
      
      // Update the likedIds array first
      queryClient.setQueryData(
        ["/api/v1/content/inspiration/likes/me"],
        (oldData: string[] | undefined) => {
          const currentLikes = oldData || [];
          
          if (liked) {
            if (!currentLikes.includes(id) && !currentLikes.some(likeId => likeId?.toString() === id)) {
              return [...currentLikes, id];
            }
          } else {
            return currentLikes.filter((likedId) => likedId !== id && likedId?.toString() !== id);
          }
          
          return currentLikes;
        }
      );
      
      // Optimistically update the inspiration items cache with both likesCount and liked state
      queryClient.setQueryData(
        ["/api/v1/content/inspiration", category],
        (oldData: { images: InspirationItem[] } | undefined) => {
          if (!oldData?.images) return oldData;
          
          return {
            ...oldData,
            images: oldData.images.map((item) => {
              const itemId = item._id?.toString() || item._id;
              const matchId = id?.toString() || id;
              
              if (itemId === matchId) {
                return { 
                  ...item, 
                  likesCount,
                  // Mark as liked/unliked based on the response
                  _liked: liked 
                };
              }
              return item;
            })
          };
        }
      );
      
      // Refetch the liked IDs to ensure the liked status is accurate after like/unlike
      // This is important because the liked status is determined by the likedIds array
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/content/inspiration/likes/me"],
        refetchType: 'active' // Only refetch if query is currently active
      });
      
      // Don't invalidate the gallery query immediately - the optimistic update is sufficient
      // This prevents the UI from flickering/resetting the like count
      // The gallery will naturally refetch when needed (window focus, etc.)
    },
    onError: (error: any) => {
      console.error('Like mutation onError:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.data?.message
        || error.message 
        || t('styleInspiration.failedToUpdateLike');
      
      if (error.response?.status === 401) {
        toast({
          title: t('styleInspiration.authenticationRequired'),
          description: t('styleInspiration.pleaseLogInToLike'),
          variant: "destructive",
        });
      } else if (error.response?.status === 404) {
        toast({
          title: t('styleInspiration.notFound'),
          description: t('styleInspiration.itemNotFound'),
          variant: "destructive",
        });
      } else {
        toast({
          title: t('styleInspiration.error'),
          description: errorMessage,
          variant: "destructive",
        });
      }
    }
  });

  const handleLike = (id: string) => {
    if (!id || likeMutation.isPending) return;

    // Check if user is authenticated
    if (!isAuthenticated) {
      // Show login/signup popup instead of navigating away
      setPendingLikeId(id);
      setAuthModalOpen(true);
      return;
    }

    const isLiked = likedIds.some(
      likedId => likedId === id || likedId?.toString() === id || id?.toString() === likedId
    );
    
    likeMutation.mutate({ id, isLiked });
  };

  const handleAuthSuccess = () => {
    // After successful login, automatically like the pending inspiration
    if (pendingLikeId) {
      // Small delay to ensure auth state is updated
      setTimeout(() => {
        const isLiked = likedIds.some(
          likedId => likedId === pendingLikeId || likedId?.toString() === pendingLikeId || pendingLikeId?.toString() === likedId
        );
        likeMutation.mutate({ id: pendingLikeId, isLiked });
        setPendingLikeId(null);
      }, 500);
    }
  };

  const handleShare = (post: InspirationItem) => {
    if (navigator.share) {
      navigator.share({
        title: post.caption || t('styleInspiration.styleInspiration'),
        text: post.caption || '',
        url: window.location.href
      }).catch(() => {
        // User cancelled share, do nothing
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: t('styleInspiration.linkCopied'),
        description: t('styleInspiration.styleLinkCopied'),
      });
    }
  };

  const getDisplayName = (u: InspirationItem['uploader']) => {
    if (u.businessName) return u.businessName;
    return `${u.firstName} ${u.lastName}`;
  };

  const isLiked = (postId: string) => {
    return likedIds.some(
      likedId => likedId === postId || likedId?.toString() === postId || postId?.toString() === likedId
    );
  };

  // Check for pending like after authentication
  useEffect(() => {
    if (isAuthenticated && likedIdsData !== undefined) {
      const pendingLikeId = localStorage.getItem('pendingLikeInspirationId');
      if (pendingLikeId) {
        // Small delay to ensure queries are ready
        setTimeout(() => {
          const isAlreadyLiked = likedIds.some(
            likedId => likedId === pendingLikeId || likedId?.toString() === pendingLikeId || pendingLikeId?.toString() === likedId
          );
          if (!isAlreadyLiked) {
            likeMutation.mutate({ id: pendingLikeId, isLiked: false });
          }
          localStorage.removeItem('pendingLikeInspirationId');
        }, 1000);
      }
    }
  }, [isAuthenticated, likedIds, likedIdsData, likeMutation]);

  return (
    <>
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingLikeId(null);
        }}
        onSuccess={handleAuthSuccess}
        returnUrl={window.location.href}
        action="like_inspiration"
        inspirationId={pendingLikeId || undefined}
      />
      <div className="min-h-screen bg-white px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="max-w-6xl mx-auto mt-4 sm:mt-6 lg:mt-8">
        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-lg h-48 sm:h-56 md:h-64 mb-3 sm:mb-4"></div>
                <div className="h-3 sm:h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-2 sm:h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-6 sm:py-8 px-4">
            <p className="text-sm sm:text-base text-red-500">{t('styleInspiration.failedToLoad')}</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && (!data?.images || data.images.length === 0) && (
          <div className="text-center py-6 sm:py-8 px-4">
            <p className="text-sm sm:text-base text-gray-500">{t('styleInspiration.noImagesFound')}</p>
          </div>
        )}

        {/* Inspiration Grid */}
        {!isLoading && !error && data?.images && data.images.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-12">
            {data.images.map((post: InspirationItem) => {
              const liked = isLiked(post._id);
              return (
                <Card key={post._id} className="bg-white shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                  <CardContent className="p-0">
                    {/* Image or Image Carousel */}
                    <div className="relative group" style={{ aspectRatio: '4/3' }}>
                      {post.images && post.images.length > 1 ? (
                        <ImageCarousel 
                          images={post.images} 
                          fallbackImage={post.imageUrl} 
                          altText={post.caption || t('styleInspiration.styleInspiration')}
                          photoLabel={t('styleInspiration.photo')}
                        />
                      ) : (
                        <img 
                          src={post.imageUrl} 
                          alt={post.caption || t('styleInspiration.styleInspiration')}
                          className="w-full h-full object-contain sm:object-cover bg-gray-100"
                        />
                      )}
                      
                      {/* Action Buttons - Centered, Visible on Hover */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/20 z-20 pointer-events-none">
                        <div className="flex space-x-2 sm:space-x-3 pointer-events-auto">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (post.canLike !== false) {
                                handleLike(post._id);
                              } else {
                                toast({
                                  title: t('styleInspiration.info'),
                                  description: t('styleInspiration.cannotBeLikedYet'),
                                });
                              }
                            }}
                            disabled={post.canLike === false || !post._id || likeMutation.isPending}
                            className={`bg-white/90 hover:bg-white shadow-md p-2 sm:p-2.5 ${
                              liked ? 'text-red-500 bg-red-50' : 'text-gray-700'
                            }`}
                          >
                            <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${liked ? 'fill-current' : ''}`} />
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleShare(post)}
                            className="bg-white/90 hover:bg-white shadow-md text-gray-700 p-2 sm:p-2.5"
                          >
                            <Share className="w-4 h-4 sm:w-5 sm:h-5" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-3 sm:p-4">
                      <h3 className="font-semibold text-sm sm:text-base text-gray-900 mb-1 line-clamp-2">{post.caption || t('styleInspiration.inspiration')}</h3>
                      <p className="text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3 line-clamp-2">{post.tags?.join(', ')}</p>
                      
                      {/* Professional Info */}
                      <Link href={`/beauty-pro/${post.uploader._id}`}>
                        <div className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1.5 sm:p-2 rounded -m-1.5 sm:-m-2">
                          <Avatar className="h-7 w-7 sm:h-8 sm:w-8">
                            <AvatarImage 
                              src={post.uploader.avatar || `https://images.unsplash.com/photo-1494790108755-2616c1fc3d55?w=150&h=150&fit=crop&crop=face`} 
                              alt={getDisplayName(post.uploader)}
                            />
                            <AvatarFallback className="text-xs bg-gradient-to-br from-pink-100 to-purple-100 text-gray-700">
                              {getDisplayName(post.uploader).split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                              {getDisplayName(post.uploader)}
                            </p>
                            <p className="text-xs text-gray-500">{t('styleInspiration.viewProfile')}</p>
                          </div>
                        </div>
                      </Link>

                      {/* Stats */}
                      <div className="flex items-center justify-between mt-2 sm:mt-3 pt-2 sm:pt-3 border-t">
                        <span className="text-xs sm:text-sm text-gray-500">{post.likesCount} {t('styleInspiration.likes')}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Why Book On TressMee? Section */}
        <div className="py-8 sm:py-12 md:py-16" style={{ position: 'relative', zIndex: 10 }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-gray-900 mb-6 sm:mb-8 md:mb-12">
              {t('home.whyBookTressMee')}
            </h2>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
              {/* Secure Booking */}
              <div className="bg-white rounded-lg pt-8 sm:pt-12 md:pt-16 px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col items-center text-center" style={{ minHeight: 'auto', boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.1), -2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
                <div 
                  className="flex items-center justify-center mb-3 sm:mb-4"
                  style={{
                    width: '50px',
                    height: '50px',
                    background: 'rgba(255, 99, 233, 0.2)',
                    borderRadius: '12px'
                  }}
                >
                  <img 
                    src="/WhyUs/svg-viewer 1.png" 
                    alt={t('home.secureBooking')} 
                    className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                  />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">{t('home.secureBooking')}</h3>
                <p className="text-gray-600 text-xs sm:text-sm">
                  {t('home.secureBookingDesc')}
                </p>
              </div>

              {/* At-Home Service */}
              <div className="bg-white rounded-lg pt-8 sm:pt-12 md:pt-16 px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col items-center text-center" style={{ minHeight: 'auto', boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.1), -2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
                <div 
                  className="flex items-center justify-center mb-3 sm:mb-4"
                  style={{
                    width: '50px',
                    height: '50px',
                    background: 'rgba(255, 99, 233, 0.2)',
                    borderRadius: '12px'
                  }}
                >
                  <img 
                    src="/WhyUs/svg-viewer (1) 1.png" 
                    alt={t('home.atHomeService')} 
                    className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                  />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">{t('home.atHomeService')}</h3>
                <p className="text-gray-600 text-xs sm:text-sm">
                  {t('home.atHomeServiceDesc')}
                </p>
              </div>

              {/* Local Stylist */}
              <div className="bg-white rounded-lg pt-8 sm:pt-12 md:pt-16 px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col items-center text-center" style={{ minHeight: 'auto', boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.1), -2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
                <div 
                  className="flex items-center justify-center mb-3 sm:mb-4"
                  style={{
                    width: '50px',
                    height: '50px',
                    background: 'rgba(255, 99, 233, 0.2)',
                    borderRadius: '12px'
                  }}
                >
                  <img 
                    src="/WhyUs/verified 2.png" 
                    alt={t('home.localStylist')} 
                    className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                  />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">{t('home.localStylist')}</h3>
                <p className="text-gray-600 text-xs sm:text-sm">
                  {t('home.localStylistDesc')}
                </p>
              </div>

              {/* Flexible Schedule */}
              <div className="bg-white rounded-lg pt-8 sm:pt-12 md:pt-16 px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col items-center text-center" style={{ minHeight: 'auto', boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.1), -2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)' }}>
                <div 
                  className="flex items-center justify-center mb-3 sm:mb-4"
                  style={{
                    width: '50px',
                    height: '50px',
                    background: 'rgba(255, 99, 233, 0.2)',
                    borderRadius: '12px'
                  }}
                >
                  <img 
                    src="/WhyUs/svg-viewer (3) 1.png" 
                    alt={t('home.flexibleSchedule')} 
                    className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
                  />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">{t('home.flexibleSchedule')}</h3>
                <p className="text-gray-600 text-xs sm:text-sm">
                  {t('home.flexibleScheduleDesc')}
                </p>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
