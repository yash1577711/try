import React, { useState, useMemo } from 'react';
import { Client } from '../../pages/ClientList';
import clientApi from '@/api/clientApi';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const X: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Send: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></Icon>;
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const Plus: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></Icon>;

interface SendPromotionModalProps {
    selectedClients: Client[];
    onClose: () => void;
}

interface ValidationErrors {
    emailType?: string;
    deliveryMethod?: string;
    emailSubject?: string;
    emailContent?: string;
    smsContent?: string;
    recipients?: string;
    emailInput?: string;
    phoneInput?: string;
}

const SendPromotionModal: React.FC<SendPromotionModalProps> = ({ selectedClients, onClose }) => {
    const [emailType, setEmailType] = useState<'marketing' | 'information' | ''>('');
    const [discount, setDiscount] = useState('');
    const [sendEmail, setSendEmail] = useState(true);
    const [sendSMS, setSendSMS] = useState(false);
    const [emailSubject, setEmailSubject] = useState('');
    const [emailContent, setEmailContent] = useState('');
    const [smsContent, setSmsContent] = useState('');
    const [additionalEmails, setAdditionalEmails] = useState<string[]>([]);
    const [additionalPhones, setAdditionalPhones] = useState<string[]>([]);
    const [emailInput, setEmailInput] = useState('');
    const [phoneInput, setPhoneInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [errors, setErrors] = useState<ValidationErrors>({});

    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    // Phone validation regex (supports various formats)
    const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;

    // Format phone number (basic formatting)
    const formatPhone = (phone: string): string => {
        // Remove all non-digit characters except +
        const cleaned = phone.replace(/[^\d+]/g, '');
        // If it doesn't start with +, add it for international format
        if (cleaned.length > 0 && !cleaned.startsWith('+')) {
            // Assume North American format if 10 digits
            if (cleaned.length === 10) {
                return `+1${cleaned}`;
            }
            return `+${cleaned}`;
        }
        return cleaned;
    };

    // Validate and add additional email
    const handleAddEmail = () => {
        const trimmedEmail = emailInput.trim();
        if (!trimmedEmail) {
            setErrors(prev => ({ ...prev, emailInput: 'Please enter an email address' }));
            return;
        }

        // Check if it's a comma-separated list
        const emails = trimmedEmail.split(',').map(e => e.trim()).filter(e => e);
        
        const validEmails: string[] = [];
        const invalidEmails: string[] = [];

        emails.forEach(email => {
            if (emailRegex.test(email)) {
                if (!additionalEmails.includes(email) && !validEmails.includes(email)) {
                    validEmails.push(email);
                }
            } else {
                invalidEmails.push(email);
            }
        });

        if (invalidEmails.length > 0) {
            setErrors(prev => ({ ...prev, emailInput: `Invalid email format: ${invalidEmails.join(', ')}` }));
            return;
        }

        if (validEmails.length > 0) {
            setAdditionalEmails([...additionalEmails, ...validEmails]);
            setEmailInput('');
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors.emailInput;
                return newErrors;
            });
        }
    };

    // Validate and add additional phone
    const handleAddPhone = () => {
        const trimmedPhone = phoneInput.trim();
        if (!trimmedPhone) {
            setErrors(prev => ({ ...prev, phoneInput: 'Please enter a phone number' }));
            return;
        }

        // Check if it's a comma-separated list
        const phones = trimmedPhone.split(',').map(p => p.trim()).filter(p => p);
        
        const validPhones: string[] = [];
        const invalidPhones: string[] = [];

        phones.forEach(phone => {
            if (phoneRegex.test(phone)) {
                const formatted = formatPhone(phone);
                if (!additionalPhones.includes(formatted) && !validPhones.includes(formatted)) {
                    validPhones.push(formatted);
                }
            } else {
                invalidPhones.push(phone);
            }
        });

        if (invalidPhones.length > 0) {
            setErrors(prev => ({ ...prev, phoneInput: `Invalid phone format: ${invalidPhones.join(', ')}` }));
            return;
        }

        if (validPhones.length > 0) {
            setAdditionalPhones([...additionalPhones, ...validPhones]);
            setPhoneInput('');
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors.phoneInput;
                return newErrors;
            });
        }
    };

    // Remove additional email
    const handleRemoveEmail = (emailToRemove: string) => {
        setAdditionalEmails(additionalEmails.filter(email => email !== emailToRemove));
    };

    // Remove additional phone
    const handleRemovePhone = (phoneToRemove: string) => {
        setAdditionalPhones(additionalPhones.filter(phone => phone !== phoneToRemove));
    };

    // Calculate total recipients
    const totalRecipients = useMemo(() => {
        const clientEmails = selectedClients.filter(c => c.email).length;
        const clientPhones = selectedClients.filter(c => c.phone).length;
        return Math.max(clientEmails, clientPhones) + additionalEmails.length + additionalPhones.length;
    }, [selectedClients, additionalEmails.length, additionalPhones.length]);

    // Validate form
    const validateForm = (): boolean => {
        const newErrors: ValidationErrors = {};

        // Only require email type if email is selected
        if (sendEmail && !emailType) {
            newErrors.emailType = 'Please select an email type';
        }

        if (!sendEmail && !sendSMS) {
            newErrors.deliveryMethod = 'Please select at least one delivery method';
        }

        if (sendEmail) {
            if (!emailSubject.trim()) {
                newErrors.emailSubject = 'Email subject is required';
            }
            if (!emailContent.trim()) {
                newErrors.emailContent = 'Email message is required';
            }
        }

        if (sendSMS) {
            if (!smsContent.trim()) {
                newErrors.smsContent = 'SMS message is required';
            }
        }

        // Validate recipients based on selected delivery methods
        if (sendEmail && !sendSMS) {
            // Email only: need email recipients
            const hasEmailRecipients = selectedClients.some(c => c.email) || additionalEmails.length > 0;
            if (!hasEmailRecipients) {
                newErrors.recipients = 'Please select at least one recipient with an email or add an email address';
            }
        } else if (sendSMS && !sendEmail) {
            // SMS only: need phone recipients
            const hasPhoneRecipients = selectedClients.some(c => c.phone) || additionalPhones.length > 0;
            if (!hasPhoneRecipients) {
                newErrors.recipients = 'Please select at least one recipient with a phone number or add a phone number';
            }
        } else {
            // Both email and SMS: need at least one recipient
        const hasRecipients = selectedClients.length > 0 || additionalEmails.length > 0 || additionalPhones.length > 0;
        if (!hasRecipients) {
            newErrors.recipients = 'Please select at least one recipient or add an email/phone number';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsSending(true);
        try {
            const recipientIds = selectedClients.map(client => client.id);
            
            await clientApi.sendPromotion({
                recipientIds,
                additionalEmails,
                additionalPhones,
                emailType,
                discount: discount || undefined,
                emailSubject: sendEmail ? emailSubject : undefined,
                emailContent: sendEmail ? emailContent : undefined,
                smsContent: sendSMS ? smsContent : undefined,
                sendEmail,
                sendSMS
            });

            setShowSuccess(true);
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to send promotional message.');
        } finally {
            setIsSending(false);
        }
    };

    if (showSuccess) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-md transform transition-all my-4" onClick={e => e.stopPropagation()}>
                    <div className="p-4 sm:p-6 text-center">
                        <div className="mb-3 sm:mb-4">
                            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                                <svg className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Success!</h2>
                        <p className="text-sm sm:text-base text-gray-600">Your promotional message has been sent successfully.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto py-4 sm:py-8">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-2xl lg:max-w-3xl max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-4rem)] flex flex-col my-auto" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="flex flex-col h-full min-h-0 flex-1 overflow-hidden">
                    {/* Header */}
                    <div className="p-4 sm:p-6 border-b border-gray-200 flex-shrink-0">
                        <div className="flex justify-between items-center gap-2">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Send Promotional Message</h2>
                            <button type="button" onClick={onClose} className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 transition-colors flex-shrink-0">
                                <X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500" />
                            </button>
                        </div>
                    </div>
                    
                    {/* Content - Scrollable */}
                    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto flex-1 min-h-0 overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
                        {/* Email Type Selection - Only show when Email is selected */}
                        {sendEmail && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                What type of email is this? <span className="text-red-500">*</span>
                            </label>
                            <div className="space-y-2">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="radio"
                                        name="emailType"
                                        value="marketing"
                                        checked={emailType === 'marketing'}
                                        onChange={(e) => {
                                            setEmailType(e.target.value as 'marketing');
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.emailType;
                                                return newErrors;
                                            });
                                        }}
                                        className="mr-2 w-4 h-4 text-[#FF63E9] focus:ring-[#FF63E9]"
                                    />
                                    <span className="text-sm text-gray-700">Marketing / Promotion</span>
                                </label>
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="radio"
                                        name="emailType"
                                        value="information"
                                        checked={emailType === 'information'}
                                        onChange={(e) => {
                                            setEmailType(e.target.value as 'information');
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.emailType;
                                                return newErrors;
                                            });
                                        }}
                                        className="mr-2 w-4 h-4 text-[#FF63E9] focus:ring-[#FF63E9]"
                                    />
                                    <span className="text-sm text-gray-700">Information / General Communication</span>
                                </label>
                            </div>
                            {errors.emailType && (
                                <p className="mt-1 text-xs text-red-600">{errors.emailType}</p>
                            )}
                        </div>
                        )}

                        {/* Discount Field (only for Marketing emails) */}
                        {sendEmail && emailType === 'marketing' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Discount (optional)
                                </label>
                                <input
                                    type="text"
                                    value={discount}
                                    onChange={(e) => setDiscount(e.target.value)}
                                    placeholder="Enter your discount (e.g., 10%, $15, 2-for-1)"
                                    className="mt-1 block w-full px-3 py-2 text-sm sm:text-base border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FF63E9] focus:border-[#FF63E9]"
                                />
                            </div>
                        )}

                        {/* Delivery Method Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Delivery Method <span className="text-red-500">*</span>
                            </label>
                            <div className="space-y-2">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={sendEmail}
                                        onChange={(e) => {
                                            setSendEmail(e.target.checked);
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.deliveryMethod;
                                                return newErrors;
                                            });
                                        }}
                                        className="mr-2 w-4 h-4 text-[#FF63E9] focus:ring-[#FF63E9] rounded"
                                    />
                                    <span className="text-sm text-gray-700">Email</span>
                                </label>
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={sendSMS}
                                        onChange={(e) => {
                                            setSendSMS(e.target.checked);
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.deliveryMethod;
                                                return newErrors;
                                            });
                                        }}
                                        className="mr-2 w-4 h-4 text-[#FF63E9] focus:ring-[#FF63E9] rounded"
                                    />
                                    <span className="text-sm text-gray-700">SMS</span>
                                </label>
                            </div>
                            {errors.deliveryMethod && (
                                <p className="mt-1 text-xs text-red-600">{errors.deliveryMethod}</p>
                            )}
                        </div>

                        {/* Email Fields */}
                        {sendEmail && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email Subject <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={emailSubject}
                                        onChange={(e) => {
                                            setEmailSubject(e.target.value);
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.emailSubject;
                                                return newErrors;
                                            });
                                        }}
                                        placeholder="Special Offer for This Week"
                                        className={`mt-1 block w-full px-3 py-2 text-sm sm:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 ${
                                            errors.emailSubject 
                                                ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                                                : 'border-gray-300 focus:ring-[#FF63E9] focus:border-[#FF63E9]'
                                        }`}
                                    />
                                    {errors.emailSubject && (
                                        <p className="mt-1 text-xs text-red-600">{errors.emailSubject}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email Message <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={emailContent}
                                        onChange={(e) => {
                                            setEmailContent(e.target.value);
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.emailContent;
                                                return newErrors;
                                            });
                                        }}
                                        rows={4}
                                        placeholder="Write your promotional message here..."
                                        className={`mt-1 block w-full px-3 py-2 text-sm sm:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 resize-y ${
                                            errors.emailContent 
                                                ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                                                : 'border-gray-300 focus:ring-[#FF63E9] focus:border-[#FF63E9]'
                                        }`}
                                    />
                                    {errors.emailContent && (
                                        <p className="mt-1 text-xs text-red-600">{errors.emailContent}</p>
                                    )}
                                </div>
                            </>
                        )}

                        {/* SMS Field */}
                        {sendSMS && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    SMS Message <span className="text-red-500">*</span>
                                    {smsContent && (
                                        <span className="ml-2 text-xs text-gray-500">
                                            ({smsContent.length} characters)
                                        </span>
                                    )}
                                </label>
                                <textarea
                                    value={smsContent}
                                    onChange={(e) => {
                                        setSmsContent(e.target.value);
                                        setErrors(prev => {
                                            const newErrors = { ...prev };
                                            delete newErrors.smsContent;
                                            return newErrors;
                                        });
                                    }}
                                    rows={3}
                                    placeholder="Write your SMS message here..."
                                    maxLength={160}
                                    className={`mt-1 block w-full px-3 py-2 text-sm sm:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 resize-y ${
                                        errors.smsContent 
                                            ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                                            : 'border-gray-300 focus:ring-[#FF63E9] focus:border-[#FF63E9]'
                                    }`}
                                />
                                <div className="mt-1 flex justify-between items-center">
                                    <p className="text-xs text-gray-500">
                                        Maximum 160 characters recommended for SMS
                                    </p>
                                    {errors.smsContent && (
                                        <p className="text-xs text-red-600">{errors.smsContent}</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Additional Email Recipients - Only show when Email is selected */}
                        {sendEmail && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Add additional email recipients
                            </label>
                            <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                    type="text"
                                    value={emailInput}
                                    onChange={(e) => {
                                        setEmailInput(e.target.value);
                                        setErrors(prev => {
                                            const newErrors = { ...prev };
                                            delete newErrors.emailInput;
                                            return newErrors;
                                        });
                                    }}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleAddEmail();
                                        }
                                    }}
                                    placeholder="Enter email (comma-separated for multiple)"
                                    className={`flex-1 px-3 py-2 text-sm sm:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 ${
                                        errors.emailInput 
                                            ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                                            : 'border-gray-300 focus:ring-[#FF63E9] focus:border-[#FF63E9]'
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={handleAddEmail}
                                    className="px-3 sm:px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                                    style={{ backgroundColor: '#FFF0FC' }}
                                >
                                    <Plus className="w-4 h-4" />
                                    <span className="hidden sm:inline">Add</span>
                                </button>
                            </div>
                            {errors.emailInput && (
                                <p className="mt-1 text-xs text-red-600">{errors.emailInput}</p>
                            )}
                            {additionalEmails.length > 0 && (
                                <div className="mt-2 space-y-1">
                                    {additionalEmails.map((email, index) => (
                                        <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md">
                                            <span className="text-xs sm:text-sm text-gray-700 truncate flex-1">{email}</span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveEmail(email)}
                                                className="text-red-500 hover:text-red-700 ml-2 flex-shrink-0"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        )}

                        {/* Additional Phone Recipients */}
                        {sendSMS && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Add additional phone numbers for SMS
                                </label>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                        type="tel"
                                        value={phoneInput}
                                        onChange={(e) => {
                                            setPhoneInput(e.target.value);
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.phoneInput;
                                                return newErrors;
                                            });
                                        }}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddPhone();
                                            }
                                        }}
                                        placeholder="Enter phone (e.g., +1234567890 or 123-456-7890)"
                                        className={`flex-1 px-3 py-2 text-sm sm:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 ${
                                            errors.phoneInput 
                                                ? 'border-red-300 focus:ring-red-500 focus:border-red-500' 
                                                : 'border-gray-300 focus:ring-[#FF63E9] focus:border-[#FF63E9]'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddPhone}
                                        className="px-3 sm:px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                                        style={{ backgroundColor: '#FFF0FC' }}
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span className="hidden sm:inline">Add</span>
                                    </button>
                                </div>
                                {errors.phoneInput && (
                                    <p className="mt-1 text-xs text-red-600">{errors.phoneInput}</p>
                                )}
                                {additionalPhones.length > 0 && (
                                    <div className="mt-2 space-y-1">
                                        {additionalPhones.map((phone, index) => (
                                            <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md">
                                                <span className="text-xs sm:text-sm text-gray-700 truncate flex-1">{phone}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemovePhone(phone)}
                                                    className="text-red-500 hover:text-red-700 ml-2 flex-shrink-0"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Recipient Summary */}
                        <div className="p-3 sm:p-4 rounded-lg" style={{ backgroundColor: '#FFF0FC' }}>
                            <h3 className="text-sm font-medium text-gray-700 mb-2">
                                This message will be sent to:
                            </h3>
                            <div className="space-y-1 text-xs sm:text-sm text-gray-600">
                                <p>
                                    <span className="font-semibold">{selectedClients.length}</span> selected client{selectedClients.length !== 1 ? 's' : ''} from your list
                                </p>
                                {selectedClients.length > 0 && (
                                    <ul className="list-disc list-inside ml-2 space-y-0.5">
                                        {selectedClients.slice(0, 3).map(client => (
                                            <li key={client.id} className="truncate">
                                                {client.firstName} {client.lastName} 
                                                {sendEmail && client.email && ` (${client.email})`}
                                                {sendSMS && client.phone && ` (${client.phone})`}
                                            </li>
                                        ))}
                                        {selectedClients.length > 3 && (
                                            <li>...and {selectedClients.length - 3} more</li>
                                        )}
                                    </ul>
                                )}
                                {additionalEmails.length > 0 && (
                                    <>
                                        <p className="mt-2">
                                            <span className="font-semibold">{additionalEmails.length}</span> additional email{additionalEmails.length !== 1 ? 's' : ''}
                                        </p>
                                        <ul className="list-disc list-inside ml-2 space-y-0.5">
                                            {additionalEmails.slice(0, 2).map((email, index) => (
                                                <li key={index} className="truncate">{email}</li>
                                            ))}
                                            {additionalEmails.length > 2 && (
                                                <li>...and {additionalEmails.length - 2} more</li>
                                            )}
                                        </ul>
                                    </>
                                )}
                                {additionalPhones.length > 0 && (
                                    <>
                                        <p className="mt-2">
                                            <span className="font-semibold">{additionalPhones.length}</span> additional phone{additionalPhones.length !== 1 ? 's' : ''}
                                        </p>
                                        <ul className="list-disc list-inside ml-2 space-y-0.5">
                                            {additionalPhones.slice(0, 2).map((phone, index) => (
                                                <li key={index} className="truncate">{phone}</li>
                                            ))}
                                            {additionalPhones.length > 2 && (
                                                <li>...and {additionalPhones.length - 2} more</li>
                                            )}
                                        </ul>
                                    </>
                                )}
                                <p className="mt-2 font-semibold text-gray-900">
                                    Total: {totalRecipients} recipient{totalRecipients !== 1 ? 's' : ''}
                                </p>
                            </div>
                            {errors.recipients && (
                                <p className="mt-2 text-xs text-red-600">{errors.recipients}</p>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-3 sm:p-4 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 border-t border-gray-200 flex-shrink-0" style={{ backgroundColor: '#FFF0FC' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 sm:px-5 rounded-lg hover:bg-gray-300 transition-colors text-sm sm:text-base order-2 sm:order-1"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSending}
                            className="text-white font-semibold py-2 px-4 sm:px-5 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base order-1 sm:order-2"
                            style={{ backgroundColor: '#FF63E9' }}
                        >
                            {isSending ? (
                                <>
                                    <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                                    <span className="hidden sm:inline">Sending...</span>
                                    <span className="sm:hidden">Sending...</span>
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                                    <span className="hidden sm:inline">
                                        Send {sendEmail && sendSMS ? 'Email & SMS' : sendEmail ? 'Email' : 'SMS'}
                                    </span>
                                    <span className="sm:hidden">Send</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SendPromotionModal;
