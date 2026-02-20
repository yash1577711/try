import React, { useState, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Camera, X, Edit2, Trash2, Plus, Upload } from 'lucide-react';

interface GalleryItem {
  id: string;
  category: string;
  image: string;
  title: string;
  description: string;
  likes: number;
  isLiked: boolean;
}

export default function MyGallery() {
  const [carouselIndexes, setCarouselIndexes] = useState<Record<string, number>>({});
  const [editingPhoto, setEditingPhoto] = useState<string | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([
    {
      id: '1',
      category: 'Wig Install',
      image: 'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=800&h=600&fit=crop',
      title: 'Lace Front Installation',
      description: 'Professional lace front wig installation with natural baby hairs',
      likes: 23,
      isLiked: false
    },
    {
      id: '2',
      category: 'Wig Install',
      image: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800&h=600&fit=crop',
      title: 'Classic Wig Install',
      description: 'Protective quickweave styling with secure attachment and blending',
      likes: 67,
      isLiked: false
    },
    {
      id: '3',
      category: 'Braids',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=600&fit=crop',
      title: 'Box Braids Style',
      description: 'Medium length box braids with neat parting and protective styling',
      likes: 45,
      isLiked: true
    },
    {
      id: '4',
      category: 'Braids',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=600&fit=crop',
      title: 'French Braids',
      description: 'Elegant French braids perfect for special occasions and daily wear',
      likes: 28,
      isLiked: false
    },
    {
      id: '5',
      category: 'Braids',
      image: 'https://images.unsplash.com/photo-1509726199047-67a32c89caf5?w=800&h=600&fit=crop',
      title: 'Goddess Braids',
      description: 'Stunning goddess braids with intricate patterns and premium styling',
      likes: 89,
      isLiked: false
    },
    {
      id: '6',
      category: 'Hair Styles',
      image: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800&h=600&fit=crop',
      title: 'Silk Press Style',
      description: 'Smooth silk press finish with heat protection and lasting shine',
      likes: 34,
      isLiked: false
    },
    {
      id: '7',
      category: 'Hair Styles',
      image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=600&fit=crop',
      title: 'Curly Blowout',
      description: 'Voluminous curly blowout with defined curls and natural bounce',
      likes: 52,
      isLiked: true
    },
    {
      id: '8',
      category: 'Hair Styles',
      image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=800&h=600&fit=crop',
      title: 'Sleek Updo',
      description: 'Elegant updo perfect for special occasions and formal events',
      likes: 41,
      isLiked: false
    }
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);

  // Get unique categories
  const categories = Array.from(new Set(galleryItems.map(item => item.category)));

  // Get photos by category
  const getPhotosByCategory = (category: string) => {
    return galleryItems.filter(item => item.category === category);
  };

  // Handle photo upload
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>, category: string) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newPhoto: GalleryItem = {
          id: Date.now().toString(),
          category,
          image: e.target?.result as string,
          title: `New ${category} Style`,
          description: 'Professional styling work',
          likes: 0,
          isLiked: false
        };
        setGalleryItems(prev => [...prev, newPhoto]);
      };
      reader.readAsDataURL(file);
    }
    setUploadingFor(null);
  };

  // Delete photo
  const deletePhoto = (photoId: string) => {
    setGalleryItems(prev => prev.filter(item => item.id !== photoId));
  };

  // Update photo details
  const updatePhoto = (photoId: string, updates: Partial<GalleryItem>) => {
    setGalleryItems(prev => 
      prev.map(item => 
        item.id === photoId ? { ...item, ...updates } : item
      )
    );
    setEditingPhoto(null);
  };

  // Change photo image
  const changePhotoImage = (photoId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        updatePhoto(photoId, { image: e.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-pink-100">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-pink-400 to-purple-500 p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="relative">
              <img
                src="https://randomuser.me/api/portraits/women/65.jpg"
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-white/50"
              />
            </div>

            <div className="flex-1 text-white">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold mb-1">Paule B</h2>
                  <p className="text-white/90 text-lg">HairStylist</p>
                </div>

                <div className="flex items-center gap-4 mt-4 md:mt-0">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-300">⭐</span>
                    <span className="font-semibold">5.0</span>
                    <span className="text-white/80">(10 reviews)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-white/90 mb-4">
                <span>📍</span>
                <span>Brooklyn, NY</span>
              </div>

              <p className="text-white/90 mb-4 leading-relaxed">
                Lorem Ipsum Ultrices In Quis Risus Id Mi Dictumst Nunc Maecenas Placerat Sit Dui Ullamcorper.
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-white/80">
                <span>📍 Radius: 12 Km</span>
                <span>💳 Cash, Interac, CB</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center gap-6 mb-8 border-b border-gray-200">
          <button 
            onClick={() => window.location.href = '/my-profile'}
            className="text-2xl font-semibold text-gray-600 hover:text-pink-500 pb-4 transition-colors"
          >
            Services
          </button>
          
          <button 
            onClick={() => window.location.href = '/my-profile?section=products'}
            className="text-2xl font-semibold text-gray-600 hover:text-pink-500 pb-4 transition-colors"
          >
            Products
          </button>
          
          <button className="text-2xl font-semibold text-gray-900 pb-4 border-b-2 border-pink-500">
            Gallery
          </button>

          <button 
            onClick={() => window.location.href = '/my-availability'}
            className="text-2xl font-semibold text-gray-600 hover:text-pink-500 pb-4 transition-colors"
          >
            Availability
          </button>
          
          <button 
            onClick={() => window.location.href = '/my-reviews'}
            className="text-2xl font-semibold text-gray-600 hover:text-pink-500 pb-4 transition-colors"
          >
            Reviews
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-12">
          {['Wig Install', 'Braids', 'Hair Styles'].map((categoryName) => {
            const categoryItems = galleryItems.filter(item => item.category === categoryName);
            
            if (categoryItems.length === 0) return null;
            
            const currentIndex = carouselIndexes[categoryName] || 0;
            const currentItem = categoryItems[currentIndex];
            
            const updateCarouselIndex = (newIndex: number) => {
              setCarouselIndexes(prev => ({
                ...prev,
                [categoryName]: newIndex
              }));
            };
            
            return (
              <div key={categoryName} className="space-y-4">
                {/* Image Card */}
                <Card className="overflow-hidden group relative max-w-2xl mx-auto">
                  {/* Category Title Above Image */}
                  <div className="p-4 pb-0 flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-900 text-left">{categoryName}</h3>
                    <button
                      onClick={() => {
                        setUploadingFor(categoryName);
                        fileInputRef.current?.click();
                      }}
                      className="text-xs text-gray-500 hover:text-pink-600 p-1 transition-colors"
                    >
                      + add photo
                    </button>
                  </div>
                  
                  <div className="aspect-[4/3] md:aspect-[3/2] overflow-hidden relative">
                    <img
                      src={currentItem.image}
                      alt={currentItem.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Photo Management Overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
                      <Button
                        size="sm"
                        onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.accept = 'image/*';
                          input.onchange = (e) => changePhotoImage(currentItem.id, e as any);
                          input.click();
                        }}
                        className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border-white/30"
                      >
                        <Camera className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => setEditingPhoto(currentItem.id)}
                        className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border-white/30"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => deletePhoto(currentItem.id)}
                        variant="destructive"
                        className="bg-red-500/80 hover:bg-red-600/80 text-white"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    {/* Dots Navigation */}
                    {categoryItems.length > 1 && (
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                        {categoryItems.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => updateCarouselIndex(index)}
                            className={`w-3 h-3 rounded-full transition-colors ${
                              index === currentIndex 
                                ? 'bg-white' 
                                : 'bg-white/50 hover:bg-white/75'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                    
                    {/* Navigation Arrows */}
                    {categoryItems.length > 1 && (
                      <>
                        <button
                          onClick={() => updateCarouselIndex(currentIndex > 0 ? currentIndex - 1 : categoryItems.length - 1)}
                          className="hidden sm:flex absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 text-white rounded-full items-center justify-center transition-colors"
                        >
                          ‹
                        </button>
                        <button
                          onClick={() => updateCarouselIndex(currentIndex < categoryItems.length - 1 ? currentIndex + 1 : 0)}
                          className="hidden sm:flex absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 text-white rounded-full items-center justify-center transition-colors"
                        >
                          ›
                        </button>
                      </>
                    )}
                  </div>
                  
                  {/* Image Details */}
                  <CardContent className="p-6">
                    {editingPhoto === currentItem.id ? (
                      <div className="space-y-3">
                        <Input
                          defaultValue={currentItem.title}
                          placeholder="Photo title"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              updatePhoto(currentItem.id, { title: e.currentTarget.value });
                            } else if (e.key === 'Escape') {
                              setEditingPhoto(null);
                            }
                          }}
                          className="font-medium"
                        />
                        <Textarea
                          defaultValue={currentItem.description}
                          placeholder="Photo description"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.ctrlKey) {
                              updatePhoto(currentItem.id, { description: e.currentTarget.value });
                            } else if (e.key === 'Escape') {
                              setEditingPhoto(null);
                            }
                          }}
                          className="text-sm"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => setEditingPhoto(null)}
                            className="bg-pink-500 hover:bg-pink-600 text-white"
                          >
                            save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingPhoto(null)}
                          >
                            cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="mb-2">
                        <h4 className="font-semibold text-gray-900 text-lg">{currentItem.title}</h4>
                        <p className="text-gray-600">{currentItem.description}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => uploadingFor && handlePhotoUpload(e, uploadingFor)}
        />
      </div>
    </div>
  );
}