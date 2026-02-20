import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Calendar, Clock, MapPin, User, CheckCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function RescheduleAppointment() {
  const [, setLocation] = useLocation();
  const { appointmentId } = useParams();
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Mock appointments data - same as in MyAppointments
  const mockAppointments = [
    {
      id: 1,
      stylist: {
        name: "Dianne R.",
        avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&h=150&fit=crop&crop=face",
        rating: 4.8,
        business: "Hair Stylist",
        availableHours: {
          // Horaires disponibles de Dianne R.
          monday: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
          tuesday: ["09:00", "09:30", "10:00", "10:30", "13:30", "14:00", "14:30", "15:00"],
          wednesday: ["10:00", "11:00", "12:00", "15:00", "16:00", "17:00"],
          thursday: ["09:00", "09:30", "10:00", "11:00", "13:00", "14:00", "15:00"],
          friday: ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00"],
          saturday: ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"],
          sunday: ["11:00", "12:00", "13:00", "14:00", "15:00"]
        } as Record<string, string[]>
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
      status: 'upcoming'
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
      status: 'upcoming'
    }
  ];

  const appointment = mockAppointments.find(apt => apt.id === parseInt(appointmentId || '1'));

  if (!appointment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Appointment not found</h2>
          <Button onClick={() => setLocation("/appointments")}>
            Return to My Appointments
          </Button>
        </div>
      </div>
    );
  }

  // Generate next 7 days for date selection
  const generateDates = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  // Get available time slots based on selected date and professional's schedule
  const getAvailableTimeSlots = (selectedDate: string): string[] => {
    if (!appointment || !selectedDate || !appointment.stylist.availableHours) return [];
    
    // Parse the date string to avoid timezone issues
    const [year, month, day] = selectedDate.split('-').map(Number);
    const date = new Date(year, month - 1, day); // month is 0-based
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[date.getDay()];
    
    return appointment.stylist.availableHours[dayName] || [];
  };

  const timeSlots = getAvailableTimeSlots(selectedDate);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatDateValue = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const handleReschedule = async () => {
    if (!selectedDate || !selectedTime) return;
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setShowConfirmation(true);
  };

  const dates = generateDates();

  return (
    <div className="min-h-screen bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button 
          onClick={() => window.history.back()}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-5 w-5 text-gray-600" />
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Reschedule Appointment</h2>
        </div>

        {/* Current appointment info */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Current Appointment</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Service:</span>
              <span className="font-medium text-gray-900">{appointment.service}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Professional:</span>
              <span className="font-medium text-gray-900">{appointment.stylist.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Current Date:</span>
              <span className="font-medium text-gray-900">{appointment.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Current Time:</span>
              <span className="font-medium text-gray-900">{appointment.time}</span>
            </div>
          </div>
        </div>

        {/* Date Selection */}
        <div className="mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Select New Date</h3>
          <div className="grid grid-cols-2 gap-2">
            {dates.map((date) => (
              <button
                key={formatDateValue(date)}
                onClick={() => setSelectedDate(formatDateValue(date))}
                className={`p-3 rounded-lg border text-sm transition-colors ${
                  selectedDate === formatDateValue(date)
                    ? 'bg-pink-600 text-white border-pink-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {formatDate(date)}
              </button>
            ))}
          </div>
        </div>

        {/* Time Selection */}
        {selectedDate && (
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Available Times for {appointment.stylist.name}</h3>
            {timeSlots.length > 0 ? (
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {timeSlots.map((time: string) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`p-2 rounded-lg border text-sm transition-colors ${
                      selectedTime === time
                        ? 'bg-pink-600 text-white border-pink-600'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500 text-sm">No available times for this date</p>
                <p className="text-gray-400 text-xs mt-1">Please select another date</p>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Button 
            variant="outline"
            onClick={() => setLocation("/appointments")}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleReschedule}
            disabled={!selectedDate || !selectedTime || isSubmitting}
            className="flex-1 bg-pink-600 hover:bg-pink-700"
          >
            {isSubmitting ? "Rescheduling..." : "Reschedule"}
          </Button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Appointment Rescheduled
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Your appointment has been successfully rescheduled to:
              </p>
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">New Date:</span>
                    <span className="font-medium text-gray-900">{selectedDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">New Time:</span>
                    <span className="font-medium text-gray-900">{selectedTime}</span>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => setLocation("/appointments")}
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