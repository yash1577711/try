import React, { useState } from 'react';
import { Client } from '../../data/mockClients.ts';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;

interface AddContactModalProps {
    onSave: (newClient: Omit<Client, 'id' | 'totalAppointments' | 'totalSpending' | 'lastVisit' | 'isPlatformUser'>) => void;
    onClose: () => void;
}

const AddContactModal: React.FC<AddContactModalProps> = ({ onSave, onClose }) => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`, // Random avatar for new clients
        notes: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] sm:max-w-md md:max-w-lg transform transition-all animate-in fade-in-0 zoom-in-95 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <div className="p-4 sm:p-6 border-b border-gray-200">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Add New Contact</h2>
                            <button type="button" onClick={onClose} className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100"><X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500" /></button>
                        </div>
                    </div>
                    
                    <div className="p-4 sm:p-6 space-y-3 sm:space-y-4 max-h-[calc(90vh-120px)] overflow-y-auto">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-pink focus:border-brand-pink" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-pink focus:border-brand-pink" />
                            </div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-pink focus:border-brand-pink" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-pink focus:border-brand-pink" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Private Notes</label>
                             <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-pink focus:border-brand-pink" placeholder="e.g., Prefers appointments on weekends..."></textarea>
                        </div>
                    </div>

                    <div className="bg-gray-50 p-3 sm:p-4 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 sm:space-x-3 rounded-b-2xl">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 sm:px-5 rounded-lg hover:bg-gray-300 transition-colors text-sm sm:text-base">Cancel</button>
                        <button type="submit" className="bg-brand-button text-white font-semibold py-2 px-4 sm:px-5 rounded-lg hover:opacity-90 transition-opacity text-sm sm:text-base">Save Contact</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddContactModal;