import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { useDispatch, useSelector } from 'react-redux';
import { saveOnboardingStep3 } from '@/app/slices/authSlice';
import onboardingApi from '@/api/onboardingApi';
import professionalApi from '@/api/professionalApi';
import imageCompression from 'browser-image-compression';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { useApiErrorHandler } from '@/hooks/useApiErrorHandler';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Loader2: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg></Icon>;
const ArrowLeft: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg></Icon>;
const Upload: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg></Icon>;
const X: React.FC<{ className?: string, size?: number }> = ({ className, size }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg></Icon>;
const Trash2: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg></Icon>;
const Instagram: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></Icon>;
const Facebook: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></Icon>;
const Video: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 13v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg></Icon>;
const ChevronDown: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></Icon>;
const Plus: React.FC<{ className?: string }> = ({ className }) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'outline' | 'ghost'; size?: 'icon', children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => <button className={className} {...props}>{children}</button>;
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { }
const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, style, onFocus, onBlur, ...props }, ref) => {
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
            ref={ref}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition-colors ${className}`}
            style={{ borderColor: '#D1D5DB', ...style }}
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
        />
    );
});
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> { }
const Textarea: React.FC<TextareaProps> = ({ className, style, onFocus, onBlur, ...props }) => {
    const handleFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
        e.currentTarget.style.borderColor = colors.pink;
        e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.pink}33`;
        onFocus?.(e);
    };
    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
        e.currentTarget.style.borderColor = '#D1D5DB';
        e.currentTarget.style.boxShadow = 'none';
        onBlur?.(e);
    };
    return (
        <textarea
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none transition-colors ${className}`}
            style={{ borderColor: '#D1D5DB', ...style }}
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
        />
    );
};
interface ComboboxOption { value: string; label: string; }
interface ComboboxProps { options: ComboboxOption[]; value: string; onChange: (value: string) => void; placeholder: string; disabled?: boolean; className?: string; }
const Combobox: React.FC<ComboboxProps> = ({ options, value, onChange, placeholder, disabled, className }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const comboboxRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find(opt => opt.value === value);
    const fuzzySearch = (pattern: string, text: string) => { const search = pattern.toLowerCase().replace(/\s/g, ''); const target = text.toLowerCase(); let searchIndex = 0; for (let i = 0; i < target.length; i++) { if (search[searchIndex] === target[i].replace(/\s/g, '')) { if (searchIndex < search.length) searchIndex++; } } return searchIndex === search.length; };
    const filteredOptions = query === '' ? options : options.filter(option => fuzzySearch(query, option.label));
    useEffect(() => { const handleClickOutside = (event: MouseEvent) => { if (comboboxRef.current && !comboboxRef.current.contains(event.target as Node)) { setIsOpen(false); setQuery(''); } }; document.addEventListener("mousedown", handleClickOutside); return () => document.removeEventListener("mousedown", handleClickOutside); }, []);
    const handleSelect = (optionValue: string) => { onChange(optionValue); setQuery(''); setIsOpen(false); };
    return (
        <div className="relative w-full" ref={comboboxRef}>
            <div className="relative">
                <input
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
                    className={`w-full h-[46px] px-4 py-2 rounded-lg border text-base transition-colors ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white text-gray-800'} ${className}`}
                    style={{ borderColor: '#D1D5DB' }}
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
            {isOpen && !disabled && (<div className="absolute z-10 top-full mt-2 w-full max-h-60 overflow-y-auto bg-white rounded-lg shadow-lg border border-gray-200 animate-in fade-in duration-200"><ul className="py-1">{filteredOptions.length > 0 ? (filteredOptions.map((option) => (<li key={option.value} className="px-4 py-2 text-gray-700 hover:bg-pink-50 cursor-pointer" onMouseDown={(e) => { e.preventDefault(); handleSelect(option.value); }}>{option.label}</li>))) : (<li className="px-4 py-2 text-gray-500">No results found for "{query}"</li>)}</ul></div>)}
        </div>
    );
};
// --- END INLINE UI COMPONENTS ---

// --- INTERFACE DEFINITIONS ---
interface NewPhoto { file: File; previewUrl: string; }
interface PortfolioItemState { id: number; images: NewPhoto[]; category: string; serviceType: string; description: string; }
interface FormErrors { address?: string; experienceLevel?: string; profilePhoto?: string; paymentMethods?: string; portfolio?: string; serviceLocation?: string; homeAddress?: string; }

interface Props {
    onNext: () => void;
    onBack: () => void;
}

