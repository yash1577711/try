import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { FaComments } from 'react-icons/fa';
import { useSocket } from '../contexts/SocketContext';
import chatApi from '../api/chatApi';
import { useToast } from '../contexts/ToastContext';
import { useLocation } from 'wouter';
import { useSelector } from 'react-redux';
import AuthModal from './AuthModal';
import { useLanguage } from '../contexts/LanguageContext';

interface ChatButtonProps {
  recipientId: string;
  recipientName: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export default function ChatButton({ 
  recipientId, 
  recipientName, 
  className = '', 
  variant = 'primary',
  size = 'md'
}: ChatButtonProps) {
  const [isStarting, setIsStarting] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { socket, isConnected } = useSocket();
  const { addToast } = useToast();
  const [, navigate] = useLocation();
  const { isAuthenticated } = useSelector((state: any) => state.auth);
  const { t } = useLanguage();

  // Handle post-login chat start
  useEffect(() => {
    if (isAuthenticated && !authModalOpen) {
      // Check if there's a pending message action
      const pendingMessage = localStorage.getItem('pendingMessageRecipientId');
      if (pendingMessage === recipientId) {
        localStorage.removeItem('pendingMessageRecipientId');
        // Small delay to ensure auth state is fully updated
        setTimeout(() => {
          startChatConversation();
        }, 500);
      }
    }
  }, [isAuthenticated, recipientId, authModalOpen]);

  const startChatConversation = async () => {
    // Only check connection for authenticated users
    if (!isConnected) {
      addToast({
        type: 'error',
        title: 'Connection Error',
        message: 'Please check your internet connection and try again.'
      });
      return;
    }

    setIsStarting(true);
    try {
      const response = await chatApi.startConversation(recipientId);
      const conversation = response.data.data;
      
      // Navigate to chat page with the conversation ID
      navigate(`/chat`);
      
      addToast({
        type: 'success',
        title: 'Chat Started',
        message: `You can now chat with ${recipientName}`
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to start chat. Please try again.'
      });
    } finally {
      setIsStarting(false);
    }
  };

  const handleStartChat = async () => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      // Store pending message action
      localStorage.setItem('pendingMessageRecipientId', recipientId);
      setAuthModalOpen(true);
      return;
    }

    await startChatConversation();
  };

  const handleAuthSuccess = () => {
    // The useEffect will handle starting the chat after auth
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-purple-600 text-white hover:bg-purple-700';
      case 'secondary':
        return 'bg-gray-600 text-white hover:bg-gray-700';
      case 'outline':
        return 'border border-purple-600 text-purple-600 hover:bg-purple-50';
      default:
        return 'bg-purple-600 text-white hover:bg-purple-700';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1.5 text-sm';
      case 'md':
        return 'px-4 py-2 text-sm';
      case 'lg':
        return 'px-6 py-3 text-base';
      default:
        return 'px-4 py-2 text-sm';
    }
  };

  return (
    <>
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          localStorage.removeItem('pendingMessageRecipientId');
        }}
        onSuccess={handleAuthSuccess}
        returnUrl={window.location.href}
        action="message"
        professionalId={recipientId}
      />
      <button
        onClick={handleStartChat}
        disabled={isStarting}
        className={`
          inline-flex items-center justify-center space-x-2 rounded-lg font-medium transition-colors
          disabled:opacity-50 disabled:cursor-not-allowed
          ${getVariantClasses()}
          ${getSizeClasses()}
          ${className}
        `}
      >
        {isStarting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <FaComments className="w-4 h-4" />
        )}
        <span>
          {isStarting ? t('common.starting') : t('common.message')}
        </span>
      </button>
    </>
  );
}
