import { useState, useRef } from "react";
import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, MapPin, Camera, Send, Image, X, Check, CheckCheck } from "lucide-react";
import Footer from "@/components/Footer";

// WhatsApp-style message status component
const MessageStatus = ({ status }: { status: "sent" | "delivered" | "read" }) => {
  const getStatusIcon = () => {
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

  return (
    <div className="flex items-center ml-1">
      {getStatusIcon()}
    </div>
  );
};

interface Message {
  id: number;
  text: string;
  time: string;
  status: "sent" | "delivered" | "read";
  isOwnMessage: boolean;
  image?: string;
  imageType?: "uploaded" | "camera";
}

export default function ChatDiscussion() {
  const { id } = useParams<{ id: string }>();
  const [message, setMessage] = useState("");
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isUsingCamera, setIsUsingCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Lorem ipsum ultrices in quis risus id mi dictumst nunc maecenas placerat sit dui ullamcorper.",
      time: "09:45",
      status: "read",
      isOwnMessage: false
    },
    {
      id: 2,
      text: "Placerat sit dui ullamcorper.",
      time: "07:30",
      status: "delivered",
      isOwnMessage: true
    },
    {
      id: 3,
      text: "Placerat sit dui ullamcorper.",
      time: "09:50",
      status: "read",
      isOwnMessage: true
    }
  ]);

  const professional = {
    name: "Paule B",
    location: "Brooklyn, NY",
    status: "Available",
    profileImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=180&h=180&fit=crop&crop=face",
    smallProfileImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=38&h=38&fit=crop&crop=face"
  };

  const handleSendMessage = () => {
    if (message.trim() || selectedImage) {
      const newMessage: Message = {
        id: messages.length + 1,
        text: message,
        time: (() => {
          const isFrench = typeof window !== 'undefined' && localStorage.getItem('tressmee_language') === 'fr';
          return new Date().toLocaleTimeString(isFrench ? 'fr-CA' : 'en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            hour12: !isFrench 
          });
        })(),
        status: "sent",
        isOwnMessage: true,
        image: selectedImage || undefined,
        imageType: selectedImage ? "uploaded" : undefined
      };
      setMessages([...messages, newMessage]);
      setMessage("");
      setSelectedImage(null);
      setShowPhotoOptions(false);
      
      // Simulate message delivery and read status after a delay
      setTimeout(() => {
        setMessages(prevMessages => 
          prevMessages.map(msg => 
            msg.id === newMessage.id 
              ? { ...msg, status: "delivered" as const }
              : msg
          )
        );
      }, 1000);
      
      setTimeout(() => {
        setMessages(prevMessages => 
          prevMessages.map(msg => 
            msg.id === newMessage.id 
              ? { ...msg, status: "read" as const }
              : msg
          )
        );
      }, 3000);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setShowPhotoOptions(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Utilise la caméra arrière par défaut
      });
      setStream(mediaStream);
      setIsUsingCamera(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      alert("Impossible d'accéder à la caméra. Veuillez vérifier les permissions.");
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        context.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg');
        setSelectedImage(imageData);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsUsingCamera(false);
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/search">
            <Button variant="ghost" size="sm" className="p-2">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-full bg-gray-200"
              style={{
                backgroundImage: `url(${professional.smallProfileImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            />
            <div>
              <h2 className="font-semibold text-gray-900">{professional.name}</h2>
              <p className="text-sm text-green-600">{professional.status}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin className="w-4 h-4" />
          <span>{professional.location}</span>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${!msg.isOwnMessage ? 'justify-start' : 'justify-end'}`}>
                {!msg.isOwnMessage ? (
                  /* Messages de la professionnelle - Left Side avec couleur grise */
                  <div className="flex items-start gap-3 max-w-md">
                    <div 
                      className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0"
                      style={{
                        backgroundImage: `url(${professional.smallProfileImage})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      }}
                    />
                    <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3 flex-1">
                      {msg.image && (
                        <img 
                          src={msg.image} 
                          alt="Message image" 
                          className="w-full max-w-xs rounded-lg mb-2"
                        />
                      )}
                      {msg.text && <p className="text-sm text-gray-900 leading-relaxed">{msg.text}</p>}
                      <div className="text-xs text-gray-500 mt-1">{msg.time}</div>
                    </div>
                  </div>
                ) : (
                  /* Messages de la cliente - Right Side avec couleur rose */
                  <div className="flex items-start gap-3 max-w-md">
                    <div className="bg-pink-500 text-white rounded-2xl rounded-br-md px-4 py-3 flex-1">
                      {msg.image && (
                        <img 
                          src={msg.image} 
                          alt="Message image" 
                          className="w-full max-w-xs rounded-lg mb-2"
                        />
                      )}
                      {msg.text && <p className="text-sm leading-relaxed">{msg.text}</p>}
                      <div className="flex items-center justify-end mt-1">
                        <div className="text-xs text-pink-100">{msg.time}</div>
                        <MessageStatus status={msg.status} />
                      </div>
                    </div>
                    <div 
                      className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0"
                      style={{
                        backgroundImage: `url(https://images.unsplash.com/photo-1517841905240-472988babdf9?w=32&h=32&fit=crop&crop=face)`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fixed Message Input Bar */}
      <div className="border-t border-gray-200 bg-white p-4">
        <div className="max-w-4xl mx-auto">
          {/* Photo Options */}
          {showPhotoOptions && (
            <div className="mb-4 bg-white rounded-2xl p-4 shadow-lg border border-gray-100 max-w-sm mx-auto">
              <div className="text-sm font-medium text-gray-700 mb-3 text-center">Add Photo</div>
              <div className="flex justify-center gap-2 mb-3">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-[#FF63E9] hover:bg-[#e651d1] text-white rounded-lg py-2 px-4 text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <Image className="w-4 h-4 mr-1.5" />
                  Choose File
                </Button>
                <Button
                  onClick={startCamera}
                  className="bg-[#FF63E9] hover:bg-[#e651d1] text-white rounded-lg py-2 px-4 text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <Camera className="w-4 h-4 mr-1.5" />
                  Take Photo
                </Button>
              </div>
              <Button
                onClick={() => setShowPhotoOptions(false)}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 text-sm py-2 rounded-lg transition-all duration-200 border border-gray-200"
              >
                Cancel
              </Button>
            </div>
          )}

          {/* Camera Interface */}
          {isUsingCamera && (
            <div className="mb-4 bg-white rounded-2xl p-4 shadow-lg border border-gray-100 max-w-sm mx-auto">
              <video 
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full max-w-xs mx-auto rounded-xl mb-3 shadow-md"
              />
              <div className="flex justify-center gap-2">
                <Button
                  onClick={takePhoto}
                  className="bg-[#FF63E9] hover:bg-[#e651d1] text-white rounded-lg py-2 px-4 text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <Camera className="w-4 h-4 mr-1.5" />
                  Take Photo
                </Button>
                <Button
                  onClick={stopCamera}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 text-sm py-2 px-4 rounded-lg transition-all duration-200 border border-gray-200"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Selected Image Preview */}
          {selectedImage && (
            <div className="mb-4 bg-white rounded-2xl p-4 shadow-lg border border-gray-100 max-w-sm mx-auto">
              <div className="relative inline-block mx-auto">
                <img 
                  src={selectedImage} 
                  alt="Selected image" 
                  className="max-w-xs rounded-xl shadow-md"
                />
                <Button
                  onClick={removeSelectedImage}
                  className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-7 h-7 p-0 shadow-md transition-all duration-200 hover:scale-110 active:scale-95"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
              <div className="text-center mt-3">
                <div className="text-sm text-gray-600 font-medium">Ready to send</div>
                <div className="text-xs text-gray-500 mt-1">Type your message or press send</div>
              </div>
            </div>
          )}

          {/* Message Input Bar - Darkened like design */}
          <div 
            className="flex items-center justify-between px-4 py-3 rounded-[14px]"
            style={{ 
              background: 'rgba(217, 217, 217, 0.15)',
              height: '78px'
            }}
          >
            <div className="flex items-center gap-2 flex-1">
              <div className="flex items-center gap-2">
                <div className="w-[18px] h-[18px] flex items-center justify-center">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                    <path d="M7.5 1L9.5 5L14 5.5L10.5 9L11.5 14L7.5 11.5L3.5 14L4.5 9L1 5.5L5.5 5L7.5 1Z" 
                          fill="rgba(0, 0, 0, 0.2)" stroke="rgba(0, 0, 0, 0.2)" strokeWidth="0.5"/>
                  </svg>
                </div>
              </div>
              <Input
                type="text"
                placeholder="Message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 bg-transparent border-none outline-none text-sm text-[#021D14] placeholder-[#021D14] focus:ring-0 font-roboto"
                style={{ 
                  opacity: 0.6,
                  fontFamily: 'Roboto',
                  fontWeight: 400,
                  fontSize: '14px',
                  lineHeight: '145%'
                }}
              />
            </div>
            
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPhotoOptions(!showPhotoOptions)}
                className="p-1 hover:bg-gray-200 rounded-full"
              >
                <Camera className="w-6 h-6" style={{ color: 'rgba(0, 0, 0, 0.2)' }} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSendMessage}
                className="p-1 hover:bg-gray-200 rounded-full"
                disabled={!message.trim() && !selectedImage}
              >
                <Send className="w-6 h-6" style={{ color: 'rgba(0, 0, 0, 0.2)' }} />
              </Button>
            </div>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          {/* Hidden Canvas for Camera */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
}