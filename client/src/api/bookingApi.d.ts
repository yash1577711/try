export interface BookingData {
  professionalId: string;
  serviceIds: string[];
  productIds: string[];
  bookingStartTime: Date;
  bookingEndTime: Date;
  locationType: string;
  clientAddress?: string;
  professionalAddress?: string;
  specialInstructions?: string;
  totalPrice?: number; // Optional - backend calculates it server-side
  travelDistance?: number;
  paymentMethod?: string;
  billingAddress?: any;
}

export interface ConflictData {
  professionalId: string;
  bookingStartTime: string;
  bookingEndTime: string;
}

declare const bookingApi: {
  getBookingData: (professionalId: string) => Promise<any>;
  getCheckoutDetails: (bookingId: string) => Promise<any>;
  getBookingById: (bookingId: string) => Promise<any>;
  getMyBookings: () => Promise<any>;
  checkConflicts: (conflictData: ConflictData) => Promise<any>;
  createBooking: (bookingData: BookingData) => Promise<any>;
};

export default bookingApi;
