import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Calendar, Clock, MapPin, User, AlertTriangle, CheckCircle, CreditCard, Wallet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function CancelAppointment() {
  const [, setLocation] = useLocation();
  const { appointmentId } = useParams();
  const [cancelReason, setCancelReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRefundOptions, setShowRefundOptions] = useState(false);
  const [refundMethod, setRefundMethod] = useState("");
  const [showRefundConfirmation, setShowRefundConfirmation] = useState(false);

  // Mock appointments data - same as in MyAppointments
  const mockAppointments = [
    {
      id: 1,
      stylist: {
        name: "Dianne R.",
        avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&h=150&fit=crop&crop=face",
        rating: 4.8,
        business: "Hair Stylist"
      },
      service: "Hair Cut & Styling",
      date: "2025-06-19",
      time: "14:00",
      price: 85,
      location: {
        address: "123 Main St",
        city: "Brooklyn, NY", 
        distance: "0.8 km away"
      },
      status: 'upcoming',
      cancellationPolicy: "Free cancellation up to 24 hours before appointment"
    },
    {
      id: 2,
      stylist: {
        name: "Jessica M.",
        avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
        rating: 4.9,
        business: "Nail Artist"
      },
      service: "Gel Manicure",
      date: "2025-06-18",
      time: "10:30",
      price: 45,
      location: {
        address: "456 Beauty Ave",
        city: "Manhattan, NY",
        distance: "1.5 km away"
      },
      status: 'upcoming',
      cancellationPolicy: "Free cancellation up to 24 hours before appointment"
    }
  ];

  const appointment = mockAppointments.find(apt => apt.id === parseInt(appointmentId || '1'));

  if (!appointment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Appointment not found</h2>
          <Button onClick={() => setLocation("/my-appointments")}>
            Return to My Appointments
          </Button>
        </div>
      </div>
    );
  }

  const cancelReasons = [
    "Schedule conflict",
    "Personal emergency", 
    "Found another professional",
    "Service no longer needed",
    "Professional unavailable",
    "Other"
  ];

  const handleCancel = async () => {
    if (!cancelReason || (cancelReason === "Other" && !customReason.trim())) {
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsSubmitting(false);
    setShowRefundOptions(true);
  };

  const handleRefundSelection = async () => {
    if (!refundMethod) return;
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setShowRefundOptions(false);
    setShowRefundConfirmation(true);
  };

  return (
    <div className="min-h-screen bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 relative">
        {/* Close button */}
        <button 
          onClick={() => window.history.back()}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-5 w-5 text-gray-600" />
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Cancel Appointment</h2>
        </div>

        {/* Cancellation Policy */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-yellow-800 mb-1">Cancellation Policy</h3>
          <p className="text-sm text-yellow-700">
            {appointment.cancellationPolicy}
          </p>
        </div>

        {/* Simple appointment info */}
        <div className="space-y-3 mb-6">
          <div className="flex justify-between">
            <span className="text-gray-600">Service:</span>
            <span className="font-medium text-gray-900">{appointment.service}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Date & Time:</span>
            <span className="font-medium text-gray-900">{appointment.date} • {appointment.time}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Amount Paid:</span>
            <span className="font-medium text-pink-600">${appointment.price}</span>
          </div>
        </div>

        {/* Reason for Cancellation */}
        <div className="mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Reason for Cancellation</h3>
          <RadioGroup value={cancelReason} onValueChange={setCancelReason} className="space-y-2">
            {cancelReasons.map((reason) => (
              <div key={reason} className="flex items-center space-x-2">
                <RadioGroupItem value={reason} id={reason} />
                <Label htmlFor={reason} className="text-sm text-gray-700">{reason}</Label>
              </div>
            ))}
          </RadioGroup>

          {cancelReason === "Other" && (
            <div className="mt-3">
              <Textarea
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Please specify..."
                className="text-sm"
                rows={2}
              />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Button 
            variant="outline"
            onClick={() => setLocation("/my-appointments")}
            className="flex-1 text-sm"
          >
            Keep
          </Button>
          <Button 
            onClick={handleCancel}
            disabled={!cancelReason || isSubmitting}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white text-sm"
          >
            {isSubmitting ? "Cancelling..." : "Cancel"}
          </Button>
        </div>
      </div>

      {/* Refund Options Modal */}
      {showRefundOptions && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="text-center mb-6">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Your appointment has been cancelled
              </h3>
              <p className="text-gray-600 text-sm">
                Where do you want your refund?
              </p>
            </div>

            <div className="space-y-3 mb-6">
              <RadioGroup value={refundMethod} onValueChange={setRefundMethod}>
                <div className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="wallet" id="wallet" />
                    <Wallet className="h-5 w-5 text-pink-600" />
                    <div className="flex-1">
                      <Label htmlFor="wallet" className="font-medium text-gray-900 cursor-pointer">
                        TressMee Wallet Balance
                      </Label>
                      <p className="text-sm text-gray-500">
                        Instant refund • Use for future bookings
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="original" id="original" />
                    <CreditCard className="h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <Label htmlFor="original" className="font-medium text-gray-900 cursor-pointer">
                        Original payment method
                      </Label>
                      <p className="text-sm text-gray-500">
                        Refund to your bank account • 3-5 business days
                      </p>
                    </div>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div className="flex space-x-3">
              <Button 
                variant="outline" 
                onClick={() => setShowRefundOptions(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleRefundSelection}
                disabled={!refundMethod || isSubmitting}
                className="flex-1 bg-pink-600 hover:bg-pink-700"
              >
                {isSubmitting ? "Processing..." : "Confirm Refund"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Refund Confirmation Modal */}
      {showRefundConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Refund Processed
              </h3>
              <p className="text-gray-600 text-sm mb-6">
                {refundMethod === "wallet" 
                  ? "Your refund has been added to your TressMee wallet balance instantly."
                  : "Your refund will be processed to your original payment method within 3-5 business days."
                }
              </p>
              <Button 
                onClick={() => setLocation("/my-appointments")}
                className="w-full bg-pink-600 hover:bg-pink-700"
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}