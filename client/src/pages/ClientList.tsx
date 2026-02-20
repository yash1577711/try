import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import clientApi from '../api/clientApi';
import ClientListItem from '../components/clients/ClientListItem';
import InviteClientModal from '../components/clients/InviteClientModal';
import SendReminderModal from '../components/clients/SendReminderModal';
import SendPromotionModal from '../components/clients/SendPromotionModal';
import { Search, Plus, Send } from 'lucide-react';
import AddContactModal from '../components/clients/AddClientModal';
import { useLanguage } from '@/contexts/LanguageContext';
import { useProfessionalPlan } from '@/hooks/useProfessionalPlan';
import Loader from '@/components/Loader';

// --- INTERFACE DEFINITION ---
export interface Client {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    avatar: string;
    totalAppointments: number;
    totalSpending: number;
    lastVisit: string; // ISO Date string
    isPlatformUser: boolean;
    // Enhanced payment details
    totalServiceAmount?: number;
    totalTravelFees?: number;
    totalCommission?: number;
    totalPaidByClient?: number;
    totalDeposits?: number;
    totalRemaining?: number;
    pendingPayments?: number;
    paidAppointments?: number;
    completedAppointments?: number;
    lastPaymentStatus?: string;
    lastPaymentMethod?: string;
    professionalEarnings?: number;
    outstandingAmount?: number;
    notes?: string;
}

