import { Link } from "wouter";
import { ArrowLeft, Star, MessageCircle, Users, TrendingUp, CheckCircle, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReviewManagementGuide() {
  const sections = [
    {
      id: 1,
      title: "Requesting Reviews from Clients",
      description: "Encourage satisfied clients to leave positive reviews",
      details: [
        "Ask for reviews immediately after completing a successful service",
        "Use the 'Request Review' feature in your professional dashboard",
        "Send personalized review request messages to recent clients",
        "Follow up politely if clients haven't left reviews within a week"
      ],
      icon: MessageCircle
    },
    {
      id: 2,
      title: "Managing Your Review Profile",
      description: "Maintain a professional review presence",
      details: [
        "Monitor your overall star rating and review count regularly",
        "Read all new reviews promptly to stay engaged with feedback",
        "Track review trends to identify areas for service improvement",
        "Highlight positive reviews in your marketing materials"
      ],
      icon: Star
    },
    {
      id: 3,
      title: "Responding to Reviews",
      description: "Engage professionally with all client feedback",
      details: [
        "Respond to positive reviews with genuine gratitude",
        "Thank clients by name and mention specific services provided",
        "Address negative reviews professionally and constructively",
        "Offer to resolve issues privately while showing accountability"
      ],
      icon: Users
    },
    {
      id: 4,
      title: "Building Review Momentum",
      description: "Create consistent positive review flow",
      details: [
        "Deliver exceptional service quality to earn organic reviews",
        "Ask happy clients to review specific aspects of your service",
        "Time review requests when clients are most satisfied",
        "Include review requests in your follow-up communication strategy"
      ],
      icon: TrendingUp
    },
    {
      id: 5,
      title: "Leveraging Compliments",
      description: "Use the compliments system to build reputation",
      details: [
        "Encourage clients to leave compliments about your personality traits",
        "Focus on earning compliments for punctuality, professionalism, and care",
        "Display your compliment badges prominently on your profile",
        "Use compliment themes to improve your service approach"
      ],
      icon: Heart
    },
    {
      id: 6,
      title: "Review Best Practices",
      description: "Professional standards for review management",
      details: [
        "Never incentivize fake reviews or ask friends for false feedback",
        "Respond to all reviews within 24-48 hours when possible",
        "Keep responses concise, professional, and solution-oriented",
        "Use negative feedback as opportunities for service improvement"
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
            Review Management
          </h1>
          <p className="text-lg opacity-90">
            Build your reputation and grow your business through client reviews
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Introduction */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            The Power of Client Reviews
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Client reviews are one of the most powerful tools for growing your beauty business on TressMee. 
            Positive reviews build trust, attract new clients, and establish your reputation as a professional. 
            This guide shows you how to effectively request, manage, and leverage client feedback.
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

        {/* Success Tips */}
        <div className="bg-green-50 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-semibold text-green-900 mb-4">
            Success Tips
          </h3>
          <ul className="space-y-2 text-green-800">
            <li className="flex items-start space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Focus on service quality first - great reviews naturally follow excellent work</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Ask for reviews when clients are happiest - right after completing their service</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Respond to every review to show you value client feedback</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <span>Use review insights to continuously improve your services</span>
            </li>
          </ul>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-200">
          <Link href="/help/payout-setup">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous: Payout Setup
            </Button>
          </Link>
          
          <Link href="/help">
            <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
              Back to Help Center
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}