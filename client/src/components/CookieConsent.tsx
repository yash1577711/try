import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { X, Settings } from 'lucide-react';

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
}

const COOKIE_CONSENT_KEY = 'tressmee_cookie_consent';
const COOKIE_PREFERENCES_KEY = 'tressmee_cookie_preferences';

const CookieConsent: React.FC = () => {
  const { t, language } = useLanguage();
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true, // Always true, cannot be disabled
    analytics: false,
    marketing: false,
    functional: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    const savedPreferences = localStorage.getItem(COOKIE_PREFERENCES_KEY);

    if (!consent) {
      // Show banner if no consent has been given
      setShowBanner(true);
    } else if (savedPreferences) {
      // Load saved preferences
      try {
        const parsed = JSON.parse(savedPreferences);
        setPreferences(parsed);
      } catch (e) {
        console.error('Error parsing cookie preferences:', e);
      }
    }
  }, []);

  const savePreferences = (prefs: CookiePreferences) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'true');
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(prefs));
    setPreferences(prefs);
    setShowBanner(false);
    setShowPreferences(false);
    
    // Apply cookie preferences (you can add actual cookie setting logic here)
    applyCookiePreferences(prefs);
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      essential: true,
      analytics: true,
      marketing: true,
      functional: true,
    };
    savePreferences(allAccepted);
  };

  const handleRejectAll = () => {
    const onlyEssential: CookiePreferences = {
      essential: true,
      analytics: false,
      marketing: false,
      functional: false,
    };
    savePreferences(onlyEssential);
  };

  const handleSavePreferences = () => {
    savePreferences(preferences);
  };

  const applyCookiePreferences = (prefs: CookiePreferences) => {
    // Apply cookie preferences
    // Essential cookies are always enabled
    if (prefs.analytics) {
      // Enable analytics cookies (e.g., Google Analytics)
      // Example: gtag('consent', 'update', { analytics_storage: 'granted' });
    } else {
      // Disable analytics cookies
      // Example: gtag('consent', 'update', { analytics_storage: 'denied' });
    }

    if (prefs.marketing) {
      // Enable marketing cookies
      // Example: gtag('consent', 'update', { ad_storage: 'granted' });
    } else {
      // Disable marketing cookies
      // Example: gtag('consent', 'update', { ad_storage: 'denied' });
    }

    if (prefs.functional) {
      // Enable functional cookies
    } else {
      // Disable functional cookies
    }
  };

  if (!showBanner) {
    return null;
  }

  return (
    <>
      {/* Cookie Consent Banner */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 shadow-lg"
        style={{
          borderColor: colors.pink,
          borderTopWidth: '2px',
        }}
      >
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2" style={{ color: colors.pink }}>
                {t('cookieConsent.title')}
              </h3>
              <p className="text-sm text-gray-600">
                {t('cookieConsent.description')}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
              <Button
                variant="outline"
                onClick={() => setShowPreferences(true)}
                className="border transition-colors w-full sm:w-auto"
                style={{
                  borderColor: colors.pink,
                  color: colors.pink,
                  backgroundColor: 'white',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                <Settings className="w-4 h-4 mr-2" />
                {t('cookieConsent.preferences')}
              </Button>
              <div className="flex flex-row gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={handleRejectAll}
                  className="border transition-colors flex-1 sm:flex-none"
                style={{
                  borderColor: '#E5E7EB',
                  color: '#6B7280',
                  backgroundColor: 'white',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#F9FAFB';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                {t('cookieConsent.rejectAll')}
              </Button>
              <Button
                onClick={handleAcceptAll}
                  className="text-white transition-colors shadow-md hover:shadow-lg flex-1 sm:flex-none"
                style={{
                  backgroundColor: colors.pink,
                  boxShadow: '0 4px 6px rgba(255, 99, 233, 0.3)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#E452E1';
                  e.currentTarget.style.boxShadow = '0 6px 8px rgba(255, 99, 233, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.pink;
                  e.currentTarget.style.boxShadow = '0 4px 6px rgba(255, 99, 233, 0.3)';
                }}
              >
                {t('cookieConsent.acceptAll')}
              </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cookie Preferences Dialog */}
      <Dialog open={showPreferences} onOpenChange={setShowPreferences}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold" style={{ color: colors.pink }}>
              {t('cookieConsent.preferences')}
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              {t('cookieConsent.description')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Essential Cookies */}
            <div className="p-4 border rounded-lg" style={{ borderColor: '#E5E7EB' }}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Label className="text-base font-semibold text-gray-900">
                      {t('cookieConsent.essential')}
                    </Label>
                    <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)', color: colors.pink }}>
                      {t('cookieConsent.required')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {t('cookieConsent.essentialDesc')}
                  </p>
                </div>
                <Switch
                  checked={preferences.essential}
                  disabled={true}
                  className="ml-4"
                />
              </div>
            </div>

            {/* Analytics Cookies */}
            <div className="p-4 border rounded-lg" style={{ borderColor: '#E5E7EB' }}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <Label className="text-base font-semibold text-gray-900">
                    {t('cookieConsent.analytics')}
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    {t('cookieConsent.analyticsDesc')}
                  </p>
                </div>
                <Switch
                  checked={preferences.analytics}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, analytics: checked })
                  }
                  className="ml-4"
                />
              </div>
            </div>

            {/* Marketing Cookies */}
            <div className="p-4 border rounded-lg" style={{ borderColor: '#E5E7EB' }}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <Label className="text-base font-semibold text-gray-900">
                    {t('cookieConsent.marketing')}
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    {t('cookieConsent.marketingDesc')}
                  </p>
                </div>
                <Switch
                  checked={preferences.marketing}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, marketing: checked })
                  }
                  className="ml-4"
                />
              </div>
            </div>

            {/* Functional Cookies */}
            <div className="p-4 border rounded-lg" style={{ borderColor: '#E5E7EB' }}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <Label className="text-base font-semibold text-gray-900">
                    {t('cookieConsent.functional')}
                  </Label>
                  <p className="text-sm text-gray-600 mt-1">
                    {t('cookieConsent.functionalDesc')}
                  </p>
                </div>
                <Switch
                  checked={preferences.functional}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, functional: checked })
                  }
                  className="ml-4"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t" style={{ borderColor: '#E5E7EB' }}>
            <Button
              variant="outline"
              onClick={() => setShowPreferences(false)}
              className="border transition-colors"
              style={{
                borderColor: '#E5E7EB',
                color: '#6B7280',
                backgroundColor: 'white',
              }}
            >
              {language === 'fr' ? 'Annuler' : 'Cancel'}
            </Button>
            <Button
              onClick={handleSavePreferences}
              className="text-white transition-colors shadow-md hover:shadow-lg"
              style={{
                backgroundColor: colors.pink,
                boxShadow: '0 4px 6px rgba(255, 99, 233, 0.3)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#E452E1';
                e.currentTarget.style.boxShadow = '0 6px 8px rgba(255, 99, 233, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = colors.pink;
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(255, 99, 233, 0.3)';
              }}
            >
              {t('cookieConsent.savePreferences')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CookieConsent;

