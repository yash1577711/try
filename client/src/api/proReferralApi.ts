import apiClient from './apiClient';

export interface ProReferralLink {
  referralCode: string;
  referralLink: string;
}

export interface ProReferralHistoryItem {
  id: string;
  invitedProName: string | null;
  invitedProEmail: string;
  date: string;
  status: string;
  rewards: string;
}

export interface ProReferralHistory {
  referrals: ProReferralHistoryItem[];
}

export interface ProReferrerInfo {
  referrerName: string;
  referralCode: string;
}

const proReferralApi = {
  getMyProReferralLink: async (): Promise<ProReferralLink> => {
    const response = await apiClient.get('/pro-referrals/my-referral-link');
    return response.data.data;
  },

  getProReferralHistory: async (): Promise<ProReferralHistory> => {
    const response = await apiClient.get('/pro-referrals/history');
    return response.data.data;
  },

  getProReferrerInfo: async (code: string): Promise<ProReferrerInfo> => {
    const response = await apiClient.get(`/pro-referrals/invite/${code}`);
    return response.data.data;
  }
};

export default proReferralApi;

