import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, CreditCard, Shield, Check } from 'lucide-react';

export default function ProfessionalPayment() {
  const [, setLocation] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [professionalName, setProfessionalName] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [planPrice, setPlanPrice] = useState('19.95');
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    billingAddress: '',
    city: '',
    province: '',
    postalCode: ''
  });

  useEffect(() => {
    // Get professional data from localStorage
    const professionalData = JSON.parse(localStorage.getItem('professionalData') || '{}');
    if (professionalData.firstName) {
      setProfessionalName(professionalData.firstName);
    }
    if (professionalData.selectedPlan) {
      setSelectedPlan(professionalData.selectedPlan);
      setPlanPrice(professionalData.selectedPlan === 'premium' ? '39.99' : '19.95');
    }
  }, []);

  const handleBack = () => {
    setLocation('/professional-plan');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setFormData(prev => ({
      ...prev,
      cardNumber: formatted
    }));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiryDate(e.target.value);
    setFormData(prev => ({
      ...prev,
      expiryDate: formatted
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Save payment information and complete professional setup
      const professionalData = JSON.parse(localStorage.getItem('professionalData') || '{}');
      const updatedData = {
        ...professionalData,
        plan: selectedPlan, // Ensure plan is saved in professionalData
        paymentCompleted: true,
        paymentMethod: {
          cardNumber: formData.cardNumber.replace(/\s/g, '').slice(-4), // Only store last 4 digits
          cardholderName: formData.cardholderName,
          billingAddress: formData.billingAddress,
          city: formData.city,
          province: formData.province,
          postalCode: formData.postalCode
        },
        onboardingCompleted: true
      };
      
      localStorage.setItem('professionalData', JSON.stringify(updatedData));
      localStorage.setItem('selectedPlan', selectedPlan); // Also save selectedPlan separately for DashboardRouter
      
      // Redirect to dashboard
      setLocation('/pro-dashboard');
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Back Button */}
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors mb-6 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-medium">Back</span>
          </button>

          {/* Progress Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
              <span>Step 6 of 6</span>
              <span>100%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
        </div>

        {/* Desktop Optimized Layout */}
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Left Column - Header & Plan Summary */}
            <div>
              {/* Header */}
              <div className="text-center lg:text-left mb-8">
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Complete Your Registration</h1>
                <p className="text-gray-600 text-lg">Almost done, {professionalName}! Add your payment method to start your free trial.</p>
              </div>

              {/* Plan Summary */}
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">TressMee PRO Plan</h3>
                  <p className="text-gray-600">
                    {selectedPlan === 'premium' ? '3 months subscription' : 'Monthly subscription'}
                  </p>
                </div>

                {/* Free Trial Notice */}
                <div className="bg-green-50 rounded-lg p-4 mb-4 border border-green-200 text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">FREE</div>
                  <p className="text-green-800 font-medium">for the first 15 days</p>
                </div>

                {/* After Trial */}
                <div className="text-center">
                  <p className="text-gray-600 mb-2">After your free trial:</p>
                  <div className="text-2xl font-bold text-gray-900">{planPrice} CAD</div>
                  <p className="text-sm text-gray-500">
                    {selectedPlan === 'premium' ? 'every 3 months' : 'per month'}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 text-center">
                  <p className="text-sm text-gray-600">
                    Your card will be charged on {new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString('en-CA', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Cancel anytime before then</p>
                </div>
              </div>
            </div>

            {/* Right Column - Payment Form */}
            <div>
              {/* Payment Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Payment Information</h2>
              
                  {/* Card Number */}
                  <div className="mb-6">
                    <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-2">
                      Card Number
                    </label>
                    <Input
                      id="cardNumber"
                      name="cardNumber"
                      type="text"
                      value={formData.cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      className="h-12"
                      required
                    />
                  </div>

                  {/* Expiry and CVV */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Date
                      </label>
                      <Input
                        id="expiryDate"
                        name="expiryDate"
                        type="text"
                        value={formData.expiryDate}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="h-12"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-2">
                        CVV
                      </label>
                      <Input
                        id="cvv"
                        name="cvv"
                        type="text"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        placeholder="123"
                        maxLength={4}
                        className="h-12"
                        required
                      />
                    </div>
                  </div>

                  {/* Cardholder Name */}
                  <div className="mb-8">
                    <label htmlFor="cardholderName" className="block text-sm font-medium text-gray-700 mb-2">
                      Cardholder Name
                    </label>
                    <Input
                      id="cardholderName"
                      name="cardholderName"
                      type="text"
                      value={formData.cardholderName}
                      onChange={handleInputChange}
                      placeholder="Full name on card"
                      className="h-12"
                      required
                    />
                  </div>

                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Billing Address
                    </h3>

                    {/* Address */}
                    <div className="mb-4">
                      <label htmlFor="billingAddress" className="block text-sm font-medium text-gray-700 mb-2">
                        Address
                      </label>
                      <Input
                        id="billingAddress"
                        name="billingAddress"
                        type="text"
                        value={formData.billingAddress}
                        onChange={handleInputChange}
                        placeholder="Street address"
                        className="h-12"
                        required
                      />
                    </div>

                    {/* City, Province, Postal Code */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                          City
                        </label>
                        <Input
                          id="city"
                          name="city"
                          type="text"
                          value={formData.city}
                          onChange={handleInputChange}
                          placeholder="Montreal"
                          className="h-12"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="province" className="block text-sm font-medium text-gray-700 mb-2">
                          Province
                        </label>
                        <Input
                          id="province"
                          name="province"
                          type="text"
                          value={formData.province}
                          onChange={handleInputChange}
                          placeholder="QC"
                          className="h-12"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-2">
                          Postal Code
                        </label>
                        <Input
                          id="postalCode"
                          name="postalCode"
                          type="text"
                          value={formData.postalCode}
                          onChange={handleInputChange}
                          placeholder="H1A 1A1"
                          className="h-12"
                          required
                        />
                      </div>
                    </div>
                  </div>
            </div>

                {/* Security Notice */}
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-600">
                    🔒 Your payment information is secure and encrypted
                  </p>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </div>
                  ) : (
                    "Start Free Trial"
                  )}
                </Button>

                <p className="text-xs text-gray-500 text-center mt-4">
                  By continuing, you agree to be charged {planPrice} CAD {selectedPlan === 'premium' ? 'every 3 months' : 'monthly'} after your 15-day free trial ends. Cancel anytime.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}