export default function ProfessionalProfileForm({ onNext, onBack }: Props) {
    const [, navigate] = useLocation();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const dispatch = useDispatch();
    const { handleError, handleSuccess } = useApiErrorHandler();
    const { t } = useLanguage();
    // Remove Redux selector to prevent unnecessary rerenders
    // const { error, status } = useSelector((state: any) => state.auth);

    // --- FORM STATES ---
    const [fullAddress, setFullAddress] = useState('');
    const [city, setCity] = useState('');
    const [province, setProvince] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [isAddressSelected, setIsAddressSelected] = useState(false);

    // Home Address States
    const [homeAddress, setHomeAddress] = useState('');
    const [homeCity, setHomeCity] = useState('');
    const [homeProvince, setHomeProvince] = useState('');
    const [homePostalCode, setHomePostalCode] = useState('');
    const [isHomeAddressSelected, setIsHomeAddressSelected] = useState(false);
    const [isBusinessAddressSameAsHome, setIsBusinessAddressSameAsHome] = useState<boolean | null>(null);
    const [experienceLevel, setExperienceLevel] = useState('');
    const [professionalBio, setProfessionalBio] = useState('');
    const [providesHomeServices, setProvidesHomeServices] = useState<'' | 'home' | 'salon' | 'both'>('salon');
    const [travelMethod, setTravelMethod] = useState<string>('');
    const [serviceRadius, setServiceRadius] = useState('');
    const [paymentMethods, setPaymentMethods] = useState<string[]>([]);
    const [instagramLink, setInstagramLink] = useState('');
    const [facebookLink, setFacebookLink] = useState('');
    const [tiktokLink, setTiktokLink] = useState('');
    const [profilePhoto, setProfilePhoto] = useState<NewPhoto | null>(null);
    const [portfolioItems, setPortfolioItems] = useState<PortfolioItemState[]>([]);
    const [showAddPortfolioForm, setShowAddPortfolioForm] = useState(false);
    const [newPhotos, setNewPhotos] = useState<NewPhoto[]>([]);
    const [category, setCategory] = useState('');
    const [serviceType, setServiceType] = useState('');
    const [description, setDescription] = useState('');
    const [errors, setErrors] = useState<FormErrors>({});
    const [serviceLocations, setServiceLocations] = useState<string[]>([]);

    const addressInputRef = useRef<HTMLInputElement>(null);
    const homeAddressInputRef = useRef<HTMLInputElement>(null);
    const profilePhotoInputRef = useRef<HTMLInputElement>(null);
    const workPhotoInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:198', message: 'Loading profile data', data: {}, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'H' }) }).catch(() => { });
                // #endregion
                const response = await onboardingApi.getStatusAndData();
                const data = response.data.data;
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:201', message: 'Profile data loaded', data: { onboardingStep: data.onboardingStep, hasProfile: !!data.profile, profileKeys: data.profile ? Object.keys(data.profile) : [] }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'H' }) }).catch(() => { });
                // #endregion
                if (data.onboardingStep < 2) { navigate('/professional-services'); return; }
                const profile = data.profile || {};

                // Load business address
                if (profile.fullAddress) {
                    setFullAddress(profile.fullAddress);
                    setCity(profile.city || '');
                    setProvince(profile.province || '');
                    setPostalCode(profile.postalCode || '');
                    setIsAddressSelected(true);
                }

                // Load home address and determine if it's same as business address
                if (profile.homeAddress) {
                    // Check if home address is different from business address
                    const isDifferent = profile.fullAddress && profile.homeAddress !== profile.fullAddress;
                    if (isDifferent) {
                        // Home address is different - user selected "No"
                        setHomeAddress(profile.homeAddress);
                        setHomeCity(profile.homeCity || '');
                        setHomeProvince(profile.homeProvince || '');
                        setHomePostalCode(profile.homePostalCode || '');
                        setIsHomeAddressSelected(true);
                        setIsBusinessAddressSameAsHome(false);
                    } else {
                        // Home address is same as business address - user selected "Yes"
                        setIsBusinessAddressSameAsHome(true);
                    }
                } else {
                    // No home address saved - default to "Yes" (same as business)
                    setIsBusinessAddressSameAsHome(true);
                }

                // Load profile photo
                if (profile.avatar) {
                    setProfilePhoto({
                        file: new File([], 'existing-avatar', { type: 'image/jpeg' }), // Dummy file for existing image
                        previewUrl: profile.avatar
                    });
                }

                // Load about you section
                setExperienceLevel(profile.experienceLevel || '');
                setProfessionalBio(profile.professionalBio || '');

                // Load service locations
                if (profile.serviceLocationOptions && Array.isArray(profile.serviceLocationOptions)) {
                    setServiceLocations(profile.serviceLocationOptions);
                }

                // Load service radius
                setServiceRadius(profile.serviceRadius || '');

                // Convert paymentMethods object to array
                const paymentMethodsArray = [];
                if (profile.paymentMethods) {
                    if (profile.paymentMethods.acceptsCash) paymentMethodsArray.push('cash');
                    if (profile.paymentMethods.acceptsCard) paymentMethodsArray.push('credit-debit');
                    if (profile.paymentMethods.acceptsInterac) paymentMethodsArray.push('interac');
                }
                setPaymentMethods(paymentMethodsArray);

                // Load social media links
                setInstagramLink(profile.socialMedia?.instagram || '');
                setFacebookLink(profile.socialMedia?.facebook || '');
                setTiktokLink(profile.socialMedia?.tiktok || '');

                // Load portfolio items
                if (profile.portfolio && Array.isArray(profile.portfolio) && profile.portfolio.length > 0) {
                    const loadedPortfolioItems: PortfolioItemState[] = profile.portfolio.map((item: any, index: number) => {
                        const images: NewPhoto[] = (item.images || []).map((img: { url: string; objectKey: string }) => ({
                            file: new File([], 'existing-image', { type: 'image/jpeg' }), // Dummy file for existing images
                            previewUrl: img.url,
                            objectKey: img.objectKey
                        } as NewPhoto & { objectKey?: string }));

                        return {
                            id: Date.now() + index, // Generate unique ID
                            images: images,
                            category: item.category || '',
                            serviceType: item.serviceType || '',
                            description: item.description || ''
                        };
                    });
                    setPortfolioItems(loadedPortfolioItems);
                }
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:275', message: 'Data loading complete', data: { hasFullAddress: !!profile.fullAddress, hasProfilePhoto: !!profile.avatar, portfolioItemsCount: profile.portfolio?.length || 0, hasExperienceLevel: !!profile.experienceLevel, hasProfessionalBio: !!profile.professionalBio }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'H' }) }).catch(() => { });
                // #endregion
            } catch (error) {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:277', message: 'Error loading profile data', data: { errorMessage: error?.message || 'Unknown error' }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'H' }) }).catch(() => { });
                // #endregion
                handleError(error, t('onboarding.failedToLoadProfile'));
            } finally { setIsLoading(false); }
        };
        loadData();
    }, []); // Empty dependency array - only run once on mount

    const handleAddressSelect = (details: { street: string; city: string; province: string; postalCode: string; }) => {
        setFullAddress(details.street); setCity(details.city); setProvince(details.province); setPostalCode(details.postalCode);
        setIsAddressSelected(true);
        setErrors(prev => ({ ...prev, address: undefined }));
    };

    const handleHomeAddressSelect = (details: { street: string; city: string; province: string; postalCode: string; }) => {
        setHomeAddress(details.street);
        setHomeCity(details.city);
        setHomeProvince(details.province);
        setHomePostalCode(details.postalCode);
        setIsHomeAddressSelected(true);
        setErrors(prev => ({ ...prev, homeAddress: undefined }));
    };

    const clearHomeAddress = () => {
        setHomeAddress('');
        setHomeCity('');
        setHomeProvince('');
        setHomePostalCode('');
        setIsHomeAddressSelected(false);
    };
    const handleServiceLocationChange = (location: string) => {
        setServiceLocations(prev => {
            if (prev.includes(location)) {
                // If it's already selected, remove it
                return prev.filter(loc => loc !== location);
            } else {
                // If it's not selected, add it
                return [...prev, location];
            }
        });
    };

    const clearAddress = () => { setIsAddressSelected(false); setFullAddress(''); setCity(''); setProvince(''); setPostalCode(''); };
    const handlePaymentMethodChange = (method: string) => {
        setPaymentMethods(p => {
            const currentMethods = Array.isArray(p) ? p : [];
            return currentMethods.includes(method) ? currentMethods.filter(m => m !== method) : [...currentMethods, method];
        });
        setErrors(p => ({ ...p, paymentMethods: undefined }));
    };
    const handleProfilePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (file) { const options = { maxSizeMB: 1, maxWidthOrHeight: 400, useWebWorker: true, initialQuality: 0.85 }; const compressedFile = await imageCompression(file, options); setProfilePhoto({ file: compressedFile, previewUrl: URL.createObjectURL(compressedFile) }); setErrors(p => ({ ...p, profilePhoto: undefined })); } };
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => { const files = event.target.files; if (!files) return; const remainingSlots = 5 - newPhotos.length; if (remainingSlots <= 0) { alert("Maximum of 5 images per item."); return; } const allowedFiles = Array.from(files).slice(0, remainingSlots); const options = { maxSizeMB: 1, maxWidthOrHeight: 720, useWebWorker: true }; const compressed = await Promise.all(allowedFiles.map(async f => { try { const cf = await imageCompression(f, options); return { file: cf, previewUrl: URL.createObjectURL(cf) }; } catch (e) { return null; } })); setNewPhotos(prev => [...prev, ...compressed.filter(Boolean) as NewPhoto[]]); };
    const handleRemoveNewPhoto = (index: number) => setNewPhotos(p => p.filter((_, i) => i !== index));
    const resetPortfolioForm = () => { setShowAddPortfolioForm(false); setNewPhotos([]); setCategory(''); setServiceType(''); setDescription(''); };
    const handleAddPortfolioItem = () => { if (newPhotos.length === 0 || !category || !serviceType) { alert(t('onboarding.addImageAndFillCategory')); return; } const newItem: PortfolioItemState = { id: Date.now(), images: newPhotos, category, serviceType, description, }; setPortfolioItems(prev => [...prev, newItem]); setErrors(p => ({ ...p, portfolio: undefined })); resetPortfolioForm(); };
    const handleDeletePortfolioItem = (id: number) => setPortfolioItems(prev => prev.filter(item => item.id !== id));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:332', message: 'handleSubmit called', data: { hasFullAddress: !!fullAddress, hasCity: !!city, hasProvince: !!province, hasPostalCode: !!postalCode, hasExperienceLevel: !!experienceLevel, hasProfilePhoto: !!profilePhoto, paymentMethodsCount: paymentMethods.length, portfolioItemsCount: portfolioItems.length, serviceLocationsCount: serviceLocations.length }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'A' }) }).catch(() => { });
        // #endregion
        const newErrors: FormErrors = {};
        if (!fullAddress.trim() || !city.trim() || !province.trim() || !postalCode.trim()) { newErrors.address = t('onboarding.businessAddressRequired'); }
        if (!experienceLevel) { newErrors.experienceLevel = t('onboarding.selectExperienceLevel'); }
        if (!profilePhoto) { newErrors.profilePhoto = t('onboarding.profilePhotoRequired'); }
        if (paymentMethods.length === 0) { newErrors.paymentMethods = t('onboarding.selectAtLeastOnePayment'); }
        if (portfolioItems.length === 0) { newErrors.portfolio = t('onboarding.atLeastOnePortfolioItem'); }
        if (serviceLocations.length === 0) {
            newErrors.serviceLocation = t('onboarding.selectAtLeastOneLocation');
        }
        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:349', message: 'Validation failed', data: { errors: Object.keys(newErrors) }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'B' }) }).catch(() => { });
            // #endregion
            const firstErrorKey = Object.keys(newErrors)[0] as keyof FormErrors;
            const errorElement = document.getElementById(`${firstErrorKey}-section`);
            if (errorElement) { errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
            return;
        }

        setIsSaving(true);
        try {
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:352', message: 'Starting save process', data: { profilePhotoExists: !!profilePhoto, portfolioItemsCount: portfolioItems.length }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'C' }) }).catch(() => { });
            // #endregion
            const allFilesToUpload: { key: string, file: File, type: string }[] = [];
            let uploadedImages: Record<string, { objectKey: string, url: string }> = {};

            // Handle profile photo - only upload if it's a new file (not existing)
            if (profilePhoto) {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:358', message: 'Processing profile photo', data: { hasFile: !!profilePhoto.file, fileSize: profilePhoto.file?.size || 0, hasObjectKey: !!(profilePhoto as any).objectKey, hasPreviewUrl: !!profilePhoto.previewUrl }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'D' }) }).catch(() => { });
                // #endregion
                if (profilePhoto.file && profilePhoto.file.size > 0) {
                    // New file to upload
                    allFilesToUpload.push({ key: 'profilePhoto', file: profilePhoto.file, type: profilePhoto.file.type });
                } else if ((profilePhoto as any).objectKey) {
                    // Existing image - use existing objectKey
                    uploadedImages['profilePhoto'] = {
                        objectKey: (profilePhoto as any).objectKey,
                        url: profilePhoto.previewUrl
                    };
                } else if (profilePhoto.previewUrl && !profilePhoto.file) {
                    // Existing image loaded from backend (no file, just URL)
                    // We'll need to extract objectKey from URL or skip it
                    // For now, we'll use the URL directly in the payload
                }
            }

            // Handle portfolio images - only upload new ones
            portfolioItems.forEach((item, itemIndex) => {
                item.images.forEach((photo, photoIndex) => {
                    const key = `portfolio-${item.id}-${photoIndex}`;
                    if (photo.file && photo.file.size > 0) {
                        // New file to upload
                        allFilesToUpload.push({ key, file: photo.file, type: photo.file.type });
                    } else if ((photo as any).objectKey) {
                        // Existing image - use existing objectKey
                        uploadedImages[key] = {
                            objectKey: (photo as any).objectKey,
                            url: photo.previewUrl
                        };
                    }
                });
            });

            // Upload new files
            if (allFilesToUpload.length > 0) {
                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:393', message: 'Starting image upload', data: { filesToUpload: allFilesToUpload.length }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'E' }) }).catch(() => { });
                // #endregion
                // Separate profile photos from portfolio images
                const profilePhotoFiles = allFilesToUpload.filter(f => f.key === 'profilePhoto');
                const portfolioFiles = allFilesToUpload.filter(f => f.key !== 'profilePhoto');

                // Upload profile photos to 'profiles' folder
                if (profilePhotoFiles.length > 0) {
                    const profilePresignedPayload = profilePhotoFiles.map(f => ({ fileName: f.file.name, fileType: f.type }));
                    const profilePresignedRes = await professionalApi.getPresignedUrl({ files: profilePresignedPayload, folder: 'profiles' });
                    const profilePresignedData = profilePresignedRes.data.data;
                    await Promise.all(profilePresignedData.map((data: any, i: number) =>
                        fetch(data.uploadUrl, { method: 'PUT', body: profilePhotoFiles[i].file, headers: { 'Content-Type': profilePhotoFiles[i].type } })
                    ));
                    profilePresignedData.forEach((data: any, i: number) => {
                        uploadedImages[profilePhotoFiles[i].key] = {
                            objectKey: data.objectKey,
                            url: `https://pub-578746ac665d4b0fa9687c905abf2de1.r2.dev/${data.objectKey}`
                        };
                    });
                }

                // Upload portfolio images to 'gallery' folder
                if (portfolioFiles.length > 0) {
                    const portfolioPresignedPayload = portfolioFiles.map(f => ({ fileName: f.file.name, fileType: f.type }));
                    const portfolioPresignedRes = await professionalApi.getPresignedUrl({ files: portfolioPresignedPayload, folder: 'portfolio' });
                    const portfolioPresignedData = portfolioPresignedRes.data.data;
                    await Promise.all(portfolioPresignedData.map((data: any, i: number) =>
                        fetch(data.uploadUrl, { method: 'PUT', body: portfolioFiles[i].file, headers: { 'Content-Type': portfolioFiles[i].type } })
                    ));
                    portfolioPresignedData.forEach((data: any, i: number) => {
                        uploadedImages[portfolioFiles[i].key] = {
                            objectKey: data.objectKey,
                            url: `https://pub-578746ac665d4b0fa9687c905abf2de1.r2.dev/${data.objectKey}`
                        };
                    });
                }

                // #region agent log
                fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:404', message: 'Image upload complete', data: { uploadedImagesCount: Object.keys(uploadedImages).length }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'E' }) }).catch(() => { });
                // #endregion
            }

            // Convert paymentMethods array to object format
            const paymentMethodsObject = {
                acceptsCash: paymentMethods.includes('cash'),
                acceptsCard: paymentMethods.includes('credit-debit'),
                acceptsInterac: paymentMethods.includes('interac')
            };

            // Build portfolio payload - include both new and existing images
            const portfolioPayload = portfolioItems.map(item => {
                const images: { objectKey: string }[] = [];
                item.images.forEach((photo, index) => {
                    const key = `portfolio-${item.id}-${index}`;
                    const uploaded = uploadedImages[key];
                    if (uploaded?.objectKey) {
                        images.push({ objectKey: uploaded.objectKey });
                    } else if ((photo as any).objectKey) {
                        // Fallback to existing objectKey if not in uploadedImages
                        images.push({ objectKey: (photo as any).objectKey });
                    }
                });
                return {
                    images: images,
                    category: item.category,
                    serviceType: item.serviceType,
                    description: item.description,
                };
            });
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:453', message: 'Portfolio payload built', data: { portfolioItemsCount: portfolioPayload.length, itemsWithImages: portfolioPayload.filter(i => i.images.length > 0).length, itemsWithoutImages: portfolioPayload.filter(i => i.images.length === 0).length }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'F' }) }).catch(() => { });
            // #endregion

            // Determine home address based on user's answer
            let finalHomeAddress = null;
            if (isBusinessAddressSameAsHome === false && homeAddress) {
                // User said "No" and provided a different home address
                finalHomeAddress = { address: homeAddress, city: homeCity, province: homeProvince, postalCode: homePostalCode };
            } else if (isBusinessAddressSameAsHome === true && fullAddress) {
                // User said "Yes" - use business address as home address
                finalHomeAddress = { address: fullAddress, city: city, province: province, postalCode: postalCode };
            }
            // If isBusinessAddressSameAsHome is null, finalHomeAddress remains null (no home address)

            const payload = {
                fullAddress, city, province, postalCode,
                homeAddress: finalHomeAddress,
                experienceLevel, professionalBio, providesHomeServices, serviceLocationOptions: serviceLocations, travelDistance: serviceRadius, travelMethod: serviceLocations.includes('travel_to_client') ? travelMethod : undefined, paymentMethods: paymentMethodsObject,
                socialMedia: { instagram: instagramLink, facebook: facebookLink, tiktok: tiktokLink },
                profilePhotoUrl: uploadedImages['profilePhoto']?.url || (profilePhoto?.previewUrl && !profilePhoto.file ? profilePhoto.previewUrl : undefined),
                portfolio: portfolioPayload
            };
            // #region agent log
            const payloadLogData = { hasFullAddress: !!payload.fullAddress, hasCity: !!payload.city, hasProvince: !!payload.province, hasPostalCode: !!payload.postalCode, hasExperienceLevel: !!payload.experienceLevel, hasProfessionalBio: !!payload.professionalBio, hasProfilePhotoUrl: !!payload.profilePhotoUrl, portfolioCount: payload.portfolio.length, serviceLocationsCount: payload.serviceLocationOptions.length, hasHomeAddress: !!payload.homeAddress };
            console.log('📦 Payload built before API call:', payloadLogData);
            fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:441', message: 'Payload built before API call', data: payloadLogData, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'G' }) }).catch(() => { });
            // #endregion

            // #region agent log
            console.log('🚀 Calling saveOnboardingStep3 API');
            fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:443', message: 'Calling saveOnboardingStep3 API', data: {}, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'A' }) }).catch(() => { });
            // #endregion
            const result = await dispatch(saveOnboardingStep3(payload)).unwrap();
            // #region agent log
            console.log('✅ saveOnboardingStep3 API call succeeded:', result);
            fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:444', message: 'saveOnboardingStep3 API call succeeded', data: { result }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'A' }) }).catch(() => { });
            // #endregion
            handleSuccess(t('onboarding.profileSavedSuccessfully'), t('onboarding.step3Complete'));
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:445', message: 'Calling onNext after successful save', data: {}, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'A' }) }).catch(() => { });
            // #endregion
            onNext();
        } catch (err) {
            // #region agent log
            const errorData = { errorMessage: err?.message || 'Unknown error', errorType: err?.constructor?.name || 'Unknown', hasResponse: !!err?.response, responseStatus: err?.response?.status, responseData: err?.response?.data };
            console.error('❌ Error in handleSubmit:', errorData, err);
            fetch('http://127.0.0.1:7242/ingest/5d22da0f-3a06-4516-8766-1dc65cbaaf80', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'ProfessionalProfileForm.tsx:447', message: 'Error in handleSubmit', data: errorData, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'A' }) }).catch(() => { });
            // #endregion
            handleError(err, t('onboarding.failedToSaveProfile'));
        } finally { setIsSaving(false); }
    };
    const handleContinueLater = () => { navigate('/'); };

    if (isLoading) { return <div className="bg-white rounded-lg shadow-xl p-8"><div className="flex justify-center items-center h-64"><Loader2 className="w-12 h-12" style={{ color: '#FF63E9' }} /></div></div>; }

    return (
        <div className="bg-white rounded-lg shadow-xl p-4 sm:p-6 lg:p-8">
            <form onSubmit={handleSubmit}>
                <div className="space-y-5 sm:space-y-6 md:space-y-8 lg:space-y-10">
                    <section id="address-section">
                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3 sm:mb-4 md:mb-6">{t('onboarding.businessInformation')}</h2>
                        <div className="space-y-3 sm:space-y-4 md:space-y-6">
                            <div>
                                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">{t('onboarding.streetAddress')} *</label>
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                                    <div className="flex-grow">
                                        <AddressAutocomplete value={fullAddress} onChange={(val) => { setFullAddress(val); setIsAddressSelected(false); }} onAddressSelect={handleAddressSelect} inputRef={addressInputRef} className="h-[46px] text-sm sm:text-base" placeholder="e.g., 23 Lahore Crescent" />
                                    </div>
                                    {isAddressSelected && (<Button type="button" variant="outline" onClick={clearAddress} className="border-gray-300 text-gray-700 font-semibold px-3 sm:px-4 py-2 rounded-lg hover:bg-gray-100 border-2 h-[46px] text-xs sm:text-sm whitespace-nowrap">{t('onboarding.change')}</Button>)}
                                </div>
                                {errors.address && <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.address}</p>}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                                <div><label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{t('onboarding.city')}</label><Input type="text" placeholder={t('onboarding.selectCity')} value={city} onChange={(e) => setCity(e.target.value)} className="h-[46px] text-sm sm:text-base" disabled={isAddressSelected} /></div>
                                <div><label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{t('onboarding.province')}</label><Combobox options={[{ value: "AB", label: "Alberta" }, { value: "BC", label: "British Columbia" }, { value: "MB", label: "Manitoba" }, { value: "NB", label: "New Brunswick" }, { value: "NL", label: "Newfoundland and Labrador" }, { value: "NS", label: "Nova Scotia" }, { value: "ON", label: "Ontario" }, { value: "PE", label: "Prince Edward Island" }, { value: "QC", label: "Quebec" }, { value: "SK", label: "Saskatchewan" }]} value={province} onChange={setProvince} placeholder={t('onboarding.selectProvince')} disabled={isAddressSelected} /></div>
                                <div className="sm:col-span-2 md:col-span-1"><label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{t('onboarding.postalCode')}</label><Input type="text" placeholder="" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="h-[46px] text-sm sm:text-base" /></div>
                            </div>
                        </div>
                    </section>

                    {/* Home Address Section */}
                    <section id="home-address-section">
                        {/* Question: Is business address same as home address? */}
                        <div className="mb-4 sm:mb-6">
                            <p className="text-sm sm:text-base font-medium text-gray-800 mb-3 sm:mb-4">
                                {t('onboarding.isBusinessAddressSameAsHome')}
                            </p>
                            <div className="space-y-3">
                                <label className="flex items-center cursor-pointer gap-3">
                                    <input
                                        type="radio"
                                        name="businessAddressSameAsHome"
                                        checked={isBusinessAddressSameAsHome === true}
                                        onChange={() => {
                                            setIsBusinessAddressSameAsHome(true);
                                            // Clear home address fields when selecting Yes
                                            setHomeAddress('');
                                            setHomeCity('');
                                            setHomeProvince('');
                                            setHomePostalCode('');
                                            setIsHomeAddressSelected(false);
                                        }}
                                        className="w-5 h-5 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] focus:ring-2 cursor-pointer"
                                        style={{ accentColor: '#FF63E9' }}
                                    />
                                    <span className="text-sm sm:text-base text-gray-700">{t('onboarding.yes')}</span>
                                </label>
                                <label className="flex items-center cursor-pointer gap-3">
                                    <input
                                        type="radio"
                                        name="businessAddressSameAsHome"
                                        checked={isBusinessAddressSameAsHome === false}
                                        onChange={() => setIsBusinessAddressSameAsHome(false)}
                                        className="w-5 h-5 text-[#FF63E9] border-gray-300 focus:ring-[#FF63E9] focus:ring-2 cursor-pointer"
                                        style={{ accentColor: '#FF63E9' }}
                                    />
                                    <span className="text-sm sm:text-base text-gray-700">{t('onboarding.no')}</span>
                                </label>
                            </div>
                        </div>

                        {/* Show home address fields only if user selected "No" */}
                        {isBusinessAddressSameAsHome === false && (
                            <div className="space-y-4 sm:space-y-6">
                                <div>
                                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">{t('onboarding.homeAddress')}</label>
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                                        <div className="flex-grow">
                                            <AddressAutocomplete
                                                value={homeAddress}
                                                onChange={(val) => { setHomeAddress(val); setIsHomeAddressSelected(false); }}
                                                onAddressSelect={handleHomeAddressSelect}
                                                inputRef={homeAddressInputRef}
                                                className="h-[46px] text-sm sm:text-base"
                                                placeholder="e.g., 45 Maple Avenue"
                                            />
                                        </div>
                                        {isHomeAddressSelected && (
                                            <Button type="button" variant="outline" onClick={clearHomeAddress} className="border-gray-300 text-gray-700 font-semibold px-3 sm:px-4 py-2 rounded-lg hover:bg-gray-100 border-2 h-[46px] text-xs sm:text-sm whitespace-nowrap">
                                                {t('onboarding.change')}
                                            </Button>
                                        )}
                                    </div>
                                    {errors.homeAddress && <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.homeAddress}</p>}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                                    <div>
                                        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{t('onboarding.city')}</label>
                                        <Input
                                            type="text"
                                            placeholder={t('onboarding.selectCity')}
                                            value={homeCity}
                                            onChange={(e) => setHomeCity(e.target.value)}
                                            className="h-[46px] text-sm sm:text-base"
                                            disabled={isHomeAddressSelected}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{t('onboarding.province')}</label>
                                        <Combobox
                                            options={[
                                                { value: "AB", label: "Alberta" },
                                                { value: "BC", label: "British Columbia" },
                                                { value: "MB", label: "Manitoba" },
                                                { value: "NB", label: "New Brunswick" },
                                                { value: "NL", label: "Newfoundland and Labrador" },
                                                { value: "NS", label: "Nova Scotia" },
                                                { value: "ON", label: "Ontario" },
                                                { value: "PE", label: "Prince Edward Island" },
                                                { value: "QC", label: "Quebec" },
                                                { value: "SK", label: "Saskatchewan" }
                                            ]}
                                            value={homeProvince}
                                            onChange={setHomeProvince}
                                            placeholder={t('onboarding.selectProvince')}
                                            disabled={isHomeAddressSelected}
                                        />
                                    </div>
                                    <div className="sm:col-span-2 md:col-span-1">
                                        <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{t('onboarding.postalCode')}</label>
                                        <Input
                                            type="text"
                                            placeholder=""
                                            value={homePostalCode}
                                            onChange={(e) => setHomePostalCode(e.target.value)}
                                            className="h-[46px] text-sm sm:text-base"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>

                    <section id="profilePhoto-section">
                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">{t('onboarding.aboutYou')}</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 sm:gap-x-6 lg:gap-x-8 gap-y-4 sm:gap-y-6">
                            <div className="flex flex-col gap-4 sm:gap-6">
                                <div>
                                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">{t('onboarding.profilePhoto')}*</label>
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:space-x-4">
                                        <div className="relative flex-shrink-0">
                                            <label className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 border-2 border-gray-300 rounded-full flex items-center justify-center cursor-pointer bg-gray-100">
                                                {profilePhoto ? (
                                                    <img src={profilePhoto.previewUrl} className="w-full h-full object-cover rounded-full" alt="Profile preview" />
                                                ) : (
                                                    <div className="w-full h-full rounded-full bg-gray-200"></div>
                                                )}
                                                <input type="file" ref={profilePhotoInputRef} accept="image/*" onChange={handleProfilePhotoChange} className="hidden" />
                                            </label>
                                            {profilePhoto && (
                                                <button type="button" onClick={(e) => { e.preventDefault(); setProfilePhoto(null); }} className="absolute -top-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600 transition flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0">
                                                    <X size={14} className="flex-shrink-0 sm:w-4 sm:h-4" />
                                                </button>
                                            )}
                                        </div>
                                        <label className="flex-1 w-full sm:w-auto h-20 sm:h-28 border-2 border-dashed border-gray-300 rounded-lg px-3 sm:px-4 cursor-pointer hover:border-[#FF63E9] transition-colors flex items-center justify-center gap-2 bg-white group">
                                            <input type="file" ref={profilePhotoInputRef} accept="image/*" onChange={handleProfilePhotoChange} className="hidden" />
                                            <Upload className="hidden sm:block w-4 h-4 sm:w-4 sm:h-4 mr-1 sm:mr-2 text-[#FF63E9] transition-colors" />
                                            <span className="text-xs sm:text-sm text-gray-600 group-hover:text-[#FF63E9] transition-colors">{t('onboarding.selectProfilePicture')}</span>
                                        </label>
                                    </div>
                                    {errors.profilePhoto && <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.profilePhoto}</p>}
                                </div>
                                <div id="experienceLevel-section">
                                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">{t('onboarding.experienceLevel')}*</label>
                                    <Combobox options={[{ value: "beginner", label: t('onboarding.beginner') }, { value: "intermediate", label: t('onboarding.intermediate') }, { value: "expert", label: t('onboarding.expert') }]} value={experienceLevel} onChange={(val) => { setExperienceLevel(val); setErrors(p => ({ ...p, experienceLevel: undefined })); }} placeholder={t('onboarding.selectExperienceLevel')} />
                                    {errors.experienceLevel && <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.experienceLevel}</p>}
                                </div>
                            </div>
                            <div className="flex flex-col h-full">
                                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">{t('onboarding.professionalBio')}*</label>
                                <div className="relative flex-grow min-h-[150px] sm:min-h-[200px]">
                                    <Textarea
                                        placeholder={t('onboarding.writeShortDescription')}
                                        value={professionalBio}
                                        onChange={(e) => setProfessionalBio(e.target.value)}
                                        maxLength={500}
                                        className="resize-none h-full min-h-[150px] sm:min-h-[200px] text-sm sm:text-base"
                                    />
                                    <p className="absolute bottom-2 right-3 text-xs sm:text-sm text-gray-400">{professionalBio.length}/500</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section id="serviceLocation-section">
                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">{t('onboarding.businessOperations')}</h2>
                        <div className="space-y-5 sm:space-y-6 md:space-y-8">
                            <div>
                                <label className="block text-xs sm:text-sm font-semibold mb-2 sm:mb-3" style={{ color: '#FF63E9' }}>
                                    {t('onboarding.serviceLocationsSelectAll')}
                                </label>
                                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
                                    <label className="flex items-center cursor-pointer min-h-[44px]">
                                        <input
                                            type="checkbox"
                                            checked={serviceLocations.includes('travel_to_client')}
                                            onChange={() => handleServiceLocationChange('travel_to_client')}
                                            className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 rounded accent-[#FF63E9]"
                                        />
                                        <span className="ml-2 text-xs sm:text-sm text-gray-700">{t('onboarding.travelToClientHome')}</span>
                                    </label>

                                    <label className="flex items-center cursor-pointer min-h-[44px]">
                                        <input
                                            type="checkbox"
                                            checked={serviceLocations.includes('client_comes_home')}
                                            onChange={() => handleServiceLocationChange('client_comes_home')}
                                            className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 rounded accent-[#FF63E9]"
                                        />
                                        <span className="ml-2 text-xs sm:text-sm text-gray-700">{t('onboarding.clientComesToMyHome')}</span>
                                    </label>

                                    <label className="flex items-center cursor-pointer min-h-[44px]">
                                        <input
                                            type="checkbox"
                                            checked={serviceLocations.includes('client_comes_salon')}
                                            onChange={() => handleServiceLocationChange('client_comes_salon')}
                                            className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 rounded accent-[#FF63E9]"
                                        />
                                        <span className="ml-2 text-xs sm:text-sm text-gray-700">{t('onboarding.clientVisitsMySalon')}</span>
                                    </label>
                                </div>
                                {errors.serviceLocation && <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.serviceLocation}</p>}
                            </div>

                            {/* Travel method section - only show if travel_to_client is selected */}
                            {serviceLocations.includes('travel_to_client') && (
                                <div className="space-y-4 sm:space-y-6">
                                    <div>
                                        <label className="block text-xs sm:text-sm font-semibold mb-2 sm:mb-3" style={{ color: '#FF63E9' }}>
                                            {t('onboarding.howWillYouTravel')}
                                        </label>
                                        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
                                            <label className="flex items-center cursor-pointer min-h-[44px]">
                                                <input
                                                    type="checkbox"
                                                    checked={travelMethod === 'car'}
                                                    onChange={() => setTravelMethod(travelMethod === 'car' ? '' : 'car')}
                                                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 rounded accent-[#FF63E9]"
                                                />
                                                <span className="ml-2 text-xs sm:text-sm text-gray-700">{t('onboarding.byCar')}</span>
                                            </label>
                                            <label className="flex items-center cursor-pointer min-h-[44px]">
                                                <input
                                                    type="checkbox"
                                                    checked={travelMethod === 'public'}
                                                    onChange={() => setTravelMethod(travelMethod === 'public' ? '' : 'public')}
                                                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 rounded accent-[#FF63E9]"
                                                />
                                                <span className="ml-2 text-xs sm:text-sm text-gray-700">{t('onboarding.byPublicTransportation')}</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs sm:text-sm font-semibold mb-2" style={{ color: '#FF63E9' }}>{t('onboarding.maximumTravelDistance')}</label>
                                        <Combobox
                                            options={[
                                                { value: "5", label: `5 ${t('onboarding.km')}` },
                                                { value: "10", label: `10 ${t('onboarding.km')}` },
                                                { value: "15", label: `15 ${t('onboarding.km')}` },
                                                { value: "20", label: `20 ${t('onboarding.km')}` },
                                                { value: "25", label: `25 ${t('onboarding.km')}` },
                                                { value: "30", label: `30 ${t('onboarding.km')}` }
                                            ]}
                                            value={serviceRadius}
                                            onChange={(val) => setServiceRadius(val)}
                                            placeholder={t('onboarding.selectDistance')}
                                        />
                                    </div>
                                </div>
                            )}

                            <div id="paymentMethods-section">
                                <label className="block text-xs sm:text-sm font-semibold mb-2 sm:mb-3" style={{ color: '#FF63E9' }}>
                                    {t('onboarding.acceptedPaymentMethods')}
                                </label>
                                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-4">
                                    {[{ id: 'cash', label: t('onboarding.cash') }, { id: 'credit-debit', label: t('onboarding.creditDebitCard') }, { id: 'interac', label: t('onboarding.interac') }].map((method) => {
                                        const isSelected = Array.isArray(paymentMethods) && paymentMethods.includes(method.id);
                                        return (
                                            <label key={method.id} className="flex items-center cursor-pointer min-h-[44px]">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() => handlePaymentMethodChange(method.id)}
                                                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF63E9] focus:ring-[#FF63E9] border-gray-300 rounded accent-[#FF63E9]"
                                                />
                                                <span className="ml-2 text-xs sm:text-sm text-gray-700">{method.label}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                                {errors.paymentMethods && <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.paymentMethods}</p>}
                            </div>
                        </div>
                    </section>
                    <section id="portfolio-section">
                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2">{t('onboarding.portfolio')}</h2>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 mb-4 sm:mb-6">
                            <p className="text-xs sm:text-sm" style={{ color: '#FF63E9' }}>{t('onboarding.uploadUpTo6Images')}</p>
                            {!showAddPortfolioForm && portfolioItems.length < 6 && (
                                <Button
                                    type="button"
                                    onClick={() => setShowAddPortfolioForm(true)}
                                    variant="outline"
                                    className="px-3 sm:px-4 py-2 border-2 border-[#FF63E9] text-[#FF63E9] rounded-lg transition-colors flex items-center bg-transparent text-xs sm:text-sm min-h-[44px]"
                                >
                                    {t('onboarding.add')}
                                </Button>
                            )}
                        </div>
                        <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                            {portfolioItems.map((item) => (
                                <div key={item.id} className="border rounded-lg p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 bg-gray-50">
                                    <img src={item.images[0].previewUrl} alt={item.serviceType} className="w-16 h-16 sm:w-20 sm:h-20 rounded-md object-cover flex-shrink-0" />
                                    <div className="flex-grow min-w-0">
                                        <p className="font-semibold text-sm sm:text-base md:text-lg truncate">{item.serviceType}</p>
                                        <p className="text-xs sm:text-sm text-gray-500 truncate">{item.category}</p>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => handleDeletePortfolioItem(item.id)} className="p-2 hover:bg-red-100 rounded-full min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center self-end sm:self-center">
                                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                        {showAddPortfolioForm && (
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 bg-white animate-in fade-in duration-300">
                                <div className="space-y-4 sm:space-y-6">
                                    <div>
                                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                                            {t('onboarding.uploadImage')}
                                        </label>
                                        <label className="block w-full max-w-[120px] sm:max-w-[140px] aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#FF63E9] transition-all bg-white">
                                            <input type="file" ref={workPhotoInputRef} onChange={handleFileChange} className="hidden" multiple accept="image/*" />
                                            <Upload className="h-4 w-4 sm:h-5 sm:w-5 text-[#FF63E9] mb-1" />
                                            <span className="text-xs text-gray-600">{t('onboarding.upload')}</span>
                                        </label>
                                        {newPhotos.length > 0 && (
                                            <div className="flex flex-wrap gap-2 sm:gap-3 mt-2 sm:mt-3">
                                                {newPhotos.map((photo, index) => (
                                                    <div key={index} className="relative w-20 h-20 sm:w-24 sm:h-24 group rounded-lg overflow-hidden shadow-sm">
                                                        <img src={photo.previewUrl} alt="portfolio" className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                                                            <button type="button" onClick={() => handleRemoveNewPhoto(index)} className="w-6 h-6 sm:w-7 sm:h-7 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0">
                                                                <X size={12} className="flex-shrink-0 sm:w-4 sm:h-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                        <div>
                                            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">{t('onboarding.category')}*</label>
                                            <Combobox
                                                options={[
                                                    { value: "Hair", label: t('galleryTab.categoryHair') },
                                                    { value: "Nails", label: t('galleryTab.categoryNails') },
                                                    { value: "Makeup", label: t('galleryTab.categoryMakeup') },
                                                    { value: "Lashes", label: t('galleryTab.categoryLashes') },
                                                    { value: "Skincare", label: t('galleryTab.categorySkincare') }
                                                ]}
                                                value={category}
                                                onChange={setCategory}
                                                placeholder={t('onboarding.selectCategory')}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1">{t('onboarding.serviceType')}*</label>
                                            <Input
                                                value={serviceType}
                                                onChange={(e) => setServiceType(e.target.value)}
                                                placeholder={t('onboarding.exampleKnotlessBraids')}
                                                className="text-sm sm:text-base"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-2 mt-4 sm:mt-6">
                                        <Button
                                            type="button"
                                            onClick={handleAddPortfolioItem}
                                            className="px-4 sm:px-6 py-2 text-xs sm:text-sm rounded-lg min-h-[44px]"
                                            style={{
                                                backgroundColor: '#FF63E9',
                                                color: '#FFFFFF',
                                            }}
                                        >
                                            {t('onboarding.addItem')}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                        {errors.portfolio && <p className="text-red-500 text-xs sm:text-sm mt-1 sm:mt-2">{errors.portfolio}</p>}
                    </section>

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
                                type="submit"
                                disabled={isSaving}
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
                </div>
            </form>
        </div>
    );
}