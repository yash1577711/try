import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { MapPin, Loader2, X } from 'lucide-react';
import { useJsApiLoader } from '@react-google-maps/api';
import { motion, AnimatePresence } from 'framer-motion';
import { colors } from '@/lib/colors';

// --- Type Definitions ---
interface AddressSuggestion {
  id: string;
  text: string;
  highlight: string;
  description: string;
  isUserInput?: boolean;
}

export interface AddressDetails {
  street: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  fullAddress: string;
  lat: number;
  lng: number;
}

interface AddressAutocompleteProps {
  value?: string;
  onChange: (value: string) => void;
  onAddressSelect: (address: AddressDetails) => void;
  placeholder?: string;
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
  iconPosition?: 'left' | 'right';
}

const HighlightedText = ({ text, highlight }: { text: string; highlight: string }) => {
  if (!highlight) return <span>{text}</span>;
  const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
  return (
    <span>
      {parts.map((part, i) =>
        part.toLowerCase() === highlight.toLowerCase() ? (
          <strong key={i} className="font-bold">{part}</strong>
        ) : (
          part
        )
      )}
    </span>
  );
};

const libraries: 'places'[] = ['places'];

export function AddressAutocomplete({
  value,
  onChange,
  onAddressSelect,
  placeholder = 'Enter your address',
  className = '',
  inputRef,
  iconPosition = 'left',
}: AddressAutocompleteProps) {
  // Ensure value is always a string to avoid controlled/uncontrolled warning
  // Use useMemo to ensure stable reference and always return a string
  const inputValue = React.useMemo(() => value ?? '', [value]);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [isSelected, setIsSelected] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const selectionInProgressRef = useRef(false); // Prevent blur from resetting during click selection
  const containerRef = useRef<HTMLDivElement>(null);
  const localInputRef = useRef<HTMLInputElement>(null);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  // Note: PlacesService is deprecated, but AutocompleteService still uses it for getPlacePredictions
  // We'll migrate Place details fetching to the new Place API
  const suggestionRefs = useRef<(HTMLLIElement | null)[]>([]);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDtIPVKNm-YRg-0RPaB3tiam1xuGtampj4') as string,
    libraries,
  });

  useEffect(() => {
    if (isLoaded && window.google) {
      autocompleteService.current = new window.google.maps.places.AutocompleteService();
      // Note: PlacesService initialization removed - using new Place API for getDetails
    }
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded || !autocompleteService.current || isSelected) return;

    const searchInput = inputValue.trim();
    if (searchInput.length === 0) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const handler = setTimeout(() => {
      setIsLoading(true);
      autocompleteService.current?.getPlacePredictions(
        {
          input: searchInput,
          componentRestrictions: { country: 'ca' },
          types: ['address'],
        },
        (predictions, status) => {
          setIsLoading(false);
          const formattedSuggestions: AddressSuggestion[] = 
            (predictions?.map((p) => ({
              id: p.place_id,
              text: p.description,
              highlight: p.structured_formatting.main_text,
              description: p.structured_formatting.secondary_text,
            })) || []);
          setSuggestions(formattedSuggestions);
          setShowSuggestions(true);
        }
      );
    }, 300);

    return () => clearTimeout(handler);
  }, [inputValue, isLoaded, isSelected]);

  const handleSuggestionClick = useCallback(
    (suggestion: AddressSuggestion) => {
      selectionInProgressRef.current = true;
      setIsSelecting(true);
      setIsSelected(true);
      setShowSuggestions(false);
      setSuggestions([]);
      setFocusedIndex(-1);
      onChange(suggestion.text);

      // Blur after a microtask so selection state is committed before blur handler runs
      const inputElement = inputRef?.current || localInputRef.current;
      if (inputElement) {
        queueMicrotask(() => {
          inputElement.blur();
        });
      }

      if (suggestion.isUserInput) {
        onAddressSelect({
          street: suggestion.text,
          city: '',
          province: '',
          postalCode: '',
          country: 'CA',
          fullAddress: suggestion.text,
          lat: 0,
          lng: 0,
        });
        // Reset selecting flag after a short delay
        setTimeout(() => {
          setIsSelecting(false);
          selectionInProgressRef.current = false;
        }, 150);
        return;
      }

      // Use new Place API instead of deprecated PlacesService
      if (!isLoaded || !window.google?.maps?.places) {
        setTimeout(() => {
          setIsSelecting(false);
          selectionInProgressRef.current = false;
        }, 150);
        return;
      }

      try {
        // Create Place instance using the new API
        const place = new window.google.maps.places.Place({ id: suggestion.id });
        
        // Fetch place details using the new API
        place.fetchFields({
          fields: ['addressComponents', 'formattedAddress', 'location']
        }).then((placeResult) => {
          const getComponent = (type: string, nameType: 'longName' | 'shortName' = 'longName') => {
            const component = placeResult.addressComponents?.find((c) => c.types.includes(type));
            return component ? (component[nameType] || '') : '';
          };
          
          const streetNumber = getComponent('street_number');
          const route = getComponent('route');

          const selectedAddress: AddressDetails = {
            street: `${streetNumber} ${route}`.trim(),
            city: getComponent('locality') || getComponent('sublocality_level_1'),
            province: getComponent('administrative_area_level_1', 'shortName'),
            postalCode: getComponent('postal_code'),
            country: getComponent('country', 'shortName'),
            fullAddress: placeResult.formattedAddress || suggestion.text,
            lat: placeResult.location?.lat() || 0,
            lng: placeResult.location?.lng() || 0,
          };

          onAddressSelect(selectedAddress);
          setTimeout(() => {
            setIsSelecting(false);
            selectionInProgressRef.current = false;
          }, 150);
        }).catch((error) => {
          console.error('Error fetching place details:', error);
          // Fallback: use suggestion text as address
          onAddressSelect({
            street: suggestion.text,
            city: '',
            province: '',
            postalCode: '',
            country: 'CA',
            fullAddress: suggestion.text,
            lat: 0,
            lng: 0,
          });
          setTimeout(() => {
            setIsSelecting(false);
            selectionInProgressRef.current = false;
          }, 150);
        });
      } catch (error) {
        console.error('Error creating Place instance:', error);
        // Fallback: use suggestion text as address
        onAddressSelect({
          street: suggestion.text,
          city: '',
          province: '',
          postalCode: '',
          country: 'CA',
          fullAddress: suggestion.text,
          lat: 0,
          lng: 0,
        });
        setTimeout(() => {
          setIsSelecting(false);
          selectionInProgressRef.current = false;
        }, 150);
      }
    },
    [onChange, onAddressSelect, inputRef, isLoaded]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!showSuggestions || suggestions.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const next = Math.min(prev + 1, suggestions.length - 1);
          suggestionRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const next = Math.max(prev - 1, 0);
          suggestionRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'Enter' && focusedIndex >= 0) {
        e.preventDefault();
        handleSuggestionClick(suggestions[focusedIndex]);
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
        setFocusedIndex(-1);
        setIsSelected(false);
      }
    },
    [suggestions, focusedIndex, handleSuggestionClick]
  );

  const handleClear = () => {
    onChange('');
    setSuggestions([]);
    setShowSuggestions(false);
    setFocusedIndex(-1);
    setIsSelected(false);
    const inputElement = inputRef?.current || localInputRef.current;
    inputElement?.focus();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setFocusedIndex(-1);
        // Don't reset isSelected here - let the blur handler manage it
      }
    };
    
    const handleCloseAllDropdowns = () => {
      setShowSuggestions(false);
      setFocusedIndex(-1);
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('closeAllDropdowns', handleCloseAllDropdowns);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('closeAllDropdowns', handleCloseAllDropdowns);
    };
  }, []);

  if (loadError) {
    return (
      <div className="text-red-500 text-xs p-3" role="alert">
        Error loading Google Maps. Please check API key.
      </div>
    );
  }

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      <div className="relative">
        {!isLoaded ? (
          <div className="relative">
            <Input
              placeholder="Loading address search..."
              disabled
              className="w-full h-12 px-4 pl-12 pr-12 bg-gray-50 border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 transition-all duration-200"
              aria-disabled="true"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
            </div>
          </div>
        ) : (
          <div className="relative">
            <Input
              type="text"
              placeholder={placeholder}
              value={inputValue || ''}
              onChange={(e) => {
                const newValue = e.target.value;
                onChange(newValue);
                // Reset selection state when user types
                setIsSelected(false);
                setIsSelecting(false);
                setFocusedIndex(-1);
                setShowSuggestions(newValue.length > 0);
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#FF63E9';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 99, 233, 0.2)';
                // Don't show suggestions on focus - only show when user types
                if (inputValue.length > 0 && !isSelected && !isSelecting) {
                  // Re-trigger search if there's a value
                  setIsSelected(false);
                }
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#E5E7EB';
                e.currentTarget.style.boxShadow = 'none';
                setTimeout(() => {
                  setShowSuggestions(false);
                  setFocusedIndex(-1);
                  // Don't reset isSelected when user just clicked a suggestion (prevents "unselect" bug)
                  if (!selectionInProgressRef.current && !isSelecting) {
                    setIsSelected(false);
                  }
                }, 150);
              }}
              onKeyDown={handleKeyDown}
              ref={inputRef || localInputRef}
              className={`w-full h-12 px-4 ${iconPosition === 'left' ? 'pl-12 pr-12' : 'pl-4 pr-12'} bg-white border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 transition-all duration-200 hover:border-gray-300`}
              aria-autocomplete="list"
              aria-controls="suggestions-list"
              aria-expanded={showSuggestions}
            />
            
            {/* Map Pin Icon */}
            {iconPosition === 'left' && (
              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                {isLoading ? (
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                ) : (
                  <MapPin className="w-5 h-5 text-gray-400" />
                )}
              </div>
            )}
            {iconPosition === 'right' && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                {isLoading ? (
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                ) : (
                  <MapPin className="w-5 h-5 text-gray-400" />
                )}
              </div>
            )}

            {/* Clear Button */}
            {value && iconPosition === 'left' && (
              <button
                onClick={handleClear}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-100 rounded-full transition-colors duration-150"
                aria-label="Clear address input"
              >
                <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
              </button>
            )}
            {value && iconPosition === 'right' && (
              <button
                onClick={handleClear}
                className="absolute right-12 top-1/2 -translate-y-1/2 p-1.5 hover:bg-gray-100 rounded-full transition-colors duration-150"
                aria-label="Clear address input"
              >
                <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-[1000000] max-h-80 overflow-y-auto backdrop-blur-sm"
            style={{ zIndex: 1000000 }}
            role="listbox"
            id="suggestions-list"
          >
            {suggestions.length > 0 ? (
              <ul className="py-2">
                {suggestions.map((suggestion, index) => (
                  <li
                    key={`${suggestion.id}-${index}`}
                    ref={(el) => (suggestionRefs.current[index] = el)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className={`px-4 py-3 cursor-pointer text-sm text-gray-800 transition-all duration-150 ${
                      focusedIndex === index 
                        ? 'border-l-4' 
                        : ''
                    } ${suggestion.isUserInput ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                    style={focusedIndex === index ? { 
                      backgroundColor: 'rgba(255, 99, 233, 0.1)', 
                      borderLeftColor: colors.pink 
                    } : {}}
                    onMouseEnter={(e) => {
                      if (focusedIndex !== index && !suggestion.isUserInput) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (focusedIndex !== index && !suggestion.isUserInput) {
                        e.currentTarget.style.backgroundColor = '';
                      }
                    }}
                    role="option"
                    aria-selected={focusedIndex === index}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900">
                        <HighlightedText text={suggestion.highlight} highlight={value} />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        <HighlightedText text={suggestion.description} highlight={value} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-6 text-center">
                <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">
                  No addresses found matching "{value}"
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Try a different location or check your spelling
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}