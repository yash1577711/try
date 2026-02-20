import React from 'react';
import { Card } from '@/components/ui/card';

export default function MyReviews() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-pink-100">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-pink-400 to-purple-500 p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="relative">
              <img
                src="https://randomuser.me/api/portraits/women/65.jpg"
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-white/50"
              />
            </div>

            <div className="flex-1 text-white">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold mb-1">Paule B</h2>
                  <p className="text-white/90 text-lg">HairStylist</p>
                </div>

                <div className="flex items-center gap-4 mt-4 md:mt-0">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-300">⭐</span>
                    <span className="font-semibold">5.0</span>
                    <span className="text-white/80">(10 reviews)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-white/90 mb-4">
                <span>📍</span>
                <span>Brooklyn, NY</span>
              </div>

              <p className="text-white/90 mb-4 leading-relaxed">
                Lorem Ipsum Ultrices In Quis Risus Id Mi Dictumst Nunc Maecenas Placerat Sit Dui Ullamcorper.
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-white/80">
                <span>📍 Radius: 12 Km</span>
                <span>💳 Cash, Interac, CB</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center gap-6 mb-8 border-b border-gray-200">
          <button 
            onClick={() => window.location.href = '/my-profile'}
            className="text-2xl font-semibold text-gray-600 hover:text-pink-500 pb-4 transition-colors"
          >
            Services
          </button>
          
          <button 
            onClick={() => window.location.href = '/my-profile?section=products'}
            className="text-2xl font-semibold text-gray-600 hover:text-pink-500 pb-4 transition-colors"
          >
            Products
          </button>
          
          <button 
            onClick={() => window.location.href = '/my-gallery'}
            className="text-2xl font-semibold text-gray-600 hover:text-pink-500 pb-4 transition-colors"
          >
            Gallery
          </button>

          <button 
            onClick={() => window.location.href = '/my-availability'}
            className="text-2xl font-semibold text-gray-600 hover:text-pink-500 pb-4 transition-colors"
          >
            Availability
          </button>
          
          <button className="text-2xl font-semibold text-gray-900 pb-4 border-b-2 border-pink-500">
            Reviews
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* Review Item */}
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <img
                src="https://randomuser.me/api/portraits/women/32.jpg"
                alt="Client"
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">Sarah M.</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400">
                      {'★'.repeat(5)}
                    </div>
                    <span className="text-sm text-gray-500">2 days ago</span>
                  </div>
                </div>
                <p className="text-gray-600">
                  Amazing work! The braids came out exactly as I wanted. Very professional and skilled. 
                  Highly recommend for anyone looking for quality hair styling.
                </p>
              </div>
            </div>
          </Card>

          {/* Another Review */}
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <img
                src="https://randomuser.me/api/portraits/women/45.jpg"
                alt="Client"
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">Emma L.</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400">
                      {'★'.repeat(5)}
                    </div>
                    <span className="text-sm text-gray-500">1 week ago</span>
                  </div>
                </div>
                <p className="text-gray-600">
                  Perfect wig install! So natural looking and comfortable. 
                  The attention to detail is incredible. Will definitely book again.
                </p>
              </div>
            </div>
          </Card>

          {/* Third Review */}
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <img
                src="https://randomuser.me/api/portraits/women/28.jpg"
                alt="Client"
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">Lisa K.</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400">
                      {'★'.repeat(4)}{'☆'}
                    </div>
                    <span className="text-sm text-gray-500">2 weeks ago</span>
                  </div>
                </div>
                <p className="text-gray-600">
                  Great service and beautiful results. The hair styling was exactly what I wanted. 
                  Professional and friendly atmosphere.
                </p>
              </div>
            </div>
          </Card>

          {/* Fourth Review */}
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <img
                src="https://randomuser.me/api/portraits/women/67.jpg"
                alt="Client"
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">Maria C.</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400">
                      {'★'.repeat(5)}
                    </div>
                    <span className="text-sm text-gray-500">3 weeks ago</span>
                  </div>
                </div>
                <p className="text-gray-600">
                  Excellent service! The hair styling exceeded my expectations. 
                  Professional, clean workspace, and very skilled at what she does.
                </p>
              </div>
            </div>
          </Card>

          {/* Fifth Review */}
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <img
                src="https://randomuser.me/api/portraits/women/21.jpg"
                alt="Client"
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">Ashley T.</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400">
                      {'★'.repeat(5)}
                    </div>
                    <span className="text-sm text-gray-500">1 month ago</span>
                  </div>
                </div>
                <p className="text-gray-600">
                  Love my new hairstyle! Paule really listened to what I wanted and delivered perfectly. 
                  Will definitely be coming back for future appointments.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}