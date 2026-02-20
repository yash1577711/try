import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, Clock, MapPin, X, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Booking, Class } from "@shared/schema";

type BookingWithClass = Booking & { class: Class };

export default function Bookings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: bookings = [], isLoading } = useQuery<BookingWithClass[]>({
    queryKey: ['/api/bookings'],
  });

  const cancelBooking = useMutation({
    mutationFn: async (bookingId: number) => {
      const response = await apiRequest('DELETE', `/api/bookings/${bookingId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/classes'] });
      toast({
        title: "Booking cancelled",
        description: "Your booking has been successfully cancelled",
      });
    },
  });

  const handleCancelBooking = async (bookingId: number) => {
    if (confirm("Are you sure you want to cancel this booking?")) {
      try {
        await cancelBooking.mutateAsync(bookingId);
      } catch (error) {
        toast({
          title: "Cancellation failed",
          description: "Please try again later",
          variant: "destructive",
        });
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-available" />;
      case 'waitlist':
        return <AlertCircle className="h-5 w-5 text-warning" />;
      case 'cancelled':
        return <X className="h-5 w-5 text-unavailable" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmed';
      case 'waitlist':
        return 'Waitlisted';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-available';
      case 'waitlist':
        return 'text-warning';
      case 'cancelled':
        return 'text-unavailable';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-white px-4 py-6 border-b border-gray-200">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <Calendar className="h-6 w-6 text-primary" />
            <span>My Bookings</span>
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your class reservations
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6">
        <div className="max-w-md mx-auto">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 animate-pulse">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded mb-2 w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded mb-2 w-1/2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">No bookings yet</h3>
              <p className="text-gray-600 mb-6">
                Book your first class to see it here
              </p>
              <Button 
                onClick={() => window.location.href = "/"}
                className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90"
              >
                Browse Classes
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
                </h2>
              </div>

              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(booking.status)}
                          <span className={cn(
                            "text-sm font-medium",
                            getStatusColor(booking.status)
                          )}>
                            {getStatusText(booking.status)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          Booked {new Date(booking.bookedAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-start space-x-4">
                        <img 
                          src={booking.class.image} 
                          alt={booking.class.title}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">
                            {booking.class.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            with {booking.class.instructor}
                          </p>
                          
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Calendar className="h-3 w-3" />
                              <span>{formatDate(booking.class.schedule[0])}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Clock className="h-3 w-3" />
                              <span>{formatTime(booking.class.schedule[0])}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <MapPin className="h-3 w-3" />
                              <span>{booking.class.address}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                        <div className="text-lg font-bold text-gray-900">
                          ${booking.class.price}
                        </div>
                        
                        {booking.status === 'confirmed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelBooking(booking.id)}
                            disabled={cancelBooking.isPending}
                            className="text-unavailable border-unavailable hover:bg-unavailable/5"
                          >
                            {cancelBooking.isPending ? "Cancelling..." : "Cancel"}
                          </Button>
                        )}
                        
                        {booking.status === 'waitlist' && (
                          <span className="text-sm text-warning font-medium">
                            You'll be notified if a spot opens up
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
