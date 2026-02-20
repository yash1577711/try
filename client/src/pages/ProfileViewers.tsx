import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, MessageCircle, Clock, MapPin, Star, Send, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useProfessionalPlan } from "@/hooks/useProfessionalPlan";
import FeatureLock from "@/components/FeatureLock";
import profileVisitApi from "@/api/profileVisitApi";
import ChatButton from "@/components/ChatButton";

interface ProfileViewer {
  id: string;
  visitorId: string;
  name: string;
  avatar: string;
  lastVisited: string;
  lastVisitedAt: string;
}

export default function ProfileViewers() {
  const { isPro, isLoading: isPlanLoading } = useProfessionalPlan();
  const [, setLocation] = useLocation();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [messageText, setMessageText] = useState("");
  const [selectedViewer, setSelectedViewer] = useState<ProfileViewer | null>(null);
  const [viewers, setViewers] = useState<ProfileViewer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPlanLoading && !isPro) {
      // Optionally redirect or just show lock screen
      // setLocation('/subscription-selection');
    }
  }, [isPro, isPlanLoading, setLocation]);

  // Fetch profile visitors
  useEffect(() => {
    const fetchVisitors = async () => {
      if (!isPro || isPlanLoading) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const response = await profileVisitApi.getVisitors();
        setViewers(response.data.data.visitors || []);
      } catch (err: any) {
        console.error('Failed to fetch profile visitors:', err);
        setError(err.response?.data?.message || 'Failed to load profile visitors');
        setViewers([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVisitors();
  }, [isPro, isPlanLoading]);

  const filteredViewers = viewers; // Remove filter logic for now since we don't have booked status

  const handleMessageViewer = (viewer: ProfileViewer) => {
    setSelectedViewer(viewer);
  };

  const sendMessage = () => {
    if (messageText.trim() && selectedViewer) {
      // Navigate to chat with the viewer
      setLocation(`/chat`);
      setMessageText("");
      setSelectedViewer(null);
    }
  };

  if (isPlanLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-pink-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isPro) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <FeatureLock 
            featureName="Profile Visitors"
            description="See who viewed your profile and contact potential clients. Upgrade to Pro to unlock this feature."
            className="rounded-xl"
            showOverlay={false}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
            <Link href="/pro-dashboard">
              <Button variant="ghost" size="sm" className="p-2 mt-1">
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
            </Link>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl font-semibold text-gray-900 mb-1">Profile Viewers</h1>
              <p className="text-xs sm:text-sm text-gray-600 mb-3">{viewers.length} {viewers.length === 1 ? 'person' : 'people'} viewed your profile</p>
              
              {/* Mobile-optimized insights */}
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex flex-col sm:flex-row sm:gap-6">
                    <div className="mb-1 sm:mb-0">
                      <span className="font-medium text-gray-900">Most viewed:</span> Silk Press
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Top location:</span> Downtown Montreal
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile-optimized Filters */}
          <div className="flex justify-center sm:justify-start">
            <div className="flex gap-1 sm:gap-2 w-full max-w-xs sm:max-w-none">
              <Button
                variant={selectedFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("all")}
                className={`flex-1 sm:flex-none text-xs sm:text-sm ${selectedFilter === "all" ? "bg-gradient-to-r from-pink-500 to-purple-600" : ""}`}
              >
                All
              </Button>
              <Button
                variant={selectedFilter === "booked" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("booked")}
                className={`flex-1 sm:flex-none text-xs sm:text-sm ${selectedFilter === "booked" ? "bg-gradient-to-r from-pink-500 to-purple-600" : ""}`}
              >
                Booked
              </Button>
              <Button
                variant={selectedFilter === "new" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedFilter("new")}
                className={`flex-1 sm:flex-none text-xs sm:text-sm ${selectedFilter === "new" ? "bg-gradient-to-r from-pink-500 to-purple-600" : ""}`}
              >
                New
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Viewers List */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {error ? (
          <div className="text-center py-8 sm:py-12">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <MessageCircle className="w-6 h-6 sm:w-8 sm:h-8 text-red-400" />
            </div>
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">Error loading viewers</h3>
            <p className="text-sm text-gray-600">{error}</p>
          </div>
        ) : filteredViewers.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <MessageCircle className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
            </div>
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No viewers yet</h3>
            <p className="text-sm text-gray-600">When people view your profile, they'll appear here</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {filteredViewers.map((viewer) => (
              <Card key={viewer.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 sm:p-6">
                  {/* Mobile: Stack layout, Desktop: Side by side */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    {/* User Info Section */}
                    <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                      {/* Avatar with online status */}
                      <div className="relative flex-shrink-0">
                        {viewer.avatar ? (
                          <img
                            src={viewer.avatar}
                            alt={viewer.name}
                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-200 flex items-center justify-center text-lg sm:text-xl">
                            👤
                          </div>
                        )}
                        {viewer.isOnline && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>

                      {/* Viewer Info */}
                      <div className="flex-1 min-w-0">
                        {/* Name */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{viewer.name}</h3>
                        </div>

                        {/* Last Visit Time */}
                        <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-600 mb-3">
                          <Clock className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                          <span>{viewer.lastVisited}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Button - Full width on mobile */}
                    <div className="sm:ml-4 sm:flex-shrink-0">
                      <ChatButton
                        recipientId={viewer.visitorId}
                        recipientName={viewer.name}
                        variant="primary"
                        size="sm"
                        className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white text-sm"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}