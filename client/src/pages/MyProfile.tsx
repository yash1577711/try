import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, MessageSquare, Instagram } from "lucide-react";
import professionalApi from "@/api/professionalApi";
import serviceApi from "@/api/serviceApi";
import Services from "@/components/Services";
import Products from "@/components/Products";
import Gallery from "@/components/Gallery";
import Availability from "@/components/Availability";
import Reviews from "@/components/Reviews";
import Stories from "@/components/Stories";
import StoryIndicator from "@/components/StoryIndicator";
import { useSelector } from "react-redux";
import { convertLocalTimeStringToUTCTimeString, convertUTCTimeStringToLocalTimeString } from "@/utils/timeUtils";

// --- INTERFACE DEFINITIONS ---
interface Service {
  _id: string;
  price: number;
  duration: number;
  serviceDefinition: { name: string; category: { categoryId: string } };
  variationName?: string;
  isOnPromotion?: boolean;
  promoDiscountType?: 'percentage' | 'fixed';
  promoDiscountValue?: number;
  promoDescription?: string;
  promoEndDate?: string;
}
interface ServiceDefinition {
  _id: string;
  name: string;
  variations: string[];
}
interface CategoryWithServices {
  categoryName: string;
  services: ServiceDefinition[];
}
interface Product {
  _id: string;
  name: string;
  price: number;
  image: { url: string };
  description?: string;
}
interface GalleryImage {
  _id: string;
  url: string;
  publicId: string;
  category: string;
  serviceType: string;
  description: string;
}
interface Review {
  _id: string;
  rating: number;
  comment: string;
  client: { firstName: string; lastName: string; avatar?: string };
  createdAt: string;
  professionalReply?: { text: string; date: string };
}
interface ProfileData {
  userId: { firstName: string; lastName: string; avatar?: string };
  bio: string;
  location: { address: string };
  averageRating: number;
  totalReviews: number;
  specialties: string[];
paymentMethods: string[]; // Changed from { acceptsCash: boolean; acceptsInterac: boolean; acceptsCard: boolean }
  socialMedia?: { instagram?: string; facebook?: string };
}

