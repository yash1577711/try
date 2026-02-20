import { Link } from "wouter";
import { ArrowLeft, Star, Globe, Calendar, Users, CreditCard, BarChart, TrendingUp, Check, Search } from "lucide-react";

export default function ProPlanGuide() {
  const features = [
    {
      icon: CreditCard,
      title: "0% Commission on Bookings",
      description: "Keep 100% of what you earn",
      items: [
        "Keep 100% of what you earn from bookings",
        "No commission fee is deducted from your service price"
      ]
    },
    {
      icon: Star,
      title: "Homepage Features and Promotions",
      description: "Gain extra exposure to new clients",
      items: [
        "Be featured on TressMee's homepage and social media promotions",
        "Gain extra exposure to new clients looking for beauty services"
      ]
    },
    {
      icon: TrendingUp,
      title: "Enhanced Visibility & Client Management",
      description: "Get noticed and build client relationships",
      items: [
        "Top placement in search results and homepage",
        "Get noticed before free profiles",
        "Automatically send follow-up messages to clients",
        "Reduce no-shows and build client loyalty"
      ]
    },
    {
      icon: Search,
      title: "Get Found on Google",
      description: "Boost your visibility and attract more clients",
      items: [
        "Boost your visibility by appearing in local Google searches",
        "TressMee profiles are optimized to be SEO-friendly",
        "Help new clients discover your services directly from Google search results"
      ]
    },
    {
      icon: BarChart,
      title: "Performance Analytics Pro",
      description: "Track your business performance",
      items: [
        "See who viewed your profile and send direct messages",
        "Track peak activity times to optimize your booking schedule",
        "Monitor conversion rates and detailed performance metrics",
        "Advanced revenue tracking, client retention rates, and growth trends"
      ]
    },
    {
      icon: Globe,
      title: "Product Showcase",
      description: "Display beauty products on your profile",
      items: [
        "Display beauty products you use or recommend directly on your profile",
        "Let clients discover products they might want to purchase from you",
        "Sales happen directly between you and your clients when you meet"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/help">
              <button className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors">
                <ArrowLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back to Help Center</span>
              </button>
            </Link>
          </div>
          
          <div className="text-center">
            <h1 className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-4">
              What do I get with the Pro plan?
            </h1>
            <p className="text-base md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Grow your business faster, get more visibility, and manage clients more efficiently.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-12">

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div 
                key={index}
                className="group bg-white/70 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-purple-100 hover:shadow-xl hover:shadow-purple-100/20 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-3 md:gap-4 mb-3 md:mb-6">
                  <div className="flex-shrink-0 w-8 h-8 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <IconComponent className="w-4 h-4 md:w-7 md:h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xs md:text-xl font-bold text-gray-900 mb-1 md:mb-2 leading-none">{feature.title}</h3>
                    <p className="text-gray-600 text-xs md:text-sm leading-tight">{feature.description}</p>
                  </div>
                </div>
                
                <div className="space-y-2 md:space-y-3">
                  {feature.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="flex items-start gap-2 md:gap-3">
                      <Check className="w-3 h-3 md:w-5 md:h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 text-xs md:text-sm leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Section */}
        <div className="mt-12 md:mt-16 text-center">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-purple-100 max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-4 md:mb-6">
              <div className="w-8 h-8 md:w-12 md:h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center">
                <Star className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
            </div>
            <h2 className="text-lg md:text-3xl font-bold text-gray-900 mb-3 md:mb-4">Ready to Get Started?</h2>
            <p className="text-sm md:text-lg text-gray-600 mb-4 md:mb-8 max-w-2xl mx-auto leading-relaxed">
              Give your business more visibility and grow your clientele. Create your profile in minutes.
            </p>
            {/* <Link href="/become-a-stylist"> */}
                        <Link href="/become-stylist">

              <button className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-5 md:px-8 py-2.5 md:py-4 rounded-xl font-semibold text-sm md:text-lg hover:shadow-lg hover:shadow-purple-200 transition-all duration-300 hover:scale-105">
                Create Your Profile
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}