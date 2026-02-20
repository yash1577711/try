import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { useDispatch, useSelector } from "react-redux";
import { Lightbulb } from 'lucide-react';

import { saveOnboardingStep2 } from '@/app/slices/authSlice';
import onboardingApi from "@/api/onboardingApi";
import serviceApi from "@/api/serviceApi";
import professionalApi from "@/api/professionalApi";
import imageCompression from "browser-image-compression";
import CurrentServicesSection from "@/components/CurrentServicesSection";
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';
import { translateServiceName, translateVariation, translateCategory } from '@/utils/serviceTranslations';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const ArrowLeft: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></Icon>;
const Plus: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></Icon>;
const Upload: React.FC<{className?: string, size?: number}> = ({className, size}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg></Icon>;
const X: React.FC<{className?: string, size?: number}> = ({className, size}) => <Icon className={`inline-flex items-center justify-center ${className || ''}`}><svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Edit: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></Icon>;
const Trash2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></Icon>;
const ChevronDown: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'outline' | 'ghost' | 'destructive'; children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, variant, ...props }) => <button className={className} {...props}>{children}</button>;
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
const Input: React.FC<InputProps> = ({ className, style, onFocus, onBlur, ...props }) => {
  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = colors.pink;
    e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
    onFocus?.(e);
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = '#D1D5DB';
    e.currentTarget.style.boxShadow = 'none';
    onBlur?.(e);
  };
  return (
    <input 
      className={`w-full p-2 sm:p-2.5 border rounded-md focus:outline-none transition-colors text-sm sm:text-base ${className}`}
      style={{ borderColor: '#D1D5DB', height: '46px', ...style }}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props} 
    />
  );
};
// --- END INLINE UI COMPONENTS ---

// --- Combobox with Fuzzy Search (Self-contained) ---
interface ComboboxOption { value: string; label: string; }
interface ComboboxProps {
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
}
const Combobox: React.FC<ComboboxProps> = ({ options, value, onChange, placeholder, disabled }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const comboboxRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find(opt => opt.value === value);
    const fuzzySearch = (pattern: string, text: string) => { const search = pattern.toLowerCase().replace(/\s/g, ''); const target = text.toLowerCase(); let searchIndex = 0; for (let i = 0; i < target.length; i++) { if (search[searchIndex] === target[i].replace(/\s/g, '')) { if(searchIndex < search.length) searchIndex++; } } return searchIndex === search.length; };
    const filteredOptions = query === '' ? options : options.filter(option => fuzzySearch(query, option.label));
    useEffect(() => { const handleClickOutside = (event: MouseEvent) => { if (comboboxRef.current && !comboboxRef.current.contains(event.target as Node)) { setIsOpen(false); setQuery(''); } }; document.addEventListener("mousedown", handleClickOutside); return () => document.removeEventListener("mousedown", handleClickOutside); }, []);
    const handleSelect = (optionValue: string) => { 
      onChange(optionValue); 
      setQuery(''); 
      setIsOpen(false); 
    };
    return (
        <div className="relative w-full" ref={comboboxRef}>
            <div className="relative">
                <Input 
                  type="text" 
                  onClick={() => {
                    if (!disabled) {
                      setIsOpen(true);
                      setQuery(''); // Clear query to show all options
                    }
                  }} 
                  onFocus={(e) => { 
                    if (!disabled) { 
                      setIsOpen(true); 
                      setQuery(''); // Clear query to show all options when focused
                      e.currentTarget.style.borderColor = colors.pink;
                      e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
                    } 
                  }} 
                  onBlur={(e) => {
                    if (!disabled) {
                      e.currentTarget.style.borderColor = '#D1D5DB';
                      e.currentTarget.style.boxShadow = 'none';
                    }
                  }}
                  onChange={(e) => setQuery(e.target.value)} 
                  value={isOpen ? query : (selectedOption?.label || '')} 
                  placeholder={placeholder} 
                  disabled={disabled} 
                  className={`w-full h-[46px] pr-10 rounded-lg ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white text-gray-800'}`}
                  style={{ borderColor: disabled ? '#D1D5DB' : '#D1D5DB' }}
                />
                <button 
                  type="button" 
                  onClick={() => {
                    if (!disabled) {
                      setIsOpen(!isOpen);
                      if (!isOpen) {
                        setQuery(''); // Clear query to show all options when opening
                      }
                    }
                  }} 
                  disabled={disabled} 
                  className="absolute inset-y-0 right-0 flex items-center pr-3"
                >
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
            </div>
            {isOpen && !disabled && ( <div className="absolute z-10 top-full mt-2 w-full max-h-60 overflow-y-auto bg-white rounded-lg shadow-lg border border-gray-200 animate-in fade-in duration-200"> <ul className="py-1">{filteredOptions.length > 0 ? (filteredOptions.map((option) => ( <li key={option.value} className="px-4 py-2 text-gray-700 hover:bg-pink-50 cursor-pointer" onMouseDown={(e) => { e.preventDefault(); handleSelect(option.value); }}>{option.label}</li>))) : ( <li className="px-4 py-2 text-gray-500">No results found for "{query}".</li>)}</ul></div>)}
        </div>
    );
};