const MyProfile: React.FC = () => {
  // --- STATE ---
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [services, setServices] = useState<Record<string, Service[]>>({});
  const [serviceDefinitions, setServiceDefinitions] = useState<Record<string, CategoryWithServices>>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

   // --- NEW: PARENT STATE FOR AVAILABILITY ---
  const [availability, setAvailability] = useState<Record<string, { isAvailable: boolean; timeSlots: { startTime: string; endTime: string }[] }>>(
    // Initialize with a default structure
    ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].reduce((acc, day) => {
      acc[day] = { isAvailable: false, timeSlots: [] };
      return acc;
    }, {})
  );
  const [newTimeSlot, setNewTimeSlot] = useState<Record<string, { startTime: string; endTime: string }>>(
    ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].reduce((acc, day) => {
      acc[day] = { startTime: '', endTime: '' };
      return acc;
    }, {})
  );
  const [timeSlotErrors, setTimeSlotErrors] = useState<Record<string, { startTime?: string; endTime?: string }>>({});
  // --- END OF NEW STATE ---

  // Stories state
  const [showStories, setShowStories] = useState(false);
  const { user } = useSelector((state: any) => state.auth);

  
  const [selectedCategory, setSelectedCategory] = useState<string>('hair-styling');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedSubServices, setSelectedSubServices] = useState<Record<string, string[]>>({});
  const [servicePrices, setServicePrices] = useState<Record<string, string>>({});
  const [serviceDurations, setServiceDurations] = useState<Record<string, string>>({});
  const [priceErrors, setPriceErrors] = useState<{ [key: string]: string }>({});
  const [showPromoModal, setShowPromoModal] = useState<boolean>(false);
  const [promoService, setPromoService] = useState<Service | null>(null);
  const [promoData, setPromoData] = useState<{
    discountType: string;
    discountValue: string;
    description: string;
    endDate: string;
  }>({
    discountType: 'percentage',
    discountValue: '',
    description: '',
    endDate: ''
  });
  const [newProduct, setNewProduct] = useState<Partial<Product> & { imageFile?: File } | null>(null);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [newPhoto, setNewPhoto] = useState<{
    file?: File;
    url?: string;
    category: string;
    serviceType: string;
    description: string;
  } | null>(null);
  const [showAddPortfolioForm, setShowAddPortfolioForm] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<{
    image?: string;
    category?: string;
    serviceType?: string;
    description?: string;
  }>({});
  const [replyingToReview, setReplyingToReview] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [showPricingTip, setShowPricingTip] = useState<boolean>(false);
  const [pricingTipShown, setPricingTipShown] = useState<boolean>(false);
  const [pricingTipPosition, setPricingTipPosition] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });
  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string[];
  }>({});

  // --- API CALLS ---
  const fetchProfileData = async () => {
    try {
      const results = await Promise.allSettled([
        professionalApi.getMyCompleteProfile(),
        serviceApi.getAllDefinitions()
      ]);
      const profileResult = results[0];
      const definitionsResult = results[1];

      if (profileResult.status === 'fulfilled') {
        const { profile, services, products, reviews, availability, gallery } = profileResult.value.data.data;
        setProfileData(profile);
        setServices(services || {});
        setProducts(products || []);
        setReviews(reviews || []);
        setGallery(profile.portfolio || []);
       if (profile.availability && Array.isArray(profile.availability)) {
        // Convert UTC time strings to local time strings when loading
        // Use a reference date (next Sunday) to ensure consistent DST handling
        const referenceDate = new Date();
        const daysUntilSunday = (7 - referenceDate.getDay()) % 7 || 7;
        referenceDate.setDate(referenceDate.getDate() + daysUntilSunday);
        
        console.log('📥 Loading availability from backend, converting UTC to local');
        console.log('🌍 Browser timezone:', Intl.DateTimeFormat().resolvedOptions().timeZone);
        console.log('📅 Reference date for conversion:', referenceDate.toISOString());
        
        const availabilityObject = profile.availability.reduce((acc, dayData) => {
          const dayKey = dayData.day.toLowerCase();
          acc[dayKey] = {
            isAvailable: dayData.isAvailable,
            timeSlots: (dayData.timeSlots || []).map(slot => {
              const localStart = convertUTCTimeStringToLocalTimeString(slot.startTime, referenceDate);
              const localEnd = convertUTCTimeStringToLocalTimeString(slot.endTime, referenceDate);
              
              console.log(`📥 Converting ${dayKey} from backend:`, {
                utcStart: slot.startTime,
                utcEnd: slot.endTime,
                localStart,
                localEnd
              });
              
              return {
                startTime: localStart,
                endTime: localEnd
              };
            })
          };
          return acc;
        }, {});
        setAvailability(availabilityObject);
        console.log('✅ Availability loaded and converted:', availabilityObject);
      }
        // Initialize selected services and sub-services
        const initialServices: string[] = [];
        const initialSubServices: Record<string, string[]> = {};
        Object.values(services).forEach((serviceList: Service[]) => {
          serviceList.forEach((service) => {
            const serviceName = service.serviceDefinition.name;
            if (!initialServices.includes(serviceName)) {
              initialServices.push(serviceName);
            }
            if (service.variationName) {
              if (!initialSubServices[serviceName]) {
                initialSubServices[serviceName] = [];
              }
              initialSubServices[serviceName].push(service.variationName);
              setServicePrices(prev => ({
                ...prev,
                [`${serviceName}-${service.variationName}`]: service.price.toString()
              }));
              setServiceDurations(prev => ({
                ...prev,
                [`${serviceName}-${service.variationName}`]: formatDuration(service.duration)
              }));
            } else {
              setServicePrices(prev => ({
                ...prev,
                [serviceName]: service.price.toString()
              }));
              setServiceDurations(prev => ({
                ...prev,
                [serviceName]: formatDuration(service.duration)
              }));
            }
          });
        });
        setSelectedServices(initialServices);
        setSelectedSubServices(initialSubServices);
      } else {
        throw new Error("Could not load your profile. Please try logging in again.");
      }

      if (definitionsResult.status === 'fulfilled') {
        setServiceDefinitions(definitionsResult.value.data.data || {});
        const categories = Object.keys(definitionsResult.value.data.data);
        if (categories.length > 0) {
          setSelectedCategory(categories[0]);
        }
      } else {
        setServiceDefinitions({});
      }
    } catch (err: any) {
      setProfileData(null);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}min`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h${mins < 10 ? '0' : ''}${mins}`;
  };

  useEffect(() => {
    fetchProfileData();
  }, []);
      // --- API HANDLER FOR SAVING AVAILABILITY ---
    const handleSaveAvailability = async () => {
        console.log('🚀🚀🚀 MyProfile: handleSaveAvailability CALLED - START');
        console.log('📋 Current availability state:', JSON.stringify(availability, null, 2));
        
        try {
            // Use a reference date (next Sunday) to ensure consistent DST handling
            const referenceDate = new Date();
            // Set to next Sunday to match typical availability week
            const daysUntilSunday = (7 - referenceDate.getDay()) % 7 || 7;
            referenceDate.setDate(referenceDate.getDate() + daysUntilSunday);
            
            console.log('📅 Reference date for conversion:', referenceDate.toISOString());
            console.log('🌍 Browser timezone:', Intl.DateTimeFormat().resolvedOptions().timeZone);
            console.log('🌍 Browser timezone offset:', new Date().getTimezoneOffset(), 'minutes');
            
            // Convert local time strings to UTC before saving
            const availabilityToSave = Object.entries(availability).map(([dayKey, dayData]) => {
                console.log(`\n📝 Processing ${dayKey}:`, dayData);
                
                return {
                    day: dayKey.charAt(0).toUpperCase() + dayKey.slice(1),
                    isAvailable: dayData.isAvailable,
                    timeSlots: dayData.timeSlots.map((slot, idx) => {
                        console.log(`  Slot ${idx + 1}:`, slot);
                        
                        const utcStart = convertLocalTimeStringToUTCTimeString(slot.startTime, referenceDate);
                        const utcEnd = convertLocalTimeStringToUTCTimeString(slot.endTime, referenceDate);
                        
                        console.log(`🕐 Converting ${dayKey} slot ${idx + 1}:`, {
                            localStart: slot.startTime,
                            localEnd: slot.endTime,
                            utcStart,
                            utcEnd,
                            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
                        });
                        
                        return {
                            startTime: utcStart,
                            endTime: utcEnd
                        };
                    })
                };
            });
            
            console.log('💾 Final availability to save:', JSON.stringify(availabilityToSave, null, 2));
            
            console.log('📤 Sending to API...');
            const response = await professionalApi.updateAvailability({ availability: availabilityToSave }); 
            console.log('✅ API call successful, response:', response);
            alert("Availability saved successfully!"); 
        }
        catch (err) { 
            console.error('❌❌❌ Error saving availability:', err);
            console.error('❌ Error details:', JSON.stringify(err, null, 2));
            alert("Error saving availability."); 
        }
        
        console.log('🚀🚀🚀 MyProfile: handleSaveAvailability COMPLETED - END');
    };

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Header Section */}
      {profileData && (
        <div className="bg-gradient-to-br from-pink-100 via-pink-200 to-purple-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-8 right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-4 left-4 w-24 h-24 bg-purple-300/20 rounded-full blur-xl"></div>
          </div>
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8">
            <div className="h-8 sm:h-12"></div>
            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6">
              <div className="flex flex-col sm:flex-row items-center gap-6 flex-1">
                <div className="relative flex-shrink-0">
                  <StoryIndicator
                    userId={profileData.userId._id}
                    profileImageUrl={profileData.userId.avatar || `https://ui-avatars.com/api/?name=${profileData.userId.firstName}+${profileData.userId.lastName}`}
                    size="md"
                    onClick={() => setShowStories(true)}
                  />
                </div>
                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                      {profileData.userId.firstName} {profileData.userId.lastName}
                    </h1>
                    <span className="text-xl">👑</span>
                  </div>
                  <div className="flex items-center justify-center sm:justify-start flex-wrap gap-2 mb-3">
                    {profileData.specialties && profileData.specialties.length > 0 ? (
                      profileData.specialties.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="bg-white/50 text-gray-800">
                          {tag}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-base text-gray-800 font-medium">Beauty Professional</p>
                    )}
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-2 text-gray-700 mb-3">
                    <MapPin className="w-4 h-4" />
                    <span className="font-medium">{profileData.location?.address || 'Location not set'}</span>
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-4 flex-wrap mb-3">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < Math.round(profileData.averageRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                        />
                      ))}
                      <span className="font-bold ml-1 text-gray-900">{profileData.averageRating.toFixed(1)}</span>
                      <span className="text-gray-600 text-sm">({profileData.totalReviews} Reviews)</span>
                    </div>
                  </div>
                  <div className="max-w-md">
                    <p className="text-gray-700 text-sm leading-relaxed">{profileData.bio}</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-center gap-4">
                <div className="flex gap-3">
                  <Button className="w-10 h-10 rounded-full bg-black hover:bg-gray-800 text-white">
                    <MessageSquare className="w-5 h-5" />
                  </Button>
                  {profileData.socialMedia?.instagram && (
                    <a href={profileData.socialMedia.instagram} target="_blank" rel="noopener noreferrer">
                      <Button className="w-10 h-10 rounded-full bg-black hover:bg-gray-800 text-white">
                        <Instagram className="w-5 h-5" />
                      </Button>
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
  {profileData.paymentMethods?.map((method, index) => (
    <div key={index} className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
      <span className="text-xs text-gray-900">
        {method === 'credit-debit' ? 'Card' : method === 'cash' ? 'Cash' : method === 'interac' ? 'Interac' : method}
      </span>
    </div>
  ))}
</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">My Profile</h1>
        
        <Tabs defaultValue="services" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 gap-2 bg-gray-100 p-1 rounded-lg">
            <TabsTrigger value="services" className="data-[state=active]:bg-white data-[state=active]:text-pink-600">
              Services
            </TabsTrigger>
            <TabsTrigger value="products" className="data-[state=active]:bg-white data-[state=active]:text-pink-600">
              Products
            </TabsTrigger>
            <TabsTrigger value="gallery" className="data-[state=active]:bg-white data-[state=active]:text-pink-600">
              Gallery
            </TabsTrigger>
            <TabsTrigger value="availability" className="data-[state=active]:bg-white data-[state=active]:text-pink-600">
              Availability
            </TabsTrigger>
            <TabsTrigger value="reviews" className="data-[state=active]:bg-white data-[state=active]:text-pink-600">
              Reviews
            </TabsTrigger>
          </TabsList>

          <TabsContent value="services">
            <Services
              services={services}
              setServices={setServices}
              serviceDefinitions={serviceDefinitions}
              fetchProfileData={fetchProfileData}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedServices={selectedServices}
              setSelectedServices={setSelectedServices}
              selectedSubServices={selectedSubServices}
              setSelectedSubServices={setSelectedSubServices}
              servicePrices={servicePrices}
              setServicePrices={setServicePrices}
              serviceDurations={serviceDurations}
              setServiceDurations={setServiceDurations}
              showPromoModal={showPromoModal}
              setShowPromoModal={setShowPromoModal}
              promoService={promoService}
              setPromoService={setPromoService}
              promoData={promoData}
              setPromoData={setPromoData}
              showPricingTip={showPricingTip}
              setShowPricingTip={setShowPricingTip}
              pricingTipShown={pricingTipShown}
              setPricingTipShown={setPricingTipShown}
              priceErrors={priceErrors}
              setPriceErrors={setPriceErrors}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}

            />
          </TabsContent>

          <TabsContent value="products">
            <Products
              products={products}
              setProducts={setProducts}
              fetchProfileData={fetchProfileData}
              newProduct={newProduct}
              setNewProduct={setNewProduct}
              editingProduct={editingProduct}
              setEditingProduct={setEditingProduct}
              replyingToReview={replyingToReview}
              setReplyingToReview={setReplyingToReview}
              replyText={replyText}
              setReplyText={setReplyText}
            />
          </TabsContent>

          <TabsContent value="gallery">
            <Gallery
              gallery={gallery}
              setGallery={setGallery}
              fetchProfileData={fetchProfileData}
              isUploading={isUploading}
              setIsUploading={setIsUploading}
              newPhoto={newPhoto}
              setNewPhoto={setNewPhoto}
              showAddPortfolioForm={showAddPortfolioForm}
              setShowAddPortfolioForm={setShowAddPortfolioForm}
              formErrors={formErrors}
              setFormErrors={setFormErrors}
            />
          </TabsContent>

          <TabsContent value="availability">
            <Availability
              availability={availability}
              setAvailability={setAvailability}
              newTimeSlot={newTimeSlot}
              setNewTimeSlot={setNewTimeSlot}
              timeSlotErrors={timeSlotErrors}
              setTimeSlotErrors={setTimeSlotErrors}
              fetchProfileData={fetchProfileData}
              handleSaveAvailability={handleSaveAvailability}

              profileData={profileData}
            />
          </TabsContent>

          <TabsContent value="reviews">
            <Reviews
              reviews={reviews}
              setReviews={setReviews}
              profileData={profileData}
              replyingToReview={replyingToReview}
              setReplyingToReview={setReplyingToReview}
              replyText={replyText}
              setReplyText={setReplyText}
                        fetchProfileData={fetchProfileData} // Pass the refresh function down
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Stories Modal */}
      {profileData && (
        <Stories
          isOpen={showStories}
          onClose={() => setShowStories(false)}
          userId={profileData.userId._id}
          isOwnProfile={true}
        />
      )}
    </div>
  );
};

export default MyProfile;