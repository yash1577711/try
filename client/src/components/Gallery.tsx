import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Upload, X, Loader2, Trash2, ChevronLeft, ChevronRight, Edit } from "lucide-react";
import professionalApi from "@/api/professionalApi";
import imageCompression from 'browser-image-compression';
import { Label } from "./ui/label";
import { useLanguage } from "@/contexts/LanguageContext";

// --- INTERFACE DEFINITIONS ---
interface PortfolioImage { url: string; objectKey: string; _id?: string; }
interface PortfolioItem { _id: string; images: PortfolioImage[]; category: string; serviceType: string; description: string; }
interface GalleryProps { gallery: PortfolioItem[]; fetchProfileData: () => Promise<void>; }
interface NewPhoto { file: File; previewUrl: string; }

// --- REUSABLE IMAGE CAROUSEL COMPONENT ---
const ImageCarousel = ({ images, size = 'large' }: { images: (PortfolioImage | NewPhoto)[], size?: 'small' | 'large' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  
  const goToPrevious = (e?: React.MouseEvent) => { 
    if (e) e.stopPropagation(); 
    setCurrentIndex(i => i === 0 ? images.length - 1 : i - 1); 
  };
  const goToNext = (e?: React.MouseEvent) => { 
    if (e) e.stopPropagation(); 
    setCurrentIndex(i => i === images.length - 1 ? 0 : i + 1); 
  };
  const goToSlide = (e: React.MouseEvent, i: number) => { e.stopPropagation(); setCurrentIndex(i); };

  // Touch handlers for swipe functionality
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd || images.length <= 1) return;
    const distance = touchStart - touchEnd;
    const minSwipeDistance = 50;
    
    if (distance > minSwipeDistance) {
      goToNext();
    } else if (distance < -minSwipeDistance) {
      goToPrevious();
    }
  };

  const aspectRatio = size === 'large' ? 'aspect-[4/3] md:aspect-[3/4]' : 'aspect-[4/3]';
  if (!images || images.length === 0) return <div className={`w-full bg-gray-200 ${aspectRatio} rounded-t-xl flex items-center justify-center text-gray-400`}>No Image</div>;
  
  const getImageUrl = (image: any) => image.url || image.previewUrl;

  return (
    <div 
      className={`relative w-full overflow-hidden ${aspectRatio} group/carousel touch-pan-y ${size === 'small' ? 'rounded-t-xl' : ''}`}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex h-full transition-transform ease-in-out duration-500" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
        {images.map((image, index) => (
          <div key={index} className="w-full h-full flex-shrink-0" style={{ minWidth: '100%' }}>
            <img src={getImageUrl(image)} alt="Portfolio" className="w-full h-full object-cover" loading="lazy" draggable={false} />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <button onClick={goToPrevious} className="hidden sm:block absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer bg-gradient-to-r from-pink-500 to-pink-600 text-white hover:from-pink-600 hover:to-pink-700 rounded-full p-2 opacity-0 group-hover/carousel:opacity-100 transition-all duration-300 touch-none z-10"><ChevronLeft size={20} /></button>
          <button onClick={goToNext} className="hidden sm:block absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer bg-gradient-to-r from-pink-500 to-pink-600 text-white hover:from-pink-600 hover:to-pink-700 rounded-full p-2 opacity-0 group-hover/carousel:opacity-100 transition-all duration-300 touch-none z-10"><ChevronRight size={20} /></button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-1.5 z-10">{images.map((_, i) => (<button key={i} onClick={(e) => goToSlide(e, i)} className={`h-1.5 w-1.5 rounded-full ${currentIndex === i ? 'bg-white' : 'bg-white/50'}`}></button>))}</div>
        </>
      )}
    </div>
  );
};

