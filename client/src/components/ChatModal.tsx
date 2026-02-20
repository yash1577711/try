import { useState } from 'react';
import { X, Send, Paperclip, Smile } from 'lucide-react';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  professionalName: string;
  professionalImage?: string;
}

export default function ChatModal({ isOpen, onClose, professionalName, professionalImage }: ChatModalProps) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'customer',
      text: "Hi! I'm interested in your hair styling services. Do you have availability this week?",
      time: '2:30 PM'
    },
    {
      id: 2,
      from: 'professional',
      text: 'Hello! Yes, I have several slots available. What type of styling are you looking for?',
      time: '2:32 PM'
    },
    {
      id: 3,
      from: 'customer',
      text: "I'm looking for box braids, medium length. How long does it usually take?",
      time: '2:35 PM'
    }
  ]);

  const handleSendMessage = () => {
    if (message.trim()) {
      const newMessage = {
        id: messages.length + 1,
        from: 'customer',
        text: message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([...messages, newMessage]);
      setMessage('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md h-[80vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <div className="relative">
              <img 
                src={professionalImage || "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face"}
                alt={professionalName}
                className="w-10 h-10 rounded-full border-2 border-white"
              />
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border border-white"></div>
            </div>
            <div className="ml-3">
              <h1 className="text-white font-semibold text-lg">{professionalName} 👑</h1>
              <p className="text-white/80 text-sm">🟢 En ligne</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white p-1">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex flex-col flex-1 bg-gray-100">
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="flex items-start space-x-2">
                {msg.from === 'professional' && (
                  <img 
                    src={professionalImage || "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face"}
                    alt={professionalName}
                    className="w-8 h-8 rounded-full"
                  />
                )}
                <div className={`flex flex-col ${msg.from === 'customer' ? 'ml-auto' : ''}`}>
                  <div
                    className={`max-w-xs px-4 py-3 rounded-2xl ${
                      msg.from === 'customer'
                        ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white ml-auto'
                        : 'bg-white text-gray-900 shadow-sm'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                  </div>
                  <p className={`text-xs mt-1 px-2 ${
                    msg.from === 'customer' ? 'text-right text-gray-500' : 'text-gray-500'
                  }`}>
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
            
            {/* Typing indicator */}
            <div className="flex items-start space-x-2">
              <img 
                src={professionalImage || "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face"}
                alt={professionalName}
                className="w-8 h-8 rounded-full"
              />
              <div className="bg-white rounded-2xl px-4 py-3 shadow-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Message Input */}
          <div className="bg-white px-4 py-3 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <button className="text-gray-500 hover:text-gray-700">
                <Paperclip className="w-5 h-5" />
              </button>
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tapez votre message..."
                  className="w-full px-4 py-2 bg-gray-100 rounded-full border-0 focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSendMessage();
                    }
                  }}
                />
                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700">
                  <Smile className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={handleSendMessage}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full p-2 hover:from-pink-600 hover:to-purple-700 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}