import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Users, Share2, Copy, Gift, Check, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function InvitePro() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [invitesSent, setInvitesSent] = useState(2); // Mock data
  const maxInvites = 5;
  
  // Mock referral code
  const referralCode = "PAULE2025";
  const referralLink = `https://tressmee.com/pro-signup?ref=${referralCode}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopiedLink(true);
      toast({
        title: "Link copied!",
        description: "Your referral link has been copied to clipboard",
      });
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy the link manually",
        variant: "destructive",
      });
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopiedCode(true);
      toast({
        title: "Code copied!",
        description: "Your referral code has been copied to clipboard",
      });
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy the code manually",
        variant: "destructive",
      });
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join TressMee Pro',
          text: 'Get 20% off your TressMee Pro subscription!',
          url: referralLink,
        });
      } catch (err) {
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setLocation("/")}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          <span className="text-base font-medium">Back</span>
        </button>
      </div>

      <div className="max-w-md mx-auto space-y-6">
        {/* Main Invite Card */}
        <Card className="overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-primary to-accent text-white p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                <UserPlus className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <CardTitle className="text-lg text-white font-semibold">Invite a Pro</CardTitle>
                <CardDescription className="text-white/90 text-sm">
                  Both get 20% off your first Pro plan
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-4 space-y-4">
            {/* Intro text */}
            <div className="text-center bg-primary/5 p-3 rounded-lg">
              <p className="text-sm font-medium text-gray-800">
                Invite up to {maxInvites} professionals • Launch offer!
              </p>
            </div>

            {/* How it works */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 text-base">How it works</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-primary">1</span>
                  </div>
                  <p className="text-sm text-gray-800 font-medium">
                    Send invitation to beauty pro
                  </p>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-primary">2</span>
                  </div>
                  <p className="text-sm text-gray-800 font-medium">
                    They join and subscribe to Pro
                  </p>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-primary">3</span>
                  </div>
                  <p className="text-sm text-gray-800 font-medium">
                    You get 20% off your next Pro plan
                  </p>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-primary">4</span>
                  </div>
                  <p className="text-sm text-gray-800 font-medium">
                    Friend also gets 20% off their first Pro plan
                  </p>
                </div>
              </div>
            </div>

            {/* Referral Progress */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">Pros invited</h3>
                <Badge variant="outline" className="text-primary border-primary/30">
                  {invitesSent} invites
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(invitesSent / maxInvites) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                {maxInvites - invitesSent} invites remaining for launch offer!
              </p>
            </div>

            {/* Share Section */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 text-base">Share & earn</h3>
              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <Label className="text-xs text-gray-600 font-medium">REFERRAL CODE</Label>
                  <div className="flex items-center justify-between mt-1">
                    <span className="font-mono text-sm font-bold text-gray-900">{referralCode}</span>
                    <Button
                      onClick={handleCopyCode}
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2"
                    >
                      {copiedCode ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <Label className="text-xs text-gray-600 font-medium">REFERRAL LINK</Label>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm text-gray-700 truncate flex-1 mr-2">
                      {referralLink}
                    </span>
                    <Button
                      onClick={handleCopyLink}
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 flex-shrink-0"
                    >
                      {copiedLink ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Share button */}
                <Button 
                  onClick={handleShare}
                  className="w-full flex items-center justify-center space-x-2"
                  variant="outline"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share invitation</span>
                </Button>
              </div>
            </div>
            

          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-3">
          <Button 
            onClick={handleShare}
            className="w-full bg-gradient-to-r from-primary to-accent text-white"
            size="lg"
          >
            <Share2 className="h-5 w-5 mr-2" />
            Share with friends
          </Button>
        </div>
      </div>
    </div>
  );
}