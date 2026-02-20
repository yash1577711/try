import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, Clock, AlertCircle } from "lucide-react";
import { checkProfileCompletion, getCompletionStats } from '@/utils/profileCompletion';

export default function ProfileSaved() {
  const [, setLocation] = useLocation();
  
  // Get actual profile completion data
  const profileItems = checkProfileCompletion();
  const stats = getCompletionStats();
  const incompleteItems = profileItems.filter(item => !item.completed);
  
  // Get professional name from localStorage
  const professionalData = JSON.parse(localStorage.getItem('professionalData') || '{}');
  const firstName = professionalData.firstName || 'Professional';
  
  // Determine next step - find the next incomplete page in the onboarding flow
  const getNextStep = () => {
    // Check onboarding flow order: professional-services -> professional-profile-form -> professional-availability -> professional-plan
    if (!profileItems.find(item => item.id === 'services')?.completed) {
      return '/professional-services';
    }
    if (!profileItems.find(item => item.id === 'basic-info')?.completed) {
      return '/professional-profile-form';
    }
    if (!profileItems.find(item => item.id === 'availability')?.completed) {
      return '/professional-availability';
    }
    if (!profileItems.find(item => item.id === 'payout')?.completed) {
      return '/professional-plan';
    }
    // All main onboarding complete, go to dashboard
    return '/pro-dashboard-free';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/30 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Success Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-8 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Great progress!</h1>
            <p className="text-pink-100">Your information has been saved</p>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Progress bar */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 relative">
                <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="2"
                  />
                  <path
                    d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="url(#gradient)"
                    strokeWidth="2"
                    strokeDasharray={`${stats.percentage}, 100`}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold text-gray-900">{stats.percentage}%</span>
                </div>
              </div>
              <p className="text-gray-600 font-medium">Welcome back, {firstName}!</p>
            </div>

            {/* Message */}
            <div className="text-center space-y-3">
              <h2 className="text-lg font-semibold text-gray-900">Complete Your Profile</h2>
              <p className="text-gray-600 text-sm">
                {stats.completed} of {stats.total} sections complete. Finish your setup to start receiving bookings.
              </p>
            </div>

            {/* Next steps preview */}
            {incompleteItems.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-gray-900">Next steps:</h3>
                {incompleteItems.slice(0, 2).map((item) => (
                  <div key={item.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-shrink-0">
                      {item.urgent ? (
                        <AlertCircle className="w-4 h-4 text-orange-500" />
                      ) : (
                        <Clock className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.title}</p>
                      <p className="text-xs text-gray-600">{item.description}</p>
                    </div>
                  </div>
                ))}
                {incompleteItems.length > 2 && (
                  <p className="text-xs text-gray-500 text-center">
                    +{incompleteItems.length - 2} more steps
                  </p>
                )}
              </div>
            )}
          </div>

          {/* CTA Button - Separated section */}
          <div className="px-6 pb-6 flex justify-center">
            <Button 
              onClick={() => setLocation(getNextStep())}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white py-3 px-8 font-semibold shadow-lg rounded-lg"
            >
              Continue Setup
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-gray-500 text-sm mt-4">
          {incompleteItems.length} {incompleteItems.length === 1 ? 'step' : 'steps'} remaining • Takes less than 3 minutes
        </p>
      </div>
    </div>
  );
}