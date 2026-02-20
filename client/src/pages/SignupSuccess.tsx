import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";

export default function SignupSuccess() {
  const [, navigate] = useLocation();
  const [userData, setUserData] = useState<any>(null);

  // Auto-redirect after 2 seconds like OAuth flow
  useEffect(() => {
    
    const timer = setTimeout(() => {
      navigate('/professional-details');
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleBecomeProfessional = () => {
    navigate('/professional-details');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-violet-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-r from-rose-500 to-violet-500 rounded-full flex items-center justify-center">
            <Check className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Account created successfully!
          </CardTitle>
          <CardDescription className="text-gray-600">
            Continue setting up your beauty professional profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleBecomeProfessional}
            className="w-full"
            style={{ backgroundColor: '#FF63E9', borderColor: '#FF63E9' }}
          >
            Continue Profile Setup
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}