import apiClient from './apiClient.js';

const chatApi = {
    // Get all conversations for the current user
    getConversations: () => apiClient.get('/messages/conversations'),

    // Get messages in a specific conversation
    getMessages: (conversationId) => apiClient.get(`/messages/conversations/${conversationId}`),

    // Send a new message
    sendMessage: (data) => apiClient.post('/messages', data),

    // Start a conversation with a specific user
    startConversation: (recipientId) => apiClient.post('/messages/conversations/start', { recipientId }),

    // Mark messages as read in a conversation
    markAsRead: (conversationId) => apiClient.put(`/messages/conversations/${conversationId}/read`),

    // Get unread message count
    getUnreadCount: () => apiClient.get('/messages/unread-count'),

    // Get presigned URL for file upload
    getPresignedUploadUrl: (data) => apiClient.post('/messages/presigned-upload-url', data),

    // Send message with attachment
    sendMessageWithAttachment: (data) => apiClient.post('/messages/with-attachment', data)
};

export default chatApi;
