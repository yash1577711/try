import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import Footer from "@/components/Footer";

// --- START INLINE UI & ICONS (Self-contained component) ---
// Swapped with your new image. You can keep your original import if you prefer.
import beautyImage from "@assets/openart-image_7iiz9qpJ_1752175918362_raw_1752586402259.jpg";

const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const FaGoogle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg></Icon>;
const FaFacebook: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="24" height="24" viewBox="0 0 48 48"><path fill="#039be5" d="M24 5A19 19 0 1 0 24 43A19 19 0 1 0 24 5Z"></path><path fill="#fff" d="M26.572,29.036h4.917l0.772-4.995h-5.69v-2.73c0-2.075,0.678-3.915,2.619-3.915h3.119v-4.359c-0.548-0.074-1.707-0.236-3.897-0.236c-4.573,0-7.254,2.415-7.254,7.917v3.323h-4.701v4.995h4.701v13.729C22.089,42.905,23.032,43,24,43c0.875,0,1.729-0.08,2.572-0.194V29.036z"></path></svg></Icon>;
const FaApple: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg></Icon>;
// --- END INLINE UI & ICONS ---

export default function GetStarted() {
 
  // --- YOUR ORIGINAL LOGIC - UNCHANGED ---
  const googleProSignupUrl = `https://tressme-backend-shwh.onrender.com/api/v1/auth/google/professional`;
  const appleProSignupUrl = `https://tressme-backend-shwh.onrender.com/api/v1/auth/apple/professional`;
  const facebookProSignupUrl = `https://tressme-backend-shwh.onrender.com/api/v1/auth/facebook`;

  const handleGoogleSignup = () => {
    // Extract referral code from URL or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    const codeToUse = refCode || localStorage.getItem('proReferralCode');
    const url = codeToUse ? `${googleProSignupUrl}?ref=${encodeURIComponent(codeToUse)}` : googleProSignupUrl;
    window.location.href = url;
  };

  const handleAppleSignup = () => {
    // Extract referral code from URL or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    const codeToUse = refCode || localStorage.getItem('proReferralCode');
    const url = codeToUse ? `${appleProSignupUrl}?ref=${encodeURIComponent(codeToUse)}` : appleProSignupUrl;
    window.location.href = url;
  };

  const handleFacebookSignup = () => {
    window.location.href = facebookProSignupUrl;
  };

  const handleEmailSignup = () => {
    window.location.href = '/professional-signup';
  };
  // --- END OF YOUR LOGIC ---

  return (
    <>
      <div className="min-h-screen lg:flex bg-white">
          {/* Left Side - Hero */}
          <div className="relative flex items-center justify-center lg:w-1/2">
              <div 
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${beautyImage})` }}
              >
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-pink/60 to-brand-purple/40"></div>
              </div>
              <div className="relative z-10 p-8 text-white text-center lg:text-left max-w-md">
                  <h1 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight drop-shadow-lg">
                      Join Canada's Premier Platform for Beauty Freelancers.
                  </h1>
                  <p className="text-lg lg:text-xl font-normal drop-shadow-md">
                      Start building your client base and growing your brand today.
                  </p>
              </div>
          </div>

          {/* Right Side - Signup Form */}
          <div className="flex w-full items-center justify-center bg-hero-bg p-8 lg:w-1/2 lg:p-12">
              <div className="w-full max-w-sm">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      Get started today
                  </h2>
                  <p className="mb-8 text-gray-600">
                      Create your account and start connecting with clients.
                  </p>

                  {/* OAuth Buttons */}
                  <div className="mb-6 space-y-4">
                      <Button onClick={handleGoogleSignup} variant="outline" className="flex h-12 w-full items-center justify-center gap-3 border-gray-300 bg-white text-base text-gray-700 hover:bg-gray-50">
                          <svg className="h-5 w-5" viewBox="0 0 24 24">
                              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                          </svg>
                          Continue with Google
                      </Button>
                      <Button onClick={handleAppleSignup} className="flex h-12 w-full items-center justify-center gap-3 text-white text-base hover:opacity-90" style={{ backgroundColor: '#000000' }}>
                          <FaApple className="h-5 w-5" />
                          Continue with Apple
                      </Button>
                      {/* <Button onClick={handleFacebookSignup} variant="outline" className="flex h-12 w-full items-center justify-center gap-3 border-gray-300 bg-white text-base text-gray-700 hover:bg-gray-50">
                          <FaFacebook className="h-5 w-5" />
                          Continue with Facebook
                      </Button> */}
                  </div>

                  {/* OR Divider */}
                  <div className="relative mb-6">
                      <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300"></div></div>
                      <div className="relative flex justify-center text-sm"><span className="bg-hero-bg px-2 text-sm uppercase text-gray-500">Or</span></div>
                  </div>

                  {/* Email Button */}
                  <div className="mb-8">
                      <Button onClick={handleEmailSignup} className="h-12 w-full bg-brand-button text-base text-white hover:opacity-90">
                          <svg className="mr-3 h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.89 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                          Continue with email
                      </Button>
                  </div>

                  <p className="mt-6 text-center text-sm text-gray-600">
                      Already have an account?{' '}
                      <Link href="/professional-login" className="font-semibold text-brand-pink hover:underline">
                          Sign in
                      </Link>
                  </p>
              </div>
          </div>
      </div>
      <Footer />
    </>
  );
}