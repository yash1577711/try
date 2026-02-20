// /src/components/profile/ServicesTab.tsx

import React, { useState, useEffect, useRef } from 'react';
import { Service, ServiceDefinition, CategoryWithServices, Product } from '../../pages/profile/profileTypes';
import serviceApi from "@/api/serviceApi";
import professionalApi from "@/api/professionalApi";
import productApi from "@/api/productApi";
import { useLanguage } from "@/contexts/LanguageContext";
import { colors } from '@/lib/colors';
import { Lightbulb } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { translateServiceName, translateVariation, translateCategory, translateServiceDisplayName } from '@/utils/serviceTranslations';

// --- INLINE ICONS & UI ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const Plus: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></Icon>;
const Upload: React.FC<{className?: string, size?: number}> = ({className, size}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg></Icon>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Edit: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></Icon>;
const Trash2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></Icon>;
const ChevronDown: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></Icon>;
const Clock: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></Icon>;


const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline' | 'ghost', children: React.ReactNode }> = ({ children, className, ...props }) => <button className={`font-bold rounded-full transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${className}`} {...props}>{children}</button>;
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => <input className={`w-full p-2 border rounded-md ${className}`} {...props} />;

// --- HELPER FUNCTIONS ---
// Helper function to check if promotion is active (not expired)
const isPromotionActive = (service: Service) => {
  return service.isOnPromotion && 
         service.promoDiscountType && 
         service.promoDiscountValue && 
         (!service.promoEndDate || new Date(service.promoEndDate) >= new Date());
};

// Helper function to calculate discounted price
const calculateDiscountedPrice = (service: Service) => {
  if (!isPromotionActive(service)) {
    return service.price;
  }

  const originalPrice = service.price;
  const discountType = service.promoDiscountType!; // Safe to use ! since isPromotionActive checks these
  const discountValue = service.promoDiscountValue!; // Safe to use ! since isPromotionActive checks these

  let discountedPrice;

  if (discountType === 'percentage') {
    // Percentage discount: price * (1 - discount / 100)
    discountedPrice = originalPrice * (1 - discountValue / 100);
  } else if (discountType === 'fixed') {
    // Fixed amount discount: price - discount
    discountedPrice = originalPrice - discountValue;
  } else {
    // Invalid discount type, return original price
    return originalPrice;
  }

  // Ensure price doesn't go below 0
  return Math.max(0, Math.round(discountedPrice * 100) / 100);
};

interface ComboboxOption { value: string; label: string; }
interface ComboboxProps {
  options: ComboboxOption[]; value: string; onChange: (value: string) => void; placeholder: string; disabled?: boolean; t: (key: string) => string;
}
const Combobox: React.FC<ComboboxProps> = ({ options, value, onChange, placeholder, disabled, t }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const comboboxRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find(opt => opt.value === value);
    
    // Debug logging
    console.log('🔍 Combobox Debug:', { 
        value, 
        options: options.map(opt => ({ value: opt.value, label: opt.label })), 
        selectedOption,
        placeholder 
    });
    const fuzzySearch = (pattern: string, text: string) => { const search = pattern.toLowerCase().replace(/\s/g, ''); const target = text.toLowerCase(); let searchIndex = 0; for (let i = 0; i < target.length; i++) { if (search[searchIndex] === target[i].replace(/\s/g, '')) { if(searchIndex < search.length) searchIndex++; } } return searchIndex === search.length; };
    const filteredOptions = query === '' ? options : options.filter(option => fuzzySearch(query, option.label));
    useEffect(() => { const handleClickOutside = (event: MouseEvent) => { if (comboboxRef.current && !comboboxRef.current.contains(event.target as Node)) { setIsOpen(false); setQuery(''); } }; document.addEventListener("mousedown", handleClickOutside); return () => document.removeEventListener("mousedown", handleClickOutside); }, []);
    const handleSelect = (optionValue: string) => { onChange(optionValue); setQuery(''); setIsOpen(false); };
    return (
        <div className="relative w-full" ref={comboboxRef}>
            <div className="relative">
                <Input type="text" onClick={() => !disabled && setIsOpen(true)} onFocus={() => { if (!disabled) { setIsOpen(true); setQuery(selectedOption ? selectedOption.label : ''); } }} onChange={(e) => setQuery(e.target.value)} value={isOpen ? query : (selectedOption?.label || '')} placeholder={placeholder} disabled={disabled} className={`w-full h-[46px] pr-10 ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white border-gray-300 text-gray-800 hover:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500'}`}/>
                <button type="button" onClick={() => !disabled && setIsOpen(!isOpen)} disabled={disabled} className="absolute inset-y-0 right-0 flex items-center pr-3"><ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} /></button>
            </div>
            {isOpen && !disabled && (
                <div className="absolute z-10 top-full mt-2 w-full max-h-60 overflow-y-auto bg-white rounded-lg shadow-lg border border-gray-200 animate-in fade-in duration-200">
                    <ul className="py-1">{filteredOptions.length > 0 ? (filteredOptions.map((option) => (<li key={option.value} className="px-4 py-2 text-gray-700 hover:bg-pink-50 cursor-pointer" onMouseDown={(e) => {e.preventDefault(); handleSelect(option.value);}}>{option.label}</li>))) : (<li className="px-4 py-2 text-gray-500">{t('servicesTab.noResultsFound').replace('{query}', query)}</li>)}</ul>
                </div>
            )}
        </div>
    );
};

