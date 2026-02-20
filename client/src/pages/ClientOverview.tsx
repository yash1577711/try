import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Calendar, Star, DollarSign, TrendingUp, Clock, Heart } from "lucide-react";
import { useSocket } from "@/contexts/SocketContext";
import { useToast } from "@/hooks/use-toast";

export default function ClientOverview() {
  const [, setLocation] = useLocation();
  const { socket, isConnected } = useSocket();
  const { toast } = useToast();

  // Handle real-time booking confirmations
  useEffect(() => {
    if (socket && isConnected) {
      const handleBookingConfirmed = (data: any) => {
        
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

  const recentBookings = [
    {
      id: 1,
      professional: "Dianne R.",
      service: "Hair Cut & Styling",
      date: "19 juin 2025",
      time: "14:00",
      status: "confirmed",
      price: "$85"
    },
    {
      id: 2,
      professional: "Maya K.",
      service: "Manicure",
      date: "15 juin 2025",
      time: "10:30",
      status: "completed",
      price: "$45"
    }
  ];

  const favoriteServices = [
    { name: "Hair Cut & Styling", count: 3 },
    { name: "Manicure", count: 2 },
    { name: "Facial", count: 1 }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-4 flex items-center space-x-3">
          <button 
            onClick={() => window.history.back()}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Accueil</h1>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg p-6 text-white">
          <h2 className="text-xl font-semibold mb-2">Bonjour !</h2>
          <p className="text-pink-100">Bienvenue sur votre dashboard TressMee</p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-600">Réservations</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">6</p>
            <p className="text-xs text-gray-500">Total</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign className="w-4 h-4 text-green-600" />
              <span className="text-sm text-gray-600">Dépensé</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">$380</p>
            <p className="text-xs text-gray-500">Total</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <Star className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-gray-600">Avis laissés</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">4</p>
            <p className="text-xs text-gray-500">Total</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <Heart className="w-4 h-4 text-red-600" />
              <span className="text-sm text-gray-600">Favoris</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">8</p>
            <p className="text-xs text-gray-500">Professionnels</p>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Réservations récentes</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{booking.service}</p>
                    <p className="text-sm text-gray-600">avec {booking.professional}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-xs text-gray-500">{booking.date}</span>
                      <span className="text-xs text-gray-500">{booking.time}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{booking.price}</p>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                      booking.status === 'confirmed' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {booking.status === 'confirmed' ? 'Confirmé' : 'Terminé'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-gray-200">
            <button 
              onClick={() => setLocation("/my-appointments")}
              className="w-full text-center text-pink-600 text-sm font-medium"
            >
              Voir toutes les réservations
            </button>
          </div>
        </div>

        {/* Favorite Services */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Services favoris</h3>
          </div>
          <div className="p-4 space-y-3">
            {favoriteServices.map((service, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-gray-900">{service.name}</span>
                <span className="text-sm text-gray-500">{service.count} fois</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setLocation("/search")}
            className="bg-pink-600 text-white p-4 rounded-lg font-medium hover:bg-pink-700 transition-colors"
          >
            Réserver un service
          </button>
          <button 
            onClick={() => setLocation("/favorites")}
            className="bg-white border border-gray-300 text-gray-700 p-4 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Mes favoris
          </button>
        </div>
      </div>
    </div>
  );
}