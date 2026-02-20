import { Package, Eye, Edit3, Plus, Search, Filter } from "lucide-react";

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
  description: string;
  soldCount: number;
}

export default function ProProducts() {
  const products: Product[] = [
    {
      id: 1,
      name: "Hair Growth Serum",
      price: 45,
      category: "Hair Care",
      inStock: true,
      description: "Professional hair growth serum for stronger, healthier hair",
      soldCount: 23
    },
    {
      id: 2,
      name: "Keratin Treatment Kit",
      price: 120,
      category: "Treatment",
      inStock: false,
      description: "Complete at-home keratin treatment for smooth, frizz-free hair",
      soldCount: 8
    },
    {
      id: 3,
      name: "Professional Shampoo",
      price: 25,
      category: "Hair Care",
      inStock: true,
      description: "Salon-quality shampoo for daily use",
      soldCount: 45
    },
    {
      id: 4,
      name: "Hair Mask Deep Conditioning",
      price: 35,
      category: "Treatment",
      inStock: true,
      description: "Intensive repair mask for damaged hair",
      soldCount: 12
    },
    {
      id: 5,
      name: "Heat Protection Spray",
      price: 18,
      category: "Styling",
      inStock: true,
      description: "Protects hair from heat damage up to 450°F",
      soldCount: 31
    }
  ];

  const categories = ["All", "Hair Care", "Treatment", "Styling"];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">My Products</h1>
            <button className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm">
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Search and Filter */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex space-x-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600">Total Products</p>
            <p className="text-2xl font-bold text-gray-900">{products.length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600">In Stock</p>
            <p className="text-2xl font-bold text-green-600">{products.filter(p => p.inStock).length}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600">Total Sold</p>
            <p className="text-2xl font-bold text-blue-600">{products.reduce((sum, p) => sum + p.soldCount, 0)}</p>
          </div>
        </div>

        {/* Products List */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Product Catalog</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {products.map((product) => (
              <div key={product.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900">{product.name}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          product.inStock 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {product.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{product.description}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-sm text-gray-500">Category: {product.category}</span>
                        <span className="text-sm text-gray-500">Sold: {product.soldCount}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">${product.price}</p>
                    <div className="flex space-x-2 mt-2">
                      <button className="text-xs text-blue-600 hover:text-blue-700 flex items-center space-x-1">
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                      <button className="text-xs text-gray-600 hover:text-gray-700 flex items-center space-x-1">
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}