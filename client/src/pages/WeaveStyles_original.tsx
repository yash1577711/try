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
                <Link href={`/search?service=${encodeURIComponent(style.name)}&area=Your Area`} key={style.id}>
                  <div 
                    className="bg-gray-50 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transform hover:scale-105 transition-all duration-300 cursor-pointer group"
                    style={{ width: '220px', height: '280px' }}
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
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Why Book On TressMee Section */}
        <div className="bg-white py-12 md:py-16">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 mb-8 md:mb-12">
              Why Book On TressMee?
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8">
              {/* Secure Booking */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure Booking</h3>
                <p className="text-gray-600">Safe and encrypted payment processing with fraud protection</p>
              </div>

              {/* At-Home Service */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                  <HomeIcon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">At-Home Service</h3>
                <p className="text-gray-600">Professional beauty services in the comfort of your home</p>
              </div>

              {/* Local Stylist */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Local Stylist</h3>
                <p className="text-gray-600">Connect with verified beauty professionals in your area</p>
              </div>

              {/* Flexible Schedule */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Flexible Schedule</h3>
                <p className="text-gray-600">Book appointments that fit your busy lifestyle</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}