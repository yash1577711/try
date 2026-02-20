// Centralized professional data for consistent use across all pages
export interface Professional {
  id: string;
  name: string;
  title: string;
  isPro: boolean;
  location: string;
  rating: number;
  reviews: number;
  avatar: string;
  specialties: string[];
  bio: string;
}

export const PROFESSIONALS: Record<string, Professional> = {
  'sarah-m': {
    id: 'sarah-m',
    name: 'Sarah M',
    title: 'Hair Braiding Specialist',
    isPro: true,
    location: 'Downtown Montreal, QC',
    rating: 4.8,
    reviews: 127,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face',
    specialties: ['Protective Hairstyles', 'Box Braids', 'Cornrows'],
    bio: 'Specialized in protective hairstyles with 8+ years experience. I love creating beautiful braids that protect and nourish your natural hair.'
  },
  'paule-b': {
    id: 'paule-b',
    name: 'Paule B',
    title: 'Natural Hair Specialist',
    isPro: false,
    location: 'Plateau Montreal, QC',
    rating: 4.6,
    reviews: 89,
    avatar: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=150&h=150&fit=crop&crop=face',
    specialties: ['Natural Hair Care', 'Twists', 'Wash & Go'],
    bio: 'Passionate about natural hair care and helping clients embrace their natural texture with healthy styling practices.'
  },
  'eleanor-p': {
    id: 'eleanor-p',
    name: 'Eleanor P',
    title: 'Braiding & Extensions Expert',
    isPro: false,
    location: 'Verdun Montreal, QC',
    rating: 4.7,
    reviews: 94,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    specialties: ['Hair Extensions', 'Weaving', 'Protective Styles'],
    bio: 'Expert in hair extensions and weaving techniques. Creating stunning looks that enhance your natural beauty.'
  },
  'amara-k': {
    id: 'amara-k',
    name: 'Amara K',
    title: 'Lash Artist',
    isPro: false,
    location: 'Westmount Montreal, QC',
    rating: 4.8,
    reviews: 76,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    specialties: ['Eyelash Extensions', 'Lash Lifts', 'Volume Lashes'],
    bio: 'Professional lash artist specializing in natural and volume lash extensions. Creating beautiful lashes that enhance your eyes.'
  },
  'sofia-l': {
    id: 'sofia-l',
    name: 'Sofia L',
    title: 'Nail Artist',
    isPro: true,
    location: 'Mile End Montreal, QC',
    rating: 4.9,
    reviews: 112,
    avatar: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=150&h=150&fit=crop&crop=face',
    specialties: ['Nail Art', 'Gel Manicures', 'Nail Extensions'],
    bio: 'Creative nail artist with expertise in intricate nail art designs and long-lasting gel applications.'
  },
  'aaliyah-h': {
    id: 'aaliyah-h',
    name: 'Aaliyah H',
    title: 'Makeup Artist',
    isPro: false,
    location: 'Old Montreal, QC',
    rating: 4.7,
    reviews: 88,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
    specialties: ['Event Makeup', 'Bridal Makeup', 'Special Occasions'],
    bio: 'Professional makeup artist specializing in special events and bridal looks. Creating timeless beauty for your special moments.'
  },
  'priya-s': {
    id: 'priya-s',
    name: 'Priya S',
    title: 'Brow Artist',
    isPro: false,
    location: 'NDG Montreal, QC',
    rating: 4.8,
    reviews: 95,
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b9db4d87?w=150&h=150&fit=crop&crop=face',
    specialties: ['Eyebrow Threading', 'Brow Shaping', 'Microblading'],
    bio: 'Expert brow artist with precision threading and shaping techniques. Enhancing your natural brow shape.'
  },
  'maria-r': {
    id: 'maria-r',
    name: 'Maria R',
    title: 'Skincare Specialist',
    isPro: true,
    location: 'Outremont Montreal, QC',
    rating: 4.9,
    reviews: 134,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    specialties: ['Facial Treatments', 'Anti-Aging', 'Acne Treatment'],
    bio: 'Licensed esthetician specializing in advanced skincare treatments and personalized facial regimens.'
  }
};

// Helper function to get professional by ID
export function getProfessionalById(id: string): Professional | null {
  return PROFESSIONALS[id] || null;
}

// Helper function to get professional by name (for backward compatibility)
export function getProfessionalByName(name: string): Professional | null {
  const normalizedName = name.toLowerCase().replace(/\s+/g, '-');
  
  // Try direct ID lookup first
  if (PROFESSIONALS[normalizedName]) {
    return PROFESSIONALS[normalizedName];
  }
  
  // Fallback to name matching
  const professional = Object.values(PROFESSIONALS).find(
    pro => pro.name.toLowerCase() === name.toLowerCase()
  );
  
  return professional || null;
}

// Get current professional from URL params
export function getCurrentProfessional(): Professional {
  const urlParams = new URLSearchParams(window.location.search);
  const professionalParam = urlParams.get('professional') || urlParams.get('pro') || 'sarah-m';
  
  return getProfessionalById(professionalParam) || PROFESSIONALS['sarah-m'];
}