// Minimal schema file to allow server to start
// This is a stub implementation - the actual data comes from the backend API

import { z } from "zod";

// Basic types
export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  profilePicture?: string;
  createdAt?: string;
  isVerified?: boolean;
};

export type Professional = {
  id: number;
  userId: string;
  businessName?: string;
  bio?: string;
  specialties?: string[];
  tagline?: string[];
  experienceLevel?: string;
  certifications?: Array<{ name: string; url: string; publicId?: string }>;
  socialMedia?: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
  };
  portfolio?: Array<{
    imageUrl: string;
    description?: string;
    category?: string;
  }>;
  createdAt?: string;
};

export type Service = {
  id: number;
  professionalId: number;
  name: string;
  description?: string;
  price: number;
  duration: number;
  category?: string;
  isOnPromotion?: boolean;
  promotionDiscount?: number;
  promotionEndDate?: string;
  createdAt?: string;
};

export type Booking = {
  id: number;
  userId: string;
  professionalId: number;
  serviceId: number;
  bookingStartTime: string;
  bookingEndTime: string;
  totalPrice: number;
  status: string;
  paymentStatus?: string;
  paymentIntentId?: string;
  locationType?: string;
  clientAddress?: string;
  specialInstructions?: string;
  createdAt?: string;
};

export type Inspiration = {
  id: number;
  professionalId: number;
  imageUrl: string;
  description?: string;
  category?: string;
  likes?: number;
  createdAt?: string;
};

export type Favorite = {
  id: number;
  userId: string;
  inspirationId: number;
  createdAt?: string;
};

export type Review = {
  id: number;
  userId: string;
  professionalId: number;
  bookingId?: number;
  rating: number;
  comment?: string;
  createdAt?: string;
};

// Insert types
export type UpsertUser = Partial<User> & { email: string };
export type InsertProfessional = Omit<Professional, "id" | "createdAt">;
export type InsertService = Omit<Service, "id" | "createdAt">;
export type InsertBooking = Omit<Booking, "id" | "createdAt">;
export type InsertInspiration = Omit<Inspiration, "id" | "createdAt">;
export type InsertFavorite = Omit<Favorite, "id" | "createdAt">;
export type InsertReview = Omit<Review, "id" | "createdAt">;

// Class type (used in some components)
export type Class = {
  id: number;
  name: string;
  description?: string;
  professionalId: number;
  startTime: string;
  endTime: string;
  price: number;
  maxStudents?: number;
  currentStudents?: number;
  category?: string;
};

// Zod schemas for validation
export const insertFavoriteSchema = z.object({
  userId: z.string(),
  inspirationId: z.number(),
});

export const insertBookingSchema = z.object({
  userId: z.string(),
  professionalId: z.number(),
  serviceId: z.number(),
  bookingStartTime: z.string(),
  bookingEndTime: z.string(),
  totalPrice: z.number(),
  status: z.string().optional(),
  locationType: z.string().optional(),
  clientAddress: z.string().optional(),
  specialInstructions: z.string().optional(),
});

// Drizzle table definitions (stubs - not actually used since we use MongoDB backend)
export const users = {} as any;
export const professionals = {} as any;
export const services = {} as any;
export const bookings = {} as any;
export const inspirationGallery = {} as any;
export const favorites = {} as any;
export const reviews = {} as any;

