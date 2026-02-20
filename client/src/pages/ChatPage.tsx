
import React, { useState, useEffect, useRef } from 'react';

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Search: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg></Icon>;
const Send: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></Icon>;
const ArrowLeft: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></Icon>;
const MessageCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg></Icon>;

// WhatsApp-style message status component
const MessageStatus = ({ status }: { status: "sent" | "delivered" | "read" }) => {
  const getStatusIcon = () => {
    switch (status) {
      case "sent":
        return <Icon className="w-3 h-3 text-gray-400"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg></Icon>;
      case "delivered":
        return <Icon className="w-3 h-3 text-gray-400"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9,11 12,14 22,4"/><path d="m21,12-9,9-4-4"/></svg></Icon>;
      case "read":
        return <Icon className="w-3 h-3 text-blue-500"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9,11 12,14 22,4"/><path d="m21,12-9,9-4-4"/></svg></Icon>;
      default:
        return <Icon className="w-3 h-3 text-gray-400"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20,6 9,17 4,12"/></svg></Icon>;
    }
  };

  return (
    <div className="flex items-center ml-1">
      {getStatusIcon()}
    </div>
  );
};

// --- MOCK DATA ---
const mockConversations = [
  {
    id: 'conv1',
    participant: {
      name: 'Paule B.',
      avatar: 'https://images.unsplash.com/photo-1555952517-2e8e729e0b44?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
    },
    lastMessage: 'That sounds perfect! What should I do to prepare?',
    timestamp: '10:33 AM',
    unreadCount: 0,
    messages: [
      { id: 'msg1', text: "Hi! I'm interested in booking your Balayage service.", sender: 'me', timestamp: '10:30 AM', status: 'read' },
      { id: 'msg2', text: "Hello! Thanks for reaching out. Yes, I have an opening at 2 PM next Saturday.", sender: 'them', timestamp: '10:32 AM', status: 'read' },
      { id: 'msg3', text: 'That sounds perfect! What should I do to prepare?', sender: 'me', timestamp: '10:33 AM', status: 'read' },
    ]
  },
  {
    id: 'conv2',
    participant: {
      name: 'Eleanor P.',
      avatar: 'https://images.unsplash.com/photo-1611042553365-9b101441c135?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
    },
    lastMessage: 'Okay, sounds good. See you then!',
    timestamp: 'Yesterday',
    unreadCount: 2,
    messages: [
       { id: 'msg4', text: 'Just confirming our appointment for tomorrow.', sender: 'them', timestamp: 'Yesterday', status: 'read' },
       { id: 'msg5', text: 'Okay, sounds good. See you then!', sender: 'me', timestamp: 'Yesterday', status: 'delivered' },
    ]
  },
  {
    id: 'conv3',
    participant: {
      name: 'Dianne R.',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
    },
    lastMessage: 'Can you send me some pictures of your work?',
    timestamp: '2 days ago',
    unreadCount: 0,
    messages: [
        { id: 'msg6', text: 'Can you send me some pictures of your work?', sender: 'me', timestamp: '2 days ago', status: 'sent' },
    ]
  }
];

