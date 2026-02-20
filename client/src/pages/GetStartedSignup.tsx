import { Button } from "@/components/ui/button";
import { FaGoogle, FaFacebook, FaApple } from "react-icons/fa";
import { Link } from "wouter";
import beautyImage from "@assets/f2c7959f-42fc-4330-8fcb-b58894a9c9a6_1752276677017.jpg";

export default function GetStartedSignup() {
  const handleGoogleSignup = () => {
    window.location.href = "https://tressme-backend-shwh.onrender.com/api/v1/auth/google";
  };

  const handleAppleSignup = () => {
    window.location.href = "https://tressme-backend-shwh.onrender.com/api/v1/auth/login/apple/professional";
  };

  const handleFacebookSignup = () => {
    window.location.href = "https://tressme-backend-shwh.onrender.com/api/v1/auth/facebook";
  };

  const handleEmailSignup = () => {
    window.location.href = "/signup";
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Hero with Background Image */}
      <div className="flex w-1/2 relative">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${beautyImage})`
          }}
        />
        
        {/* Pink overlay on photo */}
        <div className="absolute inset-0 bg-pink-500 bg-opacity-30"></div>
        
        {/* Content over image */}
        <div className="relative z-10 flex items-center justify-start p-12">
          <div className="max-w-md text-white">
            <h1 className="text-3xl font-bold mb-4 leading-tight">
              Join Canada's first platform dedicated to beauty freelancers.
            </h1>
            <p className="text-lg font-normal">
              Start building your client base today.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Signup Form */}
      <div className="w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Get started today
          </h2>
          <p className="text-gray-600 mb-8">
            Create your account and start connecting with clients.
          </p>

          <div className="space-y-4">
            <Button
              onClick={handleGoogleSignup}
              variant="outline"
              className="w-full h-12 flex items-center justify-center gap-3 text-base"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
            
            <Button
              onClick={handleAppleSignup}
              className="w-full h-12 flex items-center justify-center gap-3 text-base text-white hover:opacity-90"
              style={{ backgroundColor: '#000000' }}
            >
              <FaApple className="text-white" />
              Continue with Apple
            </Button>
            
            {/* <Button
              onClick={handleFacebookSignup}
              variant="outline"
              className="w-full h-12 flex items-center justify-center gap-3 text-base"
            >
              <FaFacebook className="text-blue-600" />
              Continue with Facebook
            </Button> */}
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">
                  Or
                </span>
              </div>
            </div>
            
            <Button
              onClick={handleEmailSignup}
              className="w-full h-12 text-base"
              style={{ backgroundColor: '#FF63E9' }}
            >
              Continue with email
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="text-pink-600 hover:text-pink-500">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}