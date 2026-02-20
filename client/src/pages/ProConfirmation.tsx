import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProConfirmation() {
  const [registrationData, setRegistrationData] = useState<any>(null);

  useEffect(() => {
    const storedData = localStorage.getItem('tressmee_pending_registration');
    if (storedData) {
      setRegistrationData(JSON.parse(storedData));
    }
  }, []);

  if (!registrationData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">Please complete the registration process first.</p>
          <Button onClick={() => window.location.href = '/professional-signup'}>
            Start Registration
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-gradient-to-r from-pink-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Check className="h-12 w-12 text-purple-600" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Welcome to TressMee Pro, {registrationData.firstName}!
          </h1>
          <p className="text-gray-600 text-lg">
            Your registration is complete. We're reviewing your profile for verification.
          </p>
        </div>

        {/* Main Content Cards */}
        <div className="space-y-6">
          {/* Payment Info */}
          <div className="bg-white rounded-xl shadow-lg border border-pink-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Payment Info Saved
            </h3>
            <div className="space-y-2 text-gray-700">
              <p>You won't be charged today</p>
              <p>Billing starts after your 15-day free trial</p>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-white rounded-xl shadow-lg border border-purple-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Next Steps
            </h3>
            <div className="space-y-2 text-gray-700">
              <p>Profile review within 24 hours</p>
              <p>Complete your profile in the dashboard</p>
              <p>Trial starts and bookings open once approved</p>
            </div>
          </div>

          {/* Status */}
          <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Status
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Dashboard:</span>
                <span className="text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full text-sm">Ready</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Verification:</span>
                <span className="text-amber-600 font-medium bg-amber-50 px-3 py-1 rounded-full text-sm">In progress</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Trial:</span>
                <span className="text-blue-600 font-medium bg-blue-50 px-3 py-1 rounded-full text-sm">Pending</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="text-center mt-8">
          <Button 
            onClick={() => window.location.href = '/dashboard?trial=true'}
            className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-8 py-4 w-full text-lg font-medium rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105"
          >
            Access Your Dashboard
          </Button>
          <p className="text-gray-500 mt-4">
            Need help? Contact our support team anytime
          </p>
        </div>
      </div>
    </div>
  );
}