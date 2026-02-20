import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, Shield, CheckCircle } from "lucide-react";

export default function StripePayoutGuide() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-purple-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 px-3 py-4 md:py-12">
        <div className="max-w-4xl mx-auto">
          <Link href="/help">
            <Button variant="ghost" className="text-white hover:bg-white/10 mb-2 md:mb-4 text-xs md:text-base py-1 px-2 md:py-2 md:px-3">
              <ArrowLeft className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
              Back to Help Center
            </Button>
          </Link>
          <div className="text-center">
            <h1 className="text-lg md:text-4xl lg:text-5xl font-bold mb-2 md:mb-6 bg-gradient-to-r from-white to-pink-100 bg-clip-text text-transparent">
              Set Up Your Payout Account
            </h1>
            <p className="text-pink-100 text-xs md:text-lg max-w-2xl mx-auto px-1 md:px-4">
              Connect your account to receive booking payments securely
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 md:px-4 py-6 md:py-12">
        <div className="bg-white/95 backdrop-blur-sm rounded-lg md:rounded-xl p-5 md:p-8 shadow-xl">
          
          {/* Step 1: Access Payout Settings */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-start mb-3 md:mb-4">
              <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mr-3 md:mr-3 mt-0.5 md:mt-0 flex-shrink-0 text-sm md:text-base">
                1
              </div>
              <h2 className="text-lg md:text-2xl font-semibold text-gray-900 leading-tight">
                Access Your Payout Settings
              </h2>
            </div>
            <div className="ml-10 md:ml-11 space-y-3 md:space-y-3">
              <p className="text-gray-700 text-sm md:text-base">From your TressMee dashboard:</p>
              <ul className="list-disc list-inside space-y-2 md:space-y-2 text-gray-600 text-sm md:text-base">
                <li>Click your profile menu in the top right</li>
                <li>Select "Payments & Earnings"</li>
                <li>Go to "Payout Settings" tab</li>
                <li>Click "Set Up Your Payout Account"</li>
              </ul>
            </div>
          </div>

          {/* Step 2: Connect with Stripe */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-start mb-3 md:mb-4">
              <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mr-3 md:mr-3 mt-0.5 md:mt-0 flex-shrink-0 text-sm md:text-base">
                2
              </div>
              <h2 className="text-lg md:text-2xl font-semibold text-gray-900 leading-tight">
                Connect with Stripe
              </h2>
            </div>
            <div className="ml-10 md:ml-11 space-y-3 md:space-y-3">
              <p className="text-gray-700 text-sm md:text-base">
                You'll be redirected to Stripe's secure platform to complete the setup process.
              </p>
            </div>
          </div>

          {/* Step 3: Complete Stripe Setup */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-start mb-3 md:mb-4">
              <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mr-3 md:mr-3 mt-0.5 md:mt-0 flex-shrink-0 text-sm md:text-base">
                3
              </div>
              <h2 className="text-lg md:text-2xl font-semibold text-gray-900 leading-tight">
                Complete Your Stripe Account
              </h2>
            </div>
            <div className="ml-10 md:ml-11 space-y-3 md:space-y-3">
              <p className="text-gray-700 text-sm md:text-base">On Stripe's platform, you'll need to provide:</p>
              <ul className="list-disc list-inside space-y-2 md:space-y-2 text-gray-600 text-sm md:text-base">
                <li>Personal information (name, address, phone)</li>
                <li>Business details (if applicable)</li>
                <li>Bank account information for deposits</li>
                <li>Identity verification documents</li>
              </ul>
            </div>
          </div>

          {/* Step 4: Verification Process */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-start mb-3 md:mb-4">
              <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mr-3 mt-0.5 md:mt-0 flex-shrink-0 text-sm md:text-base">
                4
              </div>
              <h2 className="text-lg md:text-2xl font-semibold text-gray-900 leading-tight">
                Account Verification
              </h2>
            </div>
            <div className="ml-10 md:ml-11 space-y-3">
              <p className="text-gray-700 text-sm md:text-base">
                Stripe will verify your information, which typically takes 1-2 business days.
              </p>
            </div>
          </div>

          {/* Step 5: Start Receiving Payments */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-start mb-3 md:mb-4">
              <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold mr-3 md:mr-3 mt-0.5 md:mt-0 flex-shrink-0 text-sm md:text-base">
                5
              </div>
              <h2 className="text-lg md:text-2xl font-semibold text-gray-900 leading-tight">
                Start Receiving Payments
              </h2>
            </div>
            <div className="ml-10 md:ml-11 space-y-3 md:space-y-3">
              <p className="text-gray-700 text-sm md:text-base">
                Once verified, you can start receiving payments from client bookings.
              </p>
              <div className="space-y-2 md:space-y-2 text-gray-600 text-sm md:text-sm">
                <p>• Payments will automatically transfer to your bank after each booking, following Stripe's payout schedule</p>
                <p>• Check your Stripe status on your TressMee dashboard</p>
                <p>• Manage payout details in your Stripe Dashboard</p>
              </div>
            </div>
          </div>

          {/* Help Section */}
          <div className="mt-12 md:mt-16 text-center">
            <p className="text-gray-600 mb-4 md:mb-4 text-sm md:text-base">Need help with your payout setup?</p>
            <div className="space-y-3 md:space-y-0 md:space-x-4 md:flex md:justify-center">
              <Button variant="outline" className="w-full md:w-auto text-sm md:text-base py-3 px-4 md:py-3">
                Contact Support
              </Button>
              <a href="https://support.stripe.com/" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" className="w-full md:w-auto text-sm md:text-base py-3 px-4 md:py-3">
                  Visit Stripe Support
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}