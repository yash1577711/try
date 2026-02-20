import { Link } from "wouter";
import { ArrowLeft, CreditCard, Shield, DollarSign, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PayoutSetupGuide() {
  const sections = [
    {
      id: 1,
      title: "Connect Your Stripe Account",
      description: "Set up secure payment processing for your earnings",
      details: [
        "Go to Payments & Earnings from your professional menu",
        "Click on 'Payout Settings' tab",
        "Select 'Set Up Your Payout Account' to connect with Stripe",
        "Complete the verification process with your business information"
      ],
      icon: CreditCard
    },
    {
      id: 2,
      title: "Verify Your Identity",
      description: "Complete required verification for secure transactions",
      details: [
        "Provide your legal name and business information",
        "Upload required identification documents",
        "Verify your business address and contact details",
        "Wait for approval confirmation (usually within 1-2 business days)"
      ],
      icon: Shield
    },
    {
      id: 3,
      title: "Set Payout Preferences",
      description: "Choose how and when you receive your earnings",
      details: [
        "Select your preferred payout schedule (daily, weekly, or monthly)",
        "Choose your bank account for direct deposits",
        "Set minimum payout amounts to reduce transaction fees",
        "Configure automatic vs manual payout preferences"
      ],
      icon: DollarSign
    },
    {
      id: 4,
      title: "Understanding Fees",
      description: "Know the commission structure and payout fees",
      details: [
        "Freemium Plan: 15% commission on all completed services",
        "Pro Plan: 0% commission with $15.99/month subscription",
        "Stripe processing fees apply to all transactions",
        "No additional fees for standard bank transfers"
      ],
      icon: AlertCircle
    },
    {
      id: 5,
      title: "Track Your Earnings",
      description: "Monitor your income and payout history",
      details: [
        "View available balance in your Payments & Earnings dashboard",
        "Track completed transactions in the Transactions tab",
        "Download financial documents for tax purposes",
        "Monitor payout status and processing times"
      ],
      icon: Clock
    },
    {
      id: 6,
      title: "Withdraw Your Earnings",
      description: "Access your earned money when ready",
      details: [
        "Click 'Withdraw Balance' when funds are available",
        "Choose withdrawal amount (minimum $25)",
        "Confirm your payout method and schedule",
        "Receive funds in your bank account within 1-3 business days"
      ],
      icon: CheckCircle
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href="/help">
            <Button variant="ghost" className="text-white hover:bg-white/10 mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Help Center
            </Button>
          </Link>
          
          <h1 className="text-2xl md:text-3xl font-bold mb-3">
            Setting Up Your Payouts
          </h1>
          <p className="text-lg opacity-90">
            Complete guide to receiving payments from your beauty services
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Introduction */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Get Paid for Your Services
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Setting up your payout account is essential for receiving payments from clients. TressMee uses Stripe 
            to ensure secure, fast, and reliable payment processing. This guide walks you through the complete setup process.
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-6">
          {sections.map((section, index) => (
            <div key={section.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                      <section.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {section.title}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {section.description}
                    </p>
                    
                    <ul className="space-y-2">
                      {section.details.map((detail, detailIndex) => (
                        <li key={detailIndex} className="text-gray-700 leading-relaxed ml-4">
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Important Notes */}
        <div className="bg-yellow-50 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-semibold text-yellow-900 mb-4">
            Important Information
          </h3>
          <ul className="space-y-2 text-yellow-800">
            <li className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <span>Payout setup is required before you can receive any payments from clients</span>
            </li>
            <li className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <span>Verification can take 1-2 business days, so set up your account early</span>
            </li>
            <li className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <span>Keep your account information updated to avoid payment delays</span>
            </li>
            <li className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <span>Pro Plan subscribers save on commission fees with 0% platform charges</span>
            </li>
          </ul>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-200">
          <Link href="/help/managing-appointments">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous: Managing Appointments
            </Button>
          </Link>
          
          <Link href="/help">
            <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
              Back to Help Center
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}