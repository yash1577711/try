import { Link } from "wouter";
import { ArrowLeft, Calendar, Clock, MessageCircle, CreditCard, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ManagingAppointmentsGuide() {
  const sections = [
    {
      id: 1,
      title: "Viewing Your Appointments",
      description: "Access and navigate your booking calendar",
      details: [
        "Go to 'My Calendar' from your professional menu",
        "Use date filters to view appointments by specific dates",
        "Filter by status: All, Pending, Confirmed, Completed, Cancelled",
        "Each appointment shows client info, service, time, and payment status"
      ],
      icon: Calendar
    },
    {
      id: 2,
      title: "Managing Booking Requests",
      description: "Handle new appointment requests from clients",
      details: [
        "Pending appointments appear with Accept/Decline options",
        "Review client details, service requested, and preferred time",
        "Accept bookings that fit your schedule and availability",
        "Decline with a polite message if you cannot accommodate"
      ],
      icon: Clock
    },
    {
      id: 3,
      title: "Client Communication",
      description: "Stay in touch with your clients about appointments",
      details: [
        "Use the Message button to contact clients directly",
        "Send appointment confirmations and reminders",
        "Share your business address and any special instructions",
        "Follow up after appointments to maintain relationships"
      ],
      icon: MessageCircle
    },
    {
      id: 4,
      title: "Rescheduling Appointments",
      description: "Handle appointment changes professionally",
      details: [
        "Use the Reschedule button on confirmed appointments",
        "Propose new available times that work for both parties",
        "Communicate changes promptly to avoid confusion",
        "Update your calendar availability accordingly"
      ],
      icon: Calendar
    },
    {
      id: 5,
      title: "Payment Processing",
      description: "Handle deposits and full payments securely",
      details: [
        "Deposits are processed automatically when clients book",
        "Collect remaining payment in person or through the platform",
        "View payment status on each appointment card",
        "Access payment receipts for completed services"
      ],
      icon: CreditCard
    },
    {
      id: 6,
      title: "Completing Appointments",
      description: "Finalize successful service appointments",
      details: [
        "Mark appointments as completed after providing service",
        "Request reviews from satisfied clients",
        "Update your portfolio with photos (with client permission)",
        "Track your earnings and commission structure"
      ],
      icon: CheckCircle
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href="/help">
            <Button variant="ghost" className="text-white hover:bg-white/10 mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Help Center
            </Button>
          </Link>
          
          <h1 className="text-2xl md:text-3xl font-bold mb-3">
            Managing Your Appointments
          </h1>
          <p className="text-lg opacity-90">
            Complete guide to handling bookings and client interactions
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Introduction */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Professional Appointment Management
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Effective appointment management is crucial for building a successful beauty business on TressMee. 
            This guide covers everything from accepting bookings to completing services and maintaining client relationships.
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-6">
          {sections.map((section, index) => (
            <div key={section.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                      <section.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {section.title}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {section.description}
                    </p>
                    
                    <ul className="space-y-2">
                      {section.details.map((detail, detailIndex) => (
                        <li key={detailIndex} className="text-gray-700 leading-relaxed ml-4">
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tips Section */}
        <div className="bg-blue-50 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            Professional Tips
          </h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start space-x-2">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <span>Respond to booking requests within 24 hours to maintain professionalism</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <span>Send confirmation messages with your address and any preparation instructions</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <span>Keep your calendar updated to avoid double bookings</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <span>Request reviews immediately after successful appointments</span>
            </li>
          </ul>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-200">
          <Link href="/help">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Help Center
            </Button>
          </Link>
          
          <Link href="/help/payout-setup">
            <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
              Next: Setting Up Payouts
              <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}