import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Scissors, Sparkles, Hand, Eye, Upload, X, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import serviceApi from "@/api/serviceApi";
import professionalApi from "@/api/professionalApi";
import imageCompression from 'browser-image-compression';
import { useProfessionalPlan } from "@/hooks/useProfessionalPlan";
import FeatureLock from "@/components/FeatureLock";

// --- HELPER FUNCTIONS ---
// Helper function to check if promotion is active (not expired)
const isPromotionActive = (service: Service) => {
  return service.isOnPromotion && 
         service.promoDiscountType && 
         service.promoDiscountValue && 
         (!service.promoEndDate || new Date(service.promoEndDate) >= new Date());
};

// --- INTERFACES ---
interface ServiceImage { url: string; objectKey: string; }
interface Service { _id: string; price: number; duration: number; serviceDefinition: { name: string; category: { categoryId: string } }; variationName?: string; images: ServiceImage[]; isOnPromotion?: boolean; promoDiscountType?: 'percentage' | 'fixed'; promoDiscountValue?: number; promoDescription?: string; promoEndDate?: string; }
interface ServiceDefinition { _id: string; name: string; variations: string[]; }
interface CategoryWithServices { categoryName: string; services: ServiceDefinition[]; }
interface ServicesProps { services: Record<string, Service[]>; serviceDefinitions: Record<string, CategoryWithServices>; fetchProfileData: () => Promise<void>; }

const serviceCategories = [
  { value: "hair-styling", label: "Hair Stylist", icon: Scissors },
  { value: "makeup", label: "Makeup Artist", icon: Sparkles },
  { value: "nails-care", label: "Nail Artist", icon: Hand },
  { value: "lash-extensions", label: "Lash Artist", icon: Eye }
];