interface NewPhoto { file: File; previewUrl: string; isExisting?: boolean; objectKey?: string; }
interface NewProduct {
    name: string;
    price: string;
    description: string;
    image: File | null;
    previewUrl: string;
}

interface ServiceFormData {
    category: string; serviceDefinitionId: string; specialty?: string; price: string; duration: string; images: NewPhoto[]; sellsProducts: boolean; products: string[]; newProducts: NewProduct[];
    customServiceName?: string;
    // Discount fields
    isOnPromotion: boolean; promoDiscountType: 'percentage' | 'fixed'; promoDiscountValue: string; promoDescription: string; promoEndDate: string;
}
const emptyServiceState: ServiceFormData = { 
    category: '', serviceDefinitionId: '', specialty: '', price: '', duration: '', images: [], sellsProducts: false, products: [], newProducts: [],
    customServiceName: '',
    isOnPromotion: false, promoDiscountType: 'percentage', promoDiscountValue: '', promoDescription: '', promoEndDate: ''
};
const getDurationOptions = (): ComboboxOption[] => [ { value: "15", label: "15 minutes" }, { value: "30", label: "30 minutes" }, { value: "45", label: "45 minutes" }, { value: "60", label: "1 hour" }, { value: "75", label: "1h 15min" }, { value: "90", label: "1h 30min" }, { value: "105", label: "1h 45min" }, { value: "120", label: "2 hours" }, { value: "150", label: "2h 30min" }, { value: "180", label: "3 hours" }, { value: "210", label: "3h 30min" }, { value: "240", label: "4 hours" }, { value: "270", label: "4h 30min" }, { value: "300", label: "5 hours" }, { value: "360", label: "6 hours" }, { value: "390", label: "6h 30min" }, { value: "420", label: "7 hours" }, { value: "480", label: "8 hours" }];

interface ServicesTabProps {
    services: Record<string, Service[]>;
    serviceDefinitions: Record<string, CategoryWithServices>;
    products: Product[];
    fetchProfileData: () => Promise<void>;
}

