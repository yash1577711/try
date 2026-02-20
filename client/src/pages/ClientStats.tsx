import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, BarChart3, Calendar, Clock, Star, TrendingUp, Users } from "lucide-react";

export default function ClientStats() {
  const [, setLocation] = useLocation();

  const bookingStats = {
    total: 6,
    thisMonth: 2,
    completed: 4,
    upcoming: 2
  };

  const serviceBreakdown = [
    { service: "Hair Cut & Styling", count: 3, percentage: 50 },
    { service: "Manicure", count: 2, percentage: 33 },
    { service: "Facial Treatment", count: 1, percentage: 17 }
  ];

  const monthlyActivity = [
    { month: "Juin", bookings: 2 },
    { month: "Mai", bookings: 1 },
    { month: "Avril", bookings: 3 },
    { month: "Mars", bookings: 0 }
  ];

  const favoriteTimeSlots = [
    { time: "14:00-16:00", count: 3 },
    { time: "10:00-12:00", count: 2 },
    { time: "16:00-18:00", count: 1 }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-4 flex items-center space-x-3">
          <button 
            onClick={() => setLocation("/client-dashboard")}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Statistiques de base</h1>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Overview Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-600">Total</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{bookingStats.total}</p>
            <p className="text-xs text-gray-500">Réservations</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <span className="text-sm text-gray-600">Ce mois</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{bookingStats.thisMonth}</p>
            <p className="text-xs text-gray-500">Réservations</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <Star className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-gray-600">Terminées</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{bookingStats.completed}</p>
            <p className="text-xs text-gray-500">Services</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <span className="text-sm text-gray-600">À venir</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{bookingStats.upcoming}</p>
            <p className="text-xs text-gray-500">Rendez-vous</p>
          </div>
        </div>

        {/* Service Breakdown */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Répartition des services</h3>
          </div>
          <div className="p-4 space-y-4">
            {serviceBreakdown.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-900">{item.service}</span>
                  <span className="text-sm text-gray-500">{item.count} fois</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-pink-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Activity */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Activité mensuelle</h3>
          </div>
          <div className="p-4">
            <div className="flex items-end justify-between h-32 space-x-2">
              {monthlyActivity.map((month, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-gray-200 rounded-t flex items-end justify-center relative h-24">
                    <div 
                      className="w-full bg-pink-600 rounded-t transition-all duration-300"
                      style={{ height: `${month.bookings > 0 ? (month.bookings / 3) * 100 : 5}%` }}
                    ></div>
                    {month.bookings > 0 && (
                      <span className="absolute -top-6 text-xs font-medium text-gray-700">
                        {month.bookings}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-600 mt-2">{month.month}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Favorite Time Slots */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Créneaux préférés</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {favoriteTimeSlots.map((slot, index) => (
              <div key={index} className="p-4 flex justify-between items-center">
                <span className="text-gray-900">{slot.time}</span>
                <span className="text-sm text-gray-500">{slot.count} fois</span>
              </div>
            ))}
          </div>
        </div>

        {/* Upgrade Prompt */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center space-x-2 mb-2">
            <BarChart3 className="w-5 h-5" />
            <h3 className="font-semibold">Statistiques avancées</h3>
          </div>
          <p className="text-sm text-blue-100 mb-3">
            Accédez à des analyses détaillées avec des graphiques interactifs et des rapports personnalisés
          </p>
          <button className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors">
            Découvrir TressMee Pro
          </button>
        </div>

        {/* Basic Insights */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Insights</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• Votre service le plus populaire est "Hair Cut & Styling"</p>
            <p>• Vous préférez réserver l'après-midi (14h-16h)</p>
            <p>• Votre fréquence moyenne est de 2 services par mois</p>
          </div>
        </div>
      </div>
    </div>
  );
}