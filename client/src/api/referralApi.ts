import apiClient from './apiClient';

export interface ReferralLink {
  referralCode: string;
  referralLink: string;
  referralCount: number;
  maxReferrals: number;
  walletBalance: number;
}

export interface ReferralHistoryItem {
  id: string;
  friendName: string | null;
  friendEmail: string;
  date: string;
  status: string;
  credit: string;
}

export interface ReferralHistory {
  referrals: ReferralHistoryItem[];
}

export interface InviteeRewardHistory {
  id: string;
  rewardAmount: number;
  rewardApplied: boolean;
  referrerName: string;
  referrerId?: string;
  status: 'Used' | 'Pending';
  dateApplied: string | null;
  bookingDate: string | null;
  bookingAmount: number;
  referralCode: string;
  createdAt: string;
}

export interface ReferrerInfo {
  referrerName: string;
  referralCode: string;
}

const referralApi = {
  getMyReferralLink: async (): Promise<ReferralLink> => {
    const response = await apiClient.get('/referrals/my-referral-link');
    return response.data.data;
  },

  getReferralHistory: async (): Promise<ReferralHistory> => {
    const response = await apiClient.get('/referrals/history');
    return response.data.data;
  },

  getReferrerInfo: async (code: string): Promise<ReferrerInfo> => {
    const response = await apiClient.get(`/referrals/invite/${code}`);
    return response.data.data;
  },

  getWalletBalance: async (): Promise<number> => {
    const response = await apiClient.get('/referrals/wallet-balance');
    return response.data.data.walletBalance;
  },

  checkReferralDiscount: async (bookingTotal: number, paymentMethod: string): Promise<{ eligible: boolean; discountAmount: number; referrerName: string | null }> => {
    const response = await apiClient.get('/referrals/check-discount', {
      params: { bookingTotal, paymentMethod }
    });
    return response.data.data;
  },

  getInviteeRewardHistory: async (): Promise<InviteeRewardHistory | null> => {
    const response = await apiClient.get('/referrals/invitee-reward-history');
    return response.data.data.rewardHistory;
  }
};

export default referralApi;