export default function Services({ services, serviceDefinitions, fetchProfileData }: ServicesProps) {
  const { isPro, isLoading: isPlanLoading } = useProfessionalPlan();
  const [selectedCategory, setSelectedCategory] = useState<string>('hair-styling');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedSubServices, setSelectedSubServices] = useState<Record<string, string[]>>({});
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [servicePrices, setServicePrices] = useState<Record<string, string>>({});
  const [serviceDurations, setServiceDurations] = useState<Record<string, string>>({});
  const [serviceImages, setServiceImages] = useState<Record<string, { file: File, previewUrl: string }[]>>({});
  const [priceErrors, setPriceErrors] = useState<{ [key: string]: string }>({});
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string[] }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoService, setPromoService] = useState<Service | null>(null);
  const [promoData, setPromoData] = useState({ discountType: 'percentage', discountValue: '', description: '', endDate: '' });
  const [showPricingTip, setShowPricingTip] = useState(false);
  const [pricingTipShown, setPricingTipShown] = useState(false);
  const [showImageUploadModal, setShowImageUploadModal] = useState(false);
  const [serviceToUpdateImages, setServiceToUpdateImages] = useState<Service | null>(null);
  const [newPhotos, setNewPhotos] = useState<{ file: File, previewUrl: string }[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const getServicesForCategory = (categoryId: string) => serviceDefinitions[categoryId]?.services || [];
  const getSpecialties = (serviceName: string) => { 
    for (const catId in serviceDefinitions) { 
      const serviceDef = serviceDefinitions[catId].services.find(s => s.name === serviceName); 
      if (serviceDef) return serviceDef.variations || []; 
    } 
    return []; 
  };
  const getDurationOptions = () => (
    <>
      <option value="">Select time</option>
      <option value="15min">15 minutes</option>
      <option value="30min">30 minutes</option>
      <option value="45min">45 minutes</option>
      <option value="1h">1 hour</option>
      <option value="1h15min">1h 15min</option>
      <option value="1h30min">1h 30min</option>
      <option value="1h45min">1h 45min</option>
      <option value="2h">2 hours</option>
      <option value="2h30min">2h 30min</option>
      <option value="3h">3 hours</option>
      <option value="3h30min">3h 30min</option>
      <option value="4h">4 hours</option>
      <option value="4h30min">4h 30min</option>
      <option value="5h">5 hours</option>
      <option value="6h">6 hours</option>
      <option value="6h30min">6h 30min</option>
      <option value="7h">7 hours</option>
      <option value="8h">8 hours</option>
    </>
  );
  const formatDuration = (minutes: number): string => { 
    if (!minutes) return ""; 
    const h = Math.floor(minutes / 60); 
    const m = minutes % 60; 
    if (h > 0 && m > 0) return `${h}h${m}min`; 
    if (h > 0) return `${h}h`; 
    if (m > 0) return `${m}min`; 
    return ""; 
  };
  const parseDuration = (durationStr: string): number => { 
    if (!durationStr) return 0; 
    const hoursMatch = durationStr.match(/(\d+)h/); 
    const minsMatch = durationStr.match(/(\d+)min/); 
    let totalMinutes = 0; 
    if (hoursMatch) totalMinutes += parseInt(hoursMatch[1]) * 60; 
    if (minsMatch) totalMinutes += parseInt(minsMatch[1]); 
    return totalMinutes; 
  };
  const calculateDiscountedPrice = (price: number, type?: string, value?: number) => { 
    if (!type || !value) return price; 
    if (type === 'percentage') return price - (price * value / 100); 
    return Math.max(0, price - value); 
  };
  const clearValidationErrors = () => { 
    if (Object.keys(validationErrors).length > 0) setValidationErrors({}); 
  };

  const handleUpdateService = async (serviceId: string, updates: { price?: number; duration?: number }) => { 
    try { 
      await serviceApi.updateService(serviceId, updates); 
      await fetchProfileData(); 
    } catch (err) { 
      alert("Error updating service."); 
    }
  };
  const handleRemoveService = async (serviceId: string) => { 
    if(window.confirm("Are you sure?")) { 
      try { 
        await serviceApi.deleteService(serviceId); 
        await fetchProfileData(); 
      } catch (err) { 
        alert("Error removing service."); 
      } 
    } 
  };
  const handleSavePromotion = async () => { 
    if (!promoService) return; 
    try { 
      await serviceApi.updatePromotion(promoService._id, { isOnPromotion: true, ...promoData }); 
      await fetchProfileData(); 
      setShowPromoModal(false); 
    } catch (err) { 
      alert("Error saving promotion."); 
    }
  };
  const handleRemovePromotion = async (service: Service) => { 
    try { 
      await serviceApi.updatePromotion(service._id, { isOnPromotion: false }); 
      await fetchProfileData(); 
    } catch (err) { 
      alert("Error removing promotion."); 
    }
  };
  const handleServiceToggle = (serviceName: string) => { 
    clearValidationErrors(); 
    setSelectedServices(prev => { 
      const isSelected = prev.includes(serviceName); 
      if (isSelected) { 
        setSelectedSubServices(prevSub => { 
          const newSub = { ...prevSub }; 
          delete newSub[serviceName]; 
          return newSub; 
        }); 
        return prev.filter(s => s !== serviceName); 
      } else { 
        return [...prev, serviceName]; 
      } 
    }); 
  };
  const handleSpecialtyToggle = (serviceName: string, specialty: string) => { 
    clearValidationErrors(); 
    setSelectedSubServices(prev => { 
      const current = prev[serviceName] || []; 
      const isSelected = current.includes(specialty); 
      return { ...prev, [serviceName]: isSelected ? current.filter(s => s !== specialty) : [...current, specialty] }; 
    }); 
  };
  const handlePriceChange = (key: string, price: string) => { 
    setServicePrices(p => ({ ...p, [key]: price })); 
    setPriceErrors(e => ({ ...e, [key]: '' })); 
    if (price && parseFloat(price) < 10) { 
      setPriceErrors(e => ({ ...e, [key]: 'Min price is $10' })); 
    } 
  };
  const handleDurationChange = (key: string, duration: string) => { 
    setServiceDurations(d => ({ ...d, [key]: duration })); 
  };
  const handlePricingTipShow = () => { 
    if (!pricingTipShown) { 
      setShowPricingTip(true); 
      setPricingTipShown(true); 
    } 
  };

  const handleFileChange = async (key: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files; 
    if (!files) return;
    const currentImages = serviceImages[key] || [];
    const allowedFiles = Array.from(files).slice(0, 5 - currentImages.length);
    if (allowedFiles.length === 0) { 
      alert("Maximum 5 images per service."); 
      return; 
    }
    
    setIsUploading(true);
    // Compress to 800px max (matches backend resizing) with good quality
    const options = { maxSizeMB: 1, maxWidthOrHeight: 800, useWebWorker: true, initialQuality: 0.85 };
    const compressed = await Promise.all(
      allowedFiles.map(async f => { 
        try { 
          const compressedFile = await imageCompression(f, options); 
          return { file: compressedFile, previewUrl: URL.createObjectURL(compressedFile) }; 
        } catch (e) { 
          return null; 
        }
      })
    );
    setServiceImages(prev => ({ 
      ...prev, 
      [key]: [...currentImages, ...compressed.filter(Boolean) as any] 
    }));
    setIsUploading(false);
  };

  const handleRemoveNewPhoto = (key: string, indexToRemove: number) => {
    setServiceImages(prev => ({ 
      ...prev, 
      [key]: (prev[key] || []).filter((_, index) => index !== indexToRemove) 
    }));
  };

  const handleSaveServices = async () => {
    setIsSaving(true);
    try {
      const servicesToAdd: any[] = [];
      const allFilesToUpload: { key: string, file: File }[] = [];
      selectedServices.forEach(serviceName => {
        const categoryData = Object.values(serviceDefinitions).find(cat => cat.services.some(s => s.name === serviceName));
        const serviceDef = categoryData?.services.find(s => s.name === serviceName);
        if (!serviceDef) return;
        const subServices = selectedSubServices[serviceName] || [];
        if (subServices.length > 0) {
          subServices.forEach(subService => {
            const key = `${serviceName}-${subService}`;
            servicesToAdd.push({ 
              serviceDefinitionId: serviceDef._id, 
              variationName: subService, 
              price: parseInt(servicePrices[key]), 
              duration: parseDuration(serviceDurations[key]), 
              imageKey: key 
            });
            (serviceImages[key] || []).forEach(img => allFilesToUpload.push({ key, file: img.file }));
          });
        } else {
          servicesToAdd.push({ 
            serviceDefinitionId: serviceDef._id, 
            price: parseInt(servicePrices[serviceName]), 
            duration: parseDuration(serviceDurations[serviceName]), 
            imageKey: serviceName 
          });
          (serviceImages[serviceName] || []).forEach(img => allFilesToUpload.push({ key: serviceName, file: img.file }));
        }
      });

      const presignedUrlPayload = allFilesToUpload.map(f => ({ fileName: f.file.name, fileType: f.file.type }));
      const presignedRes = await professionalApi.getPresignedUrl({ files: presignedUrlPayload, folder: 'services' });
      const presignedData = presignedRes.data.data;
      await Promise.all(
        presignedData.map((data: any, i: number) => 
          fetch(data.uploadUrl, { 
            method: 'PUT', 
            body: allFilesToUpload[i].file, 
            headers: { 'Content-Type': allFilesToUpload[i].file.type } 
          })
        )
      );
      
      let presignedIndex = 0;
      const finalPayload = servicesToAdd.map(service => {
        const imageCount = (serviceImages[service.imageKey] || []).length;
        const images = presignedData.slice(presignedIndex, presignedIndex + imageCount).map((d: any) => ({ objectKey: d.objectKey }));
        presignedIndex += imageCount;
        const { imageKey, ...rest } = service;
        return { ...rest, images };
      });
      
      await serviceApi.createService(finalPayload);
      await fetchProfileData();
      alert("Services saved successfully!");
      setSelectedServices([]); 
      setSelectedSubServices({}); 
      setServicePrices({}); 
      setServiceDurations({}); 
      setServiceImages({});
    } catch (err) {
      alert("Error saving services.");
    } finally {
      setIsSaving(false);
    }
  };

  const openImageUploadModal = (service: Service) => { 
    setServiceToUpdateImages(service); 
    setShowImageUploadModal(true); 
  };

  const handleSaveImages = async () => {
    if (!serviceToUpdateImages || newPhotos.length === 0) return;
    setIsUploading(true);
    try {
      const filesToUpload = newPhotos.map(p => ({ fileName: p.file.name, fileType: p.file.type }));
      // Use service-specific endpoint which uses 'services' folder
      const presignedRes = await serviceApi.getServiceImagePresignedUrl(serviceToUpdateImages._id, { files: filesToUpload });
      const presignedData = presignedRes.data.data;
      await Promise.all(
        presignedData.map(async (data: any, i: number) => {
          // Use the normalized content type from the presigned URL response, or fallback to file type
          const contentType = data.contentType || newPhotos[i].file.type;
          const response = await fetch(data.uploadUrl, { 
            method: 'PUT', 
            body: newPhotos[i].file, 
            headers: { 'Content-Type': contentType } 
          });
          if (!response.ok) {
            throw new Error(`Upload failed for ${newPhotos[i].file.name}: ${response.statusText}`);
          }
        })
      );
      const imagesMetadata = presignedData.map((data: any) => ({ objectKey: data.objectKey }));
      await serviceApi.addImagesToService(serviceToUpdateImages._id, { images: imagesMetadata });
      await fetchProfileData();
      setShowImageUploadModal(false);
      setNewPhotos([]);
      setServiceToUpdateImages(null);
      alert("Images saved successfully!");
    } catch (err: any) {
      alert(`Error: ${err.message || "Image upload failed."}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container mx-auto py-16 bg-gradient-to-b from-gray-50 to-gray-100 min-h-screen">
      {/* Select Services Section */}
      <section id="services-section" className="mb-16 bg-white rounded-2xl shadow-lg p-10 border border-gray-100">
        <h2 className="text-4xl font-bold text-gray-900 mb-8 tracking-tight">Choose Your Services</h2>
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-8">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-transparent p-0">
            {serviceCategories.map((category) => {
              const Icon = category.icon;
              return (
                <TabsTrigger
                  key={category.value}
                  value={category.value}
                  className="py-4 px-6 rounded-xl font-semibold text-gray-800 bg-gray-100 hover:bg-gray-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-pink-600 data-[state=active]:text-white transition-all duration-300 flex items-center gap-3 shadow-sm hover:shadow-md"
                >
                  <Icon className="h-6 w-6" />
                  <span>{category.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
          {serviceCategories.map((category) => (
            <TabsContent key={category.value} value={category.value} className="mt-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {getServicesForCategory(category.value).map(service => {
                  const isSelected = selectedServices.includes(service.name);
                  return (
                    <button
                      key={service._id}
                      onClick={() => handleServiceToggle(service.name)}
                      className={`p-4 rounded-xl font-semibold text-sm transition-all duration-300 ${
                        isSelected
                          ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white border-pink-600'
                          : 'bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 hover:border-pink-400 hover:scale-105'
                      } shadow-md hover:shadow-lg`}
                    >
                      {service.name}
                    </button>
                  );
                })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      {/* Specialties Section */}
      {selectedServices.map(serviceName => {
        const specialties = getSpecialties(serviceName);
        if (specialties.length === 0) return null;
        return (
          <section key={serviceName} className="mb-16 bg-white rounded-2xl shadow-lg p-10 border border-gray-100">
            <h3 className="text-3xl font-bold text-gray-900 mb-6 tracking-tight">
              {serviceName} Specialties
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {specialties.map(specialty => {
                const isSelected = (selectedSubServices[serviceName] || []).includes(specialty);
                return (
                  <button
                    key={`${serviceName}-${specialty}`}
                    onClick={() => handleSpecialtyToggle(serviceName, specialty)}
                    className={`p-4 rounded-xl font-semibold text-sm transition-all duration-300 ${
                      isSelected
                        ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white border-pink-600'
                        : 'bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 hover:border-pink-400 hover:scale-105'
                    } shadow-md hover:shadow-lg`}
                  >
                    {specialty}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Pricing and Images Section */}
      {(selectedServices.filter(s => getSpecialties(s).length === 0).length > 0 || 
        Object.keys(selectedSubServices).some(key => selectedSubServices[key].length > 0)) && (
        <section id="pricing-section" className="mb-16 bg-white rounded-2xl shadow-lg p-10 border border-gray-100">
          <h2 className="text-4xl font-bold text-gray-900 mb-8 tracking-tight">
            Set Pricing & Images
          </h2>
          <div className="space-y-10">
            {selectedServices.filter(s => getSpecialties(s).length === 0).map(service => {
              const key = service;
              return (
                <div key={key} className="border border-gray-200 rounded-2xl p-8 bg-gradient-to-br from-gray-50 to-gray-100">
                  <div className="font-bold text-2xl text-gray-800 mb-6">{service}</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-2">Price</label>
                      <div className="flex items-center space-x-3">
                        <span className="text-gray-600 font-medium">$</span>
                        <Input
                          type="number"
                          value={servicePrices[key] || ''}
                          onChange={(e) => handlePriceChange(key, e.target.value)}
                          onFocus={handlePricingTipShow}
                          min="0"
                          className="border-gray-300 focus:ring-pink-500 focus:border-pink-500 rounded-xl shadow-sm"
                        />
                      </div>
                      {priceErrors[key] && <p className="text-red-500 text-sm mt-2">{priceErrors[key]}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-2">Duration</label>
                      <select
                        value={serviceDurations[key] || ''}
                        onChange={(e) => handleDurationChange(key, e.target.value)}
                        className="w-full px-4 py-3 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
                      >
                        {getDurationOptions()}
                      </select>
                    </div>
                  </div>
                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                      <span>Add Images (up to 5)</span>
                      <span className="text-xs text-gray-500">{(serviceImages[key]?.length || 0)}/5</span>
                    </label>
                    <div className="grid grid-cols-5 gap-4">
                      {(serviceImages[key] || []).map((photo, index) => (
                        <div key={index} className="relative w-28 h-28 group rounded-xl overflow-hidden">
                          <img src={photo.previewUrl} className="w-full h-full object-cover shadow-md" />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                            <button
                              onClick={() => handleRemoveNewPhoto(key, index)}
                              className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(serviceImages[key]?.length || 0) < 5 && (
                        <div
                          onClick={() => imageInputRef.current?.click()}
                          className="w-28 h-28 bg-gray-100 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all duration-300"
                        >
                          <input
                            type="file"
                            ref={imageInputRef}
                            onChange={(e) => handleFileChange(key, e)}
                            className="hidden"
                            multiple
                            accept="image/*"
                          />
                          {isUploading ? (
                            <div className="flex flex-col items-center">
                              <Loader2 className="animate-spin text-pink-500" size={28} />
                              <span className="text-xs text-gray-600 mt-2">Uploading...</span>
                            </div>
                          ) : (
                            <>
                              <Upload className="text-pink-500" size={28} />
                              <span className="text-xs text-gray-600 mt-2">Upload Image</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {Object.entries(selectedSubServices).map(([service, specialties]) => 
              specialties.map(specialty => {
                const key = `${service}-${specialty}`;
                return (
                  <div key={key} className="border border-gray-200 rounded-2xl p-8 bg-gradient-to-br from-gray-50 to-gray-100">
                    <div className="font-bold text-2xl text-gray-800 mb-6">{`${service} - ${specialty}`}</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-600 mb-2">Price</label>
                        <div className="flex items-center space-x-3">
                          <span className="text-gray-600 font-medium">$</span>
                          <Input
                            type="number"
                            value={servicePrices[key] || ''}
                            onChange={(e) => handlePriceChange(key, e.target.value)}
                            onFocus={handlePricingTipShow}
                            className="border-gray-300 focus:ring-pink-500 focus:border-pink-500 rounded-xl shadow-sm"
                          />
                        </div>
                        {priceErrors[key] && <p className="text-red-500 text-sm mt-2">{priceErrors[key]}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-600 mb-2">Duration</label>
                        <select
                          value={serviceDurations[key] || ''}
                          onChange={(e) => handleDurationChange(key, e.target.value)}
                          className="w-full px-4 py-3 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
                        >
                          {getDurationOptions()}
                      </select>
                    </div>
                  </div>
                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                      <span>Add Images (up to 5)</span>
                      <span className="text-xs text-gray-500">{(serviceImages[key]?.length || 0)}/5</span>
                    </label>
                    <div className="grid grid-cols-5 gap-4">
                      {(serviceImages[key] || []).map((photo, index) => (
                        <div key={index} className="relative w-28 h-28 group rounded-xl overflow-hidden">
                          <img src={photo.previewUrl} className="w-full h-full object-cover shadow-md" />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                            <button
                              onClick={() => handleRemoveNewPhoto(key, index)}
                              className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(serviceImages[key]?.length || 0) < 5 && (
                        <div
                          onClick={() => imageInputRef.current?.click()}
                          className="w-28 h-28 bg-gray-100 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all duration-300"
                        >
                          <input
                            type="file"
                            ref={imageInputRef}
                            onChange={(e) => handleFileChange(key, e)}
                            className="hidden"
                            multiple
                            accept="image/*"
                          />
                          {isUploading ? (
                            <div className="flex flex-col items-center">
                              <Loader2 className="animate-spin text-pink-500" size={28} />
                              <span className="text-xs text-gray-600 mt-2">Uploading...</span>
                            </div>
                          ) : (
                            <>
                              <Upload className="text-pink-500" size={28} />
                              <span className="text-xs text-gray-600 mt-2">Upload Image</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    )}

      {/* Save Services Button */}
      <div className="flex justify-end mt-10">
        <Button
          onClick={handleSaveServices}
          disabled={isSaving}
          className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white px-10 py-3 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
        >
          {isSaving && <Loader2 className="animate-spin mr-2" />}
          Save Services
        </Button>
      </div>

      {/* Current Services Section */}
      {Object.values(services).flat().length > 0 && (
        <section className="mt-16 pt-10 border-t border-gray-200">
          <h2 className="text-4xl font-bold text-gray-900 mb-8 tracking-tight">Your Current Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Object.entries(services).map(([categoryId, categoryServices]) => 
              categoryServices.map((service) => (
                <div key={service._id} className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-all duration-300">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h4 className="text-xl font-bold text-gray-800 tracking-tight">
                        {service.variationName || service.serviceDefinition.name}
                      </h4>
                      {isPromotionActive(service) && (
                        <Badge className="bg-pink-100 text-pink-600 mt-3 font-semibold">
                          Promo: {service.promoDiscountType === 'percentage' ? `${service.promoDiscountValue}% off` : `$${service.promoDiscountValue} off`}
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-3 flex-shrink-0">
                      {isPro ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => { setPromoService(service); setShowPromoModal(true); }}
                          className="border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl"
                        >
                          {isPromotionActive(service) ? 'Edit Promo' : 'Add Promo'}
                        </Button>
                      ) : (
                        <div className="relative">
                          <FeatureLock 
                            featureName="Promotions & Discounts"
                            description="Upgrade to Pro to add promotions and discounts to your services"
                            className="rounded-xl"
                            showOverlay={false}
                          />
                        </div>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemoveService(service._id)}
                        className="border-red-300 text-red-600 hover:bg-red-50 rounded-xl"
                      >
                        Delete
                      </Button>
                    
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-2">Price</label>
                      <div className="flex items-center space-x-3">
                        <span className="text-gray-600 font-medium">$</span>
                        <Input
                          type="number"
                          value={service.price}
                          onChange={(e) => handleUpdateService(service._id, { price: Number(e.target.value) })}
                          className="border-gray-300 focus:ring-pink-500 focus:border-pink-500 rounded-xl shadow-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-600 mb-2">Duration</label>
                      <select
                        value={formatDuration(service.duration)}
                        onChange={(e) => handleUpdateService(service._id, { duration: parseDuration(e.target.value) })}
                        className="w-full px-4 py-3 text-sm border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
                      >
                        {getDurationOptions()}
                      </select>
                    </div>
                  </div>
                  <div className="border-t border-gray-200 pt-6">
                    <Carousel className="w-full max-w-sm mx-auto">
                      <CarouselContent>
                        {service.images.length > 0 ? (
                          service.images.map((img, index) => (
                            <CarouselItem key={img.objectKey}>
                              <img
                                src={img.url}
                                className="w-full h-56 object-cover rounded-xl shadow-md"
                                alt={`${service.variationName || service.serviceDefinition.name} image ${index + 1}`}
                                loading={index === 0 ? "eager" : "lazy"}
                              />
                            </CarouselItem>
                          ))
                        ) : (
                          <CarouselItem>
                            <div className="w-full h-56 bg-gray-100 rounded-xl flex items-center justify-center">
                              <span className="text-gray-500 font-medium">No Images</span>
                            </div>
                          </CarouselItem>
                        )}
                      </CarouselContent>
                      {service.images.length > 1 && (
                        <>
                          <CarouselPrevious className="left-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white hover:from-pink-600 hover:to-pink-700 rounded-full" />
                          <CarouselNext className="right-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white hover:from-pink-600 hover:to-pink-700 rounded-full" />
                        </>
                      )}
                    </Carousel>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Image Upload Modal */}
      <Dialog open={showImageUploadModal} onOpenChange={(isOpen) => { 
        if (!isOpen) { 
          setShowImageUploadModal(false); 
          setNewPhotos([]); 
          setServiceToUpdateImages(null); 
        }
      }}>
        <DialogContent className="max-w-4xl bg-white rounded-2xl shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Manage Images for {serviceToUpdateImages?.variationName || serviceToUpdateImages?.serviceDefinition.name}</DialogTitle>
            <DialogDescription className="text-gray-600">Add up to 5 high-quality photos to showcase your service.</DialogDescription>
          </DialogHeader>
          <div className="py-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
              <span>Images</span>
              <span className="text-xs text-gray-500">{(serviceToUpdateImages?.images.length || 0) + newPhotos.length}/5</span>
            </label>
            <div className="grid grid-cols-5 gap-4">
              {serviceToUpdateImages?.images.map(img => (
                <div key={img.objectKey} className="relative w-28 h-28 group rounded-xl overflow-hidden">
                  <img src={img.url} className="w-full h-full object-cover shadow-md" />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                    <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300">Saved</span>
                  </div>
                </div>
              ))}
              {newPhotos.map((photo, index) => (
                <div key={index} className="relative w-28 h-28 group rounded-xl overflow-hidden">
                  <img src={photo.previewUrl} className="w-full h-full object-cover shadow-md" />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                    <button
                      onClick={() => setNewPhotos(prev => prev.filter((_, i) => i !== index))}
                      className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {(serviceToUpdateImages?.images.length || 0) + newPhotos.length < 5 && (
                <div
                  onClick={() => imageInputRef.current?.click()}
                  className="w-28 h-28 bg-gray-100 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all duration-300"
                >
                  <input
                    type="file"
                    ref={imageInputRef}
                    onChange={(e) => {
                      const files = e.target.files;
                      if (!files) return;
                      const allowedFiles = Array.from(files).slice(0, 5 - ((serviceToUpdateImages?.images.length || 0) + newPhotos.length));
                      if (allowedFiles.length === 0) {
                        alert("Maximum 5 images per service.");
                        return;
                      }
                      setIsUploading(true);
                      Promise.all(
                        allowedFiles.map(async f => {
                          try {
                            const compressedFile = await imageCompression(f, { maxSizeMB: 1, maxWidthOrHeight: 800, useWebWorker: true, initialQuality: 0.85 });
                            return { file: compressedFile, previewUrl: URL.createObjectURL(compressedFile) };
                          } catch (e) {
                            return null;
                          }
                        })
                      ).then(compressed => {
                        setNewPhotos(prev => [...prev, ...compressed.filter(Boolean) as any]);
                        setIsUploading(false);
                      });
                    }}
                    className="hidden"
                    multiple
                    accept="image/*"
                  />
                  {isUploading ? (
                    <div className="flex flex-col items-center">
                      <Loader2 className="animate-spin text-pink-500" size={28} />
                      <span className="text-xs text-gray-600 mt-2">Uploading...</span>
                    </div>
                  ) : (
                    <>
                      <Upload className="text-pink-500" size={28} />
                      <span className="text-xs text-gray-600 mt-2">Upload Image</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-4">
            <Button
              variant="outline"
              onClick={() => { setShowImageUploadModal(false); setNewPhotos([]); }}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveImages}
              disabled={isUploading || newPhotos.length === 0}
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-xl"
            >
              {isUploading ? "Saving..." : `Save ${newPhotos.length} Image(s)`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Promotion Modal */}
      <Dialog open={showPromoModal} onOpenChange={setShowPromoModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Add/Edit Promotion</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-2">Discount Type</label>
              <Select
                value={promoData.discountType}
                onValueChange={(v) => setPromoData(d => ({ ...d, discountType: v }))}
              >
                <SelectTrigger className="border-gray-300 focus:ring-pink-500 rounded-xl shadow-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed">Fixed Amount</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-2">Discount Value</label>
              <Input
                type="number"
                value={promoData.discountValue}
                onChange={(e) => setPromoData(d => ({ ...d, discountValue: e.target.value }))}
                className="border-gray-300 focus:ring-pink-500 rounded-xl shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-2">Description</label>
              <Input
                value={promoData.description}
                onChange={(e) => setPromoData(d => ({ ...d, description: e.target.value }))}
                className="border-gray-300 focus:ring-pink-500 rounded-xl shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-2">End Date</label>
              <Input
                type="date"
                value={promoData.endDate}
                onChange={(e) => setPromoData(d => ({ ...d, endDate: e.target.value }))}
                min={new Date().toISOString().split('T')[0]}
                className="border-gray-300 focus:ring-pink-500 rounded-xl shadow-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-4 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowPromoModal(false)}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSavePromotion}
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-xl"
            >
              Save Promotion
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pricing Tip Modal */}
      <Dialog open={showPricingTip} onOpenChange={setShowPricingTip}>
        <DialogContent className="max-w-md bg-white rounded-2xl shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Pricing Tip</DialogTitle>
          </DialogHeader>
          <p className="py-6 text-sm text-gray-600 leading-relaxed">
            Set competitive prices based on your experience and local market rates. Ensure prices reflect the quality of your services. Minimum price is 10 CAD.
          </p>
          <div className="flex justify-end mt-6">
            <Button
              onClick={() => setShowPricingTip(false)}
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-xl"
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}