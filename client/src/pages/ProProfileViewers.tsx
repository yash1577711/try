import { useState } from "react";
import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowLeft, Eye, MessageCircle, MapPin, Star, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProProfileViewers() {
  const [filter, setFilter] = useState("all");

  const viewers = [
    {
      id: 1,
      name: "Emma Wilson",
      location: "Toronto, ON",
      viewedAt: "2 hours ago",
      rating: 4.9,
      profileImage: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      isNew: true,
      messagesSent: 2
    },
    {
      id: 2,
      name: "Sarah Johnson",
      location: "Mississauga, ON",
      viewedAt: "5 hours ago",
      rating: 4.8,
      profileImage: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
      isNew: false,
      messagesSent: 0
    },
    {
      id: 3,
      name: "Maya Patel",
      location: "Markham, ON",
      viewedAt: "1 day ago",
      rating: 5.0,
      profileImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
      isNew: true,
      messagesSent: 1
    },
    {
      id: 4,
      name: "Olivia Chen",
      location: "Richmond Hill, ON",
      viewedAt: "2 days ago",
      rating: 4.7,
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      isNew: false,
      messagesSent: 3
    },
    {
      id: 5,
      name: "Jessica Brown",
      location: "Brampton, ON",
      viewedAt: "3 days ago",
      rating: 4.9,
      profileImage: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=150&h=150&fit=crop&crop=face",
      isNew: false,
      messagesSent: 0
    }
  ];

  const filteredViewers = viewers.filter(viewer => {
    if (filter === "new") return viewer.isNew;
    if (filter === "messaged") return viewer.messagesSent > 0;
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50/30 to-purple-50/30">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
          
          <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-6 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
              <Eye className="w-8 h-8" />
              <h1 className="text-2xl font-semibold">Profile Viewers</h1>
            </div>
            <p className="text-pink-100">See who's been checking out your profile and reach out to potential clients</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900">342</p>
              <p className="text-gray-600">Total Views</p>
              <p className="text-sm text-green-600 font-medium">+18% vs last week</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900">127</p>
              <p className="text-gray-600">Unique Visitors</p>
              <p className="text-sm text-blue-600 font-medium">+12% vs last week</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-900">23%</p>
              <p className="text-gray-600">Message Rate</p>
              <p className="text-sm text-purple-600 font-medium">+5% vs last week</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setFilter("all")}
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              className={filter === "all" ? "bg-pink-600 hover:bg-pink-700" : ""}
            >
              All Viewers ({viewers.length})
            </Button>
            <Button
              onClick={() => setFilter("new")}
              variant={filter === "new" ? "default" : "outline"}
              size="sm"
              className={filter === "new" ? "bg-pink-600 hover:bg-pink-700" : ""}
            >
              New Visitors ({viewers.filter(v => v.isNew).length})
            </Button>
            <Button
              onClick={() => setFilter("messaged")}
              variant={filter === "messaged" ? "default" : "outline"}
              size="sm"
              className={filter === "messaged" ? "bg-pink-600 hover:bg-pink-700" : ""}
            >
              Messaged You ({viewers.filter(v => v.messagesSent > 0).length})
            </Button>
          </div>
        </div>

        {/* Viewers List */}
        <div className="space-y-4">
          {filteredViewers.map((viewer) => (
            <div key={viewer.id} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img
                      src={viewer.profileImage}
                      alt={viewer.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    {viewer.isNew && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-xs text-white font-bold">N</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{viewer.name}</h3>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">{viewer.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {viewer.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Viewed {viewer.viewedAt}
                      </div>
                      {viewer.messagesSent > 0 && (
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          {viewer.messagesSent} message{viewer.messagesSent > 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="border-pink-200 text-pink-600 hover:bg-pink-50">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                  <Button size="sm" className="bg-pink-600 hover:bg-pink-700">
                    View Profile
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredViewers.length === 0 && (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <Eye className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No viewers found</h3>
            <p className="text-gray-600">Try adjusting your filters or check back later for new profile viewers.</p>
          </div>
        )}

        {/* Tips */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 mt-8">
          <h3 className="font-semibold text-gray-900 mb-4">💡 Tips to Get More Profile Views</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• Update your portfolio regularly with new work</li>
            <li>• Respond quickly to messages to improve your response rate</li>
            <li>• Add detailed service descriptions and competitive pricing</li>
            <li>• Ask satisfied clients to leave reviews</li>
            <li>• Share your TressMee profile on social media</li>
          </ul>
        </div>
      </div>

      <Footer />
    </div>
  );
}