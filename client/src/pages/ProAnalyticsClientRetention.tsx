import { ArrowLeft, Users, RefreshCw, TrendingUp, Heart } from 'lucide-react';
import { useLocation } from 'wouter';
import Footer from '@/components/Footer';

export default function ProAnalyticsClientRetention() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50/30">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-4">
            <button 
              onClick={() => setLocation('/dashboard-pro')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Client Retention Analytics</h1>
              <p className="text-pink-100">Client loyalty and repeat booking patterns</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        
        {/* Main Retention Rate Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <RefreshCw className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Client Retention Rate</h2>
                <p className="text-sm text-gray-600">Clients who return within 60 days</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-4xl font-bold text-purple-600">82%</p>
              <div className="flex items-center gap-1 text-sm">
                <span className="text-green-600">+8%</span>
                <span className="text-gray-500">vs last month</span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">145</p>
              <p className="text-sm text-gray-600">Total Clients</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Heart className="w-8 h-8 text-red-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">119</p>
              <p className="text-sm text-gray-600">Returning Clients</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">2.4</p>
              <p className="text-sm text-gray-600">Avg. Visits</p>
            </div>
          </div>
        </div>

        {/* Client Segments */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Client Loyalty Segments</h3>
          
          <div className="space-y-4">
            {[
              { 
                segment: 'VIP Clients', 
                description: '5+ visits', 
                count: 28, 
                percentage: 19, 
                color: 'from-purple-500 to-purple-600',
                bgColor: 'bg-purple-50 border-purple-200',
                textColor: 'text-purple-800'
              },
              { 
                segment: 'Loyal Clients', 
                description: '3-4 visits', 
                count: 42, 
                percentage: 29, 
                color: 'from-blue-500 to-blue-600',
                bgColor: 'bg-blue-50 border-blue-200',
                textColor: 'text-blue-800'
              },
              { 
                segment: 'Regular Clients', 
                description: '2 visits', 
                count: 49, 
                percentage: 34, 
                color: 'from-green-500 to-green-600',
                bgColor: 'bg-green-50 border-green-200',
                textColor: 'text-green-800'
              },
              { 
                segment: 'New Clients', 
                description: '1 visit only', 
                count: 26, 
                percentage: 18, 
                color: 'from-gray-500 to-gray-600',
                bgColor: 'bg-gray-50 border-gray-200',
                textColor: 'text-gray-800'
              }
            ].map((item, index) => (
              <div key={index} className={`p-4 border rounded-lg ${item.bgColor}`}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className={`font-semibold ${item.textColor}`}>{item.segment}</h4>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${item.textColor}`}>{item.count}</p>
                    <p className="text-sm text-gray-500">{item.percentage}%</p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                  <div 
                    className={`h-2 rounded-full bg-gradient-to-r ${item.color}`}
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Retention Timeline */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Retention Trends</h3>
          
          <div className="space-y-4">
            {[
              { month: 'January 2025', rate: 79, clients: 142, returning: 112 },
              { month: 'December 2024', rate: 75, clients: 138, returning: 104 },
              { month: 'November 2024', rate: 81, clients: 135, returning: 109 },
              { month: 'October 2024', rate: 77, clients: 129, returning: 99 }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.month}</p>
                  <p className="text-sm text-gray-600">{item.returning} of {item.clients} clients returned</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-purple-600">{item.rate}%</p>
                  <p className="text-xs text-gray-500">retention</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Returning Clients */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Loyal Clients</h3>
          
          <div className="space-y-3">
            {[
              { name: 'Sarah M.', visits: 8, lastVisit: '3 days ago', totalSpent: '$1,240' },
              { name: 'Maria G.', visits: 7, lastVisit: '1 week ago', totalSpent: '$1,085' },
              { name: 'Jennifer L.', visits: 6, lastVisit: '5 days ago', totalSpent: '$945' },
              { name: 'Emma W.', visits: 6, lastVisit: '2 weeks ago', totalSpent: '$890' },
              { name: 'Lisa C.', visits: 5, lastVisit: '1 week ago', totalSpent: '$755' }
            ].map((client, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">
                      {client.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{client.name}</p>
                    <p className="text-sm text-gray-600">Last visit: {client.lastVisit}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-purple-600">{client.visits} visits</p>
                  <p className="text-sm text-gray-500">{client.totalSpent}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Retention Strategies */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Retention Strategy Recommendations</h3>
          
          <div className="space-y-4">
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <Heart className="w-5 h-5 text-purple-600" />
                <p className="font-medium text-purple-800">VIP Program</p>
              </div>
              <p className="text-sm text-purple-700">Consider creating a loyalty program for clients with 5+ visits. Offer exclusive perks and priority booking.</p>
            </div>
            
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <RefreshCw className="w-5 h-5 text-blue-600" />
                <p className="font-medium text-blue-800">Follow-Up Strategy</p>
              </div>
              <p className="text-sm text-blue-700">Send personalized follow-up messages to clients who haven't booked in 45+ days to re-engage them.</p>
            </div>
            
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <p className="font-medium text-green-800">Retention Improvement</p>
              </div>
              <p className="text-sm text-green-700">Your retention rate is excellent! Focus on converting new clients to regulars through exceptional service.</p>
            </div>
          </div>
        </div>

      </div>

      <Footer />
    </div>
  );
}