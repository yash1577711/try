export const CATEGORIES = [
  { id: 'all', name: 'All', icon: '🎯' },
  { id: 'fitness', name: 'Fitness', icon: '💪' },
  { id: 'cooking', name: 'Cooking', icon: '👨‍🍳' },
  { id: 'art', name: 'Art & Craft', icon: '🎨' },
  { id: 'tech', name: 'Tech', icon: '💻' },
  { id: 'music', name: 'Music', icon: '🎵' },
  { id: 'language', name: 'Language', icon: '🌍' },
  { id: 'business', name: 'Business', icon: '📊' },
] as const;

export const SHARE_PLATFORMS = [
  {
    id: 'facebook',
    name: 'Facebook',
    icon: 'fab fa-facebook-f',
    color: 'bg-blue-600',
    bgColor: 'bg-blue-50 hover:bg-blue-100',
  },
  {
    id: 'twitter',
    name: 'Twitter',
    icon: 'fab fa-twitter',
    color: 'bg-blue-400',
    bgColor: 'bg-blue-50 hover:bg-blue-100',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: 'fab fa-instagram',
    color: 'bg-pink-500',
    bgColor: 'bg-pink-50 hover:bg-pink-100',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: 'fab fa-whatsapp',
    color: 'bg-green-500',
    bgColor: 'bg-green-50 hover:bg-green-100',
  },
] as const;

export const NAV_ITEMS = [
  { id: 'home', name: 'Home', icon: 'fas fa-home', path: '/' },
  { id: 'search', name: 'Search', icon: 'fas fa-search', path: '/search' },
  { id: 'favorites', name: 'Favorites', icon: 'fas fa-heart', path: '/favorites' },
  { id: 'bookings', name: 'Bookings', icon: 'fas fa-calendar', path: '/bookings' },
  { id: 'profile', name: 'Profile', icon: 'fas fa-user', path: '/profile' },
] as const;