export default function ChatPage() {
  const [conversations, setConversations] = useState(mockConversations);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Select the first conversation by default on desktop
  // Use requestAnimationFrame to avoid forced reflow
  useEffect(() => {
    if (conversations.length > 0) {
      requestAnimationFrame(() => {
        if (window.innerWidth >= 768) {
          setActiveConversationId(conversations[0].id);
        }
      });
    }
  }, [conversations]);

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;

    const message = {
      id: `msg${Date.now()}`,
      text: newMessage,
      sender: 'me' as const,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent' as const
    };

    setConversations(prev => {
        const updatedConversations = prev.map(conv => {
            if (conv.id === activeConversationId) {
                return {
                    ...conv,
                    messages: [...conv.messages, message],
                    lastMessage: newMessage,
                    timestamp: 'Just now',
                    unreadCount: 0
                };
            }
            return conv;
        });
        // Move the updated conversation to the top
        const activeConv = updatedConversations.find(c => c.id === activeConversationId);
        const otherConvs = updatedConversations.filter(c => c.id !== activeConversationId);
        return activeConv ? [activeConv, ...otherConvs] : otherConvs;
    });

    setNewMessage('');
    
    // Simulate message delivery and read status after a delay
    setTimeout(() => {
      setConversations(prev => {
        const updatedConversations = prev.map(conv => {
          if (conv.id === activeConversationId) {
            return {
              ...conv,
              messages: conv.messages.map(msg => 
                msg.id === message.id 
                  ? { ...msg, status: 'delivered' as const }
                  : msg
              )
            };
          }
          return conv;
        });
        return updatedConversations;
      });
    }, 1000);
    
    setTimeout(() => {
      setConversations(prev => {
        const updatedConversations = prev.map(conv => {
          if (conv.id === activeConversationId) {
            return {
              ...conv,
              messages: conv.messages.map(msg => 
                msg.id === message.id 
                  ? { ...msg, status: 'read' as const }
                  : msg
              )
            };
          }
          return conv;
        });
        return updatedConversations;
      });
    }, 3000);
  };

  return (
    <div className="flex min-h-screen w-full bg-white">
      {/* Sidebar */}
      <aside className={`w-full md:w-[380px] flex-shrink-0 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ${activeConversationId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900">Chats</h2>
          <div className="relative mt-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Search messages or users" className="w-full bg-gray-100 rounded-lg pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.map(conv => (
            <div
              key={conv.id}
              onClick={() => setActiveConversationId(conv.id)}
              className={`flex items-center p-4 cursor-pointer transition-colors border-b border-gray-100 ${activeConversationId === conv.id ? 'bg-pink-50' : 'hover:bg-gray-50'}`}
            >
              <div className="relative">
                <img src={conv.participant.avatar} alt={conv.participant.name} className="w-12 h-12 rounded-full object-cover" />
                 <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-white"></span>
              </div>
              <div className="ml-4 flex-1 overflow-hidden">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-gray-800">{conv.participant.name}</h3>
                  <p className="text-xs text-gray-500">{conv.timestamp}</p>
                </div>
                <div className="flex justify-between items-start mt-1">
                  <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'font-bold text-gray-800' : 'text-gray-600'}`}>{conv.lastMessage}</p>
                  {conv.unreadCount > 0 && (
                    <span className="bg-brand-pink text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 ml-2">{conv.unreadCount}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Message Panel */}
      <main className={`w-full md:flex-1 flex-col bg-gray-50 transition-transform duration-300 ${activeConversationId ? 'flex' : 'hidden md:flex'}`}>
        {activeConversation ? (
          <>
            <header className="bg-white border-b border-gray-200 flex items-center p-4 flex-shrink-0 z-10 shadow-sm">
              <button onClick={() => setActiveConversationId(null)} className="p-2 rounded-full hover:bg-gray-100 mr-3 md:hidden">
                <ArrowLeft className="h-6 w-6 text-gray-600" />
              </button>
              <div className="relative">
                <img src={activeConversation.participant.avatar} alt={activeConversation.participant.name} className="w-12 h-12 rounded-full object-cover" />
                <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-white"></span>
              </div>
              <div className="ml-4">
                <h1 className="text-lg font-bold text-gray-900">{activeConversation.participant.name}</h1>
                <p className="text-sm text-gray-500">Online</p>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
              {activeConversation.messages.map(msg => (
                <div key={msg.id} className={`flex items-end gap-4 ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  {msg.sender === 'them' && <img src={activeConversation.participant.avatar} alt={activeConversation.participant.name} className="w-8 h-8 rounded-full object-cover self-start" />}
                  <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${msg.sender === 'me' ? 'bg-gradient-to-r from-brand-pink to-brand-purple text-white rounded-br-none shadow-md' : 'bg-white text-gray-800 rounded-bl-none shadow-sm'}`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    <div className={`flex items-center justify-end mt-1.5 ${msg.sender === 'me' ? 'text-pink-100/70' : 'text-gray-400'}`}>
                      <span className="text-xs">{msg.timestamp}</span>
                      {msg.sender === 'me' && <MessageStatus status={msg.status || 'sent'} />}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <footer className="bg-white border-t border-gray-200 p-5 sm:p-6 flex-shrink-0">
              <form onSubmit={handleSendMessage} className="flex items-center space-x-4">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 w-full px-5 py-3 bg-gray-100 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-brand-pink transition-shadow"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  className="w-12 h-12 flex items-center justify-center bg-gradient-to-r from-brand-pink to-brand-purple text-white rounded-full flex-shrink-0 shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-100"
                  disabled={!newMessage.trim()}
                >
                  <Send className="h-6 w-6" />
                </button>
              </form>
            </footer>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-500 p-8">
            <MessageCircle className="w-20 h-20 text-gray-300 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700">Select a conversation</h2>
            <p className="max-w-sm mt-2">Choose one of your existing conversations to read messages or start a new one with a professional.</p>
          </div>
        )}
      </main>
    </div>
  );
}
