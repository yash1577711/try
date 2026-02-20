import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/queryClient";

export default function TestEmailFlow() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<'signup' | 'verify'>('signup');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/signup", {
        firstName: "Test",
        lastName: "User", 
        email: `test${Date.now()}@example.com`,
        password: "password123!",
        phone: "5141234567"
      });
      const data = await response.json();
      
      if (data.phoneVerificationRequired) {
        setPhone(data.phone);
        setStep('verify');
        console.log('SMS Code should be in server logs');
      }
    } catch (error) {
      console.error('Signup failed:', error);
    }
    setLoading(false);
  };

  const handleVerify = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/verify-sms", {
        phone: phone,
        code: code
      });
      const data = await response.json();
      
      console.log('Verification response:', data);
      
      if (data.user) {
        localStorage.setItem('userSignupData', JSON.stringify(data.user));
        console.log('Saved user data:', data.user);
        navigate('/signup-success');
      }
    } catch (error) {
      console.error('Verification failed:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-violet-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold mb-6">Test Email Flow</h1>
        
        {step === 'signup' ? (
          <div>
            <p className="mb-4">This will create a test account with:</p>
            <ul className="list-disc list-inside mb-4 text-sm">
              <li>Name: Test User</li>
              <li>Phone: 5141234567</li>
              <li>Random email</li>
            </ul>
            <Button 
              onClick={handleSignup} 
              disabled={loading}
              className="w-full"
              style={{ backgroundColor: '#FF63E9' }}
            >
              {loading ? 'Creating Account...' : 'Create Test Account'}
            </Button>
          </div>
        ) : (
          <div>
            <p className="mb-4">Check server logs for SMS code, then enter it:</p>
            <Input
              type="text"
              placeholder="Enter SMS code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="mb-4"
            />
            <Button 
              onClick={handleVerify} 
              disabled={loading || !code}
              className="w-full"
              style={{ backgroundColor: '#FF63E9' }}
            >
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </Button>
          </div>
        )}
        
        <Button 
          variant="outline" 
          onClick={() => navigate('/')} 
          className="w-full mt-4"
        >
          Back to Home
        </Button>
      </div>
    </div>
  );
}