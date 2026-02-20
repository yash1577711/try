import profileVisitApi from '@/api/profileVisitApi';

/**
 * Records all pending profile visits stored in localStorage
 * This should be called after a user successfully logs in
 */
export const recordPendingProfileVisits = async (): Promise<void> => {
  try {
    const pendingVisits = JSON.parse(localStorage.getItem('pendingProfileVisits') || '[]');
    
    if (pendingVisits.length > 0) {
      // Record all pending visits
      const recordPromises = pendingVisits.map((proId: string) => 
        profileVisitApi.recordVisit(proId).catch(err => {
          console.error('Failed to record pending profile visit:', err);
          // Return null for failed visits so we can filter them out
          return null;
        })
      );
      
      await Promise.all(recordPromises);
      
      // Clear pending visits after recording (even if some failed)
      localStorage.removeItem('pendingProfileVisits');
    }
  } catch (err) {
    console.error('Failed to record pending profile visits:', err);
  }
};

