/**
 * Service Translation Utility
 * 
 * Provides functions to translate service names, variations, and categories
 * between English and French, with reverse lookup for search functionality.
 */

type Language = 'en' | 'fr';

// Mapping of English service names to French translations
const serviceTranslations: Record<string, string> = {
  // Main Services
  'Braids': 'Tresses',
  'Cornrows': 'Nattes / tresses collées',
  'Weave': 'Tissage',
  'Crochet Braids': 'Crochet Braids',
  'Twists': 'Twists / Vanilles',
  'Faux Locs': 'Faux locs',
  'Knotless Braids': 'Knotless tresses',
  'Fulani Braids': 'Tresses fulani',
  'Goddess Faux Locs': 'Locs Boho',
  'Goddess Braids': 'Tresses Boho',
  'Swirl/Koroba Braids': 'Tresses Koroba (Swirl)',
  'Lemonade Braids': 'Tresses Lemonade',
  'Senegalese Twists': 'Twists sénégalaises',
  'Wig Install': 'Pose de perruque',
  'Hair Extension': 'Extensions de cheveux',
  'Hair Extensions': 'Extensions de cheveux',
  "Women's Haircut": 'Coupe de cheveux pour femmes',
  'Hair Styling': 'Coiffure',
  'Hair Color': 'Coloration des cheveux',
  'Balayage': 'Balayage',
  'Hair Straightening': 'Lissage des cheveux',
  'Locs': 'Locs',
  "Kid's Twists": 'Twists/vanilles pour enfants',
  "Kid's Braids": 'Tresses pour enfants',
  "Kid's Cornrows": 'Nattes / tresses collées pour enfants',
  'Bantu Knots': 'Nœuds Bantu',
  'Prom Hairstyles': 'Coiffures de bal',
  'Ponytails': 'Chignon',
  'Wedding Hairstyles': 'Coiffures de mariage',
  'Eccentric Hairstyles': 'Coiffures excentriques',
  'Hair Relaxing': 'Défrisage',
  'Hair Treatment': 'Soin capillaire',
  'Hair Blowout': 'Brushing',
  'Wig Making': 'Confection de perruque',
  'Wig Maintenance': 'Entretien de perruques',
  'Nails Care': 'SOINS DES ONGLES',
  'Manicure': 'Manucure',
  'Pedicure': 'Pédicure',
  'Lash Extensions': 'EXTENSIONS DE CILS',
  'Makeup': 'MAQUILLAGE',
  'Event Makeup': 'Maquillage événementiel',
  'Traditional Makeup': 'Maquillage traditionnel',
  'Brows': 'SOURCILS',
  'Eyebrow Shaping': 'Restructuration des sourcils',
  'Eyebrow Tinting': 'Teinture des sourcils',
  'Brow Lamination': 'Lamination des sourcils',
  'Microblading': 'Microblading',
  'Skincare': 'SOINS DE LA PEAU',
  'Facial Rejuvenation': 'Rajeunissement du visage',
  'Microdermabrasion': 'Microdermabrasion',
  'Microneedling': 'Microneedling',
  'Customized facial care': 'Soin du visage personnalisé',
  'Waxing': 'ÉPILATION DU CORPS',
  'Arm & Leg Waxing': 'Épilation des bras et des jambes',
  'Bikini & Brazilian waxing': 'Épilation du bikini et brésilienne',
  'Full Body waxing': 'Épilation complète du corps',
  'Facial Waxing': 'Épilation du visage',
  'Underarms waxing': 'Épilation des aisselles',

  // Variations
  'Short Braids': 'Tresses courtes',
  'Mid-length Braids': 'Tresses mi-longues',
  'Long Braids': 'Tresses longues',
  'French curl Braids': 'Tresses French Curl',
  'Fringe Braids': 'Tresses avec frange',
  'Braids takedown': 'Retrait des tresses',
  'Cornrows without extensions': 'Nattes / tresses collées sans rallonges',
  'Conrows with extensions': 'Nattes / tresses collées avec rallonges',
  'Cornrows with extensions': 'Nattes / tresses collées avec rallonges',
  'Zigzag cornrows': 'Nattes / tresses collées en zigzag',
  'Open weave': 'Tissage ouvert',
  'Weave sew in with closure': 'Tissage avec closure',
  'Weave sew in without closure': 'Tissage sans closure',
  'Afro kinky crochet braids': 'Crochet braids vixen',
  'Crochet Braids (with braiding hair)': 'Crochet braids (avec tresses)',
  'Crochet Braids with Twist Hair': 'Crochet braids avec twists',
  'Faux locs crochet braids': 'Faux locs en crochet braids',
  'Passion twists crochet braids': 'Passion twists en crochet braids',
  'Curly crochet braids': 'Crochet braids bouclés',
  'Micro twists': 'Micro twists',
  'Jumbo twists': 'Jumbo twists',
  'Short twists': 'Twists / vanilles courts',
  'Mid-length twists': 'Twists / vanilles mi-longs',
  'Long twists': 'Twists / vanilles longs',
  'Short faux locs': 'Faux locs courts',
  'Mid-length faux locs': 'Faux locs mi-longs',
  'Long faux locs': 'Faux locs longs',
  'Short Knotless Braids': 'Knotless tresses courtes',
  'Mid-length Knotless braids': 'Knotless tresses mi-longues',
  'Long knotless braids': 'Knotless tresses longues',
  'Ponytail Fulani braids': 'Tresses fulani en queue-de-cheval',
  'Half-up Fulani braids': 'Tresses fulani demi-attachées',
  'Flip over Fulani braids': 'Tresses fulani sur le côté',
  'Fulani heart': 'Tresses fulani en cœur',
  'Fulani+curls': 'Tresses fulani avec bouclés',
  'Short Goddess Faux Locs': 'Locs Boho courts',
  'Mid-length Goddess faux locs': 'Locs Boho mi-longs',
  'Long Goddess Faux Locs': 'Locs Boho longs',
  'Short Goddess braids': 'Tresses Boho courtes',
  'Mid-length Goddess braids': 'Tresses Boho mi-longues',
  'Long Goddess braids': 'Tresses Boho longues',
  'Short Koroba braids': 'Tresses Koroba courtes',
  'Mid-length Koroba Braids': 'Tresses Koroba mi-longues',
  'Long Koroba Braids': 'Tresses Koroba longues',
  'Short lemonade braids': 'Tresses Lemonade courtes',
  'Mid-length lemonade braids': 'Tresses Lemonade mi-longues',
  'Long lemonade braids': 'Tresses Lemonade longues',
  'Short senegalese twists': 'Twists sénégalaises courtes',
  'Mid length senegalese twists': 'Twists sénégalaises mi-longues',
  'Long senegalese twists': 'Twists sénégalaises longues',
  'Closure wig install': 'Pose de perruque avec closure',
  'Lace front wig install': 'Pose de perruque lace front',
  'Full lace wig install': 'Pose de perruque full lace',
  'Sew-in wig install': 'Pose de perruque cousue',
  'Keratin bond hair extension': 'Extensions kératine',
  'Micro or Nano ring hair extension': 'Extensions micro ou nano anneaux',
  'Tape-in hair extension': 'Extensions adhésives (tape-in)',
  'Buzz cut': 'Coupe très courte (buzz cut)',
  'Bob cut': 'Coupe carré',
  'Pixie Cut': 'Coupe pixie',
  'Tappered afro': 'Afro dégradé',
  'Full hair color': 'Coloration complète',
  'Root touch-up': 'Retouche de racines',
  'Hair color correction': 'Correction de couleur',
  'Highlights': 'Coloration de mèches',
  'Classic balayage': 'Balayage classique',
  'Babylights': 'Babylights',
  'Reverse balayage': 'Balayage inversé',
  'Keratin': 'Lissage à la kératine',
  'Protein': 'Lissage aux protéines',
  'Starter locs': 'Racine de locs',
  'Locs roots retouch': 'Retouche des racines de locs',
  'Locs extension': 'Extensions de locs',
  "Kids' twists without extensions": 'Twists pour enfants sans rallonges',
  "Kids' twists with extensions": 'Twists pour enfants avec rallonges',
  "Kids' braids without extensions": 'Tresses pour enfants sans rallonges',
  "Kids' braids with extensions": 'Tresses pour enfants avec rallonges',
  "Kids' cornrows without extensions": 'Nattes / tresses collées pour enfants sans rallonges',
  "Kids' cornrows with extensions": 'Nattes / tresses collées pour enfants avec rallonges',
  'Classic manicure': 'Manucure classique',
  'Gel manicure': 'Manucure au gel',
  'Acrylic nails': 'Ongles acrylique',
  'Dip powder': 'Poudre dip',
  'Extras (French tips, nail art)': 'Extras (French, nail art)',
  'Nail removal': 'Dépose d\'ongles',
  'Classic pedicure': 'Pédicure classique',
  'Gel pedicure': 'Pédicure au gel',
  'Spa pedicure': 'Pédicure spa',
  'Classic lash extensions': 'Extensions de cils classiques',
  'Volume lash extensions': 'Extensions de cils volume',
  'Hybrid lash extensions': 'Extensions de cils hybrides',
  'Mega volume lash extensions': 'Extensions de cils méga volume',
  'Lash lift': 'Rehaussement de cils',
  'Refill touch-up lash extensions': 'Retouche / remplissage des extensions de cils',
  'Bridal makeup': 'Maquillage de mariée',
  'Glam makeup': 'Maquillage glam',
  'Party Makeup': 'Maquillage de soirée',
  'Halloween Makeup': 'Maquillage d\'Halloween',
  'Henna': 'Henna',
  'African Makeup': 'Maquillage africain',
  'Arabic Makeup': 'Maquillage arabe',
  'Indian Makeup': 'Maquillage indien',
  'Eyebrow Waxing': 'Épilation des sourcils à la cire',
  'Eyebrow Threading': 'Épilation des sourcils au fil',
  'Classic Eyebrow Tint': 'Teinture classique des sourcils',
  'Henna Brows': 'Sourcils au henné',
  'Hybrid Tint': 'Teinture hybride des sourcils',
  'Hydrating Facial': 'Soin facial hydratant',
  'Anti-Aging Facial': 'Soin facial anti-âge',
  'Oxygen Facial': 'Soin facial à l\'oxygène',
  'Deep Hydration Facial': 'Soin facial hydratation profonde',
};

