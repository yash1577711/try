import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Send, Clock, MapPin, Star, Shield, CheckCircle } from 'lucide-react';

export default function ContactProfessional() {
  const [, setLocation] = useLocation();
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock professional data - in real app, this would come from props or API
  const professional = {
    id: 1,
    name: "Sarah Johnson",
    title: "Professional Hair Stylist",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
    location: "Montreal, QC",
    rating: 4.9,
    reviewCount: 127,
    responseTime: "within 1 hour",
    responseRate: "100%",
    isOnline: true,
    specialties: ["Braids", "Protective Styles", "Natural Hair"],
    workingHours: "Mon-Sat: 9AM-6PM"
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In real app, send message to professional
    
    setIsSubmitting(false);
    setMessage('');
    setSubject('');
    
    // Show success message or redirect
    alert('Message sent successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/search-results')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to search</span>
            </Button>
            <div className="flex-1">
              <h1 className="text-lg font-semibold text-gray-900">
                Contact {professional.name}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Professional Info Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4">
              {/* Professional Profile */}
              <div className="flex items-start space-x-4 mb-6">
                <div className="relative">
                  <img 
                    src={professional.avatar}
                    alt={professional.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-pink-200"
                  />
                  {professional.isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-900">{professional.name}</h2>
                  <p className="text-sm text-gray-600 mb-2">{professional.title}</p>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <MapPin className="h-4 w-4" />
                    <span>{professional.location}</span>
                  </div>
                </div>
              </div>

              {/* Rating & Stats */}
              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex items-center space-x-2 mb-3">
                  <Star className="h-5 w-5 text-yellow-400 fill-current" />
                  <span className="font-semibold text-gray-900">{professional.rating}</span>
                  <span className="text-sm text-gray-500">({professional.reviewCount} reviews)</span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Response time:</span>
                    <span className="font-medium text-gray-900">{professional.responseTime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Response rate:</span>
                    <span className="font-medium text-gray-900">{professional.responseRate}</span>
                  </div>
                </div>
              </div>

              {/* Specialties */}
              <div className="border-t border-gray-200 pt-4 mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Specialties</h3>
                <div className="flex flex-wrap gap-2">
                  {professional.specialties.map((specialty, index) => (
                    <span 
                      key={index}
                      className="bg-pink-100 text-pink-700 px-2 py-1 rounded-full text-xs font-medium"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>

              {/* Working Hours */}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-semibold text-gray-900">Working Hours</span>
                </div>
                <p className="text-sm text-gray-600">{professional.workingHours}</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Send a Message</h2>
                <p className="text-gray-600">
                  Get in touch with {professional.name} to discuss your beauty service needs.
                </p>
              </div>

              {/* Trust Badge */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-blue-900 mb-1">
                      TressMee Protection
                    </h3>
                    <p className="text-sm text-blue-700">
                      Your conversations are secure and protected. We never share your personal information.
                    </p>
                  </div>
                </div>
              </div>

              {/* Message Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <Input
                    id="subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Interested in protective styling services"
                    className="w-full"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Hi Sarah, I'm interested in your protective styling services. I'd like to discuss..."
                    rows={6}
                    className="w-full resize-none"
                    required
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Be specific about your needs to get a better response.
                  </p>
                </div>

                <div className="flex items-center space-x-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting || !message.trim() || !subject.trim()}
                    className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-3 flex items-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </Button>
                  
                  <Link href={`/professional/${professional.id}`}>
                    <Button variant="outline" className="px-6 py-3">
                      View Profile
                    </Button>
                  </Link>
                </div>
              </form>

              {/* Quick Tips */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Tips for getting a great response:</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Be specific about the service you need</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Mention your preferred date and time</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Include any special requirements or preferences</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <span>Ask about pricing if not already listed</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}