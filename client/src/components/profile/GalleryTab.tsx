// /src/components/profile/GalleryTab.tsx
import React, { useState, useRef, useEffect } from 'react';
import { GalleryImage as PortfolioItem, PortfolioImage } from '../../pages/profile/profileTypes';
import professionalApi from "@/api/professionalApi";
import imageCompression from 'browser-image-compression';
import { useLanguage } from "@/contexts/LanguageContext";
import { colors } from '@/lib/colors';

// --- INLINE ICONS & UI (Same as ServicesTab, add them here) ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Upload: React.FC<{className?: string, size?: number}> = ({className, size}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg></Icon>;
const Loader2: React.FC<{className?: string, size?: number}> = ({className, size}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Trash2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></Icon>;
const Edit: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></Icon>;
const ChevronDown: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg></Icon>;
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'outline' | 'destructive' | 'ghost', size?: 'icon', children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => <button className={`font-bold rounded-full transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${className}`} {...props}>{children}</button>;
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => <input {...props} className={`text-sm w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-600 ${props.className || ''}`} />;
const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => <textarea {...props} className={`text-sm w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-600 ${props.className || ''}`} />;
const Badge: React.FC<{ children: React.ReactNode, className?: string, variant?: 'secondary' }> = ({ children, className }) => <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${className}`}>{children}</span>;
interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}
const Label: React.FC<LabelProps> = ({ children, className, ...props }) => (<label className={`block text-sm font-semibold text-gray-700 mb-2 ${className}`} {...props}>{children}</label>);
const Dialog: React.FC<{ children: React.ReactNode, open: boolean, onOpenChange: (open: boolean) => void }> = ({ children, open, onOpenChange }) => open ? <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => onOpenChange(false)}><div className="bg-white rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>{children}</div></div> : null;
const DialogContent: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const DialogHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="p-6 border-b relative">{children}</div>;
const DialogTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => <h2 className="text-xl font-bold">{children}</h2>;
const DialogFooter: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={`p-6 border-t flex justify-end gap-3 ${className}`}>{children}</div>;
const CustomSelect = ({ options, placeholder, value, onChange, disabled = false }: { options: { value: string; label:string }[]; placeholder: string; value: string; onChange: (value: string) => void; disabled?: boolean; }) => {
    const [isOpen, setIsOpen] = useState(false); const selectRef = useRef<HTMLDivElement>(null); const selectedLabel = options.find(opt => opt.value === value)?.label;
    useEffect(() => { const handleClickOutside = (event: MouseEvent) => { if (selectRef.current && !selectRef.current.contains(event.target as Node)) { setIsOpen(false); } }; document.addEventListener("mousedown", handleClickOutside); return () => document.removeEventListener("mousedown", handleClickOutside); }, []);
    const handleSelectOption = (optionValue: string) => { onChange(optionValue); setIsOpen(false); };
    return (
        <div className="relative w-full" ref={selectRef}>
            <button type="button" className={`w-full flex items-center justify-between text-left px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-pink-600 shadow-sm transition-colors duration-200 ${disabled ? 'bg-gray-100 cursor-not-allowed text-gray-500' : 'text-gray-900'}`} onClick={() => !disabled && setIsOpen(!isOpen)}><span className={value ? 'text-gray-900' : 'text-gray-400'}>{selectedLabel || placeholder}</span><ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} /></button>
            {isOpen && !disabled && (<div className="absolute z-10 top-full mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-100 animate-in fade-in-0 zoom-in-95"><ul className="py-1 max-h-60 overflow-y-auto">{options.map((option) => (<li key={option.value} className="px-4 py-2 text-gray-700 hover:bg-pink-50 hover:text-pink-600 cursor-pointer text-sm" onClick={() => handleSelectOption(option.value)}>{option.label}</li>))}</ul></div>)}
        </div>
    );
};
interface NewPhoto { file: File; previewUrl: string; }
interface GalleryProps { gallery: PortfolioItem[]; fetchProfileData: () => Promise<void>; }

export default function GalleryTab({ gallery, fetchProfileData }: GalleryProps) {
  const { t } = useLanguage();
  const categoryOptions = [
    { value: 'Hair', label: t('galleryTab.categoryHair') },
    { value: 'Nails', label: t('galleryTab.categoryNails') },
    { value: 'Makeup', label: t('galleryTab.categoryMakeup') },
    { value: 'Lashes', label: t('galleryTab.categoryLashes') },
    { value: 'Skincare', label: t('galleryTab.categorySkincare') },
  ];
  const [showAddForm, setShowAddForm] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [newPhotos, setNewPhotos] = useState<NewPhoto[]>([]);
  const [category, setCategory] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [description, setDescription] = useState('');
  const [formErrors, setFormErrors] = useState<{ image?: string; category?: string; serviceType?: string; }>({});
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);

  const resetForm = () => { setShowAddForm(false); setNewPhotos([]); setCategory(''); setServiceType(''); setDescription(''); setFormErrors({}); };
  const handleCloseModal = () => { if (isUploading) return; resetForm(); };
  const validateForm = () => { const errors: { image?: string; category?: string; serviceType?: string; } = {}; if (newPhotos.length === 0) errors.image = t('galleryTab.atLeastOneImage'); if (!category.trim()) errors.category = t('galleryTab.categoryRequired'); if (!serviceType.trim()) errors.serviceType = t('galleryTab.serviceTypeRequired'); setFormErrors(errors); return Object.keys(errors).length === 0; };
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files; if (!files) return;
    const remainingSlots = 5 - newPhotos.length;
    if (remainingSlots <= 0) { alert(t('galleryTab.maxImagesPerItem')); return; }
    const allowedFiles = Array.from(files).slice(0, remainingSlots);
    const options = { maxSizeMB: 1, maxWidthOrHeight: 720, useWebWorker: true, initialQuality: 0.85 };
    setIsUploading(true);
    const compressed = await Promise.all(allowedFiles.map(async f => { 
      if (!f.type.startsWith('image/')) return null; 
      try { 
        const compressedFile = await imageCompression(f, options);
        return { 
          file: compressedFile, 
          previewUrl: URL.createObjectURL(compressedFile) 
        }; 
      } catch (e) { 
        console.error('Image compression failed:', e);
        return { 
          file: f, 
          previewUrl: URL.createObjectURL(f) 
        }; 
      }
    }));
    setIsUploading(false);
    setNewPhotos(prev => [...prev, ...compressed.filter(Boolean) as NewPhoto[]]);
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleRemoveNewPhoto = (index: number) => setNewPhotos(p => p.filter((_, i) => i !== index));
  
  const handleAddPortfolioItem = async () => { if (!validateForm()) return; setIsUploading(true); try { const filesToUpload = newPhotos.map(p => ({ fileName: p.file.name, fileType: p.file.type })); const presignedRes = await professionalApi.getPresignedUrl({ files: filesToUpload, folder: 'gallery' }); const presignedData = presignedRes.data.data; await Promise.all(presignedData.map((data: { uploadUrl: string }, i: number) => fetch(data.uploadUrl, { method: 'PUT', body: newPhotos[i].file, headers: { 'Content-Type': newPhotos[i].file.type } }).then(res => { if (!res.ok) throw new Error(`Upload failed for ${newPhotos[i].file.name}`); }))); const imagesMetadata = presignedData.map((data: { objectKey: string }) => ({ objectKey: data.objectKey })); await professionalApi.addPortfolioImage({ images: imagesMetadata, category, serviceType, description }); await fetchProfileData(); resetForm(); alert(t('galleryTab.portfolioItemAdded')); } catch (err: any) { alert(`Error: ${err.message || t('galleryTab.uploadFailed')}`); } finally { setIsUploading(false); } };
  const handleDeletePortfolioItem = async (portfolioItemId: string) => { if (window.confirm(t('galleryTab.deleteConfirm'))) { try { await professionalApi.deletePortfolioImage(portfolioItemId); await fetchProfileData(); } catch (err) { alert(t('galleryTab.errorDeleting')); } } };
  
  if (!gallery) { return <div>{t('galleryTab.loading')}</div>; }

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-black">{t('galleryTab.yourGallery')}</h2>
        <Button 
          onClick={() => setShowAddForm(true)} 
          disabled={isUploading} 
          className="text-white font-semibold px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 text-xs sm:text-sm w-full sm:w-auto"
          style={{ backgroundColor: colors.pink }}
          onMouseEnter={(e) => !isUploading && (e.currentTarget.style.backgroundColor = '#E452E1')}
          onMouseLeave={(e) => !isUploading && (e.currentTarget.style.backgroundColor = colors.pink)}
        >
          {t('galleryTab.addPortfolioItem')}
        </Button>
      </div>
      
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="relative">
          <DialogHeader>
            <DialogTitle>{t('galleryTab.addNewPortfolioItem')}</DialogTitle>
            <button onClick={handleCloseModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </DialogHeader>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('galleryTab.images')} ({newPhotos.length}/5)*</label>
              <input type="file" ref={imageInputRef} accept="image/*" onChange={(e) => handleFileChange(e)} className="hidden" multiple />
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {newPhotos.map((photo, index) => (
                  <div key={index} className="relative aspect-square group rounded-lg overflow-hidden shadow-sm">
                    <img src={photo.previewUrl} alt={`${t('galleryTab.preview')} ${index}`} className="w-full h-full object-cover" />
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
                {newPhotos.length < 5 && (
                  <div 
                    onClick={() => imageInputRef.current?.click()} 
                    className="aspect-square bg-gray-100 rounded-lg flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all"
                  >
                    {isUploading ? (
                      <div className="flex flex-col items-center">
                        <Loader2 className="animate-spin text-pink-600" size={24} />
                      </div>
                    ) : (
                      <>
                        <Upload className="text-pink-500" size={24} />
                        <span className="text-xs text-gray-600 mt-1">{t('galleryTab.uploadImage')}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              {formErrors.image && <p className="text-red-500 text-sm mt-1">{formErrors.image}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('galleryTab.category')}*</label>
              <CustomSelect options={categoryOptions} placeholder={t('galleryTab.selectCategory')} value={category} onChange={setCategory} />
              {formErrors.category && <p className="text-red-500 text-sm mt-1">{formErrors.category}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('galleryTab.serviceType')}*</label>
              <Input 
                type="text" 
                placeholder={t('galleryTab.serviceTypePlaceholder')} 
                value={serviceType} 
                onChange={(e) => setServiceType(e.target.value)} 
                className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500 ${formErrors.serviceType ? 'border-red-500' : ''}`}
              />
              {formErrors.serviceType && <p className="text-red-500 text-sm mt-1">{formErrors.serviceType}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('galleryTab.description')}</label>
              <Textarea 
                placeholder={t('galleryTab.descriptionPlaceholder')} 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                rows={3} 
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500 resize-none" 
                maxLength={200}
              />
              <p className="text-sm text-gray-500 mt-1 text-right">{description.length}/200</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseModal} className="px-4 py-2 border border-gray-300 rounded-lg">{t('common.cancel')}</Button>
            <Button 
              onClick={handleAddPortfolioItem} 
              disabled={isUploading} 
              className="px-4 py-2 text-white rounded-lg flex items-center"
              style={{ backgroundColor: colors.pink }}
              onMouseEnter={(e) => !isUploading && (e.currentTarget.style.backgroundColor = '#E452E1')}
              onMouseLeave={(e) => !isUploading && (e.currentTarget.style.backgroundColor = colors.pink)}
            >
              {isUploading && <Loader2 className="animate-spin h-4 w-4 mr-2" />}{isUploading ? t('galleryTab.uploading') : t('galleryTab.addToPortfolio')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {gallery.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {gallery.map((item) => (
            <div key={item._id} className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:shadow-xl hover:scale-105 group flex flex-col">
              <div className="relative" style={{ aspectRatio: '4/3' }}>
                <img src={item.images[0]?.url} alt={item.serviceType} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4">
                  <Badge variant="secondary" className="mb-1 sm:mb-2 bg-white/80 backdrop-blur-sm text-gray-900 text-xs">{item.category}</Badge>
                  <h3 className="text-base sm:text-lg font-semibold text-white truncate drop-shadow-md">{item.serviceType}</h3>
                </div>
              </div>
              <div className="p-3 sm:p-4 flex flex-col flex-grow">
                <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2 flex-grow">{item.description}</p>
                <div className="flex justify-end items-center mt-4 pt-4 border-t border-gray-100">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeletePortfolioItem(item._id); }}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    title={t('galleryTab.deleteItem') || 'Delete'}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {gallery.length === 0 && !showAddForm && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed">
          <p className="text-lg text-gray-600 font-medium">{t('galleryTab.galleryEmpty')}</p>
          <p className="text-gray-500 mt-2">{t('galleryTab.addToShowcase')}</p>
          <div className="flex justify-center mt-4">
            <Button 
              onClick={() => setShowAddForm(true)} 
              className="text-white rounded-xl px-6 py-3 font-semibold shadow-lg flex items-center gap-2"
              style={{ backgroundColor: colors.pink }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
            >
              {t('galleryTab.startAdding')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}