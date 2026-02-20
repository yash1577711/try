import Footer from "@/components/Footer";
import React, { useState } from "react";
import { Link } from "wouter";

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Search: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg></Icon>;
const MessageCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input className={`w-full p-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 transition-colors duration-200 ${className}`} {...props} />
);
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className, ...props }) => (
  <button className={`inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 ${className}`} {...props}>{children}</button>
);
// --- END INLINE UI COMPONENTS ---

// FIX: Define an interface for the category objects to include the optional 'link' property.
interface HelpCategory {
    id: string;
    title: string;
    description: string;
    image: string;
    link?: string;
}

const clientCategories: HelpCategory[] = [
    { id: "getting-started", title: "How to Book", description: "Find and book your perfect beauty professional in just a few clicks.", image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&h=200&fit=crop&crop=center" },
    { id: "platform-fees", title: "Payment & Billing", description: "Understand payment options, deposits, and how billing works.", image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=200&fit=crop&crop=center" },
    { id: "managing-bookings", title: "Manage Appointments", description: "View, reschedule, or cancel your bookings with your stylist.", image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=400&h=200&fit=crop&crop=center" },
    { id: "review-management", title: "Reviews & Ratings", description: "Learn how to leave reviews and rate your beauty professionals.", image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=200&fit=crop&crop=center" },
    { id: "account-settings", link: "/account/settings", title: "Account Settings", description: "Update your profile, password, and notification preferences.", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=200&fit=crop&crop=center" },
    { id: "safety-trust", link: "/privacy", title: "Safety & Trust", description: "Learn about our policies for a safe and secure experience.", image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&h=200&fit=crop&crop=center" },
];

const professionalCategories: HelpCategory[] = [
    { id: "getting-started", title: "Joining as a Pro", description: "Setting up your profile is easy—choose your categories and start accepting bookings.", image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=200&fit=crop&crop=center" },
    { id: "free-plan", title: "Free Plan Features", description: "Everything you need to start your beauty business on TressMee.", image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=200&fit=crop&crop=center" },
    { id: "pro-plan", title: "Pro Plan Benefits", description: "Unlock advanced features for growth—enhanced visibility and 0% commission.", image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=200&fit=crop&crop=center" },
    { id: "stripe-payouts", title: "Payments & Earnings", description: "Set up payouts, understand commission, and track your earnings.", image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=200&fit=crop&crop=center" },
    { id: "managing-bookings", title: "Managing Your Calendar", description: "Sync your external calendar and manage your availability seamlessly.", image: "https://images.unsplash.com/photo-1636572481954-a21a81347b91?w=400&h=200&fit=crop&crop=center" },
    { id: "review-management", title: "Managing Reviews", description: "Tips for creating a stunning profile that attracts more clients.", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=200&fit=crop&crop=center" },
];

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Clients");

  const categories = selectedCategory === "Clients" ? clientCategories : professionalCategories;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-hero-bg relative">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">How can we help?</h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Find answers, articles, and guides to help you make the most of TressMee.
          </p>
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search for answers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 py-3 bg-white text-gray-900 border-gray-300 shadow-lg !rounded-full"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Navigation Tabs */}
        <div className="mb-10 flex justify-center">
          <div className="flex bg-white rounded-full p-1.5 shadow-md border">
            <button
              onClick={() => setSelectedCategory("Clients")}
              className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${selectedCategory === "Clients" ? "bg-brand-pink text-white" : "text-gray-600 hover:text-gray-900"}`}>
              For Clients
            </button>
            <button
              onClick={() => setSelectedCategory("Professionals")}
              className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${selectedCategory === "Professionals" ? "bg-brand-pink text-white" : "text-gray-600 hover:text-gray-900"}`}>
              For Professionals
            </button>
          </div>
        </div>

        {/* Help Topic Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <Link key={category.id} to={category.link || `/help/guides/${category.id}`} className="group block">
              <div className="bg-white rounded-xl border border-gray-200 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer overflow-hidden h-full flex flex-col">
                <div className="h-40 overflow-hidden">
                  <img src={category.image} alt={category.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-brand-pink transition-colors">{category.title}</h3>
                  <p className="text-sm text-gray-600 flex-grow">{category.description}</p>
                  <span className="text-sm font-semibold text-brand-pink mt-4 inline-block">Read more →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Contact Support CTA */}
        <div className="mt-20 bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-10 text-center">
          <MessageCircle className="w-12 h-12 text-brand-pink mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Still need help?</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Our support team is available to assist you. Get in touch and we'll be happy to help.
          </p>
          <Link to="/contact">
            <Button className="bg-brand-button text-white px-8 py-3 text-base shadow-lg hover:opacity-90">
              Contact Support
            </Button>
          </Link>
        </div>
      </div>
      <Footer/>
    </div>
  );
}