// Reverse mapping for search (French to English)
const reverseServiceTranslations: Record<string, string> = {};
Object.entries(serviceTranslations).forEach(([en, fr]) => {
  reverseServiceTranslations[fr.toLowerCase()] = en;
  // Also add normalized versions
  reverseServiceTranslations[fr.toLowerCase().trim()] = en;
});

// Category translations
const categoryTranslations: Record<string, string> = {
  'Hair Styling': 'COIFFURE',
  'hair-styling': 'COIFFURE',
  'Nails Care': 'SOINS DES ONGLES',
  'nails-care': 'SOINS DES ONGLES',
  'Lash Extensions': 'EXTENSIONS DE CILS',
  'lash-extensions': 'EXTENSIONS DE CILS',
  'Makeup': 'MAQUILLAGE',
  'makeup': 'MAQUILLAGE',
  'Brows': 'SOURCILS',
  'brows': 'SOURCILS',
  'Skincare': 'SOINS DE LA PEAU',
  'skincare': 'SOINS DE LA PEAU',
  'Waxing': 'ÉPILATION DU CORPS',
  'waxing': 'ÉPILATION DU CORPS',
  'Other': 'AUTRES',
  'other': 'AUTRES',
};

/**
 * Translates a service name from English to French or returns original if no translation
 */
