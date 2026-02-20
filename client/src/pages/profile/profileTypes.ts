// src/pages/profile/profileTypes.ts

export interface ServiceImage {
  url: string;
  objectKey: string;
}

export interface Service {
  _id: string;
  price: number;
  duration: number;
  serviceDefinition: {
    _id: string;
    name: string;
    category: { 
      _id: string;
      name: string;
      categoryId: string;
      emoji: string;
    };
  };
  variationName?: string;
  images: ServiceImage[];
  products?: Product[];
  // Discount/Promotion fields
  isOnPromotion?: boolean;
  promoDiscountType?: 'percentage' | 'fixed';
  promoDiscountValue?: number;
  promoDescription?: string;
  promoEndDate?: string;
}

export interface ServiceDefinition {
  _id: string;
  name: string;
  variations?: string[];
}

export interface CategoryWithServices {
  categoryName: string;
  services: ServiceDefinition[];
}

export interface Product {
  _id: string;
  name: string;
  price: number;
  image: { url: string };
  description?: string;
  quantityAvailable?: number;
}

export interface PortfolioImage {
  _id: string;
  url: string;
  publicId: string;
  objectKey: string;
}

export interface GalleryImage {
  _id: string;
  images: PortfolioImage[];
  category: string;
  serviceType: string;
  description: string;
}

export interface Review {
  _id: string;
  bookingId?: string;
  rating: number;
  comment: string;
  client: { firstName: string; lastName: string; avatar?: string };
  createdAt: string;
  professionalReply?: { text: string; date: string };
  // Detailed rating breakdown
  serviceQuality?: number;
  punctuality?: number;
  communication?: number;
  cleanliness?: number;
  valueForMoney?: number;
  wouldRecommend?: boolean;
  // Service information
  services?: Array<{ name: string; price: number }>;
}

export interface ProfileData {
  userId: { firstName:string; lastName: string; avatar?: string };
  bio: string;
  location: { address: string };
  averageRating: number;
  totalReviews: number;
  specialties: string[];
  paymentMethods: string[];
  socialMedia?: { instagram?: string; facebook?: string };
  portfolio: GalleryImage[];
  availability: {
    day: string;
    isAvailable: boolean;
    timeSlots: { startTime: string; endTime: string }[];
  }[];
}

export interface Compliments {
  onTimeArrival: string;
  averageRating: number;
  totalReviews: number;
  responseRate: string;
}