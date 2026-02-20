import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useLocation, Link } from 'wouter';
import { Heart, Star, MapPin, Clock, User, ArrowLeft, Home, Users, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
// @ts-ignore
import favoritesApi from '@/api/favoritesApi';
import HeartIcon from '@/components/HeartIcon';
import ChatButton from '@/components/ChatButton';
import AuthModal from '@/components/AuthModal';
import ServiceCard, { ServiceCardData } from '@/components/ServiceCard';
import Loader from '@/components/Loader';
import { useLanguage } from '@/contexts/LanguageContext';

interface FavoriteService {
    _id: string;
    serviceName: string;
    price: number;
    duration: number;
    isActive: boolean;
    isOnPromotion?: boolean;
    promoDiscountType?: 'percentage' | 'fixed';
    promoDiscountValue?: number;
    promoDescription?: string;
    promoEndDate?: string;
    professional: {
        _id: string;
        id: string;
        name: string;
        avatar: string;
        businessName: string;
        tagline: string;
        averageRating: number;
        totalReviews: number;
        specialties: string[];
        location: {
            city: string;
            province: string;
        } | null;
        isActive: boolean;
        homeService: boolean;
        serviceImages: { url: string }[];
        availableSlots?: Array<{
            startTime: string;
            endTime: string;
        }>;
        bookedCount?: number;
    };
}


const MyFavorites: React.FC = () => {
    const [, navigate] = useLocation();
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const { isAuthenticated, user } = useSelector((state: any) => state.auth);
    const { t } = useLanguage();

    // AuthModal state
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [pendingBookAction, setPendingBookAction] = useState<{ professionalId: string; serviceId: string } | null>(null);

    // Handle post-login book action
    useEffect(() => {
        if (isAuthenticated && pendingBookAction) {
            const { professionalId, serviceId } = pendingBookAction;
            setPendingBookAction(null);
            // Small delay to ensure auth state is fully updated
            setTimeout(() => {
                navigate(`/booking/${professionalId}/${serviceId}`);
            }, 500);
        }
    }, [isAuthenticated, pendingBookAction, navigate]);

    // Force refresh favorites data to get updated promoEndDate
    useEffect(() => {
        if (isAuthenticated) {
            queryClient.invalidateQueries({ queryKey: ['favorites'] });
        }
    }, [isAuthenticated, queryClient]);

    // Fetch favorites
    const { 
        data: favoritesResponse, 
        isLoading, 
        error 
    } = useQuery({
        queryKey: ['favorites'],
        queryFn: () => favoritesApi.getFavorites(),
        enabled: isAuthenticated,
        staleTime: 0, // Force fresh data to get updated promoEndDate
        gcTime: 0, // Don't cache to ensure fresh data
    });

    const favorites: FavoriteService[] = (favoritesResponse as any)?.data?.data || [];

    // Toggle favorite mutation
    const toggleFavoriteMutation = useMutation({
        mutationFn: (serviceId: string) => favoritesApi.toggleFavorite(serviceId),
        onSuccess: (data: any) => {
            queryClient.invalidateQueries({ queryKey: ['favorites'] });
            toast({
                title: data.data.message,
                description: data.data.isFavorite ? t('favorites.added') : t('favorites.removed')
            });
        },
        onError: (error: any) => {
            toast({
                title: t('common.error'),
                description: error.response?.data?.message || t('favorites.updateFailed'),
                variant: 'destructive'
            });
        },
    });

    const handleToggleFavorite = (serviceId: string) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        toggleFavoriteMutation.mutate(serviceId);
    };

    const handleBookService = (professionalId: string, serviceId: string) => {
        if (!isAuthenticated) {
            setPendingBookAction({ professionalId, serviceId });
            setAuthModalOpen(true);
            return;
        }
        navigate(`/booking/${professionalId}/${serviceId}`);
    };

    if (isLoading) {
        return <Loader fullScreen size="lg" text={t('favorites.loading')} />;
    }

    if (error) {
        return (
            <div className="min-h-screen text-center p-4 sm:p-6 md:p-8 bg-gradient-to-br from-gray-50 via-white to-pink-50 flex items-center justify-center">
                <div className="max-w-md mx-auto w-full">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                        <Heart className="w-6 h-6 sm:w-8 sm:h-8 text-red-500" />
                    </div>
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2">{t('favorites.errorLoading')}</h2>
                    <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">{t('favorites.errorLoadingDesc')}</p>
                    <Button 
                        onClick={() => window.location.reload()} 
                        className="bg-brand-button hover:bg-brand-button/90 text-white px-4 sm:px-6 py-2 sm:py-2.5 text-sm sm:text-base touch-manipulation min-h-[44px]"
                    >
                        {t('common.retry')}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-pink-50/30">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
                {/* Header */}
                <div className="mb-4 sm:mb-6 md:mb-8">
                    <div className="text-center">
                        <p className="text-sm sm:text-base md:text-lg text-[#FF63E9] font-medium mb-1 sm:mb-2">
                            {t('favorites.subtitle')}
                        </p>
                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
                            {t('favorites.title')}
                        </h1>
                    </div>
                </div>

                {/* Favorites Grid */}
                {favorites.length === 0 ? (
                    <div className="text-center py-12 sm:py-16 md:py-20">
                        <div className="max-w-md mx-auto px-4">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-5 md:mb-6">
                                <Heart className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-gray-400" />
                            </div>
                            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">{t('favorites.noFavorites')}</h2>
                            <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-6 sm:mb-7 md:mb-8">
                                {t('favorites.noFavoritesDesc')}
                            </p>
                            <Button 
                                onClick={() => navigate('/search')} 
                                className="bg-brand-button hover:bg-brand-button/90 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 text-sm sm:text-base touch-manipulation min-h-[44px]"
                            >
                                {t('favorites.exploreServices')}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
                        {favorites.map((service) => {
                            // Convert FavoriteService to ServiceCardData format
                            const serviceCardData: ServiceCardData = {
                                serviceId: service._id,
                                _id: service._id,
                                serviceName: service.serviceName,
                                price: service.price,
                                duration: service.duration,
                                isActive: service.isActive,
                                isOnPromotion: service.isOnPromotion,
                                promoDiscountType: service.promoDiscountType,
                                promoDiscountValue: service.promoDiscountValue,
                                promoDescription: service.promoDescription,
                                promoEndDate: service.promoEndDate,
                                professional: {
                                    id: service.professional.id,
                                    _id: service.professional._id,
                                    name: service.professional.name,
                                    avatar: service.professional.avatar,
                                    tagline: service.professional.tagline,
                                    specialties: service.professional.specialties,
                                    businessName: service.professional.businessName,
                                    averageRating: service.professional.averageRating,
                                    totalReviews: service.professional.totalReviews,
                                    bookedCount: service.professional.bookedCount,
                                    location: service.professional.location,
                                    homeService: service.professional.homeService,
                                    availableSlots: service.professional.availableSlots,
                                    serviceImages: service.professional.serviceImages,
                                },
                            };

                            return (
                                <ServiceCard
                                    key={service._id}
                                    service={serviceCardData}
                                            isFavorite={true}
                                    onToggleFavorite={handleToggleFavorite}
                                    onBookClick={handleBookService}
                                    favoriteLoading={toggleFavoriteMutation.isPending}
                                    variant="compact"
                                    showAvailableSlots={true}
                                />
                            );
                        })}
                    </div>
                )}
            </div>

            <AuthModal
                isOpen={authModalOpen}
                onClose={() => {
                    setAuthModalOpen(false);
                    setPendingBookAction(null);
                }}
                onSuccess={() => {
                    // The useEffect will handle navigation after login
                }}
                returnUrl={window.location.href}
                action="book"
                professionalId={pendingBookAction?.professionalId}
                serviceId={pendingBookAction?.serviceId}
            />
        </div>
    );
};

export default MyFavorites;
