// /src/components/profile/ProductsTab.tsx
import React, { useState, useEffect } from 'react';
import { Product } from '../../pages/profile/profileTypes';
import productApi from "@/api/productApi";
import professionalApi from "@/api/professionalApi";
import { useProfessionalPlan } from "@/hooks/useProfessionalPlan";
import FeatureLock from "@/components/FeatureLock";
import { useLanguage } from "@/contexts/LanguageContext";
import { colors } from '@/lib/colors';

// --- INLINE ICONS & UI (Same as ServicesTab, add them here) ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Plus: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></Icon>;
const Edit: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></Icon>;
const Trash2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></Icon>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const Upload: React.FC<{className?: string, size?: number}> = ({className, size}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg></Icon>;
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline' | 'destructive' | 'ghost', size?: 'sm' | 'icon', children: React.ReactNode }> = ({ children, className, ...props }) => <button className={`font-bold rounded-full transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${className}`} {...props}>{children}</button>;
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => <input {...props} className={`text-sm w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-600 ${props.className}`} />;
const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => <textarea {...props} className={`text-sm w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-pink-600 ${props.className}`} />;
const Dialog: React.FC<{ children: React.ReactNode, open: boolean, onOpenChange: (open: boolean) => void }> = ({ children, open, onOpenChange }) => open ? <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => onOpenChange(false)}><div className="bg-white rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>{children}</div></div> : null;
const DialogContent: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const DialogHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="p-6 border-b relative">{children}</div>;
const DialogTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => <h2 className="text-xl font-bold">{children}</h2>;
const DialogFooter: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={`p-6 border-t flex justify-end gap-3 ${className}`}>{children}</div>;

interface ProductsProps {
  products: Product[];
  fetchProfileData: () => Promise<void>;
}

