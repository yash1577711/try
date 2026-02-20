import { ArrowLeft, Calendar, MessageCircle, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import bookingScreenshot from "@assets/image_1751133518221.png";

export default function ManagingBookingsGuide() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600"></div>
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-4xl mx-auto px-4 py-8 md:py-20">
          <div className="flex items-center gap-4 mb-6 md:mb-8">
            <Link href="/help">
              <button className="flex items-center gap-2 text-white/80 hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
                <span className="text-xs md:text-sm font-medium">Back to Help Center</span>
              </button>
            </Link>
          </div>
          
          <div className="text-center text-white">
            <h1 className="text-2xl md:text-5xl font-bold mb-4 md:mb-6 leading-tight px-2">
              Managing Bookings & Cancellations
            </h1>
            <p className="text-sm md:text-xl text-white/90 leading-relaxed max-w-3xl mx-auto px-2">
              Master appointment management with our step-by-step guide to handling booking requests and cancellations.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-16">
        
        {/* Receiving New Booking Requests */}
        <section className="mb-10 md:mb-16">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4 px-2">Receiving New Booking Requests</h2>
            <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-4">Get notified instantly when clients want to book your services</p>
          </div>

          <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-12 shadow-xl border border-gray-100 mb-6 md:mb-8">
            <div className="w-full">
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6 md:mb-8 text-center">When You Receive a New Appointment Request</h3>
              
              <div className="space-y-6 md:space-y-8">
                <div className="flex items-start gap-4 md:gap-6">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm md:text-base font-bold text-white">1</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-2 text-base md:text-lg">SMS Notification</h4>
                    <p className="text-gray-600 text-base md:text-lg leading-relaxed">You'll receive an SMS notification about the new booking request on your registered phone number. This ensures you're immediately aware of new client interest even when you're not actively checking your dashboard.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 md:gap-6">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm md:text-base font-bold text-white">2</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-2 text-base md:text-lg">Visit TressMee Website</h4>
                    <p className="text-gray-600 text-base md:text-lg leading-relaxed">Access your TressMee dashboard to view appointment details, client information, and scheduled times from any device.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 md:gap-6">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-r from-pink-500 to-red-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm md:text-base font-bold text-white">3</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-2 text-base md:text-lg">View Confirmed Appointments</h4>
                    <p className="text-gray-600 text-base md:text-lg leading-relaxed">All bookings are automatically confirmed based on your availability. Keep your availability calendar updated to prevent double bookings. The system intelligently matches client requests with your available time slots, eliminating the need for manual approval and ensuring a seamless booking experience.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </section>

        {/* Cancelling Appointments */}
        <section className="mb-10 md:mb-16">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4 px-2">Cancelling Confirmed Appointments</h2>
            <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-4">Sometimes you need to cancel a confirmed appointment - here's how to do it professionally</p>
          </div>

          <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-12 shadow-xl border border-gray-100 mb-6 md:mb-8">
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6 md:mb-8 text-center">Steps to Cancel an Appointment</h3>
            
            <div className="space-y-4 md:space-y-6">
              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-red-500 to-pink-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">1</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Go to Your Calendar</h4>
                  <p className="text-gray-600 text-sm md:text-base">Navigate to your professional calendar and locate the confirmed appointment.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">2</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Contact the Client</h4>
                  <p className="text-gray-600 text-sm md:text-base">Use the "Message" button to inform the client about the cancellation and explain the reason.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">3</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Cancel the Appointment</h4>
                  <p className="text-gray-600 text-sm md:text-base">Click on the appointment card and select the cancel option to remove it from your calendar.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-indigo-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">4</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Automatic Refund</h4>
                  <p className="text-gray-600 text-sm md:text-base">If payment was processed, the client will receive an automatic refund according to your cancellation policy.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Cancellation Rules */}
          <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl md:rounded-3xl p-6 md:p-8 border border-orange-200 shadow-lg">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-red-800">Cancellation Rules</h3>
            </div>
            <div className="space-y-3 md:space-y-4 text-gray-700">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 md:mt-2 flex-shrink-0"></div>
                <p className="text-sm md:text-base leading-relaxed">You may cancel a confirmed appointment at any time if the appointment is more than 24 hours away.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 md:mt-2 flex-shrink-0"></div>
                <p className="text-sm md:text-base leading-relaxed">If the appointment is less than 24 hours away, you may cancel only within 5 hours of accepting the booking. However, if the appointment is scheduled to happen in less than 5 hours from acceptance, cancellation is not allowed.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Rescheduling Appointments */}
        <section className="mb-10 md:mb-16">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4 px-2">Rescheduling Appointments</h2>
            <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-4">Need to change appointment times? Here's how to reschedule while keeping clients happy</p>
          </div>

          <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-12 shadow-xl border border-gray-100">
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6 md:mb-8 text-center">How to Reschedule an Appointment</h3>
            
            <div className="space-y-4 md:space-y-6">
              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">1</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Message the Client First</h4>
                  <p className="text-gray-600 text-sm md:text-base">Click the "Message" button on the appointment card to discuss the reschedule with your client.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">2</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Confirm New Time</h4>
                  <p className="text-gray-600 text-sm md:text-base">Agree on a new date and time that works for both you and your client.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-pink-500 to-red-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">3</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Use Reschedule Button</h4>
                  <p className="text-gray-600 text-sm md:text-base">Click the "Reschedule" button on the appointment card in your calendar.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">4</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Select New Date/Time</h4>
                  <p className="text-gray-600 text-sm md:text-base">Choose the new date and time slot from your available schedule.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-orange-500 to-yellow-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">5</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1 text-sm md:text-base">Confirm Changes</h4>
                  <p className="text-gray-600 text-sm md:text-base">Save the changes and both you and the client will receive updated appointment details.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Handling No Shows */}
        <section className="mb-10 md:mb-16">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 md:mb-4 px-2">Handling No Shows</h2>
            <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-4">Learn when and how to mark clients as no shows</p>
          </div>

          <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-12 shadow-xl border border-gray-100">
            <div className="space-y-4 md:space-y-6">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">1</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm md:text-base">Wait for the Client</h4>
                  <p className="text-gray-600 text-xs md:text-sm">Wait at least 15-20 minutes past the appointment time before taking action.</p>
                </div>
              </div>

              <div className="flex items-center gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-pink-500 to-red-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">2</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm md:text-base">Contact the Client</h4>
                  <p className="text-gray-600 text-xs md:text-sm">Use the "Message" button to check if they're running late or need to reschedule.</p>
                </div>
              </div>

              <div className="flex items-center gap-3 md:gap-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-white">3</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm md:text-base">Mark as No Show</h4>
                  <p className="text-gray-600 text-xs md:text-sm">In your calendar, find the appointment card and click the "Mark as No Show" button at the bottom of the card.</p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-xl">
              <p className="text-gray-700 text-sm md:text-base">
                <strong>Important:</strong> You can only mark clients as no shows when they are supposed to come to your place. For home services where you travel to the client, this option is not available.
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}