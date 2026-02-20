import React, { useState } from 'react';
import { Client } from '../../data/mockClients';
import clientApi from '@/api/clientApi'; // Import API

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Send: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></Icon>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;

interface InviteClientModalProps {
    client: Client;
    onClose: () => void;
}

const InviteClientModal: React.FC<InviteClientModalProps> = ({ client, onClose }) => {
    const professionalName = "Jasmine Lee"; // This would come from the logged-in user's data
    const invitationLink = `https://tressmee.com/signup?ref=${professionalName.replace(' ','-')}`;

    const defaultMessage = `Hi ${client.firstName},\n\nI'm using a new platform called TressMee to manage my bookings. It makes scheduling appointments super easy for both of us!\n\nYou can view my services, check my availability, and book your next appointment online, anytime.\n\nJoin me on TressMee for a seamless booking experience!\n\nBest,\n${professionalName}\n\n${invitationLink}`;
    
    const [message, setMessage] = useState(defaultMessage);
    const [isSending, setIsSending] = useState(false);
    

    const handleSendInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSending(true);
        try {
            await clientApi.inviteContact(client.id, message);
            alert(`Invitation sent to ${client.firstName}!`);
            onClose();
        } catch (err) {
            alert("Failed to send invitation.");
        } finally {
            setIsSending(false);
        }
    };
    

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all animate-in fade-in-0 zoom-in-95" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSendInvite}>
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-900">Invite {client.firstName} {client.lastName}</h2>
                            <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X className="w-6 h-6 text-gray-500" /></button>
                        </div>
                         <p className="text-sm text-gray-500 mt-1">Send an email invitation to join you on TressMee.</p>
                    </div>
                    
                    <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">To:</label>
                            <input type="email" value={client.email} readOnly className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Invitation Message</label>
                            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={8} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-pink focus:border-brand-pink"></textarea>
                        </div>
                    </div>

                    <div className="bg-gray-50 p-4 flex justify-end space-x-3 rounded-b-2xl">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold py-2 px-5 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" disabled={isSending} className="bg-brand-button text-white font-semibold py-2 px-5 rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-60">
                            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                            {isSending ? 'Sending...' : 'Send Invitation'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InviteClientModal;