import { useState } from "react";
import { Link } from "wouter";
import { Search, Book, CreditCard, Users, Star, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";

export default function HelpCenterClients() {
  const [searchQuery, setSearchQuery] = useState("");

  const clientCategories = [
    {
      id: "booking-services",
      title: "How to Book Beauty Services",
      description: "Find and book your perfect beauty professional in just a few clicks.",
      icon: Book,
      image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&h=200&fit=crop&crop=center",
      guides: []
    },
    {
      id: "payment-methods",
      title: "Payment Methods & Billing",
      description: "Understand payment options, deposits, and how billing works on TressMee.",
      icon: CreditCard,
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=200&fit=crop&crop=center",
      guides: []
    },
    {
      id: "appointments",
      title: "Managing Your Appointments",
      description: "View, reschedule, or cancel your bookings and communicate with your stylist.",
      icon: Users,
      image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&h=200&fit=crop&crop=center",
      guides: []
    },
    {
      id: "reviews-favorites",
      title: "Reviews & Favorites",
      description: "Leave reviews for professionals and save your favorites for future bookings.",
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
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Help Center - For Clients</h1>
          <p className="text-lg opacity-90 mb-8">
            Get help with booking, payments, and managing your appointments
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
            <div className="px-4 py-2 text-sm bg-pink-600 text-white rounded-md">
              For Clients
            </div>
            <Link href="/help-center-professionals" className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 rounded-md transition-colors">
              For Professionals
            </Link>
          </div>
        </div>

        {/* Client Help Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-4">
          {clientCategories.map((category) => {
            const IconComponent = category.icon;
            return (
              <div key={category.id} className="group">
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