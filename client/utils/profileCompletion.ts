// src/utils/profileCompletion.ts

interface ProfileCompletionItem {
  key: string;
  label: string;
  completed: boolean;
  link: string;
}

interface ProfileDataForCompletion {
  profileImage?: string;
  bio?: string;
  location?: {
    address?: string;
    city?: string;
  };
  serviceCount?: number; 
  galleryCount?: number;
  workingHours?: { isAvailable: boolean }[];
  payoutsEnabled?: boolean;
}

export const checkProfileCompletion = (profileData: ProfileDataForCompletion | null): ProfileCompletionItem[] => {
    if (!profileData) {
        return [];
    }

    const items: ProfileCompletionItem[] = [
        { 
            key: 'profileImage', 
            label: 'Add a profile photo', 
            completed: !!profileData.profileImage,
            link: '/pro-settings'
        },
        { 
            key: 'bio', 
            label: 'Write your professional bio', 
            completed: !!(profileData.bio && profileData.bio.length > 20),
            link: '/pro-settings'
        },
        { 
            key: 'location', 
            label: 'Set your business location', 
            completed: !!(profileData.location?.address && profileData.location?.city),
            link: '/pro-settings'
        },
        { 
            key: 'services', 
            label: 'Add your services', 
            completed: (profileData.serviceCount ?? 0) > 0,
            link: '/my-profile?tab=services'
        },
        { 
            key: 'availability', 
            label: 'Set your working hours', 
            completed: profileData.workingHours?.some(day => day.isAvailable) || false,
            link: '/pro-settings'
        },
        { 
            key: 'gallery', 
            label: 'Upload photos to your gallery', 
            completed: (profileData.galleryCount ?? 0) > 0,
            link: '/my-profile?tab=gallery'
        },
        {
            key: "payout",
            label: "Set up payout account",
            completed: !!profileData.payoutsEnabled,
            link: "/pro-settings"
        }
    ];

    return items;
};

export const getCompletionStats = (profileData: ProfileDataForCompletion | null): { completed: number; total: number; percentage: number } => {
    if (!profileData) {
        const totalItems = 7;
        return { completed: 0, total: totalItems, percentage: 0 };
    }

    const items = checkProfileCompletion(profileData);
    const completed = items.filter(item => item.completed).length;
    const total = items.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { completed, total, percentage };
};