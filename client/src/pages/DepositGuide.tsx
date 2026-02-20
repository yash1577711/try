import { ArrowLeft, CreditCard, DollarSign, Shield } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function DepositGuide() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white py-8">
        <div className="max-w-3xl mx-auto px-4">
          <Link href="/help">
            <Button variant="ghost" className="text-white hover:bg-white/20 mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Help Center
            </Button>
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold">Understanding Deposits</h1>
          <p className="text-pink-100 mt-2">How deposits work for different plan types</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="space-y-8">
          
          {/* Introduction */}
          <div className="text-center mb-8">
            <p className="text-gray-600 text-lg">
              Deposits secure appointments and protect against no-shows. Requirements depend on your plan type and payment method.
            </p>
          </div>

          {/* Free Plan Section */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <DollarSign className="w-6 h-6 text-pink-500" />
              <h2 className="text-xl font-bold text-gray-900">Free Plan</h2>
            </div>
            
            <p className="text-gray-700 mb-4">
              When clients choose cash payment, TressMee collects a 15% deposit to secure the booking and cover commission.
            </p>

            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-gray-900 mb-2">Example calculation:</h3>
              <div className="space-y-1 text-gray-700">
                <div className="flex justify-between">
                  <span>Service price:</span>
                  <span className="font-medium">$100</span>
                </div>
                <div className="flex justify-between">
                  <span>Deposit collected:</span>
                  <span className="font-medium text-pink-600">$15</span>
                </div>
                <div className="flex justify-between border-t pt-1">
                  <span>Client pays in cash:</span>
                  <span className="font-medium">$85</span>
                </div>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              <p>• Ensures client commitment</p>
              <p>• Covers TressMee's commission for cash payments</p>
            </div>
          </div>

          {/* Pro Plan Section */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-purple-500" />
              <h2 className="text-xl font-bold text-gray-900">Pro Plan</h2>
            </div>
            
            <p className="text-gray-700 mb-4">
              No deposits required. Client card details are collected as guarantee for no-shows and late cancellations only.
            </p>

            <div className="text-sm text-gray-600">
              <p>• 0% commission structure</p>
              <p>• No upfront charges</p>
              <p>• Card guarantee for protection</p>
              <p>• Full service earnings retained</p>
            </div>
          </div>

          {/* Support Section */}
          <div className="text-center pt-4">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Need help or have questions?</h3>
            <p className="text-gray-600 mb-4">👉 Our support team is here to assist you</p>
            <Button 
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
            >
              Contact us
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}