export default function MyClientsPage() {
    const queryClient = useQueryClient();
    const [, navigate] = useLocation();
    const { t } = useLanguage();
    const { isPro, isLoading: isLoadingPlan } = useProfessionalPlan();
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [clientToInvite, setClientToInvite] = useState<Client | null>(null);
    const [clientToRemind, setClientToRemind] = useState<Client | null>(null);
    const [activeTab, setActiveTab] = useState<'tressmee' | 'needsAttention' | 'contacts'>('tressmee');
    const [selectedClients, setSelectedClients] = useState<Client[]>([]);
    const [isPromotionModalOpen, setIsPromotionModalOpen] = useState(false);

    // Navigation handlers
    const handleMessageClient = (client: Client) => {
        // Navigate to chat with the specific client
        navigate(`/chat?client=${client.id}`);
    };

    const handleBookAppointment = (client: Client) => {
        // Navigate to pro-calendar with the specific client pre-selected
        navigate(`/pro-calendar?client=${client.id}`);
    };

    // Handle client selection for promotions
    const handleClientSelect = (client: Client, selected: boolean) => {
        if (selected) {
            setSelectedClients(prev => [...prev, client]);
        } else {
            setSelectedClients(prev => prev.filter(c => c.id !== client.id));
        }
    };

    // Handle opening promotion modal
    const handleOpenPromotionModal = () => {
        if (!isPro) {
            alert(t('clients.proFeatureRequired') || 'This feature is only available for Pro members. Please upgrade to Pro to send promotions.');
            return;
        }
        setIsPromotionModalOpen(true);
    };

    // Handle closing promotion modal
    const handleClosePromotionModal = () => {
        setIsPromotionModalOpen(false);
        setSelectedClients([]); // Clear selection after closing
    };

    // --- DATA FETCHING with React Query ---
    const { data: clientData, isLoading, error } = useQuery<{ tressmeeClients: Client[], contacts: Client[] }>({
        queryKey: ['clients'],
        queryFn: async () => {
            const response = await clientApi.getClientList();
            return response.data.data;
        },
    });

    // --- MUTATION for adding a new contact ---
    const addContactMutation = useMutation({
        mutationFn: clientApi.addContact,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] }); // Refetch the client list on success
            setIsAddModalOpen(false);
            setActiveTab('contacts'); // Switch to the contacts tab to show the new addition
        },
        onError: (err: any) => {
            alert(err.response?.data?.message || t('clients.failedToAddContact'));
        }
    });

    // --- DERIVED DATA (using useMemo for performance) ---
    const tressMeeClients = useMemo(() => clientData?.tressmeeClients || [], [clientData]);
    const contacts = useMemo(() => clientData?.contacts || [], [clientData]);
    
    const activeClientsCount = useMemo(() => tressMeeClients.filter(c => c.totalAppointments > 1).length, [tressMeeClients]);
    const needsAttentionClients = useMemo(() => tressMeeClients.filter(c => {
        const daysSinceLastVisit = (new Date().getTime() - new Date(c.lastVisit).getTime()) / (1000 * 3600 * 24);
        return daysSinceLastVisit > 90;
    }), [tressMeeClients]);

    const displayedClients = useMemo(() => {
        let list: Client[];
        switch (activeTab) {
            case 'tressmee': list = tressMeeClients; break;
            case 'needsAttention': list = needsAttentionClients; break;
            case 'contacts': list = contacts; break;
            default: list = [];
        }

        if (!searchQuery) return list;
        return list.filter(client =>
            `${client.firstName} ${client.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
            client.email?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, activeTab, tressMeeClients, needsAttentionClients, contacts]);

    // --- Loading and Error States ---
    if (isLoading) {
        return <Loader fullScreen size="lg" text={t('clients.loading') || t('common.loading')} />;
    }
    if (error) {
        return <div className="min-h-screen text-center p-4 sm:p-8 text-sm sm:text-base text-red-500 bg-red-50">{t('clients.failedToLoad')}</div>;
    }

    return (
        <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
            {isAddModalOpen && <AddContactModal onSave={(newContact) => addContactMutation.mutate(newContact)} onClose={() => setIsAddModalOpen(false)} />}
            {clientToInvite && <InviteClientModal client={clientToInvite} onClose={() => setClientToInvite(null)} />}
            {clientToRemind && <SendReminderModal client={clientToRemind} onClose={() => setClientToRemind(null)} />}
            {isPromotionModalOpen && <SendPromotionModal selectedClients={selectedClients} onClose={handleClosePromotionModal} />}

            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-6 sm:mb-8">
                    <p className="text-xs sm:text-sm mb-2" style={{ color: '#FF63E9' }}>
                        {t('clients.manageEngageGrow') || 'Manage, Engage and Grow your client base'}
                    </p>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-black">{t('clients.myClients') || 'My Clients'}</h1>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <div className="bg-white p-4 sm:p-5 rounded-lg border text-center" style={{ borderColor: '#FF63E9' }}>
                        <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2">{t('clients.totalTressMeeClients') || 'Total TressMee Clients'}</p>
                        <p className="text-2xl sm:text-3xl font-bold text-black">{tressMeeClients.length}</p>
                    </div>
                    <div className="bg-white p-4 sm:p-5 rounded-lg border text-center" style={{ borderColor: '#FF63E9' }}>
                        <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2">{t('clients.activeClients') || 'Active Clients'}</p>
                        <p className="text-2xl sm:text-3xl font-bold text-black">{activeClientsCount}</p>
                    </div>
                    <div className="bg-white p-4 sm:p-5 rounded-lg border text-center col-span-2 sm:col-span-1" style={{ borderColor: '#FF63E9' }}>
                        <p className="text-xs sm:text-sm text-gray-600 mb-1 sm:mb-2">{t('clients.needsAttention') || 'Needs Attention'}</p>
                        <p className="text-2xl sm:text-3xl font-bold text-black">{needsAttentionClients.length}</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-200 overflow-x-auto">
                    <div className="flex gap-4 sm:gap-6 min-w-max">
                        <button 
                            onClick={() => setActiveTab('tressmee')} 
                            className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                                activeTab === 'tressmee' 
                                    ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            {t('clients.myTressMeeClients') || 'My TressMee Clients'}
                        </button>
                        <button 
                            onClick={() => setActiveTab('needsAttention')} 
                            className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                                activeTab === 'needsAttention' 
                                    ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            {t('clients.needsAttention') || 'Needs Attention'}
                        </button>
                        <button 
                            onClick={() => setActiveTab('contacts')} 
                            className={`text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                                activeTab === 'contacts' 
                                    ? 'text-[#FF63E9] border-b-2 border-[#FF63E9] pb-2' 
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            {t('clients.myContacts') || 'My Contacts'}
                        </button>
                    </div>
                </div>

                {/* Search and Action Buttons */}
                <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="relative w-full sm:max-w-md">
                        <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder={t('clients.searchByNameOrEmail') || 'Search By Name or Email'} 
                            value={searchQuery} 
                            onChange={(e) => setSearchQuery(e.target.value)} 
                            className="w-full bg-white border border-gray-300 rounded-lg pl-9 sm:pl-11 pr-3 sm:pr-4 py-2 sm:py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FF63E9] focus:border-transparent" 
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
                        <button 
                            onClick={handleOpenPromotionModal}
                            disabled={!isPro || isLoadingPlan}
                            className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg text-white text-xs sm:text-sm font-semibold transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed relative"
                            style={{ backgroundColor: isPro ? '#FF63E9' : '#9CA3AF' }}
                            title={!isPro ? (t('clients.proFeatureRequired') || 'This feature requires a Pro subscription') : ''}
                        >
                            <Send className="w-4 h-4 sm:w-5 sm:h-5"/>
                            {t('clients.sendPromotion') || 'Send Promotion'}
                            {!isPro && (
                                <span className="ml-1 text-xs">🔒</span>
                            )}
                        </button>
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg text-white text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                        style={{ backgroundColor: '#FF63E9' }}
                    >
                        <Plus className="w-4 h-4 sm:w-5 sm:h-5"/>
                        {t('clients.addContact') || 'Add Contact'}
                    </button>
                    </div>
                </div>

                {/* Client List */}
                <div className="bg-white rounded-lg border border-gray-200">
                    {displayedClients.length > 0 ? (
                        <div className="divide-y divide-gray-200">
                            {displayedClients.map(client => (
                                <ClientListItem 
                                    key={client.id} 
                                    client={client} 
                                    onInvite={setClientToInvite} 
                                    onSendReminder={setClientToRemind}
                                    onMessageClient={handleMessageClient}
                                    onBookAppointment={handleBookAppointment}
                                    activeTab={activeTab}
                                    isSelected={selectedClients.some(c => c.id === client.id)}
                                    onSelect={handleClientSelect}
                                    showCheckbox={true}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 sm:py-16 px-4">
                            <h3 className="text-lg sm:text-xl font-medium text-gray-700">{t('clients.noOneHereYet')}</h3>
                            <p className="text-sm sm:text-base text-gray-500 mt-2">{t('clients.emptyClientList')}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
