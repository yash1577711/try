interface ProfileCompletionItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  urgent?: boolean;
  link?: string;
}

interface ProfessionalData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  bio?: string;
  address?: string;
  city?: string;
  province?: string;
  services?: any[];
  workingHours?: any;
  profileImage?: string;
  payoutAccount?: boolean;
  portfolioImages?: string[];
  // Additional properties from professional onboarding
  displayName?: string;
  professionalTagline?: string;
  fullAddress?: string;
  professionalBio?: string;
  serviceSpecialties?: string[];
  workPhotos?: string[];
  categories?: string[];
  paymentMethods?: string[];
  providesHomeServices?: boolean;
  travelDistance?: string;
  experienceLevel?: string;
  servicePrices?: Record<string, string>;
  serviceDurations?: Record<string, string>;
}

export function checkProfileCompletion(): ProfileCompletionItem[] {
  // Get professional data from localStorage
  const professionalData: ProfessionalData = JSON.parse(localStorage.getItem('professionalData') || '{}');
  const servicesData = JSON.parse(localStorage.getItem('professionalServices') || '[]');
  const availabilityData = JSON.parse(localStorage.getItem('professionalAvailability') || '{}');
  const payoutData = JSON.parse(localStorage.getItem('payoutAccount') || 'false');
  
  // Check if services exist (either from localStorage or as part of professionalData)
  const hasServices = (servicesData && servicesData.length > 0) || 
                     (professionalData.services && professionalData.services.length > 0) ||
                     (professionalData.serviceSpecialties && Object.keys(professionalData.serviceSpecialties).length > 0);
  
  // Check if basic info is complete
  const hasBasicInfo = !!(professionalData.displayName || professionalData.firstName) && 
                       !!(professionalData.fullAddress || professionalData.city) &&
                       !!(professionalData.professionalBio || professionalData.professionalTagline);
  
  // Check if photos exist
  const hasPhotos = !!(professionalData.workPhotos && professionalData.workPhotos.length > 0) ||
                    !!(professionalData.portfolioImages && professionalData.portfolioImages.length > 0);

  const completionItems: ProfileCompletionItem[] = [
    {
      id: "basic-info",
      title: "Complete Basic Information",
      description: "Add your business name, bio, and location",
      completed: hasBasicInfo,
      urgent: true,
      link: "/professional-profile-form"
    },
    {
      id: "services",
      title: "Add Your Services",
      description: "Add your services and pricing",
      completed: hasServices,
      urgent: true,
      link: "/professional-services"
    },
    {
      id: "availability",
      title: "Set Working Hours",
      description: "Configure your availability schedule",
      completed: availabilityData && Object.keys(availabilityData).length > 0,
      urgent: false,
      link: "/professional-availability"
    },
    {
      id: "portfolio",
      title: "Upload Portfolio Photos",
      description: "Showcase your best work with photos",
      completed: hasPhotos,
      urgent: false,
      link: "/professional-profile-form"
    },
    {
      id: "payout",
      title: "Set up Payout Account",
      description: "Connect your bank account to receive payments",
      completed: !!payoutData,
      urgent: true,
      link: "/payments"
    }
  ];

  return completionItems;
}

export function getCompletionStats(): { completed: number; total: number; percentage: number } {
  const items = checkProfileCompletion();
  const completed = items.filter(item => item.completed).length;
  const total = items.length;
  const percentage = Math.round((completed / total) * 100);
  
  return { completed, total, percentage };
}