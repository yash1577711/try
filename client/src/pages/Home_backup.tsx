import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MapPin, Calendar, Scissors, Home, ChevronLeft, ChevronRight, Users, Search, X } from 'lucide-react';
import Footer from '@/components/Footer';
import heroImage from '@assets/ChatGPT Image Jun 11, 2025, 09_36_40 AM_1749658026893.png';
import protectiveHairstylesImage from '@assets/protective_hairstyles.png';
import specialOccasionsImage from '@assets/special_occasions.png';
import beSexyImage from '@assets/be_sexy.png';

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchLocation, setSearchLocation] = useState("");
  const [searchDate, setSearchDate] = useState("");
  const [searchHairstyle, setSearchHairstyle] = useState("");
  const [searchWhere, setSearchWhere] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [modalCategory, setModalCategory] = useState<any>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const datePickerRef = useRef<HTMLDivElement>(null);

  // Categories data
  const categories = [
    {
      id: 'protective',
      name: 'Protective Hairstyles ☂️',
      image: protectiveHairstylesImage,
      subcategories: [
        { id: 'box-braids', name: 'Box Braids', image: 'https://picsum.photos/200/300?random=1', price: '$80-120' },
        { id: 'cornrows', name: 'Cornrows', image: 'https://picsum.photos/200/300?random=2', price: '$60-100' },
        { id: 'twists', name: 'Twists', image: 'https://picsum.photos/200/300?random=3', price: '$70-110' },
        { id: 'bantu-knots', name: 'Bantu Knots', image: 'https://picsum.photos/200/300?random=4', price: '$50-80' },
        { id: 'faux-locs', name: 'Faux Locs', image: 'https://picsum.photos/200/300?random=5', price: '$90-140' },
        { id: 'goddess-braids', name: 'Goddess Braids', image: 'https://picsum.photos/200/300?random=6', price: '$85-125' }
      ]
    },
    {
      id: 'special-occasions',
      name: 'Special Occasions',
      image: specialOccasionsImage,
      subcategories: [
        { id: 'wedding', name: 'Wedding Styles', image: 'https://picsum.photos/200/300?random=7', price: '$150-300' },
        { id: 'prom', name: 'Prom Styles', image: 'https://picsum.photos/200/300?random=8', price: '$100-200' },
        { id: 'party', name: 'Party Looks', image: 'https://picsum.photos/200/300?random=9', price: '$80-150' }
      ]
    },
    {
      id: 'be-sexy',
      name: 'Be Sexy',
      image: beSexyImage,
      subcategories: [
        { id: 'beach-waves', name: 'Beach Waves', image: 'https://picsum.photos/200/300?random=10', price: '$60-100' },
        { id: 'curly-blowout', name: 'Curly Blowout', image: 'https://picsum.photos/200/300?random=11', price: '$70-120' },
        { id: 'sleek-straight', name: 'Sleek & Straight', image: 'https://picsum.photos/200/300?random=12', price: '$80-130' }
      ]
    }
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
      }
    };

    if (showDatePicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDatePicker]);

  const handleSearch = () => {
    if (searchLocation.trim()) {
      setLocation(`/search?location=${encodeURIComponent(searchLocation.trim())}`);
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory(null);
  };

  const handleSubcategorySelect = (subcategoryId: string) => {
    setSelectedSubcategory(subcategoryId);
  };

  const handleFindProfessional = () => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedSubcategory) params.set("subcategory", selectedSubcategory);
    setLocation(`/search?${params.toString()}`);
  };

  const handleSeeMore = (category: any) => {
    setModalCategory(category);
    setShowCategoryModal(true);
  };

  const handleSubcategoryClick = (categoryId: string, subcategoryId: string) => {
    const params = new URLSearchParams();
    params.set("category", categoryId);
    params.set("subcategory", subcategoryId);
    setLocation(`/search?${params.toString()}`);
  };

  const selectedCategoryData = categories.find(cat => cat.id === selectedCategory);

  return (
    <div className="min-h-screen bg-white">
      {/* Header with Pink Background */}
      <div className="relative min-h-[714px]" style={{ background: 'rgba(255, 99, 233, 0.2)' }}>
        {/* Hero Content */}
        <div className="px-4 py-16">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-start">
              {/* Left Column - Content and Search */}
              <div className="flex flex-col justify-center h-full">
                <div className="lg:pr-8 px-4 lg:px-0">
                  <h1 
                    className="mb-4 md:mb-6 text-2xl md:text-3xl lg:text-4xl text-black leading-tight"
                    style={{
                      maxWidth: '100%',
                      fontFamily: 'Roboto',
                      fontStyle: 'normal',
                      fontWeight: '600',
                      lineHeight: '1.2'
                    }}
                  >
                    Find Your Perfect<br />
                    <span className="gradient-text">Beauty Professional</span><br />
                    Near You
                  </h1>
                  
                  <p className="text-gray-600 mb-6 md:mb-8 text-base md:text-lg">
                    Book with confidence, Shine with elegance.
                  </p>

                  {/* Search Form */}
                  <div className="w-full max-w-[500px] space-y-3">
                    {/* Top Row - Location and Date */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Location Field */}
                      <div className="search-field">
                        <Input
                          type="text"
                          placeholder="Enter your address"
                          value={searchLocation}
                          onChange={(e) => setSearchLocation(e.target.value)}
                          className="border-0 bg-transparent text-sm placeholder:text-gray-400 focus:ring-0 focus:outline-none w-full"
                        />
                        {!searchLocation && (
                          <MapPin className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2" />
                        )}
                      </div>

                      {/* Date Field */}
                      <div className="relative" ref={datePickerRef}>
                        <div 
                          className="search-field cursor-pointer"
                          onClick={() => setShowDatePicker(!showDatePicker)}
                        >
                          <span className={`text-sm ${searchDate ? 'text-gray-900' : 'text-gray-400'}`}>
                            {searchDate ? new Date(searchDate).toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              month: 'short', 
                              day: 'numeric' 
                            }) : 'Select a date'}
                          </span>
                          <Calendar className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2" />
                        </div>
                        
                        {showDatePicker && (
                          <div className="absolute top-full mt-2 z-50 bg-white border border-gray-200 rounded-lg shadow-xl p-4 w-80">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <button
                                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                                  className="p-1 hover:bg-gray-100 rounded-full"
                                >
                                  <ChevronLeft size={16} />
                                </button>
                                <div className="text-sm font-medium">
                                  {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                </div>
                                <button
                                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                                  className="p-1 hover:bg-gray-100 rounded-full"
                                >
                                  <ChevronRight size={16} />
                                </button>
                              </div>
                              
                              <div className="grid grid-cols-7 gap-1 text-xs text-gray-500">
                                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                  <div key={day} className="text-center py-1 font-medium">{day}</div>
                                ))}
                              </div>
                              
                              <div className="grid grid-cols-7 gap-1">
                                {Array.from({ length: 35 }, (_, i) => {
                                  const today = new Date();
                                  today.setHours(0, 0, 0, 0);
                                  const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
                                  const startOfCalendar = new Date(startOfMonth);
                                  startOfCalendar.setDate(startOfCalendar.getDate() - startOfMonth.getDay());
                                  
                                  const currentDate = new Date(startOfCalendar);
                                  currentDate.setDate(currentDate.getDate() + i);
                                  
                                  const isCurrentMonth = currentDate.getMonth() === currentMonth.getMonth();
                                  const isSelected = searchDate === currentDate.toISOString().split('T')[0];
                                  const isPast = currentDate < today;
                                  
                                  return (
                                    <button
                                      key={i}
                                      onClick={() => {
                                        if (!isPast) {
                                          setSearchDate(currentDate.toISOString().split('T')[0]);
                                          setShowDatePicker(false);
                                        }
                                      }}
                                      className={`w-9 h-9 text-sm rounded-lg flex items-center justify-center transition-all ${
                                        isSelected ? 'bg-pink-500 text-white' : 
                                        !isCurrentMonth ? 'text-gray-300' : 
                                        isPast ? 'text-gray-300 cursor-not-allowed' : 
                                        'hover:bg-pink-100 text-gray-900'
                                      }`}
                                      disabled={isPast}
                                    >
                                      {currentDate.getDate()}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row - Hairstyle and Where */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Hairstyle Field */}
                      <div className="search-field">
                        <Input
                          type="text"
                          placeholder="What hairstyle do you want?"
                          value={searchHairstyle}
                          onChange={(e) => setSearchHairstyle(e.target.value)}
                          className="border-0 bg-transparent text-sm placeholder:text-gray-400 focus:ring-0 focus:outline-none w-full"
                        />
                        {!searchHairstyle && (
                          <Scissors className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2" />
                        )}
                      </div>

                      {/* Where Field */}
                      <div className="search-field">
                        <Input
                          type="text"
                          placeholder="At your place or stylist's?"
                          value={searchWhere}
                          onChange={(e) => setSearchWhere(e.target.value)}
                          className="border-0 bg-transparent text-sm placeholder:text-gray-400 focus:ring-0 focus:outline-none w-full"
                        />
                        {!searchWhere && (
                          <Home className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2" />
                        )}
                      </div>
                    </div>

                    <Button 
                      onClick={handleSearch}
                      className="w-full md:w-auto px-8 py-3 bg-pink-500 hover:bg-pink-600 text-white font-medium text-sm rounded-lg"
                      style={{ backgroundColor: '#FF63E9' }}
                    >
                      Search
                    </Button>
                  </div>
                </div>
              </div>

              {/* Right Column - Hero Image */}
              <div className="hidden md:block">
                <div className="rounded-2xl h-[400px] w-full overflow-hidden shadow-lg">
                  <img 
                    src={heroImage}
                    alt="Professional beauty services"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Categories</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div key={category.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="p-4 text-center">
                  <h3 className="font-medium text-gray-900 mb-4">{category.name}</h3>
                </div>
                <div className="h-48 overflow-hidden">
                  <img 
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-contain bg-gray-50"
                  />
                </div>
                <div className="p-4 text-center">
                  <button 
                    onClick={() => handleSeeMore(category)}
                    className="w-full py-2 px-4 border border-purple-500 text-purple-500 rounded-md hover:bg-purple-50 transition-colors"
                  >
                    See All Styles →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Modal */}
      <Dialog open={showCategoryModal} onOpenChange={setShowCategoryModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900 mb-4">
              {modalCategory?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modalCategory?.subcategories?.map((subcategory: any) => (
              <div key={subcategory.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="h-48 overflow-hidden">
                  <img 
                    src={subcategory.image}
                    alt={subcategory.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-gray-900 mb-2">{subcategory.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{subcategory.price}</p>
                  <button 
                    onClick={() => {
                      handleSubcategoryClick(modalCategory.id, subcategory.id);
                      setShowCategoryModal(false);
                    }}
                    className="w-full py-2 px-4 bg-pink-500 text-white rounded-md hover:bg-pink-600 transition-colors"
                    style={{ backgroundColor: '#FF63E9' }}
                  >
                    Find Professionals
                  </button>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Why Book Section */}
      <div className="px-4 py-12 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Why Book On TressMee?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 rounded-lg p-4 mb-4 inline-block">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Secure Booking</h3>
              <p className="text-gray-600 text-sm">Pay easily by card or in cash</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 rounded-lg p-4 mb-4 inline-block">
                <MapPin className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">At Home Service</h3>
              <p className="text-gray-600 text-sm">Your stylist comes to you</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 rounded-lg p-4 mb-4 inline-block">
                <Search className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Local Stylist</h3>
              <p className="text-gray-600 text-sm">See those near you instantly</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 rounded-lg p-4 mb-4 inline-block">
                <Calendar className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Flexible Schedule</h3>
              <p className="text-gray-600 text-sm">Choose the time that fits your day</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}