export default function ServicesTab({ services, serviceDefinitions, products, fetchProfileData }: ServicesTabProps) {
  const { t, language } = useLanguage();
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [currentService, setCurrentService] = useState<ServiceFormData>(emptyServiceState);
  const [currentImageIndex, setCurrentImageIndex] = useState<Record<string, number>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [showPricingTipModal, setShowPricingTipModal] = useState(false);
  const [hasSeenPricingTip, setHasSeenPricingTip] = useState(false);
  const [newProduct, setNewProduct] = useState<NewProduct>({
    name: '',
    price: '',
    description: '',
    image: null,
    previewUrl: ''
  });
  
  const allServices = Object.values(services).flat();

  const handleAddNewClick = () => { 
    setEditingId(null); 
    setCurrentService(emptyServiceState); 
    setShowForm(true); 
    setErrors({}); 
    setHasSeenPricingTip(false); // Reset when starting a new service
  };
  const handleCancel = () => { 
    setShowForm(false); 
    setEditingId(null); 
    setErrors({}); 
    setShowNewProductForm(false);
    setNewProduct({ name: '', price: '', description: '', image: null, previewUrl: '' });
  };

  const handleEdit = (serviceToEdit: Service) => {
    console.log('🔍 Editing service:', serviceToEdit);
    console.log('🔍 Service definition structure:', serviceToEdit.serviceDefinition);
    console.log('🔍 Service definition category:', serviceToEdit.serviceDefinition.category);
    console.log('🔍 Service definitions available:', Object.keys(serviceDefinitions).length > 0);
    
    const categoryId = serviceToEdit.serviceDefinition.category?.categoryId;
    console.log('🔍 Extracted categoryId:', categoryId);
    
    // Fallback: if categoryId is not available, try to find it from service definitions
    let finalCategoryId = categoryId;
    if (!finalCategoryId && serviceToEdit.serviceDefinition._id) {
      // Find the category by looking through all service definitions
      for (const [catId, catData] of Object.entries(serviceDefinitions)) {
        const serviceDef = catData.services.find(s => s._id === serviceToEdit.serviceDefinition._id);
        if (serviceDef) {
          finalCategoryId = catId;
          console.log('🔍 Found categoryId from service definitions:', finalCategoryId);
          break;
        }
      }
    }
    
    // Check if service definitions are loaded
    if (Object.keys(serviceDefinitions).length === 0) {
      console.log('⚠️ Service definitions not loaded yet, waiting...');
      // Wait a bit and try again
      setTimeout(() => handleEdit(serviceToEdit), 100);
      return;
    }
    
    // Check if we have a valid categoryId
    if (!finalCategoryId) {
      console.error('❌ Could not determine categoryId for service:', serviceToEdit);
      alert('Error: Could not determine service category. Please try again.');
      return;
    }
    
    const newServiceState = {
        category: finalCategoryId, 
        serviceDefinitionId: serviceToEdit.serviceDefinition._id, 
        specialty: serviceToEdit.variationName || '',
        price: serviceToEdit.price.toString(), 
        duration: serviceToEdit.duration.toString(),
        images: serviceToEdit.images?.map(img => ({ 
            file: new File([], img.objectKey), 
            previewUrl: img.url,
            isExisting: true, // Mark existing images
            objectKey: img.objectKey // Store the object key separately
        })) || [],
        sellsProducts: false, // Products are no longer linked to services
        products: [], // Products are no longer linked to services
        newProducts: [], // Products are no longer linked to services
        // Discount fields
        isOnPromotion: serviceToEdit.isOnPromotion || false,
        promoDiscountType: serviceToEdit.promoDiscountType || 'percentage',
        promoDiscountValue: serviceToEdit.promoDiscountValue?.toString() || '',
        promoDescription: serviceToEdit.promoDescription || '',
        promoEndDate: serviceToEdit.promoEndDate ? new Date(serviceToEdit.promoEndDate).toISOString().split('T')[0] : ''
    };
    
    console.log('🔍 Setting currentService to:', newServiceState);
    
    setCurrentService(newServiceState);
    setEditingId(serviceToEdit._id);
    setShowForm(true);
    setErrors({});
  };

  const handleDelete = async (id: string) => { if (window.confirm(t('servicesTab.removeServiceConfirm'))) { try { await serviceApi.deleteService(id); await fetchProfileData(); } catch (error) { console.error(error); alert(t('servicesTab.failedToDelete')); } } };
  const validateCurrentService = () => { 
    const newErrors: Record<string, string> = {}; 
    if (!currentService.category) newErrors.category = t('servicesTab.categoryRequired'); 
    
    // For "other" category, require customServiceName; otherwise require serviceDefinitionId
    if (currentService.category === 'other') {
      if (!currentService.customServiceName || currentService.customServiceName.trim() === '') {
        newErrors.customServiceName = t('servicesTab.customServiceNameRequired');
      }
    } else {
      if (!currentService.serviceDefinitionId) newErrors.service = t('servicesTab.serviceRequired'); 
      const serviceDef = serviceDefinitions[currentService.category]?.services.find(s => s._id === currentService.serviceDefinitionId); 
      if(serviceDef?.variations && serviceDef.variations.length > 0 && !currentService.specialty) { 
        newErrors.specialty = t('servicesTab.specialtyRequired'); 
      }
    }
    
    if (!currentService.price || parseFloat(currentService.price) <= 0) {
      newErrors.price = t('servicesTab.validPriceRequired');
    } else if (parseFloat(currentService.price) < 10) {
      newErrors.price = t('servicesTab.minimumPrice');
    } 
    if (!currentService.duration) newErrors.duration = t('servicesTab.durationRequired'); 
    
    // For new services, require at least one image. For editing, allow existing images.
    if (!editingId && currentService.images.length === 0) {
      newErrors.images = t('servicesTab.uploadAtLeastOne'); 
    } else if (editingId && currentService.images.length === 0) {
      newErrors.images = t('servicesTab.keepAtLeastOne'); 
    }
    
    setErrors(newErrors); 
    return Object.keys(newErrors).length === 0; 
  };
  const handleSaveService = async () => { 
    if (!validateCurrentService()) return; 
    setIsSaving(true); 
    try { 
      // Products are no longer linked to services (removed for Pro Plan global products)

      let serviceDefinitionId = currentService.serviceDefinitionId;

      // Handle custom services (category === 'other')
      if (currentService.category === 'other' && currentService.customServiceName) {
        try {
          // Create custom ServiceDefinition
          const customDefResponse = await serviceApi.createCustomServiceDefinition({
            categoryId: 'other',
            serviceName: currentService.customServiceName.trim()
          });
          serviceDefinitionId = customDefResponse.data.data._id;
          console.log('✅ Created custom service definition:', serviceDefinitionId);
        } catch (error: any) {
          console.error('❌ Failed to create custom service definition:', error);
          // If it already exists, try to find it
          const allDefsResponse = await serviceApi.getAllDefinitions();
          const allDefs = allDefsResponse.data.data;
          const otherCategoryDefs = allDefs['other']?.services || [];
          const existingDef = otherCategoryDefs.find((def: any) => def.name === currentService.customServiceName.trim());
          if (existingDef) {
            serviceDefinitionId = existingDef._id;
            console.log('✅ Found existing custom service definition:', serviceDefinitionId);
          } else {
            alert(t('servicesTab.errorSavingService'));
            setIsSaving(false);
            return;
          }
        }
      }

      const payload: any = { 
        serviceDefinitionId: serviceDefinitionId, 
        price: parseFloat(currentService.price), 
        duration: parseInt(currentService.duration, 10), 
        variationName: currentService.specialty || undefined,
        // Discount fields
        isOnPromotion: currentService.isOnPromotion,
        promoDiscountType: currentService.promoDiscountType,
        promoDiscountValue: currentService.promoDiscountValue ? parseFloat(currentService.promoDiscountValue) : undefined,
        promoDescription: currentService.promoDescription || undefined,
        promoEndDate: currentService.promoEndDate || undefined
      };
      
      console.log('🔍 FRONTEND - Sending payload to API:', JSON.stringify(payload, null, 2));
      console.log('🔍 FRONTEND - Discount fields in payload:', {
        isOnPromotion: payload.isOnPromotion,
        promoDiscountType: payload.promoDiscountType,
        promoDiscountValue: payload.promoDiscountValue,
        promoDescription: payload.promoDescription,
        promoEndDate: payload.promoEndDate
      });
      console.log('🔍 FRONTEND - Current service state before payload:', {
        isOnPromotion: currentService.isOnPromotion,
        promoDiscountType: currentService.promoDiscountType,
        promoDiscountValue: currentService.promoDiscountValue,
        promoDescription: currentService.promoDescription,
        promoEndDate: currentService.promoEndDate
      });
      
      
      // Handle images - separate existing and new images
      const existingImages = currentService.images.filter(img => img.isExisting);
      const newImageFiles = currentService.images.filter(img => !img.isExisting && img.file.size > 0).map(img => img.file);
      
      let allImages = [...existingImages.map(img => ({ objectKey: img.objectKey! }))];
      
      if (newImageFiles.length > 0) { 
        const presignedUrlPayload = newImageFiles.map(f => ({ fileName: f.name, fileType: f.type })); 
        const presignedRes = await professionalApi.getPresignedUrl({ files: presignedUrlPayload, folder: 'services' }); 
        const presignedData = presignedRes.data.data; 
        await Promise.all( 
          presignedData.map(async (data: any, i: number) => {
            // Use the normalized content type from the presigned URL response, or fallback to file type
            const contentType = data.contentType || newImageFiles[i].type;
            const response = await fetch(data.uploadUrl, { 
              method: 'PUT', 
              body: newImageFiles[i], 
              headers: { 'Content-Type': contentType } 
            });
            if (!response.ok) {
              throw new Error(`Upload failed for ${newImageFiles[i].name}: ${response.statusText}`);
            }
          })
        ); 
        allImages = [...allImages, ...presignedData.map((d: any) => ({ objectKey: d.objectKey }))];
      } 
      
      payload.images = allImages;
      
      if (editingId) { 
        console.log('🔍 FRONTEND - Calling updateService API...');
        const response = await serviceApi.updateService(editingId, payload);
        console.log('🔍 FRONTEND - Update service response:', response);
      } else { 
        console.log('🔍 FRONTEND - Calling createService API...');
        const response = await serviceApi.createService([payload]);
        console.log('🔍 FRONTEND - Create service response:', response);
      } 
      console.log('🔍 FRONTEND - Refreshing profile data...');
      await fetchProfileData(); 
      handleCancel(); 
      alert(t('servicesTab.serviceSavedSuccess')); 
    } catch (error: any) { 
      console.error("Failed to save service", error); 
      const errorMessage = error?.response?.data?.message || t('servicesTab.errorSavingService');
      alert(errorMessage); 
    } finally { 
      setIsSaving(false); 
    } 
  };
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => { 
    const files = event.target.files; 
    if (!files) return; 
    const currentImages = currentService.images || []; 
    const allowedFiles = Array.from(files).slice(0, 5 - currentImages.length); 
    if (allowedFiles.length === 0) { alert(t('servicesTab.maxImages')); return; } 
    
    // Compress images before upload (matches backend resizing: 800x600)
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 800,
      useWebWorker: true,
      initialQuality: 0.85
    };
    
    const newPhotos: NewPhoto[] = await Promise.all(
      allowedFiles.map(async f => {
        try {
          const compressedFile = await imageCompression(f, options);
          return { 
            file: compressedFile, 
            previewUrl: URL.createObjectURL(compressedFile) 
          };
        } catch (error) {
          console.error('Image compression failed:', error);
          // Fallback to original file if compression fails
          return { 
            file: f, 
            previewUrl: URL.createObjectURL(f) 
          };
        }
      })
    );
    
    setCurrentService(prev => ({ ...prev, images: [...currentImages, ...newPhotos] })); 
    setErrors(prev => ({ ...prev, images: '' })); 
  };
  const handleRemoveNewPhoto = (indexToRemove: number) => { setCurrentService(prev => ({ ...prev, images: (prev.images || []).filter((_, index) => index !== indexToRemove), }));   };

  // New Product Functions
  const handleNewProductImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setNewProduct(prev => ({ ...prev, image: file, previewUrl }));
    }
  };

  const handleAddNewProduct = () => {
    if (!newProduct.name || !newProduct.price) {
      alert('Please fill in product name and price');
      return;
    }

    setCurrentService(prev => ({
      ...prev,
      newProducts: [...prev.newProducts, { ...newProduct }]
    }));

    // Reset form
    setNewProduct({
      name: '',
      price: '',
      description: '',
      image: null,
      previewUrl: ''
    });
    setShowNewProductForm(false);
  };

  const handleRemoveNewProduct = (index: number) => {
    setCurrentService(prev => ({
      ...prev,
      newProducts: prev.newProducts.filter((_, i) => i !== index)
    }));
  };
  
  const renderServiceForm = () => {
    console.log('🔍 Rendering form with currentService:', currentService);
    console.log('🔍 Available service definitions:', serviceDefinitions);
    
    // Check if service definitions are loaded
    if (Object.keys(serviceDefinitions).length === 0) {
      return (
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-100 mt-6 animate-in fade-in duration-300">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-pink-500 mr-2" />
            <span className="text-gray-600">{t('servicesTab.loadingServiceDefinitions')}</span>
          </div>
        </div>
      );
    }
    
    // For "other" category, don't try to get services from serviceDefinitions
    const availableServices = currentService.category === 'other' ? [] : (serviceDefinitions[currentService.category]?.services || []);
    const selectedServiceDef = availableServices.find(s => s._id === currentService.serviceDefinitionId);
    const availableSpecialties = selectedServiceDef?.variations || [];
    
    console.log('🔍 Available services for category:', availableServices);
    console.log('🔍 Selected service def:', selectedServiceDef);
    console.log('🔍 Available specialties:', availableSpecialties);
    
    const categoryOptions: ComboboxOption[] = [
      ...Object.entries(serviceDefinitions).map(([id, cat]) => ({ 
        value: id, 
        label: translateCategory(cat.categoryName, language) 
      })),
      // Only add "Other" if it doesn't already exist in serviceDefinitions
      ...(serviceDefinitions['other'] ? [] : [{ value: 'other', label: t('servicesTab.otherCategory') }])
    ];
    const serviceOptions: ComboboxOption[] = availableServices.map(s => ({ 
      value: s._id, 
      label: translateServiceName(s.name, language) 
    }));
    const specialtyOptions: ComboboxOption[] = availableSpecialties.map(spec => ({ 
      value: spec, 
      label: translateVariation(spec, language) 
    }));
    const durationOptions = getDurationOptions();
    
    console.log('🔍 Form Debug Values:', {
        currentService,
        categoryOptions,
        serviceOptions,
        specialtyOptions,
        durationOptions
    });

    return (
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-100 mt-6 animate-in fade-in duration-300">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">{editingId ? t('servicesTab.editService') : t('servicesTab.addNewServiceTitle')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">{t('servicesTab.category')}*</label><Combobox options={categoryOptions} value={currentService.category} onChange={value => setCurrentService(prev => ({ ...prev, category: value, serviceDefinitionId: '', specialty: '', customServiceName: value === 'other' ? prev.customServiceName : '' }))} placeholder={t('servicesTab.selectCategory')} t={t}/>{errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}</div>
                {currentService.category === 'other' ? (
                    <div><label className="block text-sm font-semibold text-gray-700 mb-1">{t('servicesTab.customServiceName')}*</label><Input type="text" value={currentService.customServiceName || ''} onChange={e => setCurrentService(p => ({ ...p, customServiceName: e.target.value, serviceDefinitionId: '', specialty: '' }))} placeholder={t('servicesTab.customServiceNamePlaceholder')} className="w-full h-[46px] border-gray-300 text-gray-800 hover:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"/>{errors.customServiceName && <p className="text-red-500 text-sm mt-1">{errors.customServiceName}</p>}</div>
                ) : (
                    <>
                        <div><label className="block text-sm font-semibold text-gray-700 mb-1">{t('servicesTab.service')}*</label><Combobox options={serviceOptions} value={currentService.serviceDefinitionId} onChange={value => setCurrentService(p => ({ ...p, serviceDefinitionId: value, specialty: '', customServiceName: '' }))} placeholder={t('servicesTab.selectService')} disabled={!currentService.category} t={t}/>{errors.service && <p className="text-red-500 text-sm mt-1">{errors.service}</p>}</div>
                        {availableSpecialties.length > 0 && (<div><label className="block text-sm font-semibold text-gray-700 mb-1">{t('servicesTab.specialty')}*</label><Combobox options={specialtyOptions} value={currentService.specialty || ''} onChange={value => setCurrentService(p => ({ ...p, specialty: value }))} placeholder={t('servicesTab.selectSpecialty')} disabled={!currentService.serviceDefinitionId} t={t}/>{errors.specialty && <p className="text-red-500 text-sm mt-1">{errors.specialty}</p>}</div>)}
                    </>
                )}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">{t('servicesTab.price')}*</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                        <Input 
                            type="number" 
                            value={currentService.price} 
                            onChange={e => setCurrentService(p => ({...p, price: e.target.value}))} 
                            onFocus={() => {
                                // Show pricing tip modal only when adding a new service and user hasn't seen it yet
                                if (!editingId && !hasSeenPricingTip) {
                                    setShowPricingTipModal(true);
                                    setHasSeenPricingTip(true);
                                }
                            }}
                            placeholder={t('servicesTab.pricePlaceholder')} 
                            className="pl-7 h-[46px]"
                        />
                    </div>
                    {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
                </div>
                <div className={availableSpecialties.length > 0 ? '' : 'md:col-start-2'}><label className="block text-sm font-semibold text-gray-700 mb-1">{t('servicesTab.duration')}*</label><Combobox options={durationOptions} value={currentService.duration} onChange={value => setCurrentService(p => ({...p, duration: value}))} placeholder={t('servicesTab.selectTime')} t={t}/>{errors.duration && <p className="text-red-500 text-sm mt-1">{errors.duration}</p>}</div>
            </div>
            
            {/* Product linking removed - Products are now global for Pro Plan professionals */}
            
            {/* Discount/Promotion Section */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                {t('servicesTab.addDiscountPromotion')}
                <span className="text-xs text-gray-500 ml-2">{t('servicesTab.discountPromotionDesc')}</span>
              </label>
              
              <div className="flex space-x-4 mb-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="isOnPromotion"
                    checked={currentService.isOnPromotion === true}
                    onChange={() => setCurrentService(prev => ({ ...prev, isOnPromotion: true }))}
                    className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 focus:ring-pink-500 focus:ring-2"
                  />
                  <span className="text-sm font-medium text-gray-700">{t('servicesTab.yesAddDiscount')}</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="isOnPromotion"
                    checked={currentService.isOnPromotion === false}
                    onChange={() => setCurrentService(prev => ({ 
                      ...prev, 
                      isOnPromotion: false, 
                      promoDiscountValue: '', 
                      promoDescription: '', 
                      promoEndDate: '' 
                    }))}
                    className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 focus:ring-pink-500 focus:ring-2"
                  />
                  <span className="text-sm font-medium text-gray-700">{t('servicesTab.noDiscount')}</span>
                </label>
              </div>
              
              {/* Discount Details - Only show if user selects Yes */}
              {currentService.isOnPromotion && (
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="text-sm font-semibold text-green-900 mb-3">{t('servicesTab.discountDetails')}</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">{t('servicesTab.discountType')}*</label>
                      <select
                        value={currentService.promoDiscountType}
                        onChange={(e) => setCurrentService(prev => ({ 
                          ...prev, 
                          promoDiscountType: e.target.value as 'percentage' | 'fixed' 
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="percentage">{t('servicesTab.percentage')}</option>
                        <option value="fixed">{t('servicesTab.fixedAmount')}</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        {t('servicesTab.discountValue')}*
                        <span className="text-gray-500 ml-1">
                          {currentService.promoDiscountType === 'percentage' ? t('servicesTab.discountValuePercent') : t('servicesTab.discountValueFixed')}
                        </span>
                      </label>
                      <div className="relative">
                        {currentService.promoDiscountType === 'percentage' ? (
                          <input
                            type="number"
                            min="1"
                            max="99"
                            value={currentService.promoDiscountValue}
                            onChange={(e) => setCurrentService(prev => ({ ...prev, promoDiscountValue: e.target.value }))}
                            placeholder="e.g., 20"
                            className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          />
                        ) : (
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={currentService.promoDiscountValue}
                            onChange={(e) => setCurrentService(prev => ({ ...prev, promoDiscountValue: e.target.value }))}
                            placeholder="e.g., 10.00"
                            className="w-full px-3 py-2 pl-7 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          />
                        )}
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                          {currentService.promoDiscountType === 'percentage' ? '%' : '$'}
                        </span>
                        {currentService.promoDiscountType === 'fixed' && (
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">{t('servicesTab.discountDescription')}</label>
                      <input
                        type="text"
                        value={currentService.promoDescription}
                        onChange={(e) => setCurrentService(prev => ({ ...prev, promoDescription: e.target.value }))}
                        placeholder={t('servicesTab.discountDescriptionPlaceholder')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">{t('servicesTab.endDate')}</label>
                      <input
                        type="date"
                        value={currentService.promoEndDate}
                        onChange={(e) => setCurrentService(prev => ({ ...prev, promoEndDate: e.target.value }))}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                  </div>
                  
                  {/* Discount Preview */}
                  {currentService.promoDiscountValue && currentService.price && (
                    <div className="mt-4 p-3 bg-white rounded-lg border border-green-200">
                      <h5 className="text-xs font-semibold text-gray-700 mb-2">{t('servicesTab.discountPreview')}</h5>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{t('servicesTab.originalPrice')}</span>
                        <span className="font-medium">${parseFloat(currentService.price).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{t('servicesTab.discount')}</span>
                        <span className="font-medium text-green-600">
                          {currentService.promoDiscountType === 'percentage' 
                            ? `${currentService.promoDiscountValue}%` 
                            : `$${parseFloat(currentService.promoDiscountValue).toFixed(2)}`
                          }
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm font-semibold border-t border-gray-200 pt-2 mt-2">
                        <span className="text-gray-800">{t('servicesTab.discountedPrice')}</span>
                        <span className="text-green-600">
                          ${(() => {
                            const originalPrice = parseFloat(currentService.price);
                            const discountValue = parseFloat(currentService.promoDiscountValue);
                            const discountedPrice = currentService.promoDiscountType === 'percentage' 
                              ? originalPrice * (1 - discountValue / 100)
                              : originalPrice - discountValue;
                            return Math.max(0, discountedPrice).toFixed(2);
                          })()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-200">
              <label className="flex text-sm font-semibold text-gray-700 mb-2 items-center justify-between"><span>{t('servicesTab.addImages')}</span><span className="text-xs text-gray-500">{(currentService.images?.length || 0)}/5</span></label>
              <div className="flex flex-wrap gap-3">
                {(currentService.images || []).map((photo, index) => (
                  <div key={index} className="relative w-24 h-24 group rounded-lg overflow-hidden shadow-sm">
                    <img src={photo.previewUrl} alt={t('servicesTab.servicePreview')} className="w-full h-full object-cover" />
                    {photo.isExisting && (
                      <div className="absolute top-1 left-1 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded">
                        {t('servicesTab.existing')}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                      <button 
                        onClick={() => handleRemoveNewPhoto(index)} 
                        className="w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all"
                      >
                        <X />
                      </button>
                    </div>
                  </div>
                ))}
                {(currentService.images?.length || 0) < 5 && (
                  <label className="w-24 h-24 bg-gray-100 rounded-lg flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all">
                    <input type="file" onChange={handleFileChange} className="hidden" multiple accept="image/*" />
                    <Upload className="text-pink-500" size={24} />
                    <span className="text-xs text-gray-600 mt-1">{t('servicesTab.upload')}</span>
                  </label>
                )}
              </div>
               {errors.images && <p className="text-red-500 text-sm mt-2">{errors.images}</p>}
            </div>
            <div className="flex justify-end gap-4 mt-8">
                <Button onClick={handleCancel} variant="outline" className="px-6 py-2 text-gray-700 border-gray-300 hover:bg-gray-100 rounded-lg border">{t('common.cancel')}</Button>
                <Button 
                    onClick={handleSaveService} 
                    disabled={isSaving} 
                    className="px-6 py-2 text-white font-semibold rounded-lg"
                    style={isSaving ? { backgroundColor: '#9CA3AF' } : { backgroundColor: colors.pink }}
                    onMouseEnter={(e) => {
                        if (!isSaving) {
                            e.currentTarget.style.backgroundColor = '#E452E1';
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (!isSaving) {
                            e.currentTarget.style.backgroundColor = colors.pink;
                        }
                    }}
                >
                    {isSaving ? <Loader2 className="animate-spin w-5 h-5"/> : (editingId ? t('servicesTab.updateService') : t('servicesTab.addService'))}
                </Button>
            </div>
        </div>
    );
  };
  
  return (
    <div className="bg-white border border-gray-300 rounded-lg p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-black">{t('servicesTab.yourServices')}</h2>
             {!showForm && (
                <Button 
                    onClick={handleAddNewClick} 
                    className="text-white font-semibold px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 text-xs sm:text-sm w-full sm:w-auto"
                    style={{ backgroundColor: colors.pink }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
                >
                    {t('servicesTab.addNewService')}
                </Button>
            )}
        </div>
        
        {allServices.length === 0 && !showForm && ( 
            <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
                <h3 className="text-xl font-medium text-gray-700">{t('servicesTab.noServicesYet')}</h3>
                <p className="text-gray-500 mt-2">{t('servicesTab.clickToAddFirst')}</p>
            </div> 
        )}
        
        {allServices.length > 0 && !showForm && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {allServices.map((service) => (
                        <div 
                            key={service._id} 
                            className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
                        >
                            {/* Service Image */}
                            <div className="w-full h-40 sm:h-48 overflow-hidden bg-gray-100">
                                {service.images && service.images.length > 0 ? (
                                    <img
                                        src={service.images[0].url}
                                        alt={translateServiceName(service.serviceDefinition.name, language)}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                                        {t('servicesTab.noImage')}
                                    </div>
                                )}
                            </div>
                            
                            {/* Service Details */}
                            <div className="p-3 sm:p-4 flex-1 flex flex-col">
                                {/* Category in Pink */}
                                <p 
                                    className="text-sm font-medium mb-2"
                                    style={{ color: colors.pink }}
                                >
                                    {translateCategory(
                                      serviceDefinitions[service.serviceDefinition.category?.categoryId]?.categoryName || 'Hair styling',
                                      language
                                    )}
                                </p>
                                
                                {/* Service Name */}
                                <h3 className="font-bold text-black text-xl mb-3">
                                    {translateServiceDisplayName(
                                      service.serviceDefinition.name,
                                      service.variationName,
                                      language
                                    )}
                                </h3>
                                
                                {/* Duration and Price Row */}
                                <div className="flex items-center justify-between mt-auto">
                                    <div className="flex flex-col">
                                        {/* Duration with Clock Icon */}
                                        <div className="flex items-center gap-2.5 mb-2">
                                            <Clock className="w-4 text-gray-400" />
                                            <span className="text-sm text-gray-500">
                                                {getDurationOptions().find(o => o.value === service.duration.toString())?.label || `${service.duration} minutes`}
                                            </span>
                                        </div>
                                        {/* Price */}
                                        <p className="text-xl font-bold text-black">
                                            ${isPromotionActive(service) ? calculateDiscountedPrice(service).toFixed(2) : service.price}
                                        </p>
                                    </div>
                                    
                                    {/* Action Icons */}
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => handleEdit(service)}
                                            className="text-gray-400 hover:text-gray-600 transition-colors"
                                            title={t('servicesTab.editServiceTitle')}
                                        >
                                            <Edit className="h-5 w-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(service._id)}
                                            className="text-gray-400 hover:text-red-600 transition-colors"
                                            title={t('servicesTab.deleteServiceTitle')}
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                ))}
            </div>
        )}

        {showForm && renderServiceForm()}
        
        {/* Pricing Tip Modal */}
        {showPricingTipModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
                    {/* Lightbulb Icon */}
                    <div className="flex justify-center mb-4">
                        <Lightbulb 
                            size={48} 
                            style={{ color: colors.pink }}
                            strokeWidth={2}
                        />
                    </div>
                    
                    {/* Heading */}
                    <h4 className="text-xl font-bold text-gray-800 mb-4">Pricing Tip</h4>
                    
                    {/* Message */}
                    <p className="text-sm text-gray-600 mb-6">
                        Set prices 5-15% higher than usual to account for platform commission and processing fees.
                    </p>
                    
                    {/* Got It Button */}
                    <button
                        onClick={() => setShowPricingTipModal(false)}
                        className="w-full px-6 py-3 rounded-lg font-bold text-white transition-colors"
                        style={{ backgroundColor: colors.pink }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
                    >
                        Got It
                    </button>
                </div>
            </div>
        )}
    </div>
  );
}