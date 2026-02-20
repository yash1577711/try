import { useState } from "react";
import { X, Gift, Send, Percent, Calendar, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SendOffersModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientName: string;
}

interface Offer {
  id: string;
  title: string;
  description: string;
  discount: string;
  type: 'percentage' | 'fixed' | 'service';
  icon: React.ReactNode;
  popular?: boolean;
}

const predefinedOffers: Offer[] = [
  {
    id: '1',
    title: '20% Off Next Service',
    description: 'Perfect comeback offer for returning clients',
    discount: '20%',
    type: 'percentage',
    icon: <Percent className="w-4 h-4" />,
    popular: true
  },
  {
    id: '2',
    title: '$15 Off Any Service',
    description: 'Fixed discount on any service over $50',
    discount: '$15',
    type: 'fixed',
    icon: <DollarSign className="w-4 h-4" />
  },
  {
    id: '3',
    title: 'Free Consultation',
    description: 'Complimentary consultation for new looks',
    discount: 'Free',
    type: 'service',
    icon: <Gift className="w-4 h-4" />
  },
  {
    id: '4',
    title: 'Book 2, Get 1 Free',
    description: 'Perfect for regular maintenance services',
    discount: '33%',
    type: 'service',
    icon: <Calendar className="w-4 h-4" />
  }
];

export function SendOffersModal({ isOpen, onClose, clientName }: SendOffersModalProps) {
  const [selectedOffer, setSelectedOffer] = useState<string>('1');
  const [customMessage, setCustomMessage] = useState('');

  if (!isOpen) return null;

  const handleSendOffer = () => {
    // Here you would typically send the offer via API
    onClose();
    // You could show a success toast here
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Send Offer</h2>
              <p className="text-pink-100 text-sm">to {clientName}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Choose an offer:</h3>
              <div className="space-y-3">
                {predefinedOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className={`relative cursor-pointer transition-all duration-200 ${
                      selectedOffer === offer.id ? 'ring-2 ring-pink-500' : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedOffer(offer.id)}
                  >
                    <Card className={`${selectedOffer === offer.id ? 'border-pink-500 bg-pink-50' : 'border-gray-200'}`}>
                      <CardContent className="p-4">
                        {offer.popular && (
                          <Badge className="absolute -top-2 left-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs">
                            Popular
                          </Badge>
                        )}
                        <div className="flex items-start gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            selectedOffer === offer.id ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {offer.icon}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-medium text-gray-900">{offer.title}</h4>
                              <span className={`font-bold ${
                                selectedOffer === offer.id ? 'text-pink-600' : 'text-gray-700'
                              }`}>
                                {offer.discount}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600">{offer.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Personal message (optional)
              </label>
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Hi! I'd love to welcome you back with this special offer..."
                className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                rows={3}
                maxLength={200}
              />
              <p className="text-xs text-gray-500 mt-1">{customMessage.length}/200</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50">
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendOffer}
              className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
            >
              <Send className="w-4 h-4 mr-2" />
              Send Offer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}