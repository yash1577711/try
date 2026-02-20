// Stripe configuration
export const STRIPE_CONFIG = {
  // Replace with your actual Stripe publishable key
  publishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_stripe_publishable_key_here',
  
  // Currency settings
  currency: 'cad',
  
  // Payment method types
  paymentMethodTypes: ['card', 'apple_pay'],
};

// Environment check
export const isStripeConfigured = () => {
  return STRIPE_CONFIG.publishableKey && 
         STRIPE_CONFIG.publishableKey !== 'pk_test_your_stripe_publishable_key_here' &&
         STRIPE_CONFIG.publishableKey.startsWith('pk_');
};
