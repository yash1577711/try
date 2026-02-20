import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Mail, Calendar, Bell, MessageSquare, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface EmailPreference {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  icon: React.ReactNode;
}

export default function EmailPreferences() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [preferences, setPreferences] = useState<EmailPreference[]>([
    {
      id: "booking_confirmations",
      title: "Booking Confirmations",
      description: "Receive emails when appointments are booked, rescheduled, or cancelled",
      enabled: true,
      icon: <Calendar className="h-5 w-5 text-blue-600" />
    },
    {
      id: "booking_reminders",
      title: "Appointment Reminders",
      description: "Get reminded about upcoming appointments 24 hours in advance",
      enabled: true,
      icon: <Bell className="h-5 w-5 text-green-600" />
    },
    {
      id: "payment_updates",
      title: "Payment Notifications",
      description: "Updates about payments, receipts, and billing information",
      enabled: true,
      icon: <Mail className="h-5 w-5 text-purple-600" />
    },
    {
      id: "new_messages",
      title: "New Messages",
      description: "Notifications when professionals send you messages",
      enabled: true,
      icon: <MessageSquare className="h-5 w-5 text-orange-600" />
    },
    {
      id: "promotional",
      title: "Promotions & Offers",
      description: "Special deals, discounts, and promotional content from TressMee",
      enabled: false,
      icon: <Heart className="h-5 w-5 text-pink-600" />
    }
  ]);

  const handleToggle = (id: string) => {
    setPreferences(prev => 
      prev.map(pref => 
        pref.id === id ? { ...pref, enabled: !pref.enabled } : pref
      )
    );
  };

  const handleSave = async () => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Settings Saved",
        description: "Your email preferences have been updated successfully",
      });
    }, 1000);
  };

  const enabledCount = preferences.filter(p => p.enabled).length;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => window.history.back()}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          <span className="text-base font-medium">Back</span>
        </button>
      </div>

      <Card className="max-w-md mx-auto">
        <CardHeader>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Mail className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-xl">Email Preferences</CardTitle>
              <CardDescription>
                Choose which emails you'd like to receive
              </CardDescription>
            </div>
          </div>
          
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>{enabledCount}</strong> of {preferences.length} email types enabled
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Essential Emails Section */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Essential Emails</h3>
            <p className="text-xs text-gray-600 mb-4">
              These emails are important for your account security and booking management
            </p>
            
            <div className="space-y-4">
              {preferences.slice(0, 4).map((preference) => (
                <div key={preference.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-start space-x-3 flex-1">
                    {preference.icon}
                    <div className="flex-1">
                      <Label htmlFor={preference.id} className="text-sm font-medium text-gray-900 cursor-pointer">
                        {preference.title}
                      </Label>
                      <p className="text-xs text-gray-600 mt-1">
                        {preference.description}
                      </p>
                    </div>
                  </div>
                  <Switch
                    id={preference.id}
                    checked={preference.enabled}
                    onCheckedChange={() => handleToggle(preference.id)}
                  />
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Marketing Emails Section */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Marketing Emails</h3>
            <p className="text-xs text-gray-600 mb-4">
              Optional promotional content and special offers
            </p>
            
            <div className="space-y-4">
              {preferences.slice(4).map((preference) => (
                <div key={preference.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-start space-x-3 flex-1">
                    {preference.icon}
                    <div className="flex-1">
                      <Label htmlFor={preference.id} className="text-sm font-medium text-gray-900 cursor-pointer">
                        {preference.title}
                      </Label>
                      <p className="text-xs text-gray-600 mt-1">
                        {preference.description}
                      </p>
                    </div>
                  </div>
                  <Switch
                    id={preference.id}
                    checked={preference.enabled}
                    onCheckedChange={() => handleToggle(preference.id)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-4">
            <Button 
              onClick={handleSave}
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Saving...
                </>
              ) : (
                "Save Preferences"
              )}
            </Button>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}