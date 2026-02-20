import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function GoogleCallback() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [userInfo, setUserInfo] = useState<any>(null);

  useEffect(() => {
    // Get the authorization code from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    const error = urlParams.get('error');

    if (error) {
      setStatus('error');
      return;
    }

    if (code) {
      // Simulate processing the authorization code
      
      // In production, this would:
      // 1. Send the code to your backend
      // 2. Backend exchanges code for access token with Google
      // 3. Backend gets user info from Google
      // 4. Backend creates/updates user in database
      // 5. Backend returns user session

      setTimeout(() => {
        // Simulate successful user data retrieval
        const simulatedUserData = {
          id: "google_123456789",
          firstName: "Marie",
          lastName: "Dubois",
          email: "marie.dubois@gmail.com",
          profilePicture: "https://lh3.googleusercontent.com/a/default-user=s96-c"
        };

        setUserInfo(simulatedUserData);
        setStatus('success');

        // Store user data in localStorage for the registration flow
        localStorage.setItem('googleUserData', JSON.stringify(simulatedUserData));

        // Redirect back to registration after a moment
        setTimeout(() => {
          setLocation('/professional-signup');
        }, 2000);
      }, 1500);
    } else {
      setStatus('error');
    }
  }, [setLocation]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-white flex items-center justify-center">
      <Card className="w-full max-w-md mx-6 shadow-xl border-0">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-2xl font-bold text-gray-900">
            Authentification Google
          </CardTitle>
        </CardHeader>
        
        <CardContent className="text-center space-y-6">
          {status === 'loading' && (
            <div className="space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
              <p className="text-gray-600">Connexion en cours avec Google...</p>
            </div>
          )}

          {status === 'success' && userInfo && (
            <div className="space-y-4">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
              <div>
                <p className="text-lg font-semibold text-gray-900">Connexion réussie !</p>
                <p className="text-gray-600">Bienvenue {userInfo.firstName} {userInfo.lastName}</p>
                <p className="text-sm text-gray-500">{userInfo.email}</p>
              </div>
              <p className="text-sm text-gray-600">Redirection vers l'inscription...</p>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
              <div>
                <p className="text-lg font-semibold text-gray-900">Erreur de connexion</p>
                <p className="text-gray-600">Impossible de se connecter avec Google</p>
              </div>
              <button
                onClick={() => setLocation('/professional-signup')}
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Retour à l'inscription
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}