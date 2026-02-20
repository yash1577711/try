import {
  users,
  professionals,
  services,
  bookings,
  inspirationGallery,
  favorites,
  reviews,
  type User,
  type Professional,
  type Service,
  type Booking,
  type Inspiration,
  type Favorite,
  type Review,
  type UpsertUser,
  type InsertProfessional,
  type InsertService,
  type InsertBooking,
  type InsertInspiration,
  type InsertFavorite,
  type InsertReview,
} from "@shared/schema";

// Interface for storage operations
export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: any): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Temporary users for signup verification
  storeTempUser(email: string, tempUser: any): Promise<void>;
  getTempUserByPhone(phone: string): Promise<any>;
  removeTempUser(email: string): Promise<void>;
  
  // Professionals
  getProfessionals(filters?: {
    category?: string;
    location?: string;
    search?: string;
  }): Promise<(Professional & { user: User; services: Service[] })[]>;
  getProfessional(id: number): Promise<(Professional & { user: User; services: Service[] }) | undefined>;
  createProfessional(professional: InsertProfessional): Promise<Professional>;
  
  // Services
  getServicesByProfessional(professionalId: number): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, updates: Partial<Service>): Promise<Service | undefined>;
  
  // Bookings
  getBooking(id: number): Promise<Booking | undefined>;
  getUserBookings(userId: string): Promise<(Booking & { professional: Professional & { user: User }; service: Service })[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingPaymentStatus(id: number, status: string, paymentIntentId?: string): Promise<Booking | undefined>;
  
  // Inspiration Gallery
  getInspirationGallery(filters?: {
    category?: string;
    professionalId?: number;
  }): Promise<(Inspiration & { professional: Professional & { user: User } })[]>;
  createInspiration(inspiration: InsertInspiration): Promise<Inspiration>;
  likeInspiration(userId: string, inspirationId: number): Promise<boolean>;
  unlikeInspiration(userId: string, inspirationId: number): Promise<boolean>;
  getUserLikedInspirations(userId: string): Promise<number[]>;
  
  // Favorites
  getUserFavorites(userId: string): Promise<number[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: string, inspirationId: number): Promise<boolean>;
  
  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getProfessionalReviews(professionalId: number): Promise<(Review & { user: User })[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private professionals: Map<number, Professional>;
  private services: Map<number, Service>;
  private bookings: Map<number, Booking>;
  private inspirationGallery: Map<number, Inspiration>;
  private favorites: Map<number, Favorite>;
  private reviews: Map<number, Review>;
  private inspirationLikes: Map<string, Set<number>>; // userId -> Set of inspiration IDs
  private tempUsers: Map<string, any>; // temporary users for signup verification
  private currentUserId: number;
  private currentProfessionalId: number;
  private currentServiceId: number;
  private currentBookingId: number;
  private currentInspirationId: number;
  private currentFavoriteId: number;
  private currentReviewId: number;

  constructor() {
    this.users = new Map();
    this.professionals = new Map();
    this.services = new Map();
    this.bookings = new Map();
    this.inspirationGallery = new Map();
    this.favorites = new Map();
    this.reviews = new Map();
    this.inspirationLikes = new Map();
    this.tempUsers = new Map();
    this.currentUserId = 1;
    this.currentProfessionalId = 1;
    this.currentServiceId = 1;
    this.currentBookingId = 1;
    this.currentInspirationId = 1;
    this.currentFavoriteId = 1;
    this.currentReviewId = 1;
    
    this.seedData();
  }

  private seedData() {
    // Create sample users (professionals)
    const sampleUsers: User[] = [
      {
        id: "1",
        email: "paule.b@tressmee.com",
        firstName: "Paule",
        lastName: "B",
        profileImageUrl: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400",
        userType: "professional",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "2", 
        email: "eleanor.p@tressmee.com",
        firstName: "Eleanor",
        lastName: "P",
        profileImageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400",
        userType: "professional",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "3",
        email: "dianne.r@tressmee.com", 
        firstName: "Dianne",
        lastName: "R",
        profileImageUrl: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=400",
        userType: "professional",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "4",
        email: "jenny.w@tressmee.com",
        firstName: "Jenny", 
        lastName: "W",
        profileImageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400",
        userType: "professional", 
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "5",
        email: "marie.l@tressmee.com",
        firstName: "Marie",
        lastName: "L",
        profileImageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face",
        userType: "professional",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "6",
        email: "sarah.m@tressmee.com",
        firstName: "Sarah",
        lastName: "M",
        profileImageUrl: "https://images.unsplash.com/photo-1494790108755-2616c1fc3d55?w=400&h=400&fit=crop&crop=face",
        userType: "professional",
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    sampleUsers.forEach(user => {
      this.users.set(user.id, user);
    });

    // Create sample professionals
    const sampleProfessionals: Professional[] = [
      {
        id: 1,
        userId: "1",
        businessName: "Paule's Hair Studio",
        bio: "Passionate Stylist specializing in protective hairstyles and natural hair care.",
        location: "Brooklyn, NY",
        city: "Brooklyn",
        state: "NY", 
        rating: "5.0",
        totalReviews: 52,
        specialties: ["Braids", "Protective Styles", "Natural Hair"],
        availableAt: "both",
        travelFee: "4.99",
        subscriptionTier: "free",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        userId: "2",
        businessName: "Eleanor's Beauty Bar",
        bio: "Passionate Stylist with expertise in modern cuts and color treatments.",
        location: "Harlem, NY",
        city: "Harlem",
        state: "NY",
        rating: "5.0", 
        totalReviews: 38,
        specialties: ["Color", "Cuts", "Styling"],
        availableAt: "salon",
        travelFee: "0",
        subscriptionTier: "free",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 3,
        userId: "3",
        businessName: "Dianne's Hair Haven", 
        bio: "Passionate Stylist focused on healthy hair and beautiful styles.",
        location: "Queens, NY",
        city: "Queens",
        state: "NY",
        rating: "5.0",
        totalReviews: 29,
        specialties: ["Natural Hair", "Treatments", "Styling"],
        availableAt: "home",
        travelFee: "5.99",
        subscriptionTier: "free",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 4,
        userId: "4",
        businessName: "Jenny's Style Studio",
        bio: "Passionate Stylist creating beautiful looks for every occasion.",
        location: "Brooklyn, NY", 
        city: "Brooklyn",
        state: "NY",
        rating: "5.0",
        totalReviews: 44,
        specialties: ["Braids", "Updos", "Special Events"],
        availableAt: "both",
        travelFee: "3.99",
        subscriptionTier: "free",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 5,
        userId: "5",
        businessName: "Marie L. Hair Stylist",
        bio: "Hair Stylist specializing in cuts, coloring, and styling for all hair types.",
        location: "567 Style Ave, Montreal, QC",
        city: "Montreal",
        state: "QC",
        rating: "4.7",
        totalReviews: 23,
        specialties: ["Hair Cut", "Balayage", "Styling"],
        availableAt: "salon",
        travelFee: "0",
        subscriptionTier: "pro",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 6,
        userId: "6",
        businessName: "Sarah's Hair Studio",
        bio: "Specialized in protective hairstyles with 8+ years experience. I love creating beautiful braids that protect and nourish your natural hair.",
        location: "Downtown Montreal, QC",
        city: "Montreal",
        state: "QC",
        rating: "4.8",
        totalReviews: 127,
        specialties: ["Protective Hairstyles", "Box Braids", "Cornrows"],
        availableAt: "both",
        travelFee: "5.99",
        subscriptionTier: "pro",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    sampleProfessionals.forEach(professional => {
      this.professionals.set(professional.id, professional);
    });

    // Create sample services
    const sampleServices: Service[] = [
      {
        id: 1,
        professionalId: 1,
        name: "Bob + French Curl Braids",
        description: "Beautiful bob-length braids with French curl technique",
        category: "hair",
        subcategory: "bob_braids",
        price: "45.00",
        duration: 180,
        isActive: true,
        isOnPromotion: true,
        promoDiscountType: "percentage",
        promoDiscountValue: "20.00",
        promoStartDate: new Date(),
        promoEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        promoDescription: "20% off for new clients",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        professionalId: 1,
        name: "French Curl Braids",
        description: "Elegant French curl braids for a sophisticated look",
        category: "hair", 
        subcategory: "french_curl_braids",
        price: "45.00",
        duration: 240,
        isActive: true,
        isOnPromotion: false,
        promoDiscountType: null,
        promoDiscountValue: null,
        promoStartDate: null,
        promoEndDate: null,
        promoDescription: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 3,
        professionalId: 2,
        name: "Bob Braids",
        description: "Classic bob-length braids with modern styling",
        category: "hair",
        subcategory: "bob_braids", 
        price: "45.00",
        duration: 180,
        isActive: true,
        isOnPromotion: true,
        promoDiscountType: "fixed",
        promoDiscountValue: "10.00",
        promoStartDate: new Date(),
        promoEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        promoDescription: "$10 off this month",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 4,
        professionalId: 3,
        name: "Bob Braids",
        description: "Stylish bob braids perfect for any occasion",
        category: "hair",
        subcategory: "bob_braids",
        price: "45.00", 
        duration: 180,
        isActive: true,
        isOnPromotion: false,
        promoDiscountType: null,
        promoDiscountValue: null,
        promoStartDate: null,
        promoEndDate: null,
        promoDescription: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 5,
        professionalId: 4,
        name: "Bob Braids",
        description: "Professional bob braids with attention to detail",
        category: "hair",
        subcategory: "bob_braids",
        price: "45.00",
        duration: 180, 
        isActive: true,
        isOnPromotion: false,
        promoDiscountType: null,
        promoDiscountValue: null,
        promoStartDate: null,
        promoEndDate: null,
        promoDescription: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 6,
        professionalId: 5,
        name: "Balayage & Cut",
        description: "Professional balayage coloring with precision cut",
        category: "hair",
        subcategory: "balayage",
        price: "180.00",
        duration: 150,
        isActive: true,
        isOnPromotion: true,
        promoDiscountType: "percentage",
        promoDiscountValue: "30.00",
        promoStartDate: new Date(),
        promoEndDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        promoDescription: "30% off for holidays",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 7,
        professionalId: 6,
        name: "Box Braids",
        description: "Beautiful protective box braids for natural hair care",
        category: "hair",
        subcategory: "box_braids",
        price: "85.00",
        duration: 240,
        isActive: true,
        isOnPromotion: false,
        promoDiscountType: null,
        promoDiscountValue: null,
        promoStartDate: null,
        promoEndDate: null,
        promoDescription: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    sampleServices.forEach(service => {
      this.services.set(service.id, service);
    });

    // Create sample inspiration gallery
    const sampleInspiration: Inspiration[] = [
      {
        id: 1,
        professionalId: 1,
        imageUrl: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400",
        title: "Bob Braids",
        description: "Beautiful bob-length braids",
        category: "braids",
        tags: ["bob", "stylish"],
        likes: 24,
        createdAt: new Date(),
      },
      {
        id: 2,
        professionalId: 1,
        imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400", 
        title: "French Curl Braids",
        description: "Elegant French curl technique",
        category: "braids",
        tags: ["french", "curls", "elegant"],
        likes: 18,
        createdAt: new Date(),
      },
      {
        id: 3,
        professionalId: 6,
        imageUrl: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400",
        title: "Protective Box Braids",
        description: "Beautiful protective box braids for natural hair",
        category: "braids",
        tags: ["protective", "box braids", "natural"],
        likes: 32,
        createdAt: new Date(),
      }
    ];

    sampleInspiration.forEach(inspiration => {
      this.inspirationGallery.set(inspiration.id, inspiration);
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id);
    if (existingUser) {
      const updatedUser = { ...existingUser, ...userData, updatedAt: new Date() };
      this.users.set(userData.id, updatedUser);
      return updatedUser;
    } else {
      const newUser: User = {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.set(userData.id, newUser);
      return newUser;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(userData: any): Promise<User> {
    const id = this.currentUserId++;
    const newUser: User = {
      id: id.toString(),
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      profileImageUrl: userData.profileImageUrl || null,
      userType: userData.userType || 'client',
      phone: userData.phone || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id.toString(), newUser);
    return newUser;
  }

  // Temporary users for signup verification
  async storeTempUser(email: string, tempUser: any): Promise<void> {
    this.tempUsers.set(email, tempUser);
  }

  async getTempUserByPhone(phone: string): Promise<any> {
    return Array.from(this.tempUsers.values()).find(user => user.phone === phone);
  }

  async removeTempUser(email: string): Promise<void> {
    this.tempUsers.delete(email);
  }

  // Professionals
  async getProfessionals(filters?: {
    category?: string;
    location?: string;
    search?: string;
  }): Promise<(Professional & { user: User; services: Service[] })[]> {
    let result = Array.from(this.professionals.values());
    
    if (filters?.location) {
      result = result.filter(prof => 
        prof.location.toLowerCase().includes(filters.location!.toLowerCase())
      );
    }
    
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(prof => 
        prof.businessName?.toLowerCase().includes(searchLower) ||
        prof.bio?.toLowerCase().includes(searchLower) ||
        prof.specialties?.some(specialty => specialty.toLowerCase().includes(searchLower))
      );
    }

    return result.map(prof => ({
      ...prof,
      user: this.users.get(prof.userId)!,
      services: Array.from(this.services.values()).filter(s => s.professionalId === prof.id)
    }));
  }

  async getProfessional(id: number): Promise<(Professional & { user: User; services: Service[] }) | undefined> {
    const professional = this.professionals.get(id);
    if (!professional) return undefined;
    
    return {
      ...professional,
      user: this.users.get(professional.userId)!,
      services: Array.from(this.services.values()).filter(s => s.professionalId === id)
    };
  }

  async createProfessional(professional: InsertProfessional): Promise<Professional> {
    const id = this.currentProfessionalId++;
    const newProfessional: Professional = {
      ...professional,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.professionals.set(id, newProfessional);
    return newProfessional;
  }

  // Services
  async getServicesByProfessional(professionalId: number): Promise<Service[]> {
    return Array.from(this.services.values()).filter(s => s.professionalId === professionalId);
  }

  async getService(id: number): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(service: InsertService): Promise<Service> {
    const id = this.currentServiceId++;
    const newService: Service = {
      ...service,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.services.set(id, newService);
    return newService;
  }

  async updateService(id: number, updates: Partial<Service>): Promise<Service | undefined> {
    const service = this.services.get(id);
    if (service) {
      const updatedService = { 
        ...service, 
        ...updates, 
        updatedAt: new Date() 
      };
      this.services.set(id, updatedService);
      return updatedService;
    }
    return undefined;
  }

  // Bookings
  async getBooking(id: number): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getUserBookings(userId: string): Promise<(Booking & { professional: Professional & { user: User }; service: Service })[]> {
    const userBookings = Array.from(this.bookings.values())
      .filter(booking => booking.customerId === userId);
    
    return userBookings.map(booking => {
      const service = this.services.get(booking.serviceId)!;
      const professional = this.professionals.get(booking.professionalId)!;
      const user = this.users.get(professional.userId)!;
      
      return {
        ...booking,
        service,
        professional: { ...professional, user }
      };
    });
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const id = this.currentBookingId++;
    const newBooking: Booking = {
      ...booking,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.bookings.set(id, newBooking);
    return newBooking;
  }

  async updateBookingPaymentStatus(id: number, status: string, paymentIntentId?: string): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (booking) {
      booking.paymentStatus = status;
      if (paymentIntentId) {
        booking.stripePaymentIntentId = paymentIntentId;
      }
      booking.updatedAt = new Date();
      this.bookings.set(id, booking);
      return booking;
    }
    return undefined;
  }

  // Inspiration Gallery
  async getInspirationGallery(filters?: {
    category?: string;
    professionalId?: number;
  }): Promise<(Inspiration & { professional: Professional & { user: User } })[]> {
    let result = Array.from(this.inspirationGallery.values());
    
    if (filters?.category) {
      result = result.filter(inspiration => inspiration.category === filters.category);
    }
    
    if (filters?.professionalId) {
      result = result.filter(inspiration => inspiration.professionalId === filters.professionalId);
    }

    return result.map(inspiration => {
      const professional = this.professionals.get(inspiration.professionalId)!;
      const user = this.users.get(professional.userId)!;
      
      return {
        ...inspiration,
        professional: { ...professional, user }
      };
    });
  }

  async createInspiration(inspiration: InsertInspiration): Promise<Inspiration> {
    const id = this.currentInspirationId++;
    const newInspiration: Inspiration = {
      ...inspiration,
      id,
      createdAt: new Date(),
    };
    this.inspirationGallery.set(id, newInspiration);
    return newInspiration;
  }

  // Favorites
  async getUserFavorites(userId: string): Promise<number[]> {
    return Array.from(this.favorites.values())
      .filter(fav => fav.userId === userId)
      .map(fav => fav.inspirationId);
  }

  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const id = this.currentFavoriteId++;
    const fav: Favorite = {
      ...favorite,
      id,
      createdAt: new Date()
    };
    this.favorites.set(id, fav);
    return fav;
  }

  async removeFavorite(userId: string, inspirationId: number): Promise<boolean> {
    const favorite = Array.from(this.favorites.values()).find(
      fav => fav.userId === userId && fav.inspirationId === inspirationId
    );
    if (favorite) {
      this.favorites.delete(favorite.id);
      return true;
    }
    return false;
  }

  // Reviews
  async createReview(review: InsertReview): Promise<Review> {
    const id = this.currentReviewId++;
    const newReview: Review = {
      ...review,
      id,
      createdAt: new Date(),
    };
    this.reviews.set(id, newReview);
    return newReview;
  }

  async getProfessionalReviews(professionalId: number): Promise<(Review & { user: User })[]> {
    const professionalReviews = Array.from(this.reviews.values())
      .filter(review => review.professionalId === professionalId);
    
    return professionalReviews.map(review => ({
      ...review,
      user: this.users.get(review.customerId)!
    }));
  }

  async likeInspiration(userId: string, inspirationId: number): Promise<boolean> {
    if (!this.inspirationLikes.has(userId)) {
      this.inspirationLikes.set(userId, new Set());
    }
    
    const userLikes = this.inspirationLikes.get(userId)!;
    userLikes.add(inspirationId);
    
    // Update the like count in the inspiration
    const inspiration = this.inspirationGallery.get(inspirationId);
    if (inspiration) {
      inspiration.likes = (inspiration.likes || 0) + 1;
    }
    
    return true;
  }

  async unlikeInspiration(userId: string, inspirationId: number): Promise<boolean> {
    const userLikes = this.inspirationLikes.get(userId);
    if (!userLikes || !userLikes.has(inspirationId)) {
      return false;
    }
    
    userLikes.delete(inspirationId);
    
    // Update the like count in the inspiration
    const inspiration = this.inspirationGallery.get(inspirationId);
    if (inspiration && inspiration.likes && inspiration.likes > 0) {
      inspiration.likes = inspiration.likes - 1;
    }
    
    return true;
  }

  async getUserLikedInspirations(userId: string): Promise<number[]> {
    const userLikes = this.inspirationLikes.get(userId);
    return userLikes ? Array.from(userLikes) : [];
  }
}

export const storage = new MemStorage();