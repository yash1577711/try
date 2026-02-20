import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, DollarSign, TrendingUp, Calendar, Receipt } from "lucide-react";

export default function ClientRevenue() {
  const [, setLocation] = useLocation();

  const monthlySpending = [
    { month: "Juin 2025", amount: 130, bookings: 2 },
    { month: "Mai 2025", amount: 95, bookings: 1 },
    { month: "Avril 2025", amount: 155, bookings: 3 }
  ];

  const recentTransactions = [
    {
      id: 1,
      date: "19 juin 2025",
      service: "Hair Cut & Styling",
      professional: "Dianne R.",
      amount: 85,
      status: "paid"
    },
    {
      id: 2,
      date: "15 juin 2025", 
      service: "Manicure",
      professional: "Maya K.",
      amount: 45,
      status: "paid"
    },
    {
      id: 3,
      date: "28 mai 2025",
      service: "Facial Treatment",
      professional: "Sofia M.",
      amount: 95,
      status: "paid"
    }
  ];

  const totalSpent = monthlySpending.reduce((sum, month) => sum + month.amount, 0);
  const averagePerBooking = totalSpent / monthlySpending.reduce((sum, month) => sum + month.bookings, 0);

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
          <h1 className="text-lg font-semibold text-gray-900">Revenus</h1>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign className="w-4 h-4 text-green-600" />
              <span className="text-sm text-gray-600">Total dépensé</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${totalSpent}</p>
            <p className="text-xs text-gray-500">3 derniers mois</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-600">Moyenne</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${Math.round(averagePerBooking)}</p>
            <p className="text-xs text-gray-500">Par réservation</p>
          </div>
        </div>

        {/* Monthly Breakdown */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Dépenses par mois</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {monthlySpending.map((month, index) => (
              <div key={index} className="p-4 flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-900">{month.month}</p>
                  <p className="text-sm text-gray-500">{month.bookings} réservation{month.bookings > 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">${month.amount}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Transactions récentes</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{transaction.service}</p>
                    <p className="text-sm text-gray-600">avec {transaction.professional}</p>
                    <p className="text-xs text-gray-500 mt-1">{transaction.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">${transaction.amount}</p>
                    <span className="inline-block px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                      Payé
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Savings Tips */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white">
          <h3 className="font-semibold mb-2">💡 Conseil d'économie</h3>
          <p className="text-sm text-blue-100">
            Réservez pendant les promotions pour économiser jusqu'à 40% sur vos services favoris !
          </p>
        </div>

        {/* Export Options */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Options d'export</h3>
          <div className="space-y-2">
            <button className="w-full flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition-colors">
              <Receipt className="w-4 h-4" />
              <span>Exporter les reçus (PDF)</span>
            </button>
            <p className="text-xs text-gray-500 text-center">
              Fonctionnalité disponible avec TressMee Pro
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}