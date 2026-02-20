import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { finalizeOnboarding } from "@/app/slices/authSlice";

export default function WelcomePage() {
  const [, navigate] = useLocation();
  const dispatch = useDispatch();
  const { user, isOnboardingComplete } = useSelector((state) => state.auth);
  const [isSaving, setIsSaving] = useState(false);
  const [shouldNavigate, setShouldNavigate] = useState(false);

  // If user has already completed onboarding, redirect to dashboard immediately
  useEffect(() => {
    if (isOnboardingComplete) {
      navigate('/dashboard');
    }
  }, [isOnboardingComplete, navigate]);

  // Watch for isOnboardingComplete to become true and navigate
  useEffect(() => {
    if (shouldNavigate && isOnboardingComplete) {
      navigate("/dashboard");
    }
  }, [isOnboardingComplete, shouldNavigate, navigate]);

  const handleAccessDashboard = async () => {
    setIsSaving(true);
    try {
      await dispatch(finalizeOnboarding()).unwrap();
      // Set flag to navigate when isOnboardingComplete becomes true
      setShouldNavigate(true);
    } catch (error) {
      alert("Could not finalize your setup.");
      navigate("/dashboard");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="max-w-md mx-auto px-6 text-center">
        <div className="relative mb-8 w-64 h-56 mx-auto">
          <div className="absolute bg-pink-400 bg-opacity-40 rounded-full" style={{ width: "162px", height: "30px", left: "90px", top: "9px", transform: "rotate(-29.56deg)" }}></div>
          <div className="absolute bg-pink-400 bg-opacity-40 rounded-full" style={{ width: "144px", height: "30px", left: "120px", top: "122px", transform: "rotate(-29.56deg)" }}></div>
          <div className="absolute bg-pink-400 bg-opacity-40 rounded-full" style={{ width: "40px", height: "30px", left: "200px", top: "26px", transform: "rotate(-29.56deg)" }}></div>
          <div className="absolute bg-pink-400 bg-opacity-40 rounded-full" style={{ width: "200px", height: "30px", left: "95px", top: "49px", transform: "rotate(-29.56deg)" }}></div>
          <div className="absolute left-8 top-2 w-2 h-2 bg-gradient-to-br from-pink-400 to-purple-400 rounded-full"></div>
          <div className="absolute left-32 top-1 w-1 h-1 bg-gradient-to-br from-pink-400 to-purple-400 rounded-full opacity-60"></div>
          <div className="absolute left-28 top-7 w-1 h-1 bg-gray-400 rounded-full"></div>
          <div className="absolute left-20 top-20 w-1 h-1 bg-gradient-to-br from-pink-400 to-purple-400 rounded-full opacity-40"></div>
          <div className="absolute bg-gradient-to-br from-pink-400 to-purple-400 rounded-full flex items-center justify-center" style={{ width: "139px", height: "140px", left: "50%", top: "42px", transform: "translateX(-50%)" }}>
            <Check className="w-16 h-16 text-white stroke-[8]" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 mb-4">Welcome to TressMee, {user?.firstName || "Professional"}!</h1>
        <p className="text-gray-600 text-lg mb-8">Your registration is complete.</p>
        <Button 
          onClick={handleAccessDashboard} 
          disabled={isSaving} 
          className="w-full py-4 text-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            "Access Your Dashboard"
          )}
        </Button>
        <p className="text-gray-500 text-sm mt-8">
          Need help?{" "}
          <button onClick={() => navigate("/contact")} className="text-pink-600 underline">
            contact us
          </button>{" "}
          anytime.
        </p>
      </div>
    </div>
  );
}