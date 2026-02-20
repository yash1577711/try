import { Link } from "wouter";
import { ArrowLeft, DollarSign, CreditCard, TrendingUp, Calculator, CheckCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PlatformFeesGuide() {
  const sections = [
    {
      id: 1,
      title: "Understanding TressMee Plans",
      description: "Choose the plan that fits your business needs",
      details: [
        "Freemium Plan: Start for free with 15% commission on completed services",
        "Pro Plan: $15.99/month with 0% commission and advanced features",
        "All plans include secure payment processing through Stripe",
        "Upgrade or downgrade your plan anytime from Settings"
      ],
      icon: DollarSign
    },
    {
      id: 2,
      title: "Commission Structure",
      description: "How platform fees are calculated on your earnings",
      details: [
        "Freemium: 15% commission deducted from completed service payments",
        "Pro Plan: No commission fees - keep 100% of your service earnings",
        "Commission is only charged on successfully completed appointments",
        "No fees for cancelled appointments or no-shows"
      ],
      icon: Calculator
    },
    {
      id: 3,
      title: "Payment Processing",
      description: "Stripe fees and transaction costs",
      details: [
        "Stripe processing fee: 2.9% + 30¢ per successful transaction",
        "Processing fees apply to all plans and are industry standard",
        "Fees are automatically deducted from customer payments",
        "No additional fees for international cards or currency conversion"
      ],
      icon: CreditCard
    },
    {
      id: 4,
      title: "Payout Timeline",
      description: "When and how you receive your earnings",
      details: [
        "Funds available for withdrawal 24-48 hours after service completion",
        "Bank transfers typically take 1-3 business days to process",
        "Minimum withdrawal amount: $25",
        "No fees for standard bank transfers in supported regions"
      ],
      icon: TrendingUp
    },
    {
      id: 5,
      title: "Pro Plan Benefits",
      description: "Advanced features included with Pro subscription",
      details: [
        "0% commission - keep all your service earnings",
        "Advanced analytics and business insights",
        "Priority customer support",
        "Enhanced profile features and marketing tools"
      ],
      icon: CheckCircle
    },
    {
      id: 6,
      title: "Tax Considerations",
      description: "Important information for tax reporting",
      details: [
        "TressMee provides 1099 forms for US professionals earning $600+",
        "Platform fees and subscription costs may be tax deductible",
        "Download transaction history from Financial Documents section",
        "Consult a tax professional for specific advice about your situation"
      ],
      icon: Info
    }
  ];

  const comparisonData = [
    {
      feature: "Monthly Subscription",
      freemium: "Free",
      pro: "$15.99"
    },
    {
      feature: "Commission Rate",
      freemium: "15%",
      pro: "0%"
    },
    {
      feature: "Stripe Processing",
      freemium: "2.9% + 30¢",
      pro: "2.9% + 30¢"
    },
    {
      feature: "Analytics Dashboard",
      freemium: "Basic",
      pro: "Advanced"
    },
    {
      feature: "Customer Support",
      freemium: "Standard",
      pro: "Priority"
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
            Platform Fees & Pricing
          </h1>
          <p className="text-lg opacity-90">
            Complete breakdown of TressMee pricing, fees, and subscription plans
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Introduction */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Transparent Pricing Structure
          </h2>
          <p className="text-gray-600 leading-relaxed">
            TressMee believes in transparent pricing with no hidden fees. Our simple fee structure lets you 
            choose between a commission-based free plan or a subscription plan with no commission. 
            All payments are processed securely through Stripe with industry-standard processing fees.
          </p>
        </div>

        {/* Plan Comparison */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Plan Comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Feature</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Freemium</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-900">Pro Plan</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-700">{row.feature}</td>
                    <td className="py-3 px-4 text-center text-gray-600">{row.freemium}</td>
                    <td className="py-3 px-4 text-center text-purple-600 font-medium">{row.pro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed Sections */}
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

        {/* Example Calculation */}
        <div className="bg-blue-50 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            Example: $100 Service Earnings
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-blue-800 mb-3">Freemium Plan</h4>
              <ul className="space-y-1 text-blue-700 text-sm">
                <li>Service Payment: $100.00</li>
                <li>Stripe Fee (2.9% + 30¢): -$3.20</li>
                <li>Platform Commission (15%): -$15.00</li>
                <li className="font-medium border-t border-blue-200 pt-1">Your Earnings: $81.80</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-800 mb-3">Pro Plan</h4>
              <ul className="space-y-1 text-blue-700 text-sm">
                <li>Service Payment: $100.00</li>
                <li>Stripe Fee (2.9% + 30¢): -$3.20</li>
                <li>Platform Commission: $0.00</li>
                <li className="font-medium border-t border-blue-200 pt-1">Your Earnings: $96.80</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-200">
          <Link href="/help/getting-reviews">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous: Review Management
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