// --- MAIN GALLERY COMPONENT ---
export default function Gallery({ gallery, fetchProfileData }: GalleryProps) {
  const { t } = useLanguage();
  const [showAddForm, setShowAddForm] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [newPhotos, setNewPhotos] = useState<NewPhoto[]>([]);
  const [category, setCategory] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [description, setDescription] = useState('');
  const [formErrors, setFormErrors] = useState<{ image?: string; category?: string; serviceType?: string; }>({});
  const imageInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [newPhotosForEdit, setNewPhotosForEdit] = useState<NewPhoto[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<PortfolioImage[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const editImageInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, forEdit = false) => {
    const files = event.target.files;
    if (!files) return;
    const currentPhotos = forEdit ? (editingItem?.images.length || 0) + newPhotosForEdit.length - imagesToDelete.length : newPhotos.length;
    const remainingSlots = 5 - currentPhotos;
    if (remainingSlots <= 0) { alert("Maximum of 5 images per item."); return; }
    const allowedFiles = Array.from(files).slice(0, remainingSlots);
    const options = { maxSizeMB: 1, maxWidthOrHeight: 720, useWebWorker: true, initialQuality: 0.85 };
    const uploaderStateSetter = forEdit ? setIsUpdating : setIsUploading;
    uploaderStateSetter(true);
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
    uploaderStateSetter(false);
    if (forEdit) { setNewPhotosForEdit(prev => [...prev, ...compressed.filter(Boolean) as NewPhoto[]]); }
    else { setNewPhotos(prev => [...prev, ...compressed.filter(Boolean) as NewPhoto[]]); }
    if (imageInputRef.current) imageInputRef.current.value = '';
    if (editImageInputRef.current) editImageInputRef.current.value = '';
  };

  const handleRemoveNewPhoto = (index: number) => setNewPhotos(p => p.filter((_, i) => i !== index));
  const resetForm = () => { setShowAddForm(false); setNewPhotos([]); setCategory(''); setServiceType(''); setDescription(''); setFormErrors({}); };
  const validateForm = () => {
    const errors: { image?: string; category?: string; serviceType?: string; } = {};
    if (newPhotos.length === 0) errors.image = "At least one image is required.";
    if (!category.trim()) errors.category = "Category is required.";
    if (!serviceType.trim()) errors.serviceType = "Service type is required.";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddPortfolioItem = async () => {
    if (!validateForm()) return;
    setIsUploading(true);
    try {
      const filesToUpload = newPhotos.map(p => ({ fileName: p.file.name, fileType: p.file.type }));
      const presignedRes = await professionalApi.getPresignedUrl({ files: filesToUpload, folder: 'gallery' });
      const presignedData = presignedRes.data.data;
      await Promise.all(presignedData.map((data: { uploadUrl: string }, i: number) => fetch(data.uploadUrl, { method: 'PUT', body: newPhotos[i].file, headers: { 'Content-Type': newPhotos[i].file.type } }).then(res => { if (!res.ok) throw new Error(`Upload failed for ${newPhotos[i].file.name}`); })));
      const imagesMetadata = presignedData.map((data: { objectKey: string }) => ({ objectKey: data.objectKey }));
      await professionalApi.addPortfolioImage({ images: imagesMetadata, category, serviceType, description });
      await fetchProfileData();
      resetForm();
      alert("Portfolio item added successfully!");
    } catch (err: any) {
      alert(`Error: ${err.message || "Upload failed."}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePortfolioItem = async (portfolioItemId: string) => { if (window.confirm("Are you sure?")) { try { await professionalApi.deletePortfolioImage(portfolioItemId); await fetchProfileData(); } catch (err) { alert("Error deleting item."); } } };

  const handleRemoveExistingImage = (imageToRemove: PortfolioImage) => { if (!editingItem) return; setEditingItem({ ...editingItem, images: editingItem.images.filter(img => img.objectKey !== imageToRemove.objectKey) }); setImagesToDelete(prev => [...prev, imageToRemove]); };
  const handleRemoveNewImageForEdit = (indexToRemove: number) => setNewPhotosForEdit(prev => prev.filter((_, i) => i !== indexToRemove));
  const handleUpdatePortfolioItem = async () => {
    if (!editingItem) return;
    setIsUpdating(true);
    try {
      let newUploadedImages: { objectKey: string }[] = [];
      if (newPhotosForEdit.length > 0) {
        const filesToUpload = newPhotosForEdit.map(p => ({ fileName: p.file.name, fileType: p.file.type }));
        const presignedRes = await professionalApi.getPresignedUrl({ files: filesToUpload });
        const presignedData = presignedRes.data.data;
        await Promise.all(presignedData.map((data: any, i: number) => fetch(data.uploadUrl, { method: 'PUT', body: newPhotosForEdit[i].file, headers: { 'Content-Type': newPhotosForEdit[i].file.type } })));
        newUploadedImages = presignedData.map((data: any) => ({ objectKey: data.objectKey }));
      }
      await professionalApi.updatePortfolioItem(editingItem._id, { category: editingItem.category, serviceType: editingItem.serviceType, description: editingItem.description, newImages: newUploadedImages, imagesToDelete: imagesToDelete });
      await fetchProfileData();
      setEditingItem(null);
      setNewPhotosForEdit([]);
      setImagesToDelete([]);
      alert("Portfolio item updated!");
    } catch (err: any) { alert(`Error: ${err.message || "Update failed."}`); }
    finally { setIsUpdating(false); }
  };

  if (!gallery) { return <div>Loading...</div>; }

  return (
    <div className="mb-12 container mx-auto px-4">
      {!showAddForm && (<Button onClick={() => setShowAddForm(true)} disabled={isUploading} className="mb-8 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-semibold py-3 px-6 rounded-xl shadow-lg transform transition-all duration-300 hover:scale-105 flex items-center"><Upload className="mr-2 h-5 w-5" /> Add Portfolio Item</Button>)}
      {showAddForm && (
        <div className="border border-gray-200 rounded-2xl p-8 bg-white shadow-xl mb-8 transition-all duration-300">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">Add New Portfolio Item</h2>
          <div className="flex flex-col lg:flex-row lg:items-start space-y-6 lg:space-y-0 lg:space-x-8">
            <div className="flex-shrink-0">
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center justify-between">
                <span>Images ({newPhotos.length}/5)</span>
                <span className="text-xs text-gray-500">{newPhotos.length}/5</span>
              </label>
              <input type="file" ref={imageInputRef} accept="image/*" onChange={(e) => handleFileChange(e, false)} className="hidden" multiple />
              <div className="grid grid-cols-5 gap-4">
                {newPhotos.map((photo, index) => (
                  <div key={index} className="relative w-20 h-20 group rounded-xl overflow-hidden">
                    <img src={photo.previewUrl} alt={`preview ${index}`} className="w-full h-full object-cover shadow-md" />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                      <button
                        onClick={() => handleRemoveNewPhoto(index)}
                        className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {newPhotos.length < 5 && (
                  <div
                    onClick={() => imageInputRef.current?.click()}
                    className="w-20 h-20 bg-gray-100 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all duration-300"
                  >
                    {isUploading ? (
                      <div className="flex flex-col items-center">
                        <Loader2 className="animate-spin text-pink-500" size={24} />
                        <span className="text-xs text-gray-600 mt-2">Uploading...</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="text-pink-500" size={24} />
                        <span className="text-xs text-gray-600 mt-2">Upload Image</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              {formErrors.image && <p className="text-red-500 text-sm mt-2 font-medium">{formErrors.image}</p>}
            </div>
            <div className="flex-1 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
                  >
                    <option value="">{t('galleryTab.selectCategory')}</option>
                    <option value="Hair">{t('galleryTab.categoryHair')}</option>
                    <option value="Nails">{t('galleryTab.categoryNails')}</option>
                    <option value="Makeup">{t('galleryTab.categoryMakeup')}</option>
                    <option value="Lashes">{t('galleryTab.categoryLashes')}</option>
                    <option value="Skincare">{t('galleryTab.categorySkincare')}</option>
                  </select>
                  {formErrors.category && <p className="text-red-500 text-sm mt-2 font-medium">{formErrors.category}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Service Type</label>
                  <Input
                    type="text"
                    placeholder="e.g., Balayage, Gel Manicure"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 shadow-sm"
                  />
                  {formErrors.serviceType && <p className="text-red-500 text-sm mt-2 font-medium">{formErrors.serviceType}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <Textarea
                  placeholder="Describe this work, techniques used..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white resize-none focus:ring-2 focus:ring-pink-500 shadow-sm"
                  maxLength={200}
                />
                <p className="text-sm text-gray-500 mt-2 text-right">{description.length}/200</p>
              </div>
              <div className="flex justify-end space-x-4">
                <Button
                  variant="outline"
                  onClick={resetForm}
                  className="border-gray-300 text-gray-700 hover:bg-gray-100 rounded-xl px-6 py-3 font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddPortfolioItem}
                  className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-xl px-6 py-3 font-semibold shadow-lg"
                  disabled={isUploading}
                >
                  {isUploading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                  {isUploading ? 'Uploading...' : 'Add to Portfolio'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {gallery.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">Your Portfolio</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {gallery.map((item) => (
              <div key={item._id} className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:shadow-xl hover:scale-105 group">
                <div onClick={() => setSelectedItem(item)} className="cursor-pointer"><ImageCarousel images={item.images} size="small" /></div>
                <div className="p-4"><Badge variant="secondary" className="mb-2">{item.category}</Badge><h3 className="text-lg font-semibold text-gray-900 truncate">{item.serviceType}</h3><p className="text-sm text-gray-600 mt-1 line-clamp-2 h-10">{item.description}</p><button onClick={() => setSelectedItem(item)} className="text-sm font-semibold text-pink-600 hover:underline mt-2">Read More</button></div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col space-y-2">
                  <Button variant="outline" size="icon" className="rounded-full h-8 w-8 bg-white/80" onClick={() => { setImagesToDelete([]); setNewPhotosForEdit([]); setEditingItem(item); }}><Edit className="h-4 w-4" /></Button>
                  <Button variant="destructive" size="icon" className="rounded-full h-8 w-8" onClick={(e) => { e.stopPropagation(); handleDeletePortfolioItem(item._id); }}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {gallery.length === 0 && !showAddForm && (
        <div className="text-center py-12 bg-gray-50 rounded-xl shadow-sm">
          <p className="text-lg text-gray-600 font-medium">Your gallery is empty.</p>
          <p className="text-gray-500 mt-2">Add a portfolio item to showcase your amazing work!</p>
          <Button
            onClick={() => setShowAddForm(true)}
            className="mt-4 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-xl px-6 py-3 font-semibold shadow-lg"
          >
            <Upload className="mr-2 h-5 w-5" /> Start Adding
          </Button>
        </div>
      )}

      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-3xl w-full p-0 border-0">
          {selectedItem && (
            <div className="flex flex-col md:flex-row max-h-[90vh]">
              <div className="md:w-3/5 bg-black flex-shrink-0"><ImageCarousel images={selectedItem.images} size="large" /></div>
              <div className="md:w-2/5 p-6 flex flex-col">
                <DialogHeader>
                  <Badge>{selectedItem.category}</Badge>
                  <DialogTitle className="text-2xl font-bold">{selectedItem.serviceType}</DialogTitle>
                </DialogHeader>
                <DialogDescription asChild>
                  <div className="mt-4 text-gray-600 text-base overflow-y-auto flex-1 pr-2"><p>{selectedItem.description}</p></div>
                </DialogDescription>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingItem} onOpenChange={(isOpen) => !isOpen && setEditingItem(null)}>
        <DialogContent className="max-w-lg bg-white rounded-2xl shadow-lg">
          {editingItem && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-gray-900">Edit Portfolio Item</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto pr-2">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center justify-between">
                    <span>Images</span>
                    <span className="text-xs text-gray-500">{(editingItem.images.length + newPhotosForEdit.length - imagesToDelete.length)}/5</span>
                  </label>
                  <input type="file" ref={editImageInputRef} accept="image/*" onChange={(e) => handleFileChange(e, true)} className="hidden" multiple />
                  <div className="grid grid-cols-5 gap-4">
                    {editingItem.images.map((image) => (
                      <div key={image.objectKey} className="relative w-20 h-20 group rounded-xl overflow-hidden">
                        <img src={image.url} className="w-full h-full object-cover shadow-md" />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                          <button
                            onClick={() => handleRemoveExistingImage(image)}
                            className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {newPhotosForEdit.map((photo, index) => (
                      <div key={index} className="relative w-20 h-20 group rounded-xl overflow-hidden">
                        <img src={photo.previewUrl} className="w-full h-full object-cover shadow-md" />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                          <button
                            onClick={() => handleRemoveNewImageForEdit(index)}
                            className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {(editingItem.images.length + newPhotosForEdit.length - imagesToDelete.length) < 5 && (
                      <div
                        onClick={() => editImageInputRef.current?.click()}
                        className="w-20 h-20 bg-gray-100 rounded-xl flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all duration-300"
                      >
                        {isUpdating ? (
                          <div className="flex flex-col items-center">
                            <Loader2 className="animate-spin text-pink-500" size={24} />
                            <span className="text-xs text-gray-600 mt-2">Uploading...</span>
                          </div>
                        ) : (
                          <>
                            <Upload className="text-pink-500" size={24} />
                            <span className="text-xs text-gray-600 mt-2">Upload Image</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Label htmlFor="editCategory" className="block text-sm font-semibold text-gray-700 mb-2">Category</Label>
                  <select
                    id="editCategory"
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({...editingItem, category: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm"
                  >
                    <option value="Hair">{t('galleryTab.categoryHair')}</option>
                    <option value="Nails">{t('galleryTab.categoryNails')}</option>
                    <option value="Makeup">{t('galleryTab.categoryMakeup')}</option>
                    <option value="Lashes">{t('galleryTab.categoryLashes')}</option>
                    <option value="Skincare">{t('galleryTab.categorySkincare')}</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="editServiceType" className="block text-sm font-semibold text-gray-700 mb-2">Service Type</Label>
                  <Input
                    id="editServiceType"
                    value={editingItem.serviceType}
                    onChange={(e) => setEditingItem({...editingItem, serviceType: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-pink-500 shadow-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="editDescription" className="block text-sm font-semibold text-gray-700 mb-2">Description</Label>
                  <Textarea
                    id="editDescription"
                    value={editingItem.description}
                    onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                    rows={4}
                    maxLength={200}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white resize-none focus:ring-2 focus:ring-pink-500 shadow-sm"
                  />
                  <p className="text-sm text-gray-500 mt-2 text-right">{editingItem.description.length}/200</p>
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setEditingItem(null)}
                  className="border-gray-300 text-gray-700 hover:bg-gray-100 rounded-xl px-6 py-3 font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdatePortfolioItem}
                  disabled={isUpdating}
                  className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-xl px-6 py-3 font-semibold shadow-lg"
                >
                  {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}