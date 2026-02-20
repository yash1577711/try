import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { useLanguage } from './LanguageContext';

const LocationContext = createContext({
  location: null,
  setLocation: (newLocation) => {},
  requestLocation: () => {},
  hasCheckedLocation: false,
});

export const useLocationContext = () => useContext(LocationContext);

export const LocationProvider = ({ children }) => {
  const [location, setLocationState] = useState(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [hasCheckedLocation, setHasCheckedLocation] = useState(false);

  useEffect(() => {
    const savedLocation = localStorage.getItem('userLocation');
    if (savedLocation) {
      setLocationState(JSON.parse(savedLocation));
    }
    setHasCheckedLocation(true);
  }, []);

  const setLocation = (newLocation) => {
    if (newLocation) {
      localStorage.setItem('userLocation', JSON.stringify(newLocation));
      setLocationState(newLocation);
      setIsLocationModalOpen(false);
    }
  };

  const requestLocation = useCallback(() => {
    const hasDismissed = sessionStorage.getItem('locationPromptDismissed');
    if (!location && !hasDismissed) {
      setIsLocationModalOpen(true);
    }
  }, [location]);

  const handleModalClose = () => {
    sessionStorage.setItem('locationPromptDismissed', 'true');
    setIsLocationModalOpen(false);
  };

  return (
    <LocationContext.Provider value={{ location, setLocation, requestLocation, hasCheckedLocation }}>
      {children}
      <LocationPermissionModal 
        isOpen={isLocationModalOpen} 
        onClose={handleModalClose}
        onLocationSet={setLocation}
      />
    </LocationContext.Provider>
  );
};

const LocationPermissionModal = ({ isOpen, onClose, onLocationSet }) => {
  const { t } = useLanguage();
  const [selectedAddress, setSelectedAddress] = useState('');
  const [error, setError] = useState(null);

  const handleSelect = (addressDetails) => {
    onLocationSet({ address: addressDetails.fullAddress });
  };

  const handleUseCurrentLocation = async () => {
    // Check if the app is running in a secure context
    if (!window.isSecureContext) {
      setError(t('locationModal.secureContextError'));
      return;
    }

    if (navigator.geolocation) {
      try {
        setError(null);
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            
            // Call reverse geocoding API
            const address = await reverseGeocode(latitude, longitude);
            
            onLocationSet({
              lat: latitude,
              lng: longitude,
              address: address || t('locationModal.yourCurrentLocation'),
            });
          },
          (err) => {
            let errorMessage = t('locationModal.couldNotGetLocation');
            switch (err.code) {
              case err.PERMISSION_DENIED:
                errorMessage = t('locationModal.locationDenied');
                break;
              case err.POSITION_UNAVAILABLE:
                errorMessage = t('locationModal.locationUnavailable');
                break;
              case err.TIMEOUT:
                errorMessage = t('locationModal.locationTimeout');
                break;
              default:
                errorMessage = t('locationModal.locationError');
            }
            setError(errorMessage);
          },
          { timeout: 10000, maximumAge: 60000 } // Options: 10s timeout, allow cached position up to 60s
        );
      } catch (error) {
        setError(t('locationModal.unexpectedError'));
      }
    } else {
      setError(t('locationModal.geolocationNotSupported'));
    }
  };

  // Reverse geocoding using Google Maps Geocoding API
  const reverseGeocode = async (lat, lng) => {
    try {
      // Replace with your Google Maps API key
      const apiKey = 'AIzaSyDtIPVKNm-YRg-0RPaB3tiam1xuGtampj4';
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
      );
      const data = await response.json();
      if (data.status === 'OK' && data.results && data.results.length > 0) {
        return data.results[0].formatted_address;
      } else if (data.status === 'ZERO_RESULTS') {
        return t('locationModal.noAddressFound');
      } else {
        throw new Error(data.error_message || t('locationModal.reverseGeocodeError'));
      }
    } catch (error) {
      setError(`${t('locationModal.reverseGeocodeError')}: ${error.message}`);
      return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[95vw] max-w-[95vw] sm:w-[90vw] sm:max-w-[425px] md:max-w-[500px] lg:max-w-[550px] p-3 sm:p-4 md:p-5 lg:p-6 mx-auto left-1/2 -translate-x-1/2">
        <DialogHeader className="space-y-1 sm:space-y-1.5 md:space-y-2 pr-6 sm:pr-8 md:pr-10">
          <DialogTitle className="text-base sm:text-lg md:text-xl lg:text-2xl font-semibold leading-tight text-left sm:text-left">
            {t('locationModal.title')}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm md:text-base text-left sm:text-left mt-1 sm:mt-1.5">
            {t('locationModal.description')}
          </DialogDescription>
        </DialogHeader>
        <div className="py-2 sm:py-3 md:py-4 space-y-3 sm:space-y-4">
          {error && (
            <div className="text-red-500 text-xs sm:text-sm md:text-base px-2 sm:px-3 py-1.5 sm:py-2 rounded-md bg-red-50 border border-red-200">
              {error}
            </div>
          )}
          <div className="w-full">
          <AddressAutocomplete
            value={selectedAddress}
            onChange={setSelectedAddress}
            onAddressSelect={handleSelect}
            placeholder={t('locationModal.enterAddress')}
          />
          </div>
          <div className="relative my-2 sm:my-3 md:my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-2 sm:px-3 md:px-4 bg-background text-muted-foreground text-xs sm:text-sm md:text-base">
                {t('locationModal.or')}
              </span>
            </div>
          </div>
          <Button 
            onClick={handleUseCurrentLocation} 
            variant="outline" 
            className="w-full h-10 sm:h-11 md:h-12 text-xs sm:text-sm md:text-base font-medium border-[#FF63E9] text-[#FF63E9] hover:bg-[#FF63E9] hover:text-white transition-colors duration-200"
          >
            {t('locationModal.useCurrentLocation')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
