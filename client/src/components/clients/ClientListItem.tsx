import React from 'react';

// Updated Client interface to match the one from ClientList.tsx
interface Client {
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

interface ClientListItemProps {
    client: Client;
    onInvite: (client: Client) => void;
    onSendReminder: (client: Client) => void;
    onMessageClient?: (client: Client) => void;
    onBookAppointment?: (client: Client) => void;
    activeTab: 'tressmee' | 'needsAttention' | 'contacts';
    isSelected?: boolean;
    onSelect?: (client: Client, selected: boolean) => void;
    showCheckbox?: boolean;
}

const ClientListItem: React.FC<ClientListItemProps> = ({ 
    client, 
    onInvite, 
    onSendReminder, 
    onMessageClient, 
    onBookAppointment, 
    activeTab,
    isSelected = false,
    onSelect,
    showCheckbox = false
}) => {

    const timeSince = (dateString: string): string => {
        if (!dateString) return "No visits";

        const now = new Date();
        const past = new Date(dateString);
        const seconds = Math.floor((now.getTime() - past.getTime()) / 1000);

        // Handle future dates gracefully
        if (seconds < 0) {
            return "Upcoming"; 
        }

        // Handle "Just now"
        if (seconds < 60) {
            return "Just now";
        }
        
        let interval = seconds / 31536000;
        if (interval > 1) {
            const years = Math.floor(interval);
            return `${years} year${years > 1 ? 's' : ''} ago`;
        }
        interval = seconds / 2592000;
        if (interval > 1) {
            const months = Math.floor(interval);
            return `${months} month${months > 1 ? 's' : ''} ago`;
        }
        interval = seconds / 86400;
        if (interval > 1) {
            const days = Math.floor(interval);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        }
        interval = seconds / 3600;
        if (interval > 1) {
            const hours = Math.floor(interval);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        }
        
        const minutes = Math.floor(seconds / 60);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    };

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'CAD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="p-3 sm:p-4 md:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 hover:bg-gray-50 transition-colors">
            {/* Checkbox for selection */}
            {showCheckbox && onSelect && (
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => onSelect(client, e.target.checked)}
                        className="w-4 h-4 text-[#FF63E9] border-gray-300 rounded focus:ring-[#FF63E9]"
                    />
                </div>
            )}
            
            {/* Left: Profile and Info */}
            <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                {/* Profile Picture */}
                <img 
                    src={client.avatar || '/default-avatar.png'} 
                    alt={`${client.firstName} ${client.lastName}`} 
                    className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full object-cover flex-shrink-0" 
                />
                
                {/* Name, Email, and Tag */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-bold text-black text-sm sm:text-base truncate">{client.firstName} {client.lastName}</p>
                        {client.isPlatformUser && (
                            <span 
                                className="text-xs font-semibold px-2 py-0.5 rounded-md text-white flex-shrink-0"
                                style={{ backgroundColor: '#FF63E9' }}
                            >
                                TressMee
                            </span>
                        )}
                    </div>
                    <p className="text-xs sm:text-sm text-black truncate">{client.email}</p>
                </div>
            </div>

            {/* Center: Statistics Boxes (only for TressMee clients) */}
            {client.isPlatformUser ? (
                <div className="flex items-center gap-2 sm:gap-3 mx-0 sm:mx-4 md:mx-6 overflow-x-auto pb-2 sm:pb-0">
                    <div 
                        className="px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg text-center flex-shrink-0"
                        style={{ backgroundColor: '#FFF0FC' }}
                    >
                        <p className="text-xs text-gray-600 mb-0.5 sm:mb-1">Appointments</p>
                        <p className="text-xs sm:text-sm font-semibold text-black">{client.totalAppointments}</p>
                    </div>
                    <div 
                        className="px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg text-center flex-shrink-0"
                        style={{ backgroundColor: '#FFF0FC' }}
                    >
                        <p className="text-xs text-gray-600 mb-0.5 sm:mb-1">Total Service Value</p>
                        <p className="text-xs sm:text-sm font-semibold text-black">
                            {formatCurrency(client.totalServiceAmount || client.totalSpending || 0)}
                        </p>
                    </div>
                    <div 
                        className="px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-lg text-center flex-shrink-0"
                        style={{ backgroundColor: '#FFF0FC' }}
                    >
                        <p className="text-xs text-gray-600 mb-0.5 sm:mb-1">Last Visit</p>
                        <p className="text-xs sm:text-sm font-semibold text-black">{timeSince(client.lastVisit)}</p>
                    </div>
                </div>
            ) : (
                <div className="flex-1 mx-0 sm:mx-4 md:mx-6">
                    <p className="text-xs sm:text-sm text-gray-500 italic">This contact is not on TressMee. Invite them to enable online booking.</p>
                </div>
            )}

            {/* Right: Action Button */}
            <div className="flex-shrink-0 w-full sm:w-auto">
                {activeTab === 'contacts' ? (
                    <button
                        onClick={() => onInvite(client)}
                        className="w-full sm:w-auto px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold text-white hover:opacity-80 transition-opacity"
                        style={{ backgroundColor: '#FF63E9' }}
                    >
                        Invite to TressMee
                    </button>
                ) : activeTab === 'needsAttention' ? (
                    <button
                        onClick={() => onSendReminder(client)}
                        className="w-full sm:w-auto px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold text-white hover:opacity-80 transition-opacity"
                        style={{ backgroundColor: '#FF63E9' }}
                    >
                        Send Reminder
                    </button>
                ) : (
                    <button
                        onClick={() => onMessageClient?.(client)}
                        className="w-full sm:w-auto px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold border hover:opacity-80 transition-opacity"
                        style={{ 
                            borderColor: '#FF63E9',
                            color: '#FF63E9',
                            backgroundColor: '#FFF0FC'
                        }}
                    >
                        Message
                    </button>
                )}
            </div>
        </div>
    );
};

export default ClientListItem;