export default function ProductsTab({ products: initialProducts, fetchProfileData }: ProductsProps) {
  const { t } = useLanguage();
  const { isPro } = useProfessionalPlan();
  const [products, setProducts] = useState(initialProducts);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<(Partial<Product> & { imageFile?: File; previewUrl?: string; isExistingImage?: boolean }) | null>(null);
  const [errors, setErrors] = useState<{ name?: string; price?: string; imageFile?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { setProducts(initialProducts); }, [initialProducts]);
  
  // Prevent free users from opening the modal
  useEffect(() => {
    if (!isPro && isModalOpen) {
      setIsModalOpen(false);
      setProductToEdit(null);
    }
  }, [isPro, isModalOpen]);
  
  const handleOpenModal = (product: Product | null = null) => {
    if (!isPro) {
      alert(t('productsTab.proFeatureAlert'));
      return;
    }
    setErrors({}); 
    if (product) { 
      setProductToEdit({ 
        ...product, 
        previewUrl: product.image?.url,
        isExistingImage: true
      }); 
    } else { 
      setProductToEdit({ name: '', price: undefined, description: '', previewUrl: undefined, isExistingImage: false }); 
    } 
    setIsModalOpen(true); 
  };
  const handleCloseModal = () => { if (isSubmitting) return; setIsModalOpen(false); setProductToEdit(null); };
  const validateProduct = (product: Partial<Product> & { imageFile?: File; previewUrl?: string; isExistingImage?: boolean }) => { 
    const newErrors: { name?: string; price?: string; imageFile?: string; quantityAvailable?: string } = {}; 
    if (!product.name) newErrors.name = "Product name is required"; 
    if (product.price === undefined || product.price < 0) newErrors.price = "Price must be a positive number"; 
    if (product.quantityAvailable !== undefined && (isNaN(product.quantityAvailable) || product.quantityAvailable < 0)) newErrors.quantityAvailable = "Quantity available must be a non-negative number"; 
    if (!product._id && !product.imageFile && !product.previewUrl) newErrors.imageFile = "Product image is required"; 
    if (product._id && !product.imageFile && !product.previewUrl) newErrors.imageFile = "Product image is required"; 
    return newErrors; 
  };
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setProductToEdit(prev => ({ 
        ...prev, 
        imageFile: file, 
        previewUrl: previewUrl,
        isExistingImage: false
      }));
      setErrors(prev => ({ ...prev, imageFile: '' }));
    }
  };
  
  const handleRemoveImage = () => {
    setProductToEdit(prev => ({ 
      ...prev, 
      imageFile: undefined, 
      previewUrl: undefined,
      isExistingImage: false
    }));
  };
  
  const handleSaveProduct = async () => {
    if (!isPro) {
      alert(t('productsTab.proFeatureManage'));
      return;
    }
    
    if (!productToEdit) return;
    const validationErrors = validateProduct(productToEdit);
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    
    setIsSubmitting(true);
    
    try {
      const productData: any = {
        name: productToEdit.name!,
        price: productToEdit.price!,
        description: productToEdit.description || '',
        quantityAvailable: productToEdit.quantityAvailable !== undefined ? productToEdit.quantityAvailable : 0,
      };
      
      // Handle image upload using presigned URL approach
      if (productToEdit.imageFile) {
        const presignedUrlPayload = [{ 
          fileName: productToEdit.imageFile.name, 
          fileType: productToEdit.imageFile.type 
        }];
        const presignedRes = await professionalApi.getPresignedUrl({ 
          files: presignedUrlPayload, 
          folder: 'products' 
        });
        const presignedData = presignedRes.data.data[0];
        
        // Upload image to R2 using presigned URL
        await fetch(presignedData.uploadUrl, {
          method: 'PUT',
          body: productToEdit.imageFile,
          headers: { 'Content-Type': productToEdit.imageFile.type }
        });
        
        productData.image = { objectKey: presignedData.objectKey };
      }
      
      if (productToEdit._id) { 
        await productApi.updateProduct(productToEdit._id, productData); 
      } else { 
        await productApi.createProduct(productData); 
      }
      await fetchProfileData();
      handleCloseModal();
    } catch (err) {
      alert(productToEdit._id ? t('productsTab.failedToUpdate') : t('productsTab.failedToAdd'));
    } finally { setIsSubmitting(false); }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!isPro) {
      alert(t('productsTab.proFeatureManage'));
      return;
    }
    
    if (window.confirm(t('productsTab.deleteConfirm'))) {
      try {
        await productApi.deleteProduct(id);
        await fetchProfileData();
      } catch (err) { alert(t('productsTab.failedToDelete')); }
    }
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-black">{t('productsTab.yourProducts')}</h2>
        {isPro && (
          <Button 
            onClick={() => handleOpenModal()} 
            className="text-white font-semibold px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 text-xs sm:text-sm w-full sm:w-auto"
            style={{ backgroundColor: colors.pink }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" /> {t('productsTab.addProduct')}
          </Button>
        )}
      </div>

      {/* Lock Message for Free Users with Products */}
      {!isPro && products.length > 0 && (
        <div className="mb-8">
          <FeatureLock 
            featureName={t('productsTab.productManagement')}
            description={t('productsTab.upgradeToManage')}
            className="rounded-xl"
            showOverlay={false}
          />
        </div>
      )}

      {products.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-lg border-2 border-dashed">
          {!isPro ? (
            <FeatureLock 
              featureName={t('productsTab.productsForSale')}
              description={t('productsTab.upgradeToAddProducts')}
              showOverlay={false}
            />
          ) : (
            <>
              <h3 className="text-xl font-medium text-gray-700">{t('productsTab.noProductsYet')}</h3>
              <p className="text-gray-500 mt-2">{t('productsTab.clickToStartSelling')}</p>
            </>
          )}
        </div>
      ) : (
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 ${!isPro ? 'opacity-60' : ''}`}>
          {products.map((product) => (
            <div 
              key={product._id} 
              className={`bg-white rounded-2xl overflow-hidden flex flex-col group transition-transform ${isPro ? 'hover:-translate-y-1 shadow-lg border border-gray-100' : 'shadow-none'}`}
              style={!isPro ? { border: 'none' } : {}}
            >
              <img 
                src={product.image?.url || '/beauty-salon.jpg'} 
                alt={product.name} 
                className={`w-full h-40 sm:h-48 object-cover transition-transform duration-300 ${isPro ? 'group-hover:scale-105' : ''}`}
              />
              <div className="p-3 sm:p-5 flex flex-col flex-grow">
                <h3 className="text-base sm:text-lg font-bold text-gray-800">{product.name}</h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 flex-grow">{product.description}</p>
                <div className="flex justify-between items-center mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100">
                  <div className="flex flex-col">
                    <span className="text-xl sm:text-2xl font-extrabold" style={{ color: colors.pink }}>${product.price.toFixed(2)}</span>
                    {product.quantityAvailable !== undefined && (
                      <span className={`text-xs mt-1 ${product.quantityAvailable === 0 ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                        {product.quantityAvailable === 0 ? t('productsTab.outOfStock') : `${product.quantityAvailable} ${t('productsTab.unitsAvailable')}`}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {isPro ? (
                      <>
                        <button
                          onClick={() => handleOpenModal(product)}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                          title={t('productsTab.editProduct')}
                        >
                          <Edit className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product._id)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                          title={t('productsTab.deleteProduct')}
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="relative">
          {!isPro && (
            <FeatureLock 
              featureName={productToEdit?._id ? t('productsTab.editProductTitle') : t('productsTab.addNewProductTitle')}
              description={t('productsTab.upgradeToAddProducts')}
              className="absolute inset-0 z-10 rounded-lg"
              showOverlay={true}
            />
          )}
          <DialogHeader><DialogTitle>{productToEdit?._id ? t('productsTab.editProductTitle') : t('productsTab.addNewProductTitle')}</DialogTitle><button onClick={handleCloseModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"><X className="w-6 h-6" /></button></DialogHeader>
          <div className="p-6 space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('productsTab.productName')}*</label><Input placeholder={t('productsTab.productNamePlaceholder')} value={productToEdit?.name || ''} onChange={(e) => setProductToEdit(p => ({ ...p, name: e.target.value }))} className={errors.name ? 'border-red-500' : ''}/>{errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}</div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('productsTab.price')}*</label><Input type="number" placeholder={t('productsTab.pricePlaceholder')} value={productToEdit?.price ?? ''} onChange={(e) => setProductToEdit(p => ({ ...p, price: e.target.value === '' ? undefined : Number(e.target.value) }))} min="0" step="0.01" className={errors.price ? 'border-red-500' : ''} />{errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}</div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('productsTab.description')}</label><Textarea placeholder={t('productsTab.descriptionPlaceholder')} value={productToEdit?.description || ''} onChange={(e) => setProductToEdit(p => ({ ...p, description: e.target.value }))} rows={3}/></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">{t('productsTab.quantityAvailable')}*</label><Input type="number" placeholder={t('productsTab.quantityPlaceholder')} value={productToEdit?.quantityAvailable ?? ''} onChange={(e) => setProductToEdit(p => ({ ...p, quantityAvailable: e.target.value === '' ? undefined : Number(e.target.value) }))} min="0" step="1" />{errors.quantityAvailable && <p className="text-red-500 text-sm mt-1">{errors.quantityAvailable}</p>}</div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('productsTab.productImage')}*</label>
              <div className="flex flex-wrap gap-3">
                {productToEdit?.previewUrl && (
                  <div className="relative w-24 h-24 group rounded-lg overflow-hidden shadow-sm">
                    <img src={productToEdit.previewUrl} alt="Product preview" className="w-full h-full object-cover" />
                    {productToEdit.isExistingImage && (
                      <div className="absolute top-1 left-1 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded">
                        {t('servicesTab.existing') || 'Existing'}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                      <button 
                        onClick={handleRemoveImage} 
                        className="w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all"
                      >
                        <X />
                      </button>
                    </div>
                  </div>
                )}
                {!productToEdit?.previewUrl && (
                  <label className="w-24 h-24 bg-gray-100 rounded-lg flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all">
                    <input type="file" onChange={handleImageChange} className="hidden" accept="image/*" />
                    <Upload className="text-pink-500" size={24} />
                    <span className="text-xs text-gray-600 mt-1">{t('servicesTab.upload') || 'Upload'}</span>
                  </label>
                )}
                {productToEdit?.previewUrl && (
                  <label className="w-24 h-24 bg-gray-100 rounded-lg flex flex-col items-center justify-center cursor-pointer border-2 border-dashed border-gray-300 hover:border-pink-500 hover:bg-gray-200 transition-all">
                    <input type="file" onChange={handleImageChange} className="hidden" accept="image/*" />
                    <Upload className="text-pink-500" size={24} />
                    <span className="text-xs text-gray-600 mt-1">{t('servicesTab.upload') || 'Upload'}</span>
                  </label>
                )}
              </div>
              {errors.imageFile && <p className="text-red-500 text-sm mt-1">{errors.imageFile}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseModal} className="px-4 py-2 border border-gray-300 rounded-lg">{t('common.cancel')}</Button>
            <Button 
              onClick={handleSaveProduct} 
              disabled={isSubmitting} 
              className="px-4 py-2 text-white rounded-lg"
              style={{ backgroundColor: colors.pink }}
              onMouseEnter={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = '#E452E1')}
              onMouseLeave={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = colors.pink)}
            >
              {isSubmitting && <Loader2 className="animate-spin h-4 w-4 mr-2" />}{isSubmitting ? t('productsTab.saving') : t('productsTab.saveProduct')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};