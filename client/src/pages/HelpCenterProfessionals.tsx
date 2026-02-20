import { useState } from "react";
import { Link } from "wouter";
import { Search, Book, CreditCard, Users, Star, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";

export default function HelpCenterProfessionals() {
  const [searchQuery, setSearchQuery] = useState("");

  const professionalCategories = [
    {
      id: "free-plan",
      title: "What's included in the free plan?",
      description: "Everything you need to start your beauty business on TressMee - from Google visibility to client management.",
      icon: Star,
      image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=200&fit=crop&crop=center",
      guides: []
    },
    {
      id: "pro-plan",
      title: "What do I get with the Pro plan?",
      description: "Advanced features for professional growth - enhanced visibility, detailed analytics, and 0% commission.",
      icon: Star,
      image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=200&fit=crop&crop=center",
      guides: []
    },
    {
      id: "getting-started",
      title: "How to join TressMee as a pro",
      description: "Setting up your profile is super easy with TressMee - choose your categories and start accepting bookings.",
      icon: Book,
      image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=200&fit=crop&crop=center",
      guides: [
        { title: "What's included in the free plan?", slug: "/help/free-plan", featured: true },
        { title: "What do I get with the Pro plan?", slug: "/help/pro-plan", featured: true }
      ]
    },
    {
      id: "payout-setup",
      title: "Set Up Your Payout Account",
      description: "Connect with Stripe to receive payments from your bookings - setup takes just a few minutes.",
      icon: CreditCard,
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=200&fit=crop&crop=center",
      guides: []
    },
    {
      id: "bookings",
      title: "Manage Booking and Cancellation",
      description: "Manage appointments, communicate with clients, and grow your customer base effectively.",
      icon: Users,
      image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&h=200&fit=crop&crop=center",
      guides: [
        { title: "Managing Bookings & Cancellations", slug: "/help/managing-bookings", featured: true },
        { title: "Cancellation & No-Show Policy", slug: "/cancellation-policy", featured: true }
      ]
    },
    {
      id: "deposits",
      title: "Understanding Deposits on TressMee",
      description: "Learn how deposits work for different plan types and payment methods on TressMee.",
      icon: CreditCard,
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=200&fit=crop&crop=center",
      guides: []
    },
    {
      id: "business",
      title: "Growing Your Business",
      description: "Use reviews, social media, and referrals to attract more clients and increase bookings.",
      icon: Star,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=200&fit=crop&crop=center",
      guides: []
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Help Center - For Beauty Professionals</h1>
          <p className="text-lg opacity-90 mb-8">
            Everything you need to grow your beauty business on TressMee
          </p>
          
          {/* Search */}
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-3 bg-white text-gray-900 border-0"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Navigation */}
        <div className="mb-8 flex justify-center">
          <div className="flex bg-white rounded-lg p-1 shadow-sm border">
            <Link href="/help-center-clients" className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 rounded-md transition-colors">
              For Clients
            </Link>
            <div className="px-4 py-2 text-sm bg-pink-600 text-white rounded-md">
              For Professionals
            </div>
          </div>
        </div>

        {/* Professional Help Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-4">
          {professionalCategories.map((category) => {
            const IconComponent = category.icon;
            return (
              <div key={category.id} className="group">
                {/* Category Card */}
                {category.id === "free-plan" ? (
                  <Link href="/help/free-plan">
                    <div className="bg-white rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden">
                      <div className="md:block flex">
                        <div className="relative md:h-32 h-20 w-24 md:w-full flex-shrink-0 overflow-hidden md:rounded-t-lg rounded-l-lg md:rounded-l-none">
                          <img 
                            src={category.image} 
                            alt={category.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 md:p-3 flex-1">
                          <h3 className="font-medium text-gray-900 text-base md:text-sm mb-2 leading-tight">{category.title}</h3>
                          <p className="text-xs md:text-xs text-gray-600 leading-tight">{category.description}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : category.id === "pro-plan" ? (
                  <Link href="/help/pro-plan">
                    <div className="bg-white rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden">
                      <div className="md:block flex">
                        <div className="relative md:h-32 h-20 w-24 md:w-full flex-shrink-0 overflow-hidden md:rounded-t-lg rounded-l-lg md:rounded-l-none">
                          <img 
                            src={category.image} 
                            alt={category.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 md:p-3 flex-1">
                          <h3 className="font-medium text-gray-900 text-base md:text-sm mb-2 leading-tight">{category.title}</h3>
                          <p className="text-xs md:text-xs text-gray-600 leading-tight">{category.description}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : category.id === "getting-started" ? (
                  <Link href="/help/getting-started-guide">
                    <div className="bg-white rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden">
                      <div className="md:block flex">
                        <div className="relative md:h-32 h-20 w-24 md:w-full flex-shrink-0 overflow-hidden md:rounded-t-lg rounded-l-lg md:rounded-l-none">
                          <img 
                            src={category.image} 
                            alt={category.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 md:p-3 flex-1">
                          <h3 className="font-medium text-gray-900 text-base md:text-sm mb-2 leading-tight">{category.title}</h3>
                          <p className="text-xs md:text-xs text-gray-600 mb-3 leading-tight">{category.description}</p>
                          
                          {category.guides.length > 0 && (
                            <div className="space-y-1">
                              {category.guides.map((guide, index) => (
                                <Link
                                  key={index}
                                  href={guide.slug}
                                  className="block text-sm md:text-xs text-purple-600 hover:text-purple-800 transition-colors leading-tight font-medium"
                                >
                                  {guide.title}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : category.id === "payout-setup" ? (
                  <Link href="/help/stripe-payout-setup">
                    <div className="bg-white rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden">
                      <div className="md:block flex">
                        <div className="relative md:h-32 h-20 w-24 md:w-full flex-shrink-0 overflow-hidden md:rounded-t-lg rounded-l-lg md:rounded-l-none">
                          <img 
                            src={category.image} 
                            alt={category.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 md:p-3 flex-1">
                          <h3 className="font-medium text-gray-900 text-base md:text-sm mb-2 leading-tight">{category.title}</h3>
                          <p className="text-xs md:text-xs text-gray-600 leading-tight">{category.description}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : category.id === "bookings" ? (
                  <Link href="/help/managing-bookings">
                    <div className="bg-white rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden">
                      <div className="md:block flex">
                        <div className="relative md:h-32 h-20 w-24 md:w-full flex-shrink-0 overflow-hidden md:rounded-t-lg rounded-l-lg md:rounded-l-none">
                          <img 
                            src={category.image} 
                            alt={category.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 md:p-3 flex-1">
                          <h3 className="font-medium text-gray-900 text-base md:text-sm mb-2 leading-tight">{category.title}</h3>
                          <p className="text-xs md:text-xs text-gray-600 mb-3 leading-tight">{category.description}</p>
                          
                          {category.guides.length > 0 && (
                            <div className="space-y-1">
                              {category.guides.map((guide, index) => (
                                <Link
                                  key={index}
                                  href={guide.slug}
                                  className="block text-sm md:text-xs text-purple-600 hover:text-purple-800 transition-colors leading-tight font-medium"
                                >
                                  {guide.title}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : category.id === "deposits" ? (
                  <Link href="/help/deposits">
                    <div className="bg-white rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden">
                      <div className="md:block flex">
                        <div className="relative md:h-32 h-20 w-24 md:w-full flex-shrink-0 overflow-hidden md:rounded-t-lg rounded-l-lg md:rounded-l-none">
                          <img 
                            src={category.image} 
                            alt={category.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 md:p-3 flex-1">
                          <h3 className="font-medium text-gray-900 text-base md:text-sm mb-2 leading-tight">{category.title}</h3>
                          <p className="text-xs md:text-xs text-gray-600 leading-tight">{category.description}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : (
                  <div className="bg-white rounded-lg border hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden">
                    <div className="md:block flex">
                      <div className="relative md:h-32 h-20 w-24 md:w-full flex-shrink-0 overflow-hidden md:rounded-t-lg rounded-l-lg md:rounded-l-none">
                        <img 
                          src={category.image} 
                          alt={category.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 md:p-3 flex-1">
                        <h3 className="font-medium text-gray-900 text-base md:text-sm mb-2 leading-tight">{category.title}</h3>
                        <p className="text-xs md:text-xs text-gray-600 mb-3 leading-tight">{category.description}</p>
                        
                        {category.guides.length > 0 && (
                          <div className="space-y-1">
                            {category.guides.map((guide, index) => (
                              <Link
                                key={index}
                                href={guide.slug}
                                className="block text-sm md:text-xs text-purple-600 hover:text-purple-800 transition-colors leading-tight font-medium"
                              >
                                {guide.title}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contact Support */}
        <div className="mt-12 bg-white rounded-xl p-8 border text-center">
          <MessageCircle className="w-12 h-12 text-purple-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Still need help?</h3>
          <p className="text-gray-600 mb-6">
            Can't find what you're looking for? Our support team is here to help.
          </p>
          <Link href="/contact">
            <Button className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8">
              Contact Support
            </Button>
          </Link>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}