// --- TYPE DEFINITIONS (from original file) ---
interface ServiceDefinition { _id: string; name: string; variations: string[]; }
interface CategoryWithServices { categoryName: string; services: ServiceDefinition[]; }
interface NewPhoto { file: File; previewUrl: string; objectKey?: string; }
interface ServicePayload { serviceDefinitionId: string; variationName?: string; price: number; duration: number; images: { objectKey: string }[]; }
interface AddedService { id: string; category: string; service: string; specialty?: string; price: string; duration: string; images: NewPhoto[]; customServiceName?: string; }
interface Service { _id: string; price: number; duration: number; serviceDefinition: { name: string; category: { categoryId: string } }; variationName?: string; images: { url: string; objectKey: string }[]; }

const emptyServiceState: Omit<AddedService, 'id'> = {
  category: '', service: '', specialty: '', price: '', duration: '', images: [], customServiceName: '',
};

const getDurationOptions = (): ComboboxOption[] => [
    { value: "15", label: "15 minutes" }, { value: "30", label: "30 minutes" }, { value: "45", label: "45 minutes" },
    { value: "60", label: "1 hour" }, { value: "75", label: "1h 15min" }, { value: "90", label: "1h 30min" }, { value: "105", label: "1h 45min" },
    { value: "120", label: "2 hours" }, { value: "150", label: "2h 30min" }, { value: "180", label: "3 hours" }, { value: "210", label: "3h 30min" },
    { value: "240", label: "4 hours" }, { value: "270", label: "4h 30min" }, { value: "300", label: "5 hours" },
    { value: "360", label: "6 hours" }, { value: "390", label: "6h 30min" }, { value: "420", label: "7 hours" }, { value: "480", label: "8 hours" }
];

interface Props {
  onNext: () => void;
  onBack: () => void;
}

