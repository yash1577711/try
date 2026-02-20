import { Plus, Edit, DollarSign, Users, Star, Calendar, MapPin, Clock, Settings, CheckCircle, AlertCircle, Lock, Share, XCircle, RefreshCw, TrendingUp, Eye, Target, Calendar as CalendarIcon, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import Header from "@/components/Header";
import activityProgressIcon from "@assets/image_1750151784027.png";

interface Service {
  id: number;
  name: string;
  price: number;
  duration: number;
  description: string;
}

interface ProfileCompletionItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  urgent?: boolean;
  value?: string;
}

export default function ProDashboardPro() {
  const [services, setServices] = useState<Service[]>([
    { id: 1, name: "Hair Cut", price: 65, duration: 60, description: "Professional haircut and styling" },
    { id: 2, name: "Hair Color", price: 120, duration: 120, description: "Full color treatment" },
    { id: 3, name: "Highlights", price: 85, duration: 90, description: "Professional highlights" }
  ]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const professionalData = {
    name: "Paule",
    bio: "",
    location: "",
    profileImage: null,
    portfolio: ["image1.jpg", "image2.jpg"],
    workingHours: "Mon-Fri 9AM-6PM",
    services: false,
    payoutAccount: false
  };

  const profileCompletion: ProfileCompletionItem[] = [
    {
      id: "services",
      title: "Add your services",
      description: "Complete your service menu",
      completed: professionalData.services,
      urgent: true
    },
    {
      id: "portfolio",
      title: "Portfolio Gallery",
      description: "Showcase your best work",
      completed: professionalData.portfolio.length > 0,
      urgent: false
    },
    {
      id: "working-hours",
      title: "Working Hours",
      description: "Set your availability",
      completed: !!professionalData.workingHours,
      urgent: false
    },
    {
      id: "payout",
      title: "Set up your payout account",
      description: "Connect your bank account to receive payments",
      completed: professionalData.payoutAccount,
      urgent: true
    }
  ];

  const completedItems = profileCompletion.filter(item => item.completed).length;
  const completionPercentage = Math.round((completedItems / profileCompletion.length) * 100);
  const isProfileMostlyComplete = completionPercentage >= 80;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/30">
      {/* Dashboard Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="text-center sm:text-left mb-4 sm:mb-0">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">Pro Dashboard</h1>
              <p className="text-pink-100">👋 Hello Paule</p>
            </div>
            <div className="text-center sm:text-right">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
                <span className="text-pink-100 text-sm">Pro Plan</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        
        {/* Calendar and Performance Overview - Same Level on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Today's Schedule */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 sm:mb-0">Today's Schedule</h2>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-gray-600 hover:text-gray-800 text-xs sm:text-sm p-1 sm:p-2"
              >
                <span className="block sm:hidden">View</span>
                <span className="hidden sm:block">View Calendar</span>
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200">
                <div className="mb-3 sm:mb-0">
                  <h3 className="font-medium text-gray-900">Hair Cut & Style</h3>
                  <p className="text-sm text-gray-600">Sarah Johnson</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-purple-600">10:00 AM</p>
                  <p className="text-sm text-gray-500">60 min</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200">
                <div className="mb-3 sm:mb-0">
                  <h3 className="font-medium text-gray-900">Full Color Treatment</h3>
                  <p className="text-sm text-gray-600">Maria Garcia</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-purple-600">2:00 PM</p>
                  <p className="text-sm text-gray-500">120 min</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200">
                <div className="mb-3 sm:mb-0">
                  <h3 className="font-medium text-gray-900">Highlights</h3>
                  <p className="text-sm text-gray-600">Jennifer Lee</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-purple-600">4:30 PM</p>
                  <p className="text-sm text-gray-500">90 min</p>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Overview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-900 text-center mb-6">Performance Overview</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {/* Revenue */}
              <div className="bg-pink-50 rounded-lg p-4 border border-pink-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-pink-600 mb-1">$2,890</p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">REVENUE</p>
                </div>
              </div>

              {/* Bookings */}
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600 mb-1">4</p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">BOOKINGS</p>
                </div>
              </div>

              {/* Rating */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600 mb-1">4.8</p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">RATING</p>
                </div>
              </div>

              {/* Active Clients */}
              <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600 mb-1">12</p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">ACTIVE CLIENTS</p>
                </div>
              </div>

              {/* Repeat Clients */}
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600 mb-1">8</p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">REPEAT CLIENTS</p>
                </div>
              </div>

              {/* No-Shows */}
              <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600 mb-1">2</p>
                  <p className="text-xs text-gray-600 uppercase tracking-wide">NO-SHOWS</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Smart Profile Completion - High Priority for Incomplete Profiles */}
        {!isProfileMostlyComplete && (
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-200 shadow-sm p-4 sm:p-6">
            <div className="flex items-center mb-4 sm:mb-6">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Settings className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900">Complete Your Profile</h3>
                  <p className="text-xs sm:text-sm text-gray-600">{completionPercentage}% complete • Get more bookings</p>
                </div>
              </div>
            </div>
            
            {/* Mobile: Show only 2 most important items, Desktop: Show more */}
            <div className="space-y-3 sm:grid sm:grid-cols-1 lg:grid-cols-2 sm:gap-4 sm:space-y-0">
              {profileCompletion
                .filter(item => !item.completed)
                .slice(0, isMobile ? 2 : 4)
                .map((item) => (
                  <div key={item.id} className="bg-white rounded-lg p-3 sm:p-4 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0 pr-3">
                        <h4 className="font-medium text-gray-900 text-sm sm:text-base truncate">{item.title}</h4>
                        <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1 line-clamp-1">{item.description}</p>
                      </div>
                      <Button size="sm" className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-2 sm:px-3 py-1 text-xs sm:text-sm flex-shrink-0">
                        Add
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
            
            {/* Always show "Complete Profile" button when there are incomplete items */}
            {profileCompletion.filter(item => !item.completed).length > 0 && (
              <div className="mt-4 text-center">
                <Link href="/get-started">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-pink-300 text-pink-600 hover:bg-pink-50 hover:border-pink-400"
                  >
                    Complete Profile ({profileCompletion.filter(item => !item.completed).length} remaining)
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Client Analytics & Insights */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Client Analytics & Insights</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Profile Views */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Profile Views</h3>
              <p className="text-2xl font-bold text-gray-900 mb-2">342</p>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-green-600 font-medium">+18% vs last week</p>
              </div>
              <Link href="/profile-viewers">
                <p className="text-sm text-pink-600 hover:text-purple-600 cursor-pointer transition-colors">See & message viewers</p>
              </Link>
            </div>

            {/* Peak Activity */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Peak Activity</h3>
              <p className="text-2xl font-bold text-gray-900 mb-2">2-4 PM</p>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-blue-600 font-medium">More active this week</p>
              </div>
              <Link href="/best-booking-times">
                <p className="text-sm text-pink-600 hover:text-purple-600 cursor-pointer transition-colors">Best booking times</p>
              </Link>
            </div>

            {/* Conversion Rate */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Conversion Rate</h3>
              <p className="text-2xl font-bold text-gray-900 mb-2">18%</p>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-green-600 font-medium">+3% vs last week</p>
              </div>
              <Link href="/business-insights">
                <p className="text-sm text-pink-600 hover:text-purple-600 cursor-pointer transition-colors">View detailed metrics</p>
              </Link>
            </div>
          </div>
        </div>

        {/* Growth Actions */}
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Growth Actions</h2>
          
          <div className="space-y-6">
            {/* Invite Clients */}
            <div className="bg-white rounded-lg p-6 border border-pink-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center mr-4">
                  <Share className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Invite your clients to book</h3>
                  <p className="text-gray-600">Share your profile and let clients book directly</p>
                </div>
              </div>
              <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white">
                Share Profile
              </Button>
            </div>

            {/* Get Reviews */}
            <div className="bg-white rounded-lg p-6 border border-pink-200">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center mr-4">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Get Reviews from Existing Clients</h3>
                  <p className="text-gray-600">Request reviews to build trust and attract new clients</p>
                </div>
              </div>
              <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white">
                Request Reviews
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}