import { Link } from "wouter";
import { ArrowLeft, CheckCircle, Phone, User, Camera, Calendar, CreditCard, Star, Upload, Scissors, Briefcase, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GettingStartedGuide() {
  const steps = [
    {
      id: 1,
      title: "Create Your Account",
      description: "",
      details: [
        "Click 'Become a Pro' on the homepage",
        "Sign up with Google, Facebook, or email",
        "Enter your professional name for client bookings",
        "Enable SMS notifications to receive booking alerts"
      ],
      icon: User
    },
    {
      id: 2,
      title: "Add Professional Details",
      description: "",
      details: [
        "Add business name and location",
        "Select service categories",
        "Write professional bio",
        "Choose where you provide services: at-home, in-salon, or both"
      ],
      icon: User
    },
    {
      id: 3,
      title: "Add Your Services",
      description: "",
      details: [
        "Add 3-5 core services",
        "Set competitive pricing", 
        "Include service duration",
        "Add products for clients to view"
      ],
      icon: Star
    },
    {
      id: 4,
      title: "Upload Portfolio Photos",
      description: "",
      details: [
        "Upload photos of your real work",
        "Use good lighting and clear images",
        "Upload 3-5 photos per service category",
        "Include before/after shots"
      ],
      icon: Upload
    },
    {
      id: 5,
      title: "Set Your Availability",
      description: "",
      details: [
        "Set your working days and hours",
        "Choose time slots for appointments",
        "Update availability as needed"
      ],
      icon: Calendar
    },
    {
      id: 6,
      title: "Set Payment Preferences",
      description: "",
      details: [
        "Select payment types you accept",
        "Accepting multiple types increases bookings"
      ],
      icon: CreditCard
    },
    {
      id: 7,
      title: "Choose Your Plan",
      description: "",
      details: [
        "Freemium: 15% commission on bookings",
        "Pro: $15.99/month with 0% commission",
        "Switch plans anytime"
      ],
      icon: Briefcase
    },
    {
      id: 8,
      title: "Go Live",
      description: "",
      details: [
        "Review all information",
        "Wait for profile approval (24 hours)",
        "Set up your payout account",
        "Start accepting bookings"
      ],
      icon: CheckCircle
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-pink-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute top-20 right-20 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          <div className="absolute bottom-10 left-1/3 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 py-8 md:py-16 relative z-10">
          <Link href="/help">
            <Button variant="ghost" className="text-white hover:bg-white/20 mb-6 md:mb-8 backdrop-blur-sm border border-white/20 text-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Help Center
            </Button>
          </Link>
          <div className="text-center">
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 bg-gradient-to-r from-white to-pink-100 bg-clip-text text-transparent">
              How to join TressMee as a pro
            </h1>
            <p className="text-pink-100 text-base md:text-lg max-w-2xl mx-auto px-4">
              Build your success with TressMee
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 md:py-12">
        {/* Introduction */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl md:rounded-2xl p-6 md:p-8 mb-8 md:mb-12 border border-white/20 shadow-xl">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl md:rounded-2xl mb-4 md:mb-6">
              <Star className="w-6 h-6 md:w-8 md:h-8 text-white" />
            </div>
            <h2 className="text-xl md:text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 md:mb-6">
              Complete Setup Guide
            </h2>
            <p className="text-gray-600 text-sm md:text-lg leading-relaxed max-w-2xl mx-auto px-2">
              Your TressMee profile is your business storefront. A complete and professional profile helps you appear in searches and build trust with clients.
            </p>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-6 md:space-y-10">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            const isLast = index === steps.length - 1;
            return (
              <div key={step.id} className="relative group">
                {/* Connecting line - hidden on mobile */}
                {!isLast && (
                  <div className="hidden md:block absolute left-8 top-20 w-0.5 h-16 bg-gradient-to-b from-purple-300 to-pink-300"></div>
                )}
                
                <div className="bg-white/90 backdrop-blur-sm rounded-xl md:rounded-2xl p-6 md:p-8 border border-white/20 shadow-lg hover:shadow-2xl transition-all duration-500 group-hover:scale-[1.02]">
                  {/* Mobile Layout */}
                  <div className="md:hidden">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-purple-600 transition-colors duration-300">
                        {step.title}
                      </h3>
                    </div>
                    <div className="space-y-3 pl-4">
                      {step.details.map((detail, detailIndex) => (
                        <div key={detailIndex} className="flex items-start">
                          {!detail.startsWith('•') ? (
                            <div className="w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                              <CheckCircle className="w-2.5 h-2.5 text-white" />
                            </div>
                          ) : (
                            <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mr-4 mt-2 flex-shrink-0"></div>
                          )}
                          <span className="text-gray-700 text-sm leading-relaxed">{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden md:flex items-start">
                    <div className="flex-shrink-0 mr-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                        <IconComponent className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors duration-300 mb-4">
                        {step.title}
                      </h3>
                      <div className="space-y-3">
                        {step.details.map((detail, detailIndex) => (
                          <div key={detailIndex} className="flex items-start">
                            {!detail.startsWith('•') ? (
                              <div className="w-5 h-5 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                                <CheckCircle className="w-3 h-3 text-white" />
                              </div>
                            ) : (
                              <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mr-4 mt-2.5 flex-shrink-0"></div>
                            )}
                            <span className="text-gray-700 text-base leading-relaxed">{detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}