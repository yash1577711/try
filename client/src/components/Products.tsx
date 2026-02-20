import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import productApi from "@/api/productApi";
import professionalApi from "@/api/professionalApi";

interface Product { _id: string; name: string; price: number; image: { url: string }; description?: string; }

interface ProductsProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  fetchProfileData: () => Promise<void>;
  newProduct: Partial<Product> & { imageFile?: File } | null;
  setNewProduct: React.Dispatch<React.SetStateAction<Partial<Product> & { imageFile?: File } | null>>;
  editingProduct: string | null;
  setEditingProduct: React.Dispatch<React.SetStateAction<string | null>>;
}

const Products: React.FC<ProductsProps> = ({
  products,
  setProducts,
  fetchProfileData,
  newProduct,
  setNewProduct,
  editingProduct,
  setEditingProduct
}) => {
  const [errors, setErrors] = useState<{ name?: string; price?: string; imageFile?: string }>({});

  const validateProduct = (product: Partial<Product> & { imageFile?: File }) => {
    const newErrors: { name?: string; price?: string; imageFile?: string } = {};
    if (!product.name) newErrors.name = "Product name is required";
    if (!product.price || product.price < 0) newErrors.price = "Price must be a positive number";
    if (!product.imageFile && !editingProduct) newErrors.imageFile = "Product image is required";
    return newErrors;
  };

  const handleAddProduct = async () => {
    if (!newProduct) return;
    const validationErrors = validateProduct(newProduct);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    
    try {
      const productData: any = {
        name: newProduct.name!,
        price: newProduct.price!,
        description: newProduct.description || '',
      };
      
      // Handle image upload using presigned URL approach
      if (newProduct.imageFile) {
        const presignedUrlPayload = [{ 
          fileName: newProduct.imageFile.name, 
          fileType: newProduct.imageFile.type 
        }];
        const presignedRes = await professionalApi.getPresignedUrl({ 
          files: presignedUrlPayload, 
          folder: 'products' 
        });
        const presignedData = presignedRes.data.data[0];
        
        // Upload image to R2 using presigned URL
        await fetch(presignedData.uploadUrl, {
          method: 'PUT',
          body: newProduct.imageFile,
          headers: { 'Content-Type': newProduct.imageFile.type }
        });
        
        productData.image = { objectKey: presignedData.objectKey };
      }
      
      await productApi.createProduct(productData);
      await fetchProfileData();
      setNewProduct(null);
    } catch (err) {
      alert("Failed to add product.");
    }
  };

  const handleRemoveProduct = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await productApi.deleteProduct(id);
        await fetchProfileData();
      } catch (err) {
        alert("Failed to delete product.");
      }
    }
  };

  const handleUpdateProduct = async (id: string) => {
    const productToUpdate = products.find(p => p._id === id);
    if (!productToUpdate) return;
    const validationErrors = validateProduct({ ...productToUpdate, imageFile: newProduct?.imageFile });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    
    try {
      const productData: any = {
        name: productToUpdate.name,
        price: productToUpdate.price,
        description: productToUpdate.description || '',
      };
      
      // Handle image upload using presigned URL approach
      if (newProduct?.imageFile) {
        const presignedUrlPayload = [{ 
          fileName: newProduct.imageFile.name, 
          fileType: newProduct.imageFile.type 
        }];
        const presignedRes = await professionalApi.getPresignedUrl({ 
          files: presignedUrlPayload, 
          folder: 'products' 
        });
        const presignedData = presignedRes.data.data[0];
        
        // Upload image to R2 using presigned URL
        await fetch(presignedData.uploadUrl, {
          method: 'PUT',
          body: newProduct.imageFile,
          headers: { 'Content-Type': newProduct.imageFile.type }
        });
        
        productData.image = { objectKey: presignedData.objectKey };
      }
      
      await productApi.updateProduct(id, productData);
      setEditingProduct(null);
      setNewProduct(null);
      await fetchProfileData();
    } catch (err) {
      alert("Failed to update product.");
    }
  };

  const updateProductState = (id: string, field: keyof Product, value: string | number) => {
    setProducts(products.map(p => p._id === id ? { ...p, [field]: value } : p));
  };

  return (
    <div className="space-y-8 mb-12">
      <div className="flex justify-end items-center mb-6">
        <Button
          onClick={() => setNewProduct({ name: '', price: 0, image: { url: '' }, description: '' })}
          className="bg-pink-500 hover:bg-pink-600 text-white"
        >
          + Add Product
        </Button>
      </div>

      {newProduct && (
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Add New Product</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Input
                placeholder="Product name"
                value={newProduct.name || ''}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                className="text-sm"
              />
              {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Input
                type="number"
                placeholder="Price"
                value={newProduct.price || ''}
                onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                className="text-sm"
                min="0"
                step="0.01"
              />
              {errors.price && <p className="text-red-500 text-sm">{errors.price}</p>}
            </div>
            <Textarea
              placeholder="Description"
              value={newProduct.description || ''}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              className="md:col-span-2 text-sm"
            />
            <div className="space-y-2 md:col-span-2">
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setNewProduct({ ...newProduct, imageFile: file });
                }}
                className="text-sm"
              />
              {errors.imageFile && <p className="text-red-500 text-sm">{errors.imageFile}</p>}
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleAddProduct} className="bg-pink-500 hover:bg-pink-600 text-white">
              Add Product
            </Button>
            <Button variant="outline" onClick={() => setNewProduct(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {products.map((product) => (
        <div key={product._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            {editingProduct === product._id ? (
              <div className="flex flex-col gap-4 flex-1">
                <div className="space-y-2">
                  <Input
                    value={product.name}
                    onChange={(e) => updateProductState(product._id, 'name', e.target.value)}
                    className="text-sm"
                  />
                  {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Input
                    type="number"
                    value={product.price}
                    onChange={(e) => updateProductState(product._id, 'price', Number(e.target.value))}
                    className="text-sm"
                    min="0"
                    step="0.01"
                  />
                  {errors.price && <p className="text-red-500 text-sm">{errors.price}</p>}
                </div>
                <Textarea
                  value={product.description || ''}
                  onChange={(e) => updateProductState(product._id, 'description', e.target.value)}
                  className="text-sm"
                />
                <div className="space-y-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setNewProduct({ ...newProduct, imageFile: file });
                    }}
                    className="text-sm"
                  />
                  {errors.imageFile && <p className="text-red-500 text-sm">{errors.imageFile}</p>}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleUpdateProduct(product._id)} className="bg-green-500 hover:bg-green-600 text-white">
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setEditingProduct(null); setErrors({}); }}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xl font-semibold text-gray-900">{product.name}</h3>
                  <span className="text-lg font-bold text-pink-600">${product.price.toFixed(2)}</span>
                  {product.description && <p className="text-sm text-gray-600">{product.description}</p>}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingProduct(product._id)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemoveProduct(product._id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    Delete
                  </Button>
                </div>
              </>
            )}
          </div>
          <div className="max-w-2xl mx-auto">
            <img
              src={product.image?.url || '/beauty-salon.jpg'}
              alt={product.name}
              className="w-full h-96 object-cover rounded-lg"
            />
          </div>
        </div>
      ))}
      {products.length === 0 && <p className="text-center text-gray-500 py-8">You haven't added any products for sale.</p>}
    </div>
  );
};

export default Products;