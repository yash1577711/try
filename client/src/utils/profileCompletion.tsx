// src/utils/profileCompletion.tsx

interface ProfileCompletionItem {
  id: string; // <-- ADD THIS ID PROPERTY
  key: string;
  label: string;
  labelKey?: string; // Translation key for the label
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
            id: 'basic-info', // Icon ID
            key: 'profileImage', 
            label: 'Complete Basic Information',
            labelKey: 'dashboard.completeBasicInformation',
            completed: !!(profileData.profileImage && profileData.bio && profileData.location?.address),
            link: '/pro-settings'
        },
        { 
            id: 'services', // Icon ID
            key: 'services', 
            label: 'Add Your Services',
            labelKey: 'dashboard.addYourServices',
            completed: (profileData.serviceCount ?? 0) > 0,
            link: '/my-profile?tab=services'
        },
        { 
            id: 'availability', // Icon ID
            key: 'availability', 
            label: 'Set Working Hours',
            labelKey: 'dashboard.setWorkingHours',
            completed: profileData.workingHours?.some(day => day.isAvailable) || false,
            link: '/pro-settings'
        },
        { 
            id: 'portfolio', // Icon ID
            key: 'gallery', 
            label: 'Upload Profile Picture',
            labelKey: 'dashboard.uploadProfilePicture',
            completed: (profileData.galleryCount ?? 0) > 0,
            link: '/my-profile?tab=gallery'
        },
        {
            id: "payout", // Icon ID
            key: "payout",
            label: "Set Up Payout Accounts",
            labelKey: 'dashboard.setUpPayoutAccounts',
            completed: !!profileData.payoutsEnabled,
            link: "/payments"
        }
    ];

    // NOTE: I've simplified the 'basic-info' check to be more representative.
    // The label is now "Complete Basic Information" which covers photo, bio, and location.

    return items;
};

export const getCompletionStats = (profileData: ProfileDataForCompletion | null): { completed: number; total: number; percentage: number } => {
    if (!profileData) {
        const totalItems = 5; // Updated to match the new number of checks
        return { completed: 0, total: totalItems, percentage: 0 };
    }

    const items = checkProfileCompletion(profileData);
    const completed = items.filter(item => item.completed).length;
    const total = items.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { completed, total, percentage };
};