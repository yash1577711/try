import { ArrowLeft, Calendar, CreditCard, MessageCircle, Search, Star, Camera, CheckCircle, Globe, Users, BarChart3, Sparkles } from "lucide-react";
import { Link } from "wouter";

export default function FreePlanGuide() {
  const features = [
    {
      icon: Globe,
      title: "Get Found on Google & TressMee",
      description: "Be found by clients searching for beauty services",
      items: [
        "Boost your visibility by appearing in local Google searches",
        "TressMee profiles are optimized to be SEO-friendly", 
        "Help new clients discover your services directly from Google search results",
        "Your profile appears in TressMee searches in your service area"
      ]
    },
    {
      icon: Calendar,
      title: "Booking & Calendar Management", 
      description: "Streamline your appointment scheduling",
      items: [
        "Accept and manage client bookings through your calendar",
        "Track appointment status and no-show reporting",
        "Communicate with clients who've booked you via TressMee's messaging system"
      ]
    },
    {
      icon: Users,
      title: "Client Relationships",
      description: "Build lasting connections with your clients",
      items: [
        "Manage your client list and communication history",
        "Collect and respond to client reviews",
        "Share your booking link with potential clients"
      ]
    },
    {
      icon: CreditCard,
      title: "Payments & Earnings",
      description: "Secure payment processing made simple",
      items: [
        "Accept online payments through secure payment processing",
        "Track your earnings and transaction history",
        "Set up payout methods for easy withdrawals"
      ]
    },
    {
      icon: Star,
      title: "Service & Product Management",
      description: "Showcase what you offer to clients",
      items: [
        "List your beauty services with pricing and descriptions",
        "Display products you sell directly on your TressMee profile",
        "Clients can indicate product interest when booking appointments",
        "Update pricing and availability anytime"
      ]
    },
    {
      icon: BarChart3,
      title: "Performance Analytics",
      description: "Track your business performance",
      items: [
        "Track your revenue and total bookings completed",
        "Monitor your client rating and active client count",
        "View repeat client statistics and no-show tracking",
        "See trending services in your area"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/help-center">
              <button className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors">
                <ArrowLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back to Help Center</span>
              </button>
            </Link>
          </div>
          
          <div className="text-center">
            <h1 className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
              What's included in the free plan?
            </h1>
            <p className="text-base md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Start earning with our free plan. From Google visibility to secure payments, 
              we've got everything you need to grow your beauty business.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div 
                key={index}
                className="group bg-white/70 backdrop-blur-sm rounded-2xl p-4 md:p-8 border border-purple-100 hover:shadow-xl hover:shadow-purple-100/20 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-3 md:gap-4 mb-4 md:mb-6">
                  <div className="flex-shrink-0 w-10 h-10 md:w-14 md:h-14 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <IconComponent className="w-5 h-5 md:w-7 md:h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2 whitespace-nowrap md:whitespace-normal">{feature.title}</h3>
                    <p className="text-gray-600 text-xs md:text-sm leading-relaxed">{feature.description}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {feature.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="flex items-start gap-3">
                      <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 text-xs md:text-sm leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 border border-purple-100 max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center">
                <Star className="w-6 h-6 text-white" />
              </div>
            </div>
            <h2 className="text-xl md:text-3xl font-bold text-gray-900 mb-4">Ready to Get Started?</h2>
            <p className="text-sm md:text-lg text-gray-600 mb-6 md:mb-8 max-w-2xl mx-auto">
              Give your business more visibility and grow your clientele. 
              Create your profile in minutes.
            </p>
            <Link href="/become-stylist">
            {/* <Link href="/become-a-stylist"> */}
              <button className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl font-semibold text-base md:text-lg hover:shadow-lg hover:shadow-purple-200 transition-all duration-300 hover:scale-105">
                Create Your Free Profile
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}