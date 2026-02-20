import { useState } from 'react';
import { Link } from 'wouter';
import { CreditCard, Home as HomeIcon, Users, ShoppingBag } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const weaveStyles = [
  {
    id: 1,
    name: "Open Weave",
    price: "Starting at 50 CAD",
    image: "https://images.unsplash.com/photo-1594736797933-d0c71c3d1fc7?w=400&h=300&fit=crop&crop=face"
  },
  {
    id: 2,
    name: "Sew-In With Closure",
    price: "Starting at 50 CAD", 
    image: "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=400&h=300&fit=crop&crop=face"
  },
  {
    id: 3,
    name: "Sew-In Without Closure",
    price: "Starting at 50 CAD",
    image: "https://images.unsplash.com/photo-1630840094851-6ec0b6e07635?w=400&h=300&fit=crop&crop=face"
  }
];

export default function WeaveStyles() {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100">
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          Pick your Weave style
        </h1>

        {/* Weave Grid - Single centered row */}
        <div className="mb-12">
          <div className="flex justify-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 max-w-4xl justify-items-center">
              {weaveStyles.map((style) => (
                <div key={style.id}>
                  <div 
                    className={`bg-gray-50 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transform hover:scale-105 transition-all duration-300 cursor-pointer group ${
                      selectedStyle === style.id ? 'ring-2 ring-pink-500' : ''
                    }`}
                    style={{ width: '220px', height: '280px' }}
                    onClick={() => setSelectedStyle(selectedStyle === style.id ? null : style.id)}
                  >
                    <div className="overflow-hidden rounded-t-xl" style={{ width: '212px', height: '200px', margin: '4px auto 0' }}>
                      <img 
                        src={style.image}
                        alt={style.name}
                        className="w-full h-full object-cover group-hover:brightness-110 transition-all duration-300"
                        style={{ width: '212px', height: '200px', borderRadius: '8px' }}
                      />
                    </div>
                    <div style={{ padding: '8px 12px', width: '196px', margin: '0 auto' }}>
                      <h3 
                        className="font-bold text-gray-900 mb-1"
                        style={{ 
                          fontFamily: 'Roboto', 
                          fontSize: '18px', 
                          lineHeight: '22px',
                          fontWeight: '700',
                          height: '35px',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                      >
                        {style.name}
                      </h3>
                      <p 
                        className="text-purple-600"
                        style={{ 
                          fontFamily: 'Roboto',
                          fontSize: '15px',
                          lineHeight: '18px',
                          fontWeight: '400',
                          color: '#A347DD',
                          height: '20px',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                      >
                        {style.price}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Find Your Beauty Pro Button */}
        <div className="flex justify-center mb-12">
          <Link href={selectedStyle ? `/search?service=${encodeURIComponent(weaveStyles.find(s => s.id === selectedStyle)?.name || '')}&area=Your Area` : '#'}>
            <div 
              className={`flex items-center justify-center transition-all duration-300 ${
                selectedStyle 
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 cursor-pointer' 
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
              style={{
                width: '400px',
                maxWidth: '400px',
                height: '50px',
                borderRadius: '25px',
                border: '2px solid #FF63E9'
              }}
            >
              <span 
                className={`font-medium ${selectedStyle ? 'text-white' : 'text-gray-500'}`}
                style={{
                  fontFamily: 'Roboto',
                  fontSize: '18px',
                  fontWeight: '500'
                }}
              >
                Find Your Beauty Pro
              </span>
            </div>
          </Link>
        </div>

        {/* Why Book On TressMee */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-pink-200 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center mb-4">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Secure Booking</h3>
            <p className="text-gray-600 text-sm">Safe and secure payments with full protection for your transactions.</p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-pink-200 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center mb-4">
              <HomeIcon className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">At-Home Service</h3>
            <p className="text-gray-600 text-sm">Professional beauty services in the comfort of your own home.</p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-pink-200 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Local Stylist</h3>
            <p className="text-gray-600 text-sm">Connect with verified local beauty professionals in your area.</p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-pink-200 hover:shadow-lg transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center mb-4">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Flexible Schedule</h3>
            <p className="text-gray-600 text-sm">Book appointments that fit your schedule, including evenings and weekends.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}