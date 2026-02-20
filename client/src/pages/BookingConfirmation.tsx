import { Check, Clock, MapPin, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation, useParams } from 'wouter';
import { useEffect, useState } from 'react';
import bookingApi from '@/api/bookingApi';
import { Loader2 } from 'lucide-react';

export default function BookingConfirmation() {
    const [, navigate] = useLocation();
    const params = useParams();
    const bookingId = params.bookingId;

    const [bookingData, setBookingData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!bookingId) {
            setError("No booking ID found.");
            setIsLoading(false);
            return;
        }
        const fetchBookingDetails = async () => {
            try {
                const response = await bookingApi.getCheckoutDetails(bookingId);
                setBookingData(response.data.data);
            } catch (err) {
                setError("Could not load your booking confirmation.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchBookingDetails();
    }, [bookingId]);

    if (isLoading) { 
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin h-10 w-10 sm:h-12 sm:w-12 text-pink-500" />
            </div>
        ); 
    }

    if (error || !bookingData) { 
        return (
            <div className="min-h-screen text-center p-4 sm:p-8 text-red-500 text-sm sm:text-base">
                {error || "Booking not found."}
            </div>
        ); 
    }

    const isHomeService = bookingData?.locationType === 'home';
    const isProfessionalHomeService = bookingData?.locationType === 'professional_home';
    const isSalonService = bookingData?.locationType === 'salon';

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-sm sm:max-w-md md:max-w-lg lg:max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
               
                <div className="flex flex-col items-center mb-6 sm:mb-8">
                    <div className="relative w-12 h-12 mb-6">
                        <div className="absolute inset-0 bg-pink-100 rounded-full blur-2xl opacity-50"></div>
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg transition-transform duration-300 hover:scale-105">
                            <Check className="w-8 h-8 sm:w-8 sm:h-8 text-white" strokeWidth={3} />
                        </div>
                    </div>
                    <div className="text-center w-full">
                        <h1 className="text-gray-900 text-2xl sm:text-3xl md:text-4xl font-bold mb-2">Booked!</h1>
                        <p className="text-gray-600 text-sm sm:text-base mb-2">Your payment was successful and your appointment is confirmed.</p>
                        <p className="text-gray-500 text-xs sm:text-sm">Confirmation #{bookingData.confirmationNumber}</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-md border p-4 sm:p-6 mb-6">
                    <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900">Service Details</h3>
                    <div className="space-y-3 sm:space-y-4 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Service</span>
                            <span className="font-semibold text-right max-w-[60%]">{bookingData.services?.map((s: any) => s.name).join(', ') || 'Service details not available'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Date & Time</span>
                            <span className="font-semibold">{bookingData.date || 'Date not available'} at {bookingData.time || 'Time not available'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Location</span>
                            <span className="font-semibold">
                                {isHomeService ? 'At Your Address' : 
                                 isProfessionalHomeService ? 'At Professional\'s Home' : 
                                 'At Professional\'s Salon'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="bg-pink-50 rounded-xl shadow-sm border border-pink-100 p-4 sm:p-6 mb-6">
                    <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900">
                        {isHomeService ? 'At-Home Service' : 
                         isProfessionalHomeService ? 'At Professional\'s Home' : 
                         'At Professional\'s Salon'}
                    </h3>
                    <div className="space-y-3 sm:space-y-4 text-sm">
                        <div className="flex items-start gap-3 sm:gap-4">
                            <MapPin className="w-5 h-5 text-pink-500 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-900">Service Address</h4>
                                <p className="text-gray-600">
                                    {isHomeService ? (bookingData?.clientAddress || 'Client address not available') : 
                                     isProfessionalHomeService ? (bookingData?.professionalAddress || 'Professional\'s Home Address (Contact for Details)') :
                                     'Professional\'s Salon Address (Contact for Details)'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3 sm:gap-4">
                            <Clock className="w-5 h-5 text-pink-500 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                                <h4 className="font-semibold text-gray-900">Estimated Arrival Time</h4>
                                <p className="text-gray-600">
                                    {isHomeService ? '10-15 minutes from appointment time' : 
                                     isProfessionalHomeService ? 'Please arrive 5-10 minutes early' :
                                     'Please arrive 5-10 minutes early'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-3 sm:space-y-4">
                    <Button 
                        onClick={() => navigate('/my-appointments')} 
                        className="w-full h-11 sm:h-12 text-sm sm:text-base font-semibold bg-pink-500 hover:bg-pink-600 text-white transition-colors duration-200"
                    >
                        View My Appointments
                    </Button>
                    <Button 
                        onClick={() => navigate('/')} 
                        variant="outline" 
                        className="w-full h-11 sm:h-12 text-sm sm:text-base font-semibold border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                    >
                        Back to Home
                    </Button>
                </div>
            </div>
        </div>
    );
}