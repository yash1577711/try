import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { X, Shield, Clock, Star, MapPin } from "lucide-react";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  professional: {
    id: string;
    name: string;
    title: string;
    image: string;
    rating: number;
    responseTime: string;
    location: string;
    specialties: string[];
  };
}

export default function ContactModal({ isOpen, onClose, professional }: ContactModalProps) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Here you would typically send the message to your backend
    
    // Reset form and close modal
    setMessage("");
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-md md:max-w-lg lg:max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Contact {professional.name}</DialogTitle>
          <DialogDescription>Send a message to {professional.name}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col md:flex-row">
          {/* Left Side - Professional Info */}
          <div className="w-full md:w-1/3 bg-gray-50 p-4 sm:p-6 border-r-0 md:border-r border-b md:border-b-0">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Message {professional.name}</h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Professional Avatar and Basic Info */}
            <div className="text-center mb-6">
              <div 
                className="w-16 h-16 rounded-full bg-gray-200 mx-auto mb-3"
                style={{
                  backgroundImage: `url(${professional.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              />
              <div className="text-sm text-green-600 mb-1">Online</div>
              <div className="text-xs text-gray-500">Avg. response time: {professional.responseTime}</div>
            </div>

            {/* Professional Details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-sm">{professional.rating} rating</span>
              </div>
              
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-sm">{professional.location}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm">Usually responds in {professional.responseTime}</span>
              </div>
            </div>

            {/* Specialties */}
            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-2">Specialties</h4>
              <div className="flex flex-wrap gap-2">
                {professional.specialties.map((specialty, index) => (
                  <span 
                    key={index}
                    className="px-2 py-1 bg-pink-100 text-pink-700 text-xs rounded-full"
                  >
                    {specialty}
                  </span>
                ))}
              </div>
            </div>

            {/* Trust Badge */}
            <div className="mt-6 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-blue-900">TressMee Protection</span>
              </div>
              <p className="text-xs text-blue-700">
                Your conversation is protected by TressMee's secure messaging system
              </p>
            </div>
          </div>

          {/* Right Side - Contact Form */}
          <div className="w-full md:w-2/3 p-4 sm:p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Discussion</h2>
              <p className="text-gray-600 text-sm">
                Send {professional.name} a message about your beauty service needs.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Hi ${professional.name}, I'm interested in your services. Can you help me with...`}
                  className="w-full h-32 resize-none"
                  required
                />
                <div className="text-right text-xs text-gray-500 mt-1">
                  {message.length}/2500
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || !message.trim()}
                  className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2"
                >
                  {isSubmitting ? "Sending..." : "Send message"}
                </Button>
              </div>
            </form>

            {/* Tips Section */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-semibold mb-2">Tips for better communication:</h4>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• Be specific about your requirements</li>
                <li>• Mention your timeline and budget</li>
                <li>• Ask about their availability</li>
                <li>• Share any reference materials</li>
              </ul>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}