export function translateServiceName(serviceName: string, language: Language): string {
  if (!serviceName) return serviceName;
  if (language === 'en') return serviceName;
  
  // Try exact match first
  if (serviceTranslations[serviceName]) {
    return serviceTranslations[serviceName];
  }
  
  // Try case-insensitive match
  const normalized = Object.keys(serviceTranslations).find(
    key => key.toLowerCase() === serviceName.toLowerCase()
  );
  if (normalized) {
    return serviceTranslations[normalized];
  }
  
  // Return original if no translation found
  return serviceName;
}

/**
 * Translates a variation name from English to French or returns original if no translation
 */
export function translateVariation(variation: string, language: Language): string {
  return translateServiceName(variation, language);
}

/**
 * Translates a category name from English to French or returns original if no translation
 */
export function translateCategory(category: string, language: Language): string {
  if (!category) return category;
  if (language === 'en') return category;
  
  // Try exact match first
  if (categoryTranslations[category]) {
    return categoryTranslations[category];
  }
  
  // Try case-insensitive match
  const normalized = Object.keys(categoryTranslations).find(
    key => key.toLowerCase() === category.toLowerCase()
  );
  if (normalized) {
    return categoryTranslations[normalized];
  }
  
  // Return original if no translation found
  return category;
}

/**
 * Gets the English service name from a French name (for search/backend queries)
 */
export function getEnglishServiceName(frenchName: string): string {
  if (!frenchName) return frenchName;
  
  const normalized = frenchName.toLowerCase().trim();
  if (reverseServiceTranslations[normalized]) {
    return reverseServiceTranslations[normalized];
  }
  
  // Try partial match (for variations that might include the main service name)
  for (const [fr, en] of Object.entries(reverseServiceTranslations)) {
    if (normalized.includes(fr) || fr.includes(normalized)) {
      return en;
    }
  }
  
  // Return original if no match found (might already be in English)
  return frenchName;
}

/**
 * Translates a full service display name (service name + variation)
 * Handles formats like "Braids - Bob Braids" or just "Braids"
 */
export function translateServiceDisplayName(
  serviceName: string,
  variationName?: string | null,
  language: Language = 'en'
): string {
  if (language === 'en') {
    if (variationName && variationName.trim()) {
      return `${serviceName} - ${variationName}`;
    }
    return serviceName;
  }
  
  // French translation
  const translatedService = translateServiceName(serviceName, language);
  
  if (variationName && variationName.trim()) {
    const translatedVariation = translateVariation(variationName, language);
    return `${translatedService} - ${translatedVariation}`;
  }
  
  return translatedService;
}

/**
 * Checks if a search term matches a French service name and returns the English equivalent
 * Used for backend search queries
 */
export function normalizeSearchTerm(searchTerm: string): string {
  if (!searchTerm) return searchTerm;
  
  const normalized = searchTerm.toLowerCase().trim();
  
  // Check if it's a French term
  if (reverseServiceTranslations[normalized]) {
    return reverseServiceTranslations[normalized];
  }
  
  // Try partial matches
  for (const [fr, en] of Object.entries(reverseServiceTranslations)) {
    if (normalized.includes(fr) || fr.includes(normalized)) {
      return en;
    }
  }
  
  // Return original (might be English or not a service name)
  return searchTerm;
}

