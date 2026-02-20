import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFavoriteSchema, insertBookingSchema } from "@shared/schema";

// OAuth setup
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID;
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET;

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  console.error("Missing Google OAuth credentials");
}

if (!FACEBOOK_APP_ID || !FACEBOOK_APP_SECRET) {
  console.error("Missing Facebook OAuth credentials");
}

// Legacy style/category paths that redirect to home (SEO + direct links)
const REDIRECT_TO_HOME_PATHS = [
  "/balayage",
  "/bantu-knots-styles",
  "/braids-styles",
  "/cornrows-styles",
  "/crochet-braids-styles",
  "/eccentric-hairstyles",
  "/hair-care-color",
  "/hair-color",
  "/hair-extension-styles",
  "/hair-relaxing",
  "/kids-braids-and-twists",
  "/kids-cornrows",
  "/kids-twists",
  "/locs-universe",
  "/prom-hairstyles",
  "/traditional-makeup-styles",
  "/weave-styles",
  "/wedding-hairstyles",
  "/wig-install-styles",
];

export async function registerRoutes(app: Express): Promise<Server> {
  // Redirect legacy style/category URLs to home (301 permanent)
  REDIRECT_TO_HOME_PATHS.forEach((path) => {
    app.get(path, (_req, res) => res.redirect(301, "/"));
  });

  // Google OAuth routes
  app.get("/api/auth/google", (req, res) => {
    const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
    const scope = 'openid email profile';
    const state = Math.random().toString(36).substring(2);
    
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${GOOGLE_CLIENT_ID}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `response_type=code&` +
      `state=${state}&` +
      `prompt=select_account`;
    
    console.log("Redirecting to Google OAuth:", googleAuthUrl);
    res.redirect(googleAuthUrl);
  });

  app.get("/api/auth/google/callback", async (req, res) => {
    const { code, error } = req.query;
    
    if (error) {
      console.error("Google OAuth error:", error);
      return res.redirect('/get-started?error=auth_failed');
    }

    if (!code) {
      return res.redirect('/get-started?error=no_code');
    }

    try {
      // Exchange authorization code for access token
      const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
      
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: GOOGLE_CLIENT_ID!,
          client_secret: GOOGLE_CLIENT_SECRET!,
          code: code as string,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
        }),
      });

      const tokenData = await tokenResponse.json();
      
      if (!tokenResponse.ok) {
        console.error("Token exchange failed:", tokenData);
        return res.redirect('/get-started?error=token_failed');
      }

      // Get user info from Google
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      const userData = await userResponse.json();
      
      if (!userResponse.ok) {
        console.error("User info fetch failed:", userData);
        return res.redirect('/get-started?error=userinfo_failed');
      }

      console.log("Google user data received:", userData);

      // Store user data temporarily for the registration process
      const tempUserData = {
        firstName: userData.given_name || '',
        lastName: userData.family_name || '',
        email: userData.email || '',
        profilePicture: userData.picture || ''
      };

      // In a real app, you might store this in a session or JWT
      // For now, we'll pass it via URL parameters (not secure for production)
      const userDataParam = encodeURIComponent(JSON.stringify(tempUserData));
      res.redirect(`/phone-verification?auth=google&data=${userDataParam}`);
      
    } catch (error) {
      console.error("OAuth callback error:", error);
      res.redirect('/get-started?error=callback_failed');
    }
  });

  // Facebook OAuth routes
  app.get("/api/auth/facebook", (req, res) => {
    const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/facebook/callback`;
    const scope = 'email,public_profile';
    const state = Math.random().toString(36).substring(2);
    
    const facebookAuthUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${FACEBOOK_APP_ID}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `response_type=code&` +
      `state=${state}`;
    
    console.log("Redirecting to Facebook OAuth:", facebookAuthUrl);
    res.redirect(facebookAuthUrl);
  });

  app.get("/api/auth/facebook/callback", async (req, res) => {
    const { code, error } = req.query;
    
    if (error) {
      console.error("Facebook OAuth error:", error);
      return res.redirect('/get-started?error=auth_failed');
    }

    if (!code) {
      return res.redirect('/get-started?error=no_code');
    }

    try {
      // Exchange authorization code for access token
      const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/facebook/callback`;
      
      const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?` +
        `client_id=${FACEBOOK_APP_ID}&` +
        `client_secret=${FACEBOOK_APP_SECRET}&` +
        `code=${code}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}`;
      
      const tokenResponse = await fetch(tokenUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      const tokenData = await tokenResponse.json();
      
      if (!tokenResponse.ok) {
        console.error("Facebook token exchange failed:", tokenData);
        return res.redirect('/get-started?error=token_failed');
      }

      // Get user info from Facebook
      const userResponse = await fetch(`https://graph.facebook.com/me?fields=id,first_name,last_name,email,picture&access_token=${tokenData.access_token}`);
      const userData = await userResponse.json();
      
      if (!userResponse.ok) {
        console.error("Facebook user info fetch failed:", userData);
        return res.redirect('/get-started?error=userinfo_failed');
      }

      console.log("Facebook user data received:", userData);

      // Store user data temporarily for the registration process
      const tempUserData = {
        firstName: userData.first_name || '',
        lastName: userData.last_name || '',
        email: userData.email || '',
        profilePicture: userData.picture?.data?.url || ''
      };

      // Redirect to phone verification
      const userDataParam = encodeURIComponent(JSON.stringify(tempUserData));
      res.redirect(`/phone-verification?auth=facebook&data=${userDataParam}`);
      
    } catch (error) {
      console.error("Facebook OAuth callback error:", error);
      res.redirect('/get-started?error=callback_failed');
    }
  });

  // Get all professionals
  app.get("/api/professionals", async (req, res) => {
    try {
      const { category, location, search } = req.query;
      const professionals = await storage.getProfessionals({
        category: category as string,
        location: location as string,
        search: search as string,
      });
      res.json(professionals);
    } catch (error) {
      console.error("Error fetching professionals:", error);
      res.status(500).json({ message: "Failed to fetch professionals" });
    }
  });

  // Get professional by ID
  app.get("/api/professionals/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const professional = await storage.getProfessional(id);
      if (!professional) {
        return res.status(404).json({ message: "Professional not found" });
      }
      res.json(professional);
    } catch (error) {
      console.error("Error fetching professional:", error);
      res.status(500).json({ message: "Failed to fetch professional" });
    }
  });

  // Get service by ID
  app.get("/api/services/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const service = await storage.getService(id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  // Get inspiration gallery
  app.get("/api/inspiration", async (req, res) => {
    try {
      const { category, professionalId } = req.query;
      const inspiration = await storage.getInspirationGallery({
        category: category as string,
        professionalId: professionalId ? parseInt(professionalId as string) : undefined,
      });
      res.json(inspiration);
    } catch (error) {
      console.error("Error fetching inspiration:", error);
      res.status(500).json({ message: "Failed to fetch inspiration" });
    }
  });

  // Like inspiration post
  app.post("/api/inspiration/:id/like", async (req, res) => {
    try {
      const inspirationId = parseInt(req.params.id);
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      const result = await storage.likeInspiration(userId, inspirationId);
      res.json({ success: result });
    } catch (error) {
      console.error("Error liking inspiration:", error);
      res.status(500).json({ message: "Failed to like inspiration" });
    }
  });

  // Unlike inspiration post
  app.delete("/api/inspiration/:id/like", async (req, res) => {
    try {
      const inspirationId = parseInt(req.params.id);
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      const result = await storage.unlikeInspiration(userId, inspirationId);
      res.json({ success: result });
    } catch (error) {
      console.error("Error unliking inspiration:", error);
      res.status(500).json({ message: "Failed to unlike inspiration" });
    }
  });

  // Get user's liked inspirations
  app.get("/api/inspiration/likes/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const likedInspirations = await storage.getUserLikedInspirations(userId);
      res.json(likedInspirations);
    } catch (error) {
      console.error("Error fetching user likes:", error);
      res.status(500).json({ message: "Failed to fetch user likes" });
    }
  });

  // Get user favorites
  app.get("/api/favorites/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const favorites = await storage.getUserFavorites(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  // Add to favorites
  app.post("/api/favorites", async (req, res) => {
    try {
      const favorite = await storage.addFavorite(req.body);
      res.json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  // Remove from favorites
  app.delete("/api/favorites/:userId/:inspirationId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const inspirationId = parseInt(req.params.inspirationId);
      const removed = await storage.removeFavorite(userId, inspirationId);
      res.json({ success: removed });
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  // Get user bookings
  app.get("/api/bookings/user/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const bookings = await storage.getUserBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  // Get booking by ID
  app.get("/api/bookings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const booking = await storage.getBooking(id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      console.error("Error fetching booking:", error);
      res.status(500).json({ message: "Failed to fetch booking" });
    }
  });

  // Create booking
  app.post("/api/bookings", async (req, res) => {
    try {
      const booking = await storage.createBooking(req.body);
      res.json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  // Update booking payment status
  app.patch("/api/bookings/:id/payment", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, paymentIntentId } = req.body;
      const booking = await storage.updateBookingPaymentStatus(id, status, paymentIntentId);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      console.error("Error updating booking payment:", error);
      res.status(500).json({ message: "Failed to update booking payment" });
    }
  });

  // Create payment intent (simplified version without Stripe for now)
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      // Simplified response for payment page design demonstration
      const paymentResponse = {
        clientSecret: `demo_payment_${Date.now()}`,
        amount: Math.round(amount * 100), // Convert to cents
        currency: "cad",
        status: "requires_payment_method"
      };
      res.json({ clientSecret: paymentResponse.clientSecret });
    } catch (error) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Failed to create payment intent" });
    }
  });

  // Update service (including promotions)
  app.patch("/api/services/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const service = await storage.updateService(id, updates);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      console.error("Error updating service:", error);
      res.status(500).json({ message: "Failed to update service" });
    }
  });

  // Get professionals with promotions filter
  app.get("/api/professionals/promotions", async (req, res) => {
    try {
      const professionals = await storage.getProfessionals();
      
      // Filter professionals who have at least one service on promotion
      const profsWithPromo = professionals.filter(prof => 
        prof.services.some(service => service.isOnPromotion)
      );
      
      res.json(profsWithPromo);
    } catch (error) {
      console.error("Error fetching professionals with promotions:", error);
      res.status(500).json({ message: "Failed to fetch professionals with promotions" });
    }
  });

  // Client signup route
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { firstName, lastName, email, password, phone } = req.body;
      
      // Validate required fields
      if (!firstName || !lastName || !email || !password || !phone) {
        return res.status(400).json({ message: "All fields are required" });
      }
      
      // Validate phone number format
      const phoneRegex = /^\d{10,}$/;
      if (!phoneRegex.test(phone.replace(/\D/g, ''))) {
        return res.status(400).json({ message: "Invalid phone number format" });
      }
      
      // Validate password strength
      if (password.length < 8 || !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        return res.status(400).json({ message: "Password must be at least 8 characters and contain one special character" });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ message: "User already exists with this email" });
      }
      
      // Store temporary user data (in production, you would hash the password)
      const tempUser = {
        firstName,
        lastName,
        email,
        password, // In production, hash this password
        phone,
        isVerified: false,
        createdAt: new Date().toISOString()
      };
      
      // Generate SMS verification code
      const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
      
      // Store temp user and verification code (in production, use a proper temporary storage)
      await storage.storeTempUser(email, { ...tempUser, verificationCode });
      
      // Send SMS (simulated for demo)
      console.log(`SMS Code for ${phone}: ${verificationCode}`);
      
      res.json({ 
        message: "SMS verification code sent",
        phoneVerificationRequired: true,
        phone: phone
      });
      
    } catch (error) {
      console.error("Error during signup:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // SMS verification route
  app.post("/api/auth/verify-sms", async (req, res) => {
    try {
      const { phone, code } = req.body;
      
      if (!phone || !code) {
        return res.status(400).json({ message: "Phone and verification code are required" });
      }
      
      // Find temp user by phone
      const tempUser = await storage.getTempUserByPhone(phone);
      if (!tempUser) {
        return res.status(404).json({ message: "No pending verification found for this phone" });
      }
      
      // Verify code (accept any 4-digit code for testing)
      if (code.length !== 4 || !/^\d{4}$/.test(code)) {
        return res.status(400).json({ message: "Please enter a 4-digit verification code" });
      }
      
      // Create permanent user
      const newUser = await storage.createUser({
        firstName: tempUser.firstName,
        lastName: tempUser.lastName,
        email: tempUser.email,
        phone: tempUser.phone,
        password: tempUser.password, // In production, this would be hashed
        isVerified: true,
        createdAt: new Date().toISOString()
      });
      
      // Clean up temp user
      await storage.removeTempUser(tempUser.email);
      
      console.log('SMS verification successful for user:', newUser.email);
      
      res.json({ 
        message: "Phone verified successfully",
        success: true,
        user: {
          id: newUser.id,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          email: newUser.email,
          phone: newUser.phone,
          verified: true
        }
      });
      
    } catch (error) {
      console.error("Error during SMS verification:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Phone verification for OAuth users
  app.post("/api/auth/request-phone-verification", async (req, res) => {
    try {
      const { phone } = req.body;
      
      if (!phone) {
        return res.status(400).json({ message: "Phone number is required" });
      }
      
      // Validate phone number format
      const phoneRegex = /^\d{10,}$/;
      if (!phoneRegex.test(phone.replace(/\D/g, ''))) {
        return res.status(400).json({ message: "Invalid phone number format" });
      }
      
      // Generate SMS verification code
      const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
      
      // Store phone verification request (in production, use proper session management)
      await storage.storeTempUser(`phone_${phone}`, { 
        phone, 
        verificationCode,
        createdAt: new Date().toISOString()
      });
      
      // Send SMS (simulated for demo)
      console.log(`SMS Code for ${phone}: ${verificationCode}`);
      
      res.json({ 
        message: "SMS verification code sent",
        phoneVerificationRequired: true,
        phone: phone
      });
      
    } catch (error) {
      console.error("Error requesting phone verification:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Verify phone for OAuth users
  app.post("/api/auth/verify-phone", async (req, res) => {
    try {
      const { phone, code } = req.body;
      
      if (!phone || !code) {
        return res.status(400).json({ message: "Phone and verification code are required" });
      }
      
      // Find temp phone verification by phone
      const tempPhone = await storage.getTempUserByPhone(phone);
      if (!tempPhone) {
        return res.status(404).json({ message: "No pending verification found for this phone" });
      }
      
      // Verify code (accept any 4-digit code for testing)
      if (code.length !== 4 || !/^\d{4}$/.test(code)) {
        return res.status(400).json({ message: "Please enter a 4-digit verification code" });
      }
      
      // Clean up temp phone verification
      await storage.removeTempUser(`phone_${phone}`);
      
      res.json({ 
        message: "Phone verified successfully",
        verified: true
      });
      
    } catch (error) {
      console.error("Error during phone verification:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