export default function ProfessionalServices({ onNext, onBack }: Props) {
  const [, navigate] = useLocation();
  const dispatch = useDispatch();
  const { handleError, handleSuccess } = useApiErrorHandler();
  const { t, language } = useLanguage();
  // Remove Redux selector to prevent unnecessary rerenders
  // const { error, status } = useSelector((state: any) => state.auth);
  
  // STATE (adapted from original code)
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [services, setServices] = useState<AddedService[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [currentService, setCurrentService] = useState<Omit<AddedService, 'id'>>(emptyServiceState);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serviceDefinitions, setServiceDefinitions] = useState<Record<string, CategoryWithServices>>({});
  const [savedServices, setSavedServices] = useState<Record<string, Service[]>>({}); // For CurrentServicesSection
  const [showPricingTipModal, setShowPricingTipModal] = useState(false);
  const [hasSeenPricingTip, setHasSeenPricingTip] = useState(false);

  // --- DATA FETCHING (from original code) ---
  useEffect(() => {
    const loadData = async () => {
      try {
        const [statusRes, definitionsRes] = await Promise.all([
          onboardingApi.getStatusAndData(),
          serviceApi.getAllDefinitions(),
        ]);
        const definitions = definitionsRes.data.data || {};
        setServiceDefinitions(definitions);

        const savedData = statusRes.data.data;
        if (savedData.onboardingStep < 1) { navigate("/professional-details"); return; }
        
        // Load saved services and convert them to AddedService format
        // IMPORTANT: Do this AFTER serviceDefinitions are loaded
        if (savedData.services?.length > 0 && Object.keys(definitions).length > 0) {
          const loadedServices: AddedService[] = savedData.services
            .map((savedService: any) => {
              console.log('🔍 Loading saved service:', savedService);
              
              let categoryId = '';
              let serviceName = '';
              let serviceDefId = '';
              
              // Handle different possible structures of serviceDefinition
              if (savedService.serviceDefinition) {
                if (typeof savedService.serviceDefinition === 'object' && savedService.serviceDefinition._id) {
                  // Populated serviceDefinition object
                  serviceDefId = savedService.serviceDefinition._id.toString();
                  serviceName = savedService.serviceDefinition.name || '';
                  if (savedService.serviceDefinition.category) {
                    if (typeof savedService.serviceDefinition.category === 'object') {
                      categoryId = savedService.serviceDefinition.category.categoryId || savedService.serviceDefinition.category._id?.toString() || '';
                    }
                  }
                } else {
                  // serviceDefinition is just an ID string or ObjectId
                  serviceDefId = savedService.serviceDefinition.toString();
                }
              }
              
              // If we don't have categoryId or serviceName, search through all serviceDefinitions
              if (!categoryId || !serviceName) {
                console.log('🔍 Searching serviceDefinitions for serviceDefId:', serviceDefId);
                for (const [catId, catData] of Object.entries(definitions)) {
                  const foundService = (catData as CategoryWithServices).services.find((s: ServiceDefinition | any) => {
                    const sId = s._id?.toString() || s._id;
                    const targetId = serviceDefId || savedService.serviceDefinition?.toString();
                    return sId === targetId;
                  });
                  if (foundService) {
                    categoryId = catId;
                    serviceName = foundService.name;
                    console.log('✅ Found service:', { categoryId, serviceName });
                    break;
                  }
                }
              }
              
              // If we still don't have the required fields, skip this service
              if (!categoryId || !serviceName) {
                console.error('❌ Cannot find service definition for:', savedService);
                return null;
              }
              
              // Convert images from saved format (url/objectKey) to NewPhoto format (previewUrl)
              const images: NewPhoto[] = (savedService.images || []).map((img: { url: string; objectKey: string }) => ({
                // Create an empty file - size will be 0, so it won't be uploaded
                file: new File([], 'existing-image', { type: 'image/jpeg' }),
                previewUrl: img.url,
                // Store objectKey for later use in save logic
                objectKey: img.objectKey
              } as NewPhoto & { objectKey?: string }));
              
              return {
                id: savedService._id,
                category: categoryId,
                service: serviceName,
                specialty: savedService.variationName || '',
                price: savedService.price.toString(),
                duration: savedService.duration.toString(),
                images: images
              };
            })
            .filter((service: AddedService | null): service is AddedService => service !== null); // Remove null entries
          
          console.log('🔍 Loaded services:', loadedServices);
          setServices(loadedServices);
        }
      } catch (error: any) {
        // Check if it's a network error
        if (error?.message?.toLowerCase().includes('network') || 
            error?.message?.toLowerCase().includes('timeout') ||
            error?.code === 'ECONNABORTED' ||
            error?.code === 'ERR_NETWORK') {
          handleError(new Error(t('onboarding.errorNetworkIssue')));
        } else {
          handleError(error);
        }
      }
      finally { setIsLoading(false); }
    };
    loadData();
  }, []); // Empty dependency array - only run once on mount
  
  // --- HANDLERS (adapted from original code) ---
  const handleAddNewClick = () => { setEditingId(null); setCurrentService(emptyServiceState); setIsAdding(true); setErrors({}); setHasSeenPricingTip(false); };
  const handleCancel = () => { setIsAdding(false); setEditingId(null); setErrors({}); };
  const handleEdit = (id: string) => { const serviceToEdit = services.find(s => s.id === id); if (serviceToEdit) { setEditingId(id); setCurrentService(serviceToEdit); setIsAdding(true); setErrors({}); } };
  const handleDelete = (id: string) => { if (window.confirm(t('onboarding.sureRemoveService'))) { setServices(prev => prev.filter((s) => s.id !== id)); } };
  
  const validateCurrentService = () => {
    const newErrors: Record<string, string> = {};
    if (!currentService.category) newErrors.category = t('onboarding.categoryRequired');
    
    // For "other" category, require customServiceName; otherwise require service
    if (currentService.category === 'other') {
      if (!currentService.customServiceName || currentService.customServiceName.trim() === '') {
        newErrors.customServiceName = t('onboarding.customServiceNameRequired');
      }
    } else {
      if (!currentService.service) newErrors.service = t('onboarding.serviceRequired');
      const serviceDef = serviceDefinitions[currentService.category]?.services.find(s => s.name === currentService.service);
      if(serviceDef?.variations && serviceDef.variations.length > 0 && !currentService.specialty) { newErrors.specialty = t('onboarding.specialtyRequired'); }
    }
    
    if (!currentService.price || parseFloat(currentService.price) <= 0) {
      newErrors.price = t('onboarding.validPriceRequired');
    } else if (parseFloat(currentService.price) < 10) {
      newErrors.price = t('onboarding.minimumPrice');
    }
    if (!currentService.duration) newErrors.duration = t('onboarding.durationRequired');
    if (!currentService.images || currentService.images.length === 0) newErrors.images = t('onboarding.uploadAtLeastOneImage');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveService = () => {
    if (!validateCurrentService()) return;
    setServices(prev => {
        if (editingId !== null) {
            return prev.map(s => s.id === editingId ? { ...currentService, id: editingId } : s);
        } else {
            return [...prev, { ...currentService, id: Date.now().toString() }];
        }
    });
    handleCancel();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    const currentImages = currentService.images || [];
    const allowedFiles = Array.from(files).slice(0, 5 - currentImages.length);
    if (allowedFiles.length === 0) { alert(t('onboarding.maximum5Images')); return; }
    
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

  const handleRemoveNewPhoto = (indexToRemove: number) => { setCurrentService(prev => ({ ...prev, images: (prev.images || []).filter((_, index) => index !== indexToRemove) })); };

  const handleContinue = async () => {
    if (services.length === 0) {
      // Check if there are already saved services
      try {
        const response = await onboardingApi.getStatusAndData();
        if (response.data.data.services?.length === 0) {
          handleError(new Error(t('onboarding.errorNoServicesAdded')));
          return;
        }
      } catch (error: any) {
        // Check if it's a network error
        if (error?.message?.toLowerCase().includes('network') || 
            error?.message?.toLowerCase().includes('timeout') ||
            error?.code === 'ECONNABORTED' ||
            error?.code === 'ERR_NETWORK') {
          handleError(new Error(t('onboarding.errorNetworkIssue')));
        } else {
          handleError(new Error(t('onboarding.errorNoServicesAdded')));
        }
        return;
      }
    }
    
    setIsSaving(true);
    try {
      const allFilesToUpload: { uiKey: string; file: File; type: string }[] = [];

      // First pass: collect all files that need to be uploaded
      services.forEach(s => {
        // Only upload images that don't already have objectKeys (new images)
        s.images.forEach(img => {
            if (!img.objectKey && img.file && img.file.size > 0) {
            allFilesToUpload.push({ uiKey: s.id, file: img.file, type: img.file.type });
            }
        });
      });
      
      // Upload new images and get presigned URLs
      let presignedData: any[] = [];
      if (allFilesToUpload.length > 0) {
          const presignedUrlPayload = allFilesToUpload.map(f => ({ fileName: f.file.name, fileType: f.type }));
          const presignedRes = await professionalApi.getPresignedUrl({ files: presignedUrlPayload, folder: 'services' });
          presignedData = presignedRes.data.data || [];
          
          if (presignedData.length !== allFilesToUpload.length) {
              throw new Error('Mismatch between files to upload and presigned URLs received');
          }
          
          await Promise.all(
              presignedData.map(async (data: any, i: number) => {
                  // Use the normalized content type from the presigned URL response, or fallback to file type
                  const contentType = data.contentType || allFilesToUpload[i].type;
                  const response = await fetch(data.uploadUrl, { 
                      method: 'PUT', 
                      body: allFilesToUpload[i].file, 
                      headers: { 'Content-Type': contentType } 
                  });
                  if (!response.ok) {
                      throw new Error(`Upload failed for ${allFilesToUpload[i].file.name}: ${response.statusText}`);
                  }
              })
          );
      }

      // Build final payload with both existing and new images
      // Use a Map to deduplicate services by serviceDefinitionId + variationName
      const serviceMap = new Map<string, ServicePayload>();
      let newImageCounter = 0;
      
      console.log('🔍 Building payload for services:', services.length);
      console.log('🔍 Service definitions available:', Object.keys(serviceDefinitions).length);
      
      for (const s of services) {
          console.log('🔍 Processing service:', { category: s.category, service: s.service, specialty: s.specialty, customServiceName: s.customServiceName });
          console.log('🔍 Available categories:', Object.keys(serviceDefinitions));
          
          let serviceDef;
          
          // Handle custom services (category === 'other')
          if (s.category === 'other' && s.customServiceName) {
              try {
                  // Create custom ServiceDefinition
                  const customDefResponse = await serviceApi.createCustomServiceDefinition({
                      categoryId: 'other',
                      serviceName: s.customServiceName.trim()
                  });
                  serviceDef = {
                      _id: customDefResponse.data.data._id,
                      name: customDefResponse.data.data.name
                  };
                  console.log('✅ Created custom service definition:', serviceDef);
              } catch (error: any) {
                  console.error('❌ Failed to create custom service definition:', error);
                  // If it already exists, try to find it
                  const allDefsResponse = await serviceApi.getAllDefinitions();
                  const allDefs = allDefsResponse.data.data;
                  const otherCategoryDefs = allDefs['other']?.services || [];
                  const existingDef = otherCategoryDefs.find((def: any) => def.name === s.customServiceName.trim());
                  if (existingDef) {
                      serviceDef = existingDef;
                      console.log('✅ Found existing custom service definition:', serviceDef);
                  } else {
                      console.error('❌ Could not create or find custom service definition');
                      continue;
                  }
              }
          } else {
              // Handle regular services
              let categoryData = serviceDefinitions[s.category];
              serviceDef = categoryData?.services.find(def => def.name === s.service);
              let actualCategoryId = s.category;
              
              // If not found, try to find the service in any category
              if (!serviceDef) {
                  console.warn(`Service not found in category ${s.category}, searching all categories...`);
                  for (const [catId, catData] of Object.entries(serviceDefinitions)) {
                      const foundService = catData.services.find(def => def.name === s.service);
                      if (foundService) {
                          console.log(`Found service in category: ${catId}`);
                          categoryData = catData;
                          serviceDef = foundService;
                          actualCategoryId = catId;
                          break;
                      }
                  }
              }
              
              if (!serviceDef) {
                  console.error(`Service definition not found for service: ${s.service}`);
                  console.error(`Available categories:`, Object.keys(serviceDefinitions));
                  if (categoryData) {
                      console.error(`Available services in category ${s.category}:`, categoryData.services.map(serv => serv.name));
                  }
                  continue;
              }
          }
          
          // Create a unique key for this service (serviceDefinitionId + variationName)
          const variationKey = s.specialty?.trim() || '';
          const serviceKey = `${serviceDef._id}_${variationKey}`;
          
          // If this service already exists in the map, merge images instead of creating duplicate
          if (serviceMap.has(serviceKey)) {
              const existingService = serviceMap.get(serviceKey)!;
              // Merge images from both services
              const serviceImages: { objectKey: string }[] = [...existingService.images];
              
              for (const img of s.images) {
                  if (img.objectKey) {
                      // Use existing objectKey (avoid duplicates)
                      if (!serviceImages.some(i => i.objectKey === img.objectKey)) {
                          serviceImages.push({ objectKey: img.objectKey });
                      }
                  } else if (img.file && img.file.size > 0) {
                      // Use new uploaded objectKey
                      if (newImageCounter < presignedData.length) {
                          serviceImages.push({ objectKey: presignedData[newImageCounter].objectKey });
                          newImageCounter++;
                      } else {
                          console.warn('More images than presigned URLs available');
                      }
                  }
              }
              
              // Update the existing service with merged images and latest price/duration
              serviceMap.set(serviceKey, {
                  ...existingService,
                  images: serviceImages,
                  price: parseFloat(s.price), // Use the latest price
                  duration: parseInt(s.duration, 10) // Use the latest duration
              });
          } else {
              // New service, add it to the map
              const serviceImages: { objectKey: string }[] = [];
              
              for (const img of s.images) {
                  if (img.objectKey) {
                      // Use existing objectKey
                      serviceImages.push({ objectKey: img.objectKey });
                  } else if (img.file && img.file.size > 0) {
                      // Use new uploaded objectKey
                      if (newImageCounter < presignedData.length) {
                          serviceImages.push({ objectKey: presignedData[newImageCounter].objectKey });
                          newImageCounter++;
                      } else {
                          console.warn('More images than presigned URLs available');
                      }
                  }
              }
              
              serviceMap.set(serviceKey, {
                  serviceDefinitionId: serviceDef._id,
                  variationName: s.specialty?.trim() || undefined,
                  price: parseFloat(s.price),
                  duration: parseInt(s.duration, 10),
                  images: serviceImages
              });
          }
      }

      const finalPayload = Array.from(serviceMap.values());
      
      console.log('🔍 Final payload count:', finalPayload.length);
      console.log('🔍 Final payload:', JSON.stringify(finalPayload, null, 2));

      if (finalPayload.length === 0) {
          console.error('❌ No valid services to save. Services array:', services);
          console.error('❌ Service definitions:', serviceDefinitions);
          handleError(new Error(t('onboarding.errorServiceValidationFailed')));
          setIsSaving(false);
          return;
      }

      await dispatch(saveOnboardingStep2({ services: finalPayload })).unwrap();
      handleSuccess(t('onboarding.servicesSavedSuccessfully'), t('onboarding.step2Complete'));
      onNext();
    } catch (err: any) {
      console.error('Error saving services:', err);
      
      // Extract error details
      const errorResponse = err?.response?.data || err?.data;
      const errorMessage = errorResponse?.message || err?.message || '';
      const errorStatus = err?.response?.status || err?.status;
      const lowerMessage = errorMessage.toLowerCase();
      
      // Check for specific error types
      if (errorStatus === 500 || errorStatus === 502 || errorStatus === 503 || errorStatus === 504) {
        handleError(new Error(t('onboarding.errorServerIssue')));
      } else if (lowerMessage.includes('network') || 
                 lowerMessage.includes('timeout') || 
                 err?.code === 'ECONNABORTED' || 
                 err?.code === 'ERR_NETWORK' ||
                 !navigator.onLine) {
        handleError(new Error(t('onboarding.errorNetworkIssue')));
      } else if (errorResponse?.errors && Array.isArray(errorResponse.errors) && errorResponse.errors.length > 0) {
        // Backend validation errors - extract specific field errors
        const fieldErrors = errorResponse.errors.map((e: any) => {
          if (e.field === 'category' || e.field === 'serviceDefinitionId') {
            return t('onboarding.errorServiceCategoryRequired');
          } else if (e.field === 'service' || e.field === 'customServiceName') {
            return t('onboarding.errorServiceNameRequired');
          } else if (e.field === 'price') {
            return t('onboarding.errorServicePriceRequired');
          } else if (e.field === 'duration') {
            return t('onboarding.errorServiceDurationRequired');
          } else if (e.field === 'images') {
            return t('onboarding.errorServiceImageRequired');
          }
          return e.message || t('onboarding.errorServiceValidationFailed');
        });
        handleError(new Error(fieldErrors.join(' ')));
      } else if (lowerMessage.includes('validation') || errorStatus === 422) {
        handleError(new Error(t('onboarding.errorServiceValidationFailed')));
      } else {
        // Generic save error
        handleError(new Error(t('onboarding.errorSavingServices')));
      }
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleContinueLater = () => navigate('/');
  
  // --- RENDER FUNCTIONS ---
  const renderServiceForm = () => {
    // For "other" category, don't try to get services from serviceDefinitions
    const availableServices = currentService.category === 'other' ? [] : (serviceDefinitions[currentService.category]?.services || []);
    const selectedServiceDef = availableServices.find(s => s.name === currentService.service);
    const availableSpecialties = selectedServiceDef?.variations || [];
    const categoryOptions: ComboboxOption[] = [
      ...Object.entries(serviceDefinitions).map(([id, cat]) => ({ 
        value: id, 
        label: translateCategory(cat.categoryName, language) 
      })),
      // Only add "Other" if it doesn't already exist in serviceDefinitions
      ...(serviceDefinitions['other'] ? [] : [{ value: 'other', label: t('onboarding.otherCategory') }])
    ];
    const serviceOptions: ComboboxOption[] = availableServices.map(s => ({ 
      value: s.name, // Keep English value for backend
      label: translateServiceName(s.name, language) // Display translated name
    }));
    const specialtyOptions: ComboboxOption[] = availableSpecialties.map(spec => ({ 
      value: spec, // Keep English value for backend
      label: translateVariation(spec, language) // Display translated variation
    }));
    const durationOptions = getDurationOptions();

    return (
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8 border border-gray-100 mt-4 sm:mt-6 animate-in fade-in duration-300 relative">
            {/* X button in top-right corner */}
            <button
                onClick={handleCancel}
                className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-700 transition-colors z-10"
                aria-label="Close"
            >
                <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 pr-8">{editingId !== null ? t('onboarding.editService') : t('onboarding.addNewService')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-4">
                <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">{t('onboarding.category')}*</label>
                    <Combobox options={categoryOptions} value={currentService.category} onChange={value => setCurrentService({ ...emptyServiceState, category: value, images: currentService.images, customServiceName: value === 'other' ? currentService.customServiceName : '' })} placeholder={t('onboarding.selectServiceCategory')} />
                    {errors.category && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.category}</p>}
                </div>
                {currentService.category === 'other' ? (
                    <div>
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">{t('onboarding.customServiceName')}*</label>
                        <Input 
                            type="text" 
                            value={currentService.customServiceName || ''} 
                            onChange={e => setCurrentService(p => ({ ...p, customServiceName: e.target.value, service: '', specialty: '' }))} 
                            placeholder={t('onboarding.customServiceNamePlaceholder')} 
                        />
                        {errors.customServiceName && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.customServiceName}</p>}
                    </div>
                ) : (
                    <>
                        <div>
                            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">{t('onboarding.service')}*</label>
                            <Combobox options={serviceOptions} value={currentService.service} onChange={value => setCurrentService(p => ({ ...p, service: value, specialty: '', customServiceName: '' }))} placeholder={t('onboarding.selectService')} disabled={!currentService.category} />
                            {errors.service && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.service}</p>}
                        </div>
                        {availableSpecialties.length > 0 && (
                             <div>
                                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">{t('onboarding.specialty')}*</label>
                                <Combobox options={specialtyOptions} value={currentService.specialty || ''} onChange={value => setCurrentService(p => ({ ...p, specialty: value }))} placeholder={t('onboarding.selectSpecialty')} disabled={!currentService.service} />
                                {errors.specialty && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.specialty}</p>}
                            </div>
                        )}
                    </>
                )}
                <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">{t('onboarding.price')} (CAD)*</label>
                    <div className="relative">
                        <span className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm sm:text-base">$</span>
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
                            placeholder={t('onboarding.examplePrice')} 
                            className="pl-6 sm:pl-7"
                        />
                    </div>
                    {errors.price && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.price}</p>}
                </div>
                <div className={availableSpecialties.length > 0 ? '' : 'sm:col-start-2'}>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">{t('onboarding.duration')}*</label>
                    <Combobox options={durationOptions} value={currentService.duration} onChange={value => setCurrentService(p => ({...p, duration: value}))} placeholder={t('onboarding.selectTime')} />
                    {errors.duration && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.duration}</p>}
                </div>
            </div>
            <div className="mt-4 sm:mt-6 pt-4 border-t border-gray-200">
              <div className="flex-1 mb-3 sm:mb-4">
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {(currentService.images || []).map((photo, index) => (
                  <div key={index} className="relative w-20 h-20 sm:w-24 sm:h-24 group rounded-lg overflow-hidden shadow-sm">
                    <img src={photo.previewUrl} alt="Service preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                        <button onClick={() => handleRemoveNewPhoto(index)} className="w-6 h-6 sm:w-7 sm:h-7 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0">
                          <X size={14} className="flex-shrink-0 sm:w-4 sm:h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                    </div>
                  </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                <label className="text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">
                  {t('onboarding.addImages')} (Up to 5)*
                </label>
                <div className="flex-1">
                {(currentService.images?.length || 0) < 5 && (
                    <label className="block w-full h-16 sm:h-20 bg-white rounded-lg flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-[#FF63E9] transition-all">
                    <input type="file" onChange={handleFileChange} className="hidden" multiple accept="image/*" />
                      <Upload className="text-[#FF63E9]" size={18} style={{ width: '18px', height: '18px' }} />
                      <span className="text-xs text-gray-700 mt-1">{t('onboarding.upload')}</span>
                  </label>
                )}
                  {errors.images && <p className="text-red-500 text-xs sm:text-sm mt-2">{errors.images}</p>}
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 mt-4 sm:mt-6 md:mt-8">
                <Button onClick={handleSaveService} className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base bg-brand-button text-white font-semibold hover:opacity-90 rounded-lg min-h-[44px]">{editingId !== null ? t('onboarding.updateService') : t('onboarding.addService')}</Button>
            </div>
        </div>
    );
  };
  
  if (isLoading) { return <div className="bg-white rounded-lg shadow-xl p-8"><div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12" style={{ color: '#FF63E9' }} /></div></div>; }

  return (
    <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 lg:p-8">
        <div className="text-center mb-4 sm:mb-6 md:mb-8 lg:mb-12">
            <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-gray-900">{t('onboarding.addYourServices')}</h1>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-2 max-w-xl mx-auto px-2">{t('onboarding.addAtLeastOneService')}</p>
        </div>
        
        {/*
          This CurrentServicesSection is for displaying services already saved to the backend.
          It's a good practice to separate the display of existing data from the form for adding new data.
          It will need the `savedServices` state and handlers for edit/delete.
        */}
        {/* <CurrentServicesSection /> */}

        <div className="space-y-4">
             {services.length === 0 && !isAdding && Object.keys(savedServices).length === 0 && (
                 <div className="text-center py-8 sm:py-12 bg-gray-50 rounded-lg border-2 border-dashed px-4" style={{ borderColor: '#FF63E9' }}>
                     <h3 className="text-base sm:text-lg md:text-xl font-medium" style={{ color: '#FF63E9' }}>{t('onboarding.noServicesAddedYet')}</h3>
                     <p className="text-xs sm:text-sm text-gray-600 mt-2">{t('onboarding.servicesHelpClients')}</p>
                 </div>
             )}
             {services.map((service) => (
                 <div key={service.id} className="bg-white rounded-xl shadow-md p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-2 sm:gap-3 md:gap-4 flex-1 min-w-0 w-full sm:w-auto">
                        {service.images.length > 0 && <img src={service.images[0].previewUrl} alt={service.service} className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg object-cover flex-shrink-0" />}
                        <div className="min-w-0 flex-1">
                            <p className="font-bold text-gray-800 text-sm sm:text-base md:text-lg truncate">
                                {service.category === 'other' && service.customServiceName 
                                    ? service.customServiceName 
                                    : (service.specialty ? `${service.service} - ${service.specialty}` : service.service)}
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600 truncate">
                                {service.category === 'other' ? t('onboarding.otherCategory') : (serviceDefinitions[service.category]?.categoryName || '')}
                            </p>
                            <p className="text-xs sm:text-sm text-gray-600 font-medium mt-1">${service.price} • {getDurationOptions().find(o => o.value === service.duration)?.label || service.duration}</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                        <Button onClick={() => handleEdit(service.id)} variant="ghost" className="p-2 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 text-gray-500 hover:text-purple-600 hover:bg-purple-100 rounded-full flex items-center justify-center"><Edit className="h-4 w-4 sm:h-5 sm:w-5"/></Button>
                        <Button onClick={() => handleDelete(service.id)} variant="ghost" className="p-2 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 text-gray-500 hover:text-red-600 hover:bg-red-100 rounded-full flex items-center justify-center"><Trash2 className="h-4 w-4 sm:h-5 sm:w-5"/></Button>
                     </div>
                 </div>
             ))}
        </div>

        {isAdding ? renderServiceForm() : (
            <div className="mt-4 sm:mt-6 flex justify-center">
                <Button 
                    onClick={handleAddNewClick} 
                    className="w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-lg transition-opacity flex justify-center items-center gap-2 min-h-[44px] text-sm sm:text-base text-white hover:opacity-90"
                    style={{
                        backgroundColor: '#FF63E9',
                    }}
                >
                    <Plus className="w-5 h-5" />
                    {(services.length > 0 || Object.keys(savedServices).length > 0) ? t('onboarding.addMoreServices') : t('onboarding.addAService')}
                </Button>
            </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row justify-start sm:justify-between items-stretch sm:items-center gap-3 sm:gap-4 py-4 sm:py-6 mt-4 sm:mt-6 md:mt-8 lg:mt-10">
          <button
                type="button"
                onClick={onBack}
                className="hidden sm:flex w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg transition-all border disabled:opacity-50 text-sm sm:text-base min-h-[44px]"
                style={{
                    backgroundColor: '#F5F5F5',
                    borderColor: '#D1D5DB',
                    color: '#6B7280',
                }}
            >
                {t('common.back')}
            </button>
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <button 
                type="button"
                onClick={handleContinueLater} 
                className="px-2 py-1 text-sm text-gray-600 hover:text-gray-800 hover:opacity-80 transition-opacity"
                style={{
                    backgroundColor: 'transparent',
                }}
            >
                {t('onboarding.continueLater')}
            </button>
            <button 
                type="button"
                onClick={handleContinue} 
                disabled={isSaving || isAdding} 
                className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm sm:text-base min-h-[44px]"
                style={{
                    backgroundColor: isSaving ? '#E855D1' : '#FF63E9',
                    color: '#FFFFFF',
                }}
            >
                {isSaving ? t('onboarding.saving') : t('common.continue')}
            </button>
          </div>
        </div>
        
        {/* Pricing Tip Modal */}
        {showPricingTipModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                <div className="bg-white rounded-lg p-6 sm:p-8 max-w-md mx-4 text-center">
                    {/* Lightbulb Icon */}
                    <div className="flex justify-center mb-4">
                        <Lightbulb 
                            size={48} 
                            style={{ color: colors.pink }}
                            strokeWidth={2}
                        />
                    </div>
                    
                    {/* Heading */}
                    <h4 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">{t('onboarding.pricingTip')}</h4>
                    
                    {/* Message */}
                    <p className="text-sm text-gray-600 mb-6">
                        {t('onboarding.pricingTipMessage')}
                    </p>
                    
                    {/* Got It Button */}
                    <button
                        onClick={() => setShowPricingTipModal(false)}
                        className="w-full px-6 py-3 rounded-lg font-bold text-white transition-colors"
                        style={{ backgroundColor: colors.pink }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
                    >
                        {t('onboarding.gotIt')}
                    </button>
                </div>
            </div>
        )}
        
    </div>
  );
};