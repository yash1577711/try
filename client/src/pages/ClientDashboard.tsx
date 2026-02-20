import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { User, Calendar, DollarSign, BarChart3, Settings, HelpCircle, ChevronRight, Star, Wallet } from "lucide-react";
import { useSocket } from "@/contexts/SocketContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import referralApi from "@/api/referralApi";

export default function ClientDashboard() {
  const [, setLocation] = useLocation();
  const { socket, isConnected } = useSocket();
  const { toast } = useToast();

  // Fetch wallet balance and referral count
  const { data: referralData } = useQuery({
    queryKey: ['referralLink'],
    queryFn: async () => {
      return await referralApi.getMyReferralLink();
    },
    enabled: true
  });

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  // Handle real-time booking confirmations
  useEffect(() => {
    if (socket && isConnected) {
      const handleBookingConfirmed = (data: any) => {
        console.log('📱 Booking confirmation received:', data);
        
        // Show toast notification
        toast({
          title: 'Booking Confirmed!',
          description: data.message || 'Your booking has been confirmed!',
          variant: 'default'
        });
      };

      socket.on('bookingConfirmed', handleBookingConfirmed);

      return () => {
        socket.off('bookingConfirmed', handleBookingConfirmed);
      };
    }
  }, [socket, isConnected, addToast]);

  const dashboardSections = [
    {
      id: "overview",
      title: "Accueil / Résumé général",
      icon: <User className="w-5 h-5" />,
      description: "Vue d'ensemble de votre compte",
      action: () => handleNavigation("/client-overview")
    },
    {
      id: "bookings",
      title: "Mes réservations",
      icon: <Calendar className="w-5 h-5" />,
      description: "Gérer vos rendez-vous",
      action: () => handleNavigation("/my-appointments")
    },
    {
      id: "invite",
      title: "Invite Friends",
      icon: <Star className="w-5 h-5" />,
      description: "Earn rewards by inviting friends",
      action: () => handleNavigation("/invite-friends")
    },
    {
      id: "revenue",
      title: "Revenus",
      icon: <DollarSign className="w-5 h-5" />,
      description: "Suivi de vos gains",
      action: () => handleNavigation("/client-revenue")
    },
    {
      id: "stats",
      title: "Statistiques de base",
      icon: <BarChart3 className="w-5 h-5" />,
      description: "Analyse de votre activité",
      action: () => handleNavigation("/client-stats")
    },
    {
      id: "profile",
      title: "Mon profil",
      icon: <Settings className="w-5 h-5" />,
      description: "Paramètres du compte",
      action: () => handleNavigation("/profile")
    },
    {
      id: "support",
      title: "Support TressMee",
      icon: <HelpCircle className="w-5 h-5" />,
      description: "Aide et assistance",
      action: () => handleNavigation("/support")
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-pink-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Dashboard Client</h1>
              <p className="text-sm text-gray-500">Version gratuite</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-4 py-6">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-600">Réservations</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">3</p>
            <p className="text-xs text-gray-500">Ce mois</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2">
              <Wallet className="w-4 h-4 text-green-600" />
              <span className="text-sm text-gray-600">Wallet Balance</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">${referralData?.walletBalance?.toFixed(2) || '0.00'}</p>
            <p className="text-xs text-gray-500">Available credit</p>
          </div>
        </div>
        {referralData && referralData.referralCount > 0 && (
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-4 border border-pink-200 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Referrals</p>
                <p className="text-lg font-bold text-gray-900">{referralData.referralCount}/5</p>
              </div>
              <button
                onClick={() => handleNavigation("/invite-friends")}
                className="text-sm text-pink-600 hover:text-pink-700 font-medium"
              >
                View Details →
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Sections */}
        <div className="space-y-3">
          {dashboardSections.map((section) => (
            <button
              key={section.id}
              onClick={section.action}
              className="w-full bg-white rounded-lg p-4 border border-gray-200 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  {section.icon}
                </div>
                <div className="text-left">
                  <h3 className="font-medium text-gray-900">{section.title}</h3>
                  <p className="text-sm text-gray-500">{section.description}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>

        {/* Upgrade Banner */}
        <div className="mt-6 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg p-4 text-white">
          <h3 className="font-semibold mb-1">Passez à TressMee Pro</h3>
          <p className="text-sm text-pink-100 mb-3">
            Débloquez des fonctionnalités avancées et boostez votre activité
          </p>
          <button className="bg-white text-pink-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-pink-50 transition-colors">
            Découvrir Pro
          </button>
        </div>
      </div>
    </div>
  );
}