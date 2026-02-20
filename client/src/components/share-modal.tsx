import { useState } from "react";
import { X, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SHARE_PLATFORMS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Class } from "@shared/schema";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  classData: Class | null;
}

export function ShareModal({ isOpen, onClose, classData }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !classData) return null;

  const shareUrl = `${window.location.origin}/class/${classData.id}`;
  const shareText = `Check out this amazing ${classData.category} class: ${classData.title} with ${classData.instructor}!`;

  const handleShare = (platform: string) => {
    let url = '';
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);

    switch (platform) {
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
        break;
      case 'whatsapp':
        url = `https://wa.me/?text=${encodedText} ${encodedUrl}`;
        break;
      case 'instagram':
        // Instagram doesn't support direct URL sharing, copy to clipboard instead
        navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        return;
    }

    if (url) {
      window.open(url, '_blank', 'width=600,height=400');
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end"
      onClick={handleBackdropClick}
    >
      <div className="w-full max-w-md mx-auto bg-white rounded-t-2xl p-6">
        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6"></div>
        
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Share Class</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="grid grid-cols-4 gap-4 mb-6">
          {SHARE_PLATFORMS.map((platform) => (
            <button
              key={platform.id}
              className={cn(
                "flex flex-col items-center space-y-2 p-4 rounded-xl transition-colors",
                platform.bgColor
              )}
              onClick={() => handleShare(platform.id)}
            >
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center",
                platform.color
              )}>
                <i className={cn(platform.icon, "text-white text-lg")} />
              </div>
              <span className="text-sm text-gray-700">{platform.name}</span>
            </button>
          ))}
        </div>
        
        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl mb-4">
          <Input 
            value={shareUrl}
            readOnly
            className="flex-1 bg-transparent border-none text-sm text-gray-700 focus:ring-0"
          />
          <Button 
            size="sm"
            onClick={handleCopyLink}
            className="px-3 py-2 bg-primary text-white rounded-lg text-sm font-medium shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-1" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-1" />
                Copy
              </>
            )}
          </Button>
        </div>
        
        <Button 
          variant="ghost" 
          className="w-full py-3 text-gray-600 font-medium"
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
