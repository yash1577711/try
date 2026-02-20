import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Upload, X, Camera, Instagram, Facebook } from 'lucide-react';
import ProgressIndicator from '@/components/ProgressIndicator';

interface ValidationErrors {
  address?: string[];
  experience?: string[];
  bio?: string[];
  travel?: string[];
  payment?: string[];
  photos?: string[];
}

export default function ProfessionalProfileForm() {
  const [, setLocation] = useLocation();
  
  // Form data
  const [fullAddress, setFullAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [professionalBio, setProfessionalBio] = useState('');
  const [providesHomeServices, setProvidesHomeServices] = useState(false);
  const [travelDistance, setTravelDistance] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<string[]>([]);
  const [workPhotos, setWorkPhotos] = useState<string[]>(['', '', '', '', '']);
  const [instagramLink, setInstagramLink] = useState('');
  const [facebookLink, setFacebookLink] = useState('');
  
  // Validation and UI state
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load saved data on component mount
  useEffect(() => {
    const savedData = JSON.parse(localStorage.getItem('professionalData') || '{}');
    if (savedData.fullAddress) setFullAddress(savedData.fullAddress);
    if (savedData.city) setCity(savedData.city);
    if (savedData.province) setProvince(savedData.province);
    if (savedData.postalCode) setPostalCode(savedData.postalCode);
    if (savedData.experienceLevel) setExperienceLevel(savedData.experienceLevel);
    if (savedData.professionalBio) setProfessionalBio(savedData.professionalBio);
    if (savedData.providesHomeServices !== undefined) setProvidesHomeServices(savedData.providesHomeServices);
    if (savedData.travelDistance) setTravelDistance(savedData.travelDistance);
    if (savedData.paymentMethods) setPaymentMethods(savedData.paymentMethods);
    if (savedData.workPhotos) setWorkPhotos(savedData.workPhotos);
    if (savedData.instagramLink) setInstagramLink(savedData.instagramLink);
    if (savedData.facebookLink) setFacebookLink(savedData.facebookLink);
  }, []);

  const handlePaymentMethodChange = (method: string) => {
    setPaymentMethods(prev => {
      if (prev.includes(method)) {
        return prev.filter(m => m !== method);
      } else {
        return [...prev, method];
      }
    });
    clearValidationErrors();
  };

  const handlePhotoUpload = (index: number, url: string) => {
    setWorkPhotos(prev => {
      const newPhotos = [...prev];
      newPhotos[index] = url;
      return newPhotos;
    });
    clearValidationErrors();
  };

  const handlePhotoRemove = (index: number) => {
    setWorkPhotos(prev => {
      const newPhotos = [...prev];
      newPhotos[index] = '';
      return newPhotos;
    });
  };

  const clearValidationErrors = () => {
    setValidationErrors({});
  };

  const validateForm = (): ValidationErrors => {
    const errors: ValidationErrors = {};

    // Address validation
    const addressErrors: string[] = [];
    if (!fullAddress.trim()) addressErrors.push('Please enter your complete address');
    if (!city.trim()) addressErrors.push('Please enter your city');
    if (!province.trim()) addressErrors.push('Please enter your province');
    if (!postalCode.trim()) addressErrors.push('Please enter your postal code');
    if (addressErrors.length > 0) errors.address = addressErrors;

    // Experience validation
    if (!experienceLevel) {
      errors.experience = ['Please select your experience level'];
    }

    // Bio validation
    if (!professionalBio.trim()) {
      errors.bio = ['Please write a professional bio for your profile'];
    } else if (professionalBio.trim().length < 50) {
      errors.bio = ['Professional bio should be at least 50 characters'];
    }

    // Travel distance validation
    if (providesHomeServices && !travelDistance) {
      errors.travel = ['Please select your maximum travel distance'];
    }

    // Payment methods validation
    if (paymentMethods.length === 0) {
      errors.payment = ['Please select at least one payment method'];
    }

    // Photos validation
    const uploadedPhotos = workPhotos.filter(photo => photo.trim() !== '');
    if (uploadedPhotos.length < 4) {
      errors.photos = ['Please upload at least 4 photos of your work'];
    }

    return errors;
  };

  const scrollToError = (errors: ValidationErrors) => {
    const errorSections = Object.keys(errors);
    if (errorSections.length > 0) {
      const firstErrorSection = errorSections[0];
      const element = document.getElementById(`section-${firstErrorSection}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    
    // Validate form
    const errors = validateForm();
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      scrollToError(errors);
      setIsSubmitting(false);
      return;
    }

    // Clear any previous errors
    setValidationErrors({});
    
    // Save data and continue
    const professionalData = JSON.parse(localStorage.getItem('professionalData') || '{}');
    professionalData.fullAddress = fullAddress;
    professionalData.city = city;
    professionalData.province = province;
    professionalData.postalCode = postalCode;
    professionalData.experienceLevel = experienceLevel;
    professionalData.professionalBio = professionalBio;
    professionalData.providesHomeServices = providesHomeServices;
    professionalData.travelDistance = travelDistance;
    professionalData.paymentMethods = paymentMethods;
    professionalData.workPhotos = workPhotos;
    professionalData.instagramLink = instagramLink;
    professionalData.facebookLink = facebookLink;
    
    localStorage.setItem('professionalData', JSON.stringify(professionalData));
    
    // Continue to next step (subscription selection)
    setLocation('/subscription-selection');
    setIsSubmitting(false);
  };

  const handleBack = () => {
    // Save current data before going back
    const professionalData = JSON.parse(localStorage.getItem('professionalData') || '{}');
    professionalData.fullAddress = fullAddress;
    professionalData.city = city;
    professionalData.province = province;
    professionalData.postalCode = postalCode;
    professionalData.experienceLevel = experienceLevel;
    professionalData.professionalBio = professionalBio;
    professionalData.providesHomeServices = providesHomeServices;
    professionalData.travelDistance = travelDistance;
    professionalData.paymentMethods = paymentMethods;
    professionalData.workPhotos = workPhotos;
    professionalData.instagramLink = instagramLink;
    professionalData.facebookLink = facebookLink;
    localStorage.setItem('professionalData', JSON.stringify(professionalData));
    
    setLocation('/professional-services');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 lg:py-6">
            <button 
              onClick={handleBack}
              className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </button>
            <div className="text-sm text-gray-500">
              Step 4 of 6
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="text-center mb-8 lg:mb-12">
          <h1 className="text-2xl lg:text-4xl font-bold text-gray-900 mb-4">
            Complete Your Professional Profile
          </h1>
          <p className="text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto">
            Help clients find and book your services by providing your location, experience, and work samples
          </p>
        </div>

        <div className="space-y-8 lg:space-y-12">
          {/* Address Section */}
          <section id="section-address" className="bg-white">
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-6">
              Business Address
            </h2>
            
            {validationErrors.address && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <ul className="text-red-600 text-sm space-y-1">
                  {validationErrors.address.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Complete Address
                </label>
                <Input
                  type="text"
                  placeholder="123 Main Street, Apt 4B"
                  value={fullAddress}
                  onChange={(e) => {
                    setFullAddress(e.target.value);
                    clearValidationErrors();
                  }}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City
                </label>
                <Input
                  type="text"
                  placeholder="Montreal"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    clearValidationErrors();
                  }}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Province
                </label>
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    clearValidationErrors();
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                >
                  <option value="">Select Province</option>
                  <option value="Alberta">Alberta</option>
                  <option value="British Columbia">British Columbia</option>
                  <option value="Manitoba">Manitoba</option>
                  <option value="New Brunswick">New Brunswick</option>
                  <option value="Newfoundland and Labrador">Newfoundland and Labrador</option>
                  <option value="Northwest Territories">Northwest Territories</option>
                  <option value="Nova Scotia">Nova Scotia</option>
                  <option value="Nunavut">Nunavut</option>
                  <option value="Ontario">Ontario</option>
                  <option value="Prince Edward Island">Prince Edward Island</option>
                  <option value="Quebec">Quebec</option>
                  <option value="Saskatchewan">Saskatchewan</option>
                  <option value="Yukon">Yukon</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Postal Code
                </label>
                <Input
                  type="text"
                  placeholder="H1A 1A1"
                  value={postalCode}
                  onChange={(e) => {
                    setPostalCode(e.target.value.toUpperCase());
                    clearValidationErrors();
                  }}
                  className="w-full"
                />
              </div>
            </div>
          </section>

          {/* Experience Level Section */}
          <section id="section-experience" className="bg-white">
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-6">
              Experience Level
            </h2>
            
            {validationErrors.experience && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <ul className="text-red-600 text-sm space-y-1">
                  {validationErrors.experience.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            <select
              value={experienceLevel}
              onChange={(e) => {
                setExperienceLevel(e.target.value);
                clearValidationErrors();
              }}
              className="w-full lg:w-1/2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="">Select your experience level</option>
              <option value="Less than 1 year">Less than 1 year</option>
              <option value="1-2 years">1-2 years</option>
              <option value="3-5 years">3-5 years</option>
              <option value="6-10 years">6-10 years</option>
              <option value="More than 10 years">More than 10 years</option>
            </select>
          </section>

          {/* Professional Bio Section */}
          <section id="section-bio" className="bg-white">
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-6">
              Professional Bio
            </h2>
            
            {validationErrors.bio && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <ul className="text-red-600 text-sm space-y-1">
                  {validationErrors.bio.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tell clients about yourself and your expertise
              </label>
              <Textarea
                placeholder="Write about your experience, specialties, and what makes you unique as a beauty professional..."
                value={professionalBio}
                onChange={(e) => {
                  setProfessionalBio(e.target.value);
                  clearValidationErrors();
                }}
                className="w-full min-h-32"
                rows={4}
              />
              <p className="text-sm text-gray-500 mt-2">
                {professionalBio.length}/500 characters (minimum 50 characters)
              </p>
            </div>
          </section>

          {/* Social Media Links Section */}
          <section className="bg-white">
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-4">
              Social Media Links (Optional)
            </h2>
            <p className="text-gray-600 mb-6">
              Add your social media links to help clients find and connect with you
            </p>
            
            <div className="space-y-4">
              {/* Instagram Link */}
              <div className="relative">
                <Instagram className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="https://instagram.com/yourusername"
                  value={instagramLink}
                  onChange={(e) => setInstagramLink(e.target.value)}
                  className="pl-12 py-4 text-lg border-gray-300 focus:border-pink-500"
                />
              </div>
              
              {/* Facebook Link */}
              <div className="relative">
                <Facebook className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="https://facebook.com/yourpage"
                  value={facebookLink}
                  onChange={(e) => setFacebookLink(e.target.value)}
                  className="pl-12 py-4 text-lg border-gray-300 focus:border-pink-500"
                />
              </div>
            </div>
          </section>

          {/* Home Services Section */}
          <section id="section-travel" className="bg-white">
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-6">
              Home Services
            </h2>
            
            {validationErrors.travel && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <ul className="text-red-600 text-sm space-y-1">
                  {validationErrors.travel.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Would you like to offer beauty services at your client's home?
                </label>
                <div className="flex items-center space-x-6">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="homeServices"
                      checked={providesHomeServices === true}
                      onChange={() => {
                        setProvidesHomeServices(true);
                        clearValidationErrors();
                      }}
                      className="w-4 h-4 text-pink-600 border-gray-300 focus:ring-pink-500"
                    />
                    <span className="ml-2 text-gray-700">Yes</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="homeServices"
                      checked={providesHomeServices === false}
                      onChange={() => {
                        setProvidesHomeServices(false);
                        setTravelDistance('');
                        clearValidationErrors();
                      }}
                      className="w-4 h-4 text-pink-600 border-gray-300 focus:ring-pink-500"
                    />
                    <span className="ml-2 text-gray-700">No</span>
                  </label>
                </div>
              </div>

              {providesHomeServices && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum travel distance
                  </label>
                  <select
                    value={travelDistance}
                    onChange={(e) => {
                      setTravelDistance(e.target.value);
                      clearValidationErrors();
                    }}
                    className="w-full lg:w-1/2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  >
                    <option value="">Select maximum distance</option>
                    <option value="5km">5 km</option>
                    <option value="10km">10 km</option>
                    <option value="15km">15 km</option>
                    <option value="20km">20 km</option>
                    <option value="25km">25 km</option>
                  </select>
                </div>
              )}
            </div>
          </section>

          {/* Payment Methods Section */}
          <section id="section-payment" className="bg-white">
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-6">
              Payment Methods
            </h2>
            
            {validationErrors.payment && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <ul className="text-red-600 text-sm space-y-1">
                  {validationErrors.payment.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                What types of payments do you accept from customers? (Select all that apply)
              </label>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {[
                  { id: 'cash', label: 'Cash' },
                  { id: 'credit-debit', label: 'Credit/Debit Card' },
                  { id: 'interac', label: 'Interac' }
                ].map((method) => (
                  <label
                    key={method.id}
                    className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      paymentMethods.includes(method.id)
                        ? 'border-pink-500 bg-pink-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={paymentMethods.includes(method.id)}
                      onChange={() => handlePaymentMethodChange(method.id)}
                      className="w-5 h-5 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
                    />
                    <span className="ml-3 text-gray-700 font-medium">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Photos Section */}
          <section id="section-photos" className="bg-white">
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-4">
              Add Photos of Your Work
            </h2>
            <p className="text-gray-600 mb-6">
              Profiles with at least 4 photos are 3x more likely to get a booking
            </p>
            
            {validationErrors.photos && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <ul className="text-red-600 text-sm space-y-1">
                  {validationErrors.photos.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mb-6">
              <p className="text-pink-600 text-sm mb-4 flex items-center">
                <Camera className="w-4 h-4 mr-2" />
                Upload high-quality photos showcasing your best work
              </p>
              
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                {workPhotos.map((photo, index) => (
                  <div
                    key={index}
                    className="relative aspect-square border-2 border-dashed border-gray-300 rounded-lg hover:border-pink-400 transition-colors"
                  >
                    {photo ? (
                      <div className="relative w-full h-full">
                        <img
                          src={photo}
                          alt={`Work sample ${index + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <button
                          onClick={() => handlePhotoRemove(index)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-2 cursor-pointer">
                        <Upload className="w-6 h-6 text-gray-400 mb-2" />
                        <span className="text-xs text-gray-500 text-center">
                          {index < 3 ? 'Required' : 'Optional'}
                        </span>
                        <input
                          type="url"
                          placeholder="Image URL"
                          onChange={(e) => handlePhotoUpload(index, e.target.value)}
                          className="w-full mt-2 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-pink-500"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Photo Tips */}
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center mb-3">
                <Camera className="w-5 h-5 text-purple-600 mr-2" />
                <span className="font-medium text-purple-900">Photo Tips:</span>
              </div>
              <ul className="text-purple-800 text-sm space-y-1">
                <li>• Use good lighting and clear, high-resolution images</li>
                <li>• Show before/after transformations when possible</li>
                <li>• Include variety in your work (different styles, clients)</li>
                <li>• Ensure photos are your own work only</li>
              </ul>
            </div>
          </section>

          {/* Social Media Links Section */}
          <section className="bg-white">
            <h2 className="text-xl lg:text-2xl font-semibold text-gray-900 mb-4">
              Social Media Links (Optional)
            </h2>
            <p className="text-gray-600 mb-6">
              Add your social media links to help clients find and connect with you
            </p>
            
            <div className="space-y-4">
              {/* Instagram Link */}
              <div className="relative">
                <Instagram className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="https://instagram.com/yourusername"
                  value={instagramLink}
                  onChange={(e) => setInstagramLink(e.target.value)}
                  className="pl-12 py-4 text-lg border-gray-300 focus:border-pink-500"
                />
              </div>
              
              {/* Facebook Link */}
              <div className="relative">
                <Facebook className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="https://facebook.com/yourpage"
                  value={facebookLink}
                  onChange={(e) => setFacebookLink(e.target.value)}
                  className="pl-12 py-4 text-lg border-gray-300 focus:border-pink-500"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Continue Button */}
        <div className="mt-12 flex justify-center">
          <Button
            onClick={handleContinue}
            disabled={isSubmitting}
            className="bg-[#FF63E9] hover:bg-[#E055D1] text-white px-8 py-4 lg:py-6 text-lg lg:text-xl font-semibold rounded-lg min-w-48"
          >
            {isSubmitting ? 'Saving...' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  );
}