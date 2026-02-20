import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, Send, MoreVertical, ArrowLeft, User, AlertCircle, MessageCircle, Check, CheckCheck, Paperclip, Image, File, X, Play, Pause } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useSocket } from '../contexts/SocketContext';
// @ts-ignore
import chatApi from '../api/chatApi';
import { useToast } from '../contexts/ToastContext';
import Loader from '../components/Loader';
import { useLanguage } from '../contexts/LanguageContext';
import { formatTimeInTimezone, formatDateInTimezone, getBrowserTimezone } from '../utils/timeUtils';
import { colors } from '@/lib/colors';

// WhatsApp-style message status component
const MessageStatus = ({ status, readBy = [], recipientId }: { status: "sent" | "delivered" | "read", readBy?: string[], recipientId?: string }) => {
  if (readBy && readBy.length > 0 && recipientId && readBy.includes(recipientId)) {
    return <CheckCheck className="w-3 h-3 text-blue-500" />;
  }
  
  switch (status) {
    case "sent":
      return <Check className="w-3 h-3 text-gray-400" />;
    case "delivered":
      return <CheckCheck className="w-3 h-3 text-gray-400" />;
    case "read":
      return <CheckCheck className="w-3 h-3 text-blue-500" />;
    default:
      return <Check className="w-3 h-3 text-gray-400" />;
  }
};

// Online status component
const OnlineStatus = ({ isOnline }: { isOnline: boolean }) => {
  const { t } = useLanguage();
  return (
    <div className="flex items-center space-x-1">
      <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
      <span className="text-xs text-gray-500">{isOnline ? t('chat.online') : t('chat.offline')}</span>
    </div>
  );
};

export default function ModernChatPage() {
  const { t } = useLanguage();
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeConversationMessages, setActiveConversationMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [messageUpdateTrigger, setMessageUpdateTrigger] = useState(0);
  const [lastSocketEventTime, setLastSocketEventTime] = useState<number>(Date.now());
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{[key: string]: number}>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { socket, isConnected } = useSocket();
  const { user, isAuthenticated } = useSelector((state: any) => state.auth);
  const { addToast } = useToast();

  // Load conversations on mount
  useEffect(() => {
    if (isAuthenticated && user?._id) {
      loadConversations();
    }
  }, [isAuthenticated, user]);

  // Auto-select first conversation when conversations are loaded (desktop only)
  useEffect(() => {
    if (conversations.length > 0 && !activeConversationId) {
      // Only auto-select on desktop (md and above)
      const isDesktop = window.innerWidth >= 768;
      if (isDesktop) {
        setActiveConversationId(conversations[0]._id);
      }
    }
  }, [conversations, activeConversationId]);

  // Set up socket listeners
  useEffect(() => {
    if (socket && isConnected) {
      // Listen for new messages
      const handleNewMessageEvent = (message: any) => {
        setLastSocketEventTime(Date.now());
        handleNewMessage(message);
      };

      socket.on('newMessage', handleNewMessageEvent);

      // Listen for message read receipts
      socket.on('messageRead', (data: any) => {
        setLastSocketEventTime(Date.now());
        handleMessageRead(data);
      });

      // Listen for message delivery status
      socket.on('messageDelivered', (data: any) => {
        setLastSocketEventTime(Date.now());
        handleMessageDelivered(data);
      });

      // Listen for user online status
      socket.on('userOnline', (data: any) => {
        setLastSocketEventTime(Date.now());
        setOnlineUsers(prev => new Set(Array.from(prev).concat(data.userId)));
      });

      // Listen for user offline status
      socket.on('userOffline', (data: any) => {
        setLastSocketEventTime(Date.now());
        setOnlineUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(data.userId);
          return newSet;
        });
      });

      // Listen for online users list
      socket.on('onlineUsers', (data: any) => {
        setLastSocketEventTime(Date.now());
        setOnlineUsers(new Set(data.userIds || []));
      });

      // Request online users list
      socket.emit('getOnlineUsers');
      
      // Emit user online event
      socket.emit('userOnline', { userId: user._id });

      return () => {
        socket.off('newMessage', handleNewMessageEvent);
        socket.off('messageRead');
        socket.off('messageDelivered');
        socket.off('userOnline');
        socket.off('userOffline');
        socket.off('onlineUsers');
      };
    }
  }, [socket, isConnected, user, activeConversationId]);

  // Load messages when active conversation changes
  useEffect(() => {
    if (activeConversationId) {
      loadMessages(activeConversationId);
      markMessagesAsRead(activeConversationId);
    }
  }, [activeConversationId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversationMessages]);

  // Force re-render when messages change
  useEffect(() => {
    // Messages changed, trigger re-render
  }, [activeConversationMessages]);

  // Fallback: Reload messages periodically if socket is not working
  useEffect(() => {
    if (activeConversationId && socket && isConnected) {
      const interval = setInterval(() => {
        const timeSinceLastEvent = Date.now() - lastSocketEventTime;
        
        // Only refresh if we haven't received any socket events in the last 2 minutes
        if (timeSinceLastEvent > 120000) {
          loadMessages(activeConversationId);
        }
      }, 60000); // Check every 60 seconds

      return () => clearInterval(interval);
    }
  }, [activeConversationId, socket, isConnected, lastSocketEventTime]);

  // Removed auto-refresh mechanism to prevent infinite loop
  // The periodic refresh every 30 seconds should be sufficient

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const response = await chatApi.getConversations();
      setConversations(response.data.data || []);
      
      // Auto-select first conversation on desktop
      // Use requestAnimationFrame to avoid forced reflow
      if (response.data.data && response.data.data.length > 0) {
        requestAnimationFrame(() => {
          if (window.innerWidth >= 768) {
            setActiveConversationId(response.data.data[0]._id);
          }
        });
      }
    } catch (err) {
      setError('Failed to load conversations');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      setIsLoadingMessages(true);
      const response = await chatApi.getMessages(conversationId);
      setActiveConversationMessages(response.data.data || []);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to load messages. Please try again.'
      });
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const markMessagesAsRead = async (conversationId: string) => {
    try {
      await chatApi.markAsRead(conversationId);
    } catch (err) {
    }
  };

  const handleNewMessage = (message: any) => {
    // Check if this message is for the current active conversation
    const isForActiveConversation = message.conversationId === activeConversationId;
    
    // Always update conversations list first
    setConversations(prev => {
      const updatedConversations = prev.map(conv => {
        if (conv._id === message.conversationId) {
          return {
            ...conv,
            lastMessage: message,
            updatedAt: message.createdAt
          };
        }
        return conv;
      });
      
      // Move the updated conversation to the top
      const updatedConv = updatedConversations.find(conv => conv._id === message.conversationId);
      const otherConvs = updatedConversations.filter(conv => conv._id !== message.conversationId);
      return updatedConv ? [updatedConv, ...otherConvs] : updatedConversations;
    });
    
    if (isForActiveConversation) {
      setActiveConversationMessages(prev => {
        // Check if message already exists
        const exists = prev.some(msg => msg._id === message._id);
        
        if (exists) {
          return prev;
        }
        
        // Add new message
        const newMessages = [...prev, message];
        
        // Trigger re-render
        setMessageUpdateTrigger(prev => prev + 1);
        
        return newMessages;
      });
    } else {
      // If no active conversation is selected, auto-select this conversation
      if (!activeConversationId && message.conversationId) {
        setActiveConversationId(message.conversationId);
      }
    }
  };

  const handleMessageRead = (data: any) => {
    if (data.conversationId === activeConversationId) {
      setActiveConversationMessages(prev => 
        prev.map(msg => 
          msg._id === data.messageId 
            ? { ...msg, status: 'read', readBy: [...(msg.readBy || []), data.userId] }
            : msg
        )
      );
    }
  };

  const handleMessageDelivered = (data: any) => {
    if (data.conversationId === activeConversationId) {
      setActiveConversationMessages(prev => 
        prev.map(msg => 
          msg._id === data.messageId 
            ? { ...msg, status: 'delivered' }
            : msg
        )
      );
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversationId || isSending) return;

    const messageText = newMessage.trim();
    const recipientId = getActiveConversation()?.otherParticipant?._id;
    
    setNewMessage('');
    setIsSending(true);

    // Create optimistic message
    const optimisticMessage = {
      _id: `temp_${Date.now()}`,
      content: messageText,
      sender: user._id,
      conversationId: activeConversationId,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
      status: 'sent'
    };

    // Add optimistic message immediately
    setActiveConversationMessages(prev => [...prev, optimisticMessage]);

    try {
      const response = await chatApi.sendMessage({
        recipientId: recipientId,
        content: messageText
      });
      
      // Remove optimistic message - the real message will come via socket event
      setTimeout(() => {
        setActiveConversationMessages(prev => 
          prev.filter(msg => msg._id !== optimisticMessage._id)
        );
      }, 100);
      
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to send message. Please try again.'
      });
      
      // Remove optimistic message on error
      setActiveConversationMessages(prev => 
        prev.filter(msg => msg._id !== optimisticMessage._id)
      );
      setNewMessage(messageText);
    } finally {
      setIsSending(false);
    }
  };

  const getActiveConversation = () => {
    return conversations.find(c => c._id === activeConversationId);
  };

  // File handling functions
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const maxFiles = 5;
    const maxSize = 10 * 1024 * 1024; // 10MB

    // Validate files
    const validFiles = files.filter(file => {
      if (file.size > maxSize) {
        addToast({
          type: 'error',
          title: 'File too large',
          message: `${file.name} is larger than 10MB`
        });
        return false;
      }
      return true;
    });

    if (selectedFiles.length + validFiles.length > maxFiles) {
      addToast({
        type: 'error',
        title: 'Too many files',
        message: `You can only select up to ${maxFiles} files`
      });
      return;
    }

    setSelectedFiles(prev => [...prev, ...validFiles]);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return <Image className="w-4 h-4" />;
    if (file.type.startsWith('video/')) return <Play className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const uploadFileToR2 = async (file: File): Promise<string> => {
    try {
      // Get presigned URL
      const response = await chatApi.getPresignedUploadUrl({
        fileName: file.name,
        mimeType: file.type,
        size: file.size
      });

      const { uploadUrl, publicUrl } = response.data.data;

      // Upload file to R2
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Upload failed');
      }

      return publicUrl;
    } catch (error) {
      throw error;
    }
  };

  const handleSendMessageWithAttachments = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;

    const recipientId = getActiveConversation()?.otherParticipant?._id;
    if (!recipientId) return;

    setIsUploading(true);
    setUploadProgress({});

    try {
      const attachments = [];
      
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));
        
        try {
          const url = await uploadFileToR2(file);
          
          // Determine attachment type
          let type = 'document';
          if (file.type.startsWith('image/')) type = 'image';
          else if (file.type.startsWith('video/')) type = 'video';
          else if (file.type.startsWith('audio/')) type = 'audio';

          attachments.push({
            type,
            url,
            filename: file.name,
            size: file.size,
            mimeType: file.type
          });

          setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));
        } catch (error) {
          addToast({
            type: 'error',
            title: 'Upload failed',
            message: `Failed to upload ${file.name}`
          });
        }
      }

      if (attachments.length > 0) {
        // Send message with attachments
        await chatApi.sendMessageWithAttachment({
          recipientId,
          content: newMessage.trim() || '',
          attachments
        });

        setNewMessage('');
        setSelectedFiles([]);
        setUploadProgress({});
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to send message with attachments'
      });
    } finally {
      setIsUploading(false);
    }
  };

  const filteredConversations = conversations.filter(conv => 
    conv.otherParticipant?.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.otherParticipant?.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessage?.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Authentication Required</h2>
          <p className="text-gray-600 mb-4">Please log in to access your messages.</p>
          <Link href="/login" className="text-purple-600 hover:text-purple-700 font-medium">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <Loader fullScreen size="lg" text={t('chat.loadingConversations') || 'Loading conversations...'} />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={loadConversations}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-white" style={{ backgroundColor: '#FFFFFF' }}>
      {/* Sidebar - Hidden on mobile when conversation is active */}
      <div className={`w-full md:w-1/3 lg:w-1/4 p-4 ${activeConversationId ? 'hidden md:block' : 'block'}`}>
        <div className="bg-white flex flex-col rounded-lg overflow-hidden" style={{ border: `1px solid ${colors.pink}`, height: 'calc(100vh - 2rem)' }}>
          {/* Header */}
          <div className="p-4 pb-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
              </div>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search Conversations"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto p-4">
          {filteredConversations.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <MessageCircle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No conversations yet</p>
              <p className="text-xs text-gray-400 mt-1">Start a conversation by messaging a professional</p>
            </div>
          ) : (
            filteredConversations.map((conversation) => {
              const otherParticipant = conversation.otherParticipant;
              const isOnline = onlineUsers.has(otherParticipant?._id);
              
              return (
                <div
                  key={conversation._id}
                  onClick={() => setActiveConversationId(conversation._id)}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${
                    activeConversationId === conversation._id 
                      ? 'bg-[rgba(255,99,233,0.2)]' 
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <img
                        src={otherParticipant?.avatar || `https://ui-avatars.com/api/?name=${otherParticipant?.firstName}+${otherParticipant?.lastName}&background=purple&color=white`}
                        alt={otherParticipant?.firstName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-sm font-bold text-gray-900 truncate">
                          {otherParticipant?.firstName} {otherParticipant?.lastName}
                        </h3>
                        <span className="text-xs text-gray-500 ml-2">
                          {new Date(conversation.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        {conversation.lastMessage?.content || 'No messages yet'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          </div>
        </div>
      </div>

      {/* Chat Area - Hidden on mobile when no conversation is active */}
      <div className={`flex-1 p-4 ${activeConversationId ? 'block' : 'hidden md:block'}`}>
        <div className="bg-white flex flex-col rounded-lg overflow-hidden" style={{ border: `1px solid ${colors.pink}`, height: 'calc(100vh - 2rem)' }}>
          {activeConversationId ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-gray-200 p-4 flex-shrink-0">
              <div className="flex items-center">
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setActiveConversationId(null)}
                    className="md:hidden p-1 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <img
                    src={getActiveConversation()?.otherParticipant?.avatar || `https://ui-avatars.com/api/?name=${getActiveConversation()?.otherParticipant?.firstName}+${getActiveConversation()?.otherParticipant?.lastName}&background=purple&color=white`}
                    alt={getActiveConversation()?.otherParticipant?.firstName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {getActiveConversation()?.otherParticipant?.firstName} {getActiveConversation()?.otherParticipant?.lastName}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {onlineUsers.has(getActiveConversation()?.otherParticipant?._id) ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-white min-h-0" key={`messages-${activeConversationId}-${activeConversationMessages.length}-${messageUpdateTrigger}`}>
              {isLoadingMessages ? (
                <div className="flex justify-center">
                  <Loader size="sm" showText={false} />
                </div>
              ) : activeConversationMessages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-gray-500">
                    <MessageCircle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">{t('chat.noMessagesYet')}</p>
                    <p className="text-xs text-gray-400">{t('chat.startConversation')}</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {activeConversationMessages.map((message, index) => {
                      const isOwnMessage = message.sender === user._id || message.sender?._id === user._id;
                      const messageDate = new Date(message.createdAt);
                      const prevMessageDate = index > 0 ? new Date(activeConversationMessages[index - 1].createdAt) : null;
                      
                      // Check if we need to show a date separator
                      const showDateSeparator = !prevMessageDate || 
                        messageDate.toDateString() !== prevMessageDate.toDateString();
                      
                      // Format date for separator
                      const formatDateSeparator = (date: Date) => {
                        const today = new Date();
                        const yesterday = new Date(today);
                        yesterday.setDate(yesterday.getDate() - 1);
                        const browserTimezone = getBrowserTimezone();
                        
                        if (date.toDateString() === today.toDateString()) {
                          return `Today, ${formatDateInTimezone(date, browserTimezone, { month: 'long', day: 'numeric', year: 'numeric' })}`;
                        } else if (date.toDateString() === yesterday.toDateString()) {
                          return `Yesterday, ${formatDateInTimezone(date, browserTimezone, { month: 'long', day: 'numeric', year: 'numeric' })}`;
                        } else {
                          return formatDateInTimezone(date, browserTimezone, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
                        }
                      };
                      
                      return (
                        <React.Fragment key={`${message._id}-${index}`}>
                          {showDateSeparator && (
                            <div className="flex justify-center my-4">
                              <span className="text-xs text-gray-500">
                                {formatDateSeparator(messageDate)}
                              </span>
                            </div>
                          )}
                          <div
                            className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                isOwnMessage
                                  ? 'bg-[rgba(255,99,233,0.2)] text-gray-900'
                                  : 'bg-gray-200 text-gray-900'
                              } ${message.isOptimistic ? 'opacity-70' : ''}`}
                            >
                              {/* Message content */}
                              {message.content && (
                                <p className="text-sm">{message.content}</p>
                              )}
                              
                              {/* Attachments */}
                              {message.attachments && message.attachments.length > 0 && (
                                <div className="mt-2 space-y-2">
                                  {message.attachments.map((attachment: any, attIndex: number) => (
                                    <div key={attIndex} className="max-w-xs">
                                      {attachment.type === 'image' ? (
                                        <img
                                          src={attachment.url}
                                          alt={attachment.filename}
                                          className="rounded-lg max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                                          onClick={() => window.open(attachment.url, '_blank')}
                                        />
                                      ) : attachment.type === 'video' ? (
                                        <video
                                          src={attachment.url}
                                          controls
                                          className="rounded-lg max-w-full h-auto"
                                          preload="metadata"
                                        />
                                      ) : (
                                        <div className="flex items-center space-x-2 p-2 bg-gray-100 rounded-lg">
                                          {getFileIcon({ type: attachment.mimeType } as File)}
                                          <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium truncate">{attachment.filename}</p>
                                            <p className="text-xs text-gray-500">{formatFileSize(attachment.size)}</p>
                                          </div>
                                          <a
                                            href={attachment.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-500 hover:text-blue-700"
                                          >
                                            <File className="w-4 h-4" />
                                          </a>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                              
                              <div className={`flex items-center justify-end mt-1 ${
                                isOwnMessage ? 'text-gray-600' : 'text-gray-500'
                              }`}>
                                <span className="text-xs">
                                  {formatTimeInTimezone(message.createdAt, getBrowserTimezone(), { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {isOwnMessage && (
                                  <MessageStatus 
                                    status={message.status || 'sent'} 
                                    readBy={message.readBy || []}
                                    recipientId={getActiveConversation()?.otherParticipant?._id}
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Selected Files Preview */}
            {selectedFiles.length > 0 && (
              <div className="p-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Selected Files ({selectedFiles.length})</span>
                  <button
                    onClick={() => setSelectedFiles([])}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 bg-white rounded-lg border">
                      {getFileIcon(file)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
              <form onSubmit={selectedFiles.length > 0 ? handleSendMessageWithAttachments : handleSendMessage} className="flex items-center space-x-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  disabled={isUploading}
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  disabled={isSending || isUploading}
                />
                <button
                  type="submit"
                  disabled={(!newMessage.trim() && selectedFiles.length === 0) || isSending || isUploading}
                  className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSending || isUploading ? (
                    <Loader size="sm" showText={false} />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </form>
              </div>
            </>
          ) : (
            <div className="hidden md:flex flex-1 items-center justify-center">
              <div className="text-center text-gray-500">
                <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold mb-2">Select a conversation</h3>
                <p className="text-sm">Choose a conversation from the sidebar to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}