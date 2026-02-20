import { useState, useEffect } from 'react';
import { useLocation, useParams } from 'wouter';
import { ArrowLeft, Check, Shield, X, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import bookingApi from '@/api/bookingApi';
import { StripeProvider } from '@/components/StripeProvider';
import StripePaymentForm from '@/components/StripePaymentForm';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Payment() {
    const { t } = useLanguage();
    const [, navigate] = useLocation();
    const params = useParams();
    const bookingId = params.bookingId;

    // Helper function to check if promotion is active (not expired)
    const isPromotionActive = (service: any) => {
        return service.isOnPromotion && 
               service.promoDiscountType && 
               service.promoDiscountValue && 
               (!service.promoEndDate || new Date(service.promoEndDate) >= new Date());
    };

    // Calculate discounted price for a service
    const calculateDiscountedPrice = (service: any) => {
        if (!isPromotionActive(service)) {
            return service.price;
        }

        // Check if promotion has expired
        if (service.promoEndDate && new Date(service.promoEndDate) < new Date()) {
            return service.price;
        }

        const originalPrice = service.price;
        const discountType = service.promoDiscountType;
        const discountValue = service.promoDiscountValue;

        let discountedPrice;

        if (discountType === 'percentage') {
            discountedPrice = originalPrice * (1 - discountValue / 100);
        } else if (discountType === 'fixed') {
            discountedPrice = originalPrice - discountValue;
        } else {
            return originalPrice;
        }

        return Math.max(0, Math.round(discountedPrice * 100) / 100);
    };

    const [bookingData, setBookingData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('credit-debit');
    const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '', postal: '' });

    useEffect(() => {
        if (!bookingId) {
            setError(t('payment.noBookingId'));
            setIsLoading(false);
            return;
        }
        const fetchBookingDetails = async () => {
            try {
                const response = await bookingApi.getCheckoutDetails(bookingId);
                setBookingData(response.data.data);
                if (response.data.data.paymentMethods.includes('cash')) {
                    setPaymentMethod('cash');
                } else {
                    setPaymentMethod('credit-debit');
                }
            } catch (err) {
                setError(t('payment.couldNotLoad'));
            } finally {
                setIsLoading(false);
            }
        };
        fetchBookingDetails();
    }, [bookingId]);

    if (isLoading) { 
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin h-12 w-12 text-pink-500" />
            </div>
        ); 
    }
    
    if (error || !bookingData) { 
        return (
            <div className="min-h-screen text-center p-8 text-red-500">
                {error || t('payment.bookingNotFound')}
            </div>
        ); 
    }

    const subtotal = bookingData.subtotal || 0;
    const taxes = bookingData.taxes || 0;
    const total = bookingData.total || 0;
    const isProStylist = bookingData.professional.tagline === 'Pro Stylist';
    const requiresReservationFee = paymentMethod === 'cash' && isProStylist;
    const reservationFee = requiresReservationFee ? (total * 0.15).toFixed(2) : 0;
    // Basic card validation (to be replaced with Stripe validation)
    const isCardValid = () => {
        if (!requiresReservationFee && paymentMethod !== 'credit-debit' && paymentMethod !== 'apple-pay') return true;
        if (paymentMethod === 'apple-pay') return true; // Apple Pay doesn't need manual validation
        return (
            cardDetails.number.length >= 16 &&
            cardDetails.expiry.match(/^\d{2}\/\d{2}$/) &&
            cardDetails.cvv.length >= 3 &&
            cardDetails.name.trim().length > 0 &&
            cardDetails.postal.trim().length > 0
        );
    };

    const handlePaymentSuccess = () => {
        navigate(`/confirmation/${bookingId}`);
    };

    const handlePaymentError = (errorMessage: string) => {
        setError(errorMessage);
        setIsProcessing(false);
    };

    const handleCashPayment = async () => {
        setIsProcessing(true);
        try {
            // For cash payments, we just confirm the booking without processing payment
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
            navigate(`/confirmation/${bookingId}`);
        } catch (err) {
            setIsProcessing(false);
            setError(t('payment.confirmFailed'));
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="flex items-center mb-8">
                    <button 
                        onClick={() => window.history.back()} 
                        className="flex items-center text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        {t('common.back')}
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg p-6 shadow-sm border">
                            <h2 className="text-xl font-semibold mb-4">{t('booking.bookingSummary')}</h2>
                            <div className="flex items-center mb-6 pb-6 border-b">
                                <img 
                                    src={bookingData.professional.avatar} 
                                    alt={bookingData.professional.name} 
                                    className="w-16 h-16 rounded-full object-cover"
                                />
                                <div className="ml-4">
                                    <h3 className="text-lg font-semibold">{bookingData.professional.name}</h3>
                                    <p className="text-sm text-gray-500">{bookingData.professional.tagline}</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {bookingData.services.map((service: any, index: number) => (
                                    <div key={index} className="flex justify-between p-4 bg-gray-50 rounded-lg">
                                        <div>
                                            <h4 className="font-medium">{service.name}</h4>
                                            <p className="text-sm text-gray-500">{service.duration}</p>
                                            {isPromotionActive(service) ? (
                                                <div className="flex items-center gap-2 text-xs mt-1">
                                                    <span className="text-gray-500 line-through">${service.price}</span>
                                                    <span className="text-green-600 font-medium">
                                                        {service.promoDiscountType === 'percentage' 
                                                            ? `${service.promoDiscountValue}% off` 
                                                            : `$${service.promoDiscountValue} off`}
                                                    </span>
                                                </div>
                                            ) : null}
                                        </div>
                                        <div className="text-right">
                                            <span className="text-lg font-semibold text-green-600">
                                                ${calculateDiscountedPrice(service).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500">{t('wallet.date')}</p>
                                    <p className="text-sm font-medium">{bookingData.date}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500">{t('booking.selectTime')}</p>
                                    <p className="text-sm font-medium">{bookingData.time}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500">{bookingData.locationType === 'home' ? t('booking.atMyAddress') : t('booking.atSalon')}</p>
                                    <p className="text-sm font-medium">{bookingData.clientAddress}</p>
                                </div>
                            </div>
                        </div>
                        {bookingData.products && bookingData.products.length > 0 && (
                            <div className="bg-blue-50 rounded-lg p-6 shadow-sm border border-blue-200">
                                <h3 className="text-lg font-semibold mb-2 text-blue-900">{t('booking.selectedProducts')}</h3>
                                <p className="text-sm text-blue-700 mb-4">{t('payment.productsIncluded')}</p>
                                <div className="space-y-3">
                                    {bookingData.products.map((product: any, index: number) => (
                                        <div key={index} className="flex justify-between items-center bg-white p-3 rounded border border-blue-100">
                                            <div>
                                                <span className="text-sm font-medium text-gray-900">{product.name}</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-sm font-semibold text-gray-800">${(product.price || 0).toFixed(2)}</span>
                                                <p className="text-xs text-gray-500">
                                                    {t('payment.includedInPayment')}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white rounded-lg p-6 shadow-sm border">
                            <h2 className="text-xl font-semibold mb-4">{t('payment.selectMethod')}</h2>
                            <RadioGroup 
                                value={paymentMethod} 
                                onValueChange={(value) => {
                                    setPaymentMethod(value);
                                    setError(''); // Clear error on payment method change
                                }}
                                className="space-y-3"
                            >
                                {bookingData.paymentMethods.includes('cash') && (
                                    <div className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50">
                                        <RadioGroupItem value="cash" id="cash" className="mr-3" />
                                        <Label htmlFor="cash" className="flex-1">
                                            <span className="text-sm font-medium">{t('payment.cash')}</span>
                                            <p className="text-xs text-gray-500">{t('payment.cashDesc')}</p>
                                            {isProStylist && (
                                                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md flex items-start">
                                                    <AlertCircle className="w-4 h-4 text-red-500 mr-2 mt-0.5" />
                                                    <p className="text-xs text-red-500">
                                                        {t('payment.reservationFeeRequired').replace('{fee}', reservationFee.toString())}
                                                    </p>
                                                </div>
                                            )}
                                        </Label>
                                    </div>
                                )}
                                {bookingData.paymentMethods.includes('credit-debit') && (
                                    <>
                                        <div className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50">
                                            <RadioGroupItem value="credit-debit" id="credit-debit" className="mr-3" />
                                            <Label htmlFor="credit-debit" className="flex-1">
                                                <span className="text-sm font-medium">{t('payment.card')}</span>
                                                <p className="text-xs text-gray-500">{t('payment.cardDesc')}</p>
                                            </Label>
                                        </div>
                                        <div className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50">
                                            <RadioGroupItem value="apple-pay" id="apple-pay" className="mr-3" />
                                            <Label htmlFor="apple-pay" className="flex-1">
                                                <span className="text-sm font-medium">{t('payment.applePay')}</span>
                                                <p className="text-xs text-gray-500">{t('payment.applePayDesc')}</p>
                                                <p className="text-xs text-blue-600 mt-1">{t('payment.applePayAvailable')}</p>
                                            </Label>
                                        </div>
                                    </>
                                )}
                            </RadioGroup>
                            {(paymentMethod === 'credit-debit' || paymentMethod === 'apple-pay' || requiresReservationFee) && (
                                <div className="mt-6 pt-6 border-t">
                                    <h3 className="text-sm font-medium mb-4">
                                        {requiresReservationFee ? t('payment.reservationFeePayment') : 
                                         paymentMethod === 'apple-pay' ? t('payment.applePayPayment') : t('payment.securePayment')}
                                    </h3>
                                    {paymentMethod === 'apple-pay' && (
                                        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                            <p className="text-sm text-blue-800">
                                                <strong>{t('payment.applePay')}:</strong> {t('payment.applePayInstructions')}
                                            </p>
                                        </div>
                                    )}
                                    <StripeProvider>
                                        <StripePaymentForm
                                            bookingId={bookingId || ''}
                                            amount={requiresReservationFee ? parseFloat(reservationFee.toString()) : total}
                                            onSuccess={handlePaymentSuccess}
                                            onError={handlePaymentError}
                                            isProcessing={isProcessing}
                                            setIsProcessing={setIsProcessing}
                                        />
                                    </StripeProvider>
                                </div>
                            )}
                        </div>

                        <div className="bg-white rounded-lg p-6 shadow-sm border">
                            <h3 className="text-lg font-semibold mb-4">{t('payment.orderSummary')}</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span>{t('payment.subtotal')}</span>
                                    <span>${subtotal.toFixed(2)} CAD</span>
                                </div>
                                
                                {/* Discounts Section (for card payments) */}
                                {paymentMethod === 'credit-debit' && (
                                  <>
                                    {bookingData.loyaltyDiscount && bookingData.loyaltyDiscount > 0 && (
                                      <div className="flex justify-between items-center text-green-600 font-semibold">
                                        <span>{t('payment.loyaltyDiscount')}</span>
                                        <span>-${bookingData.loyaltyDiscount.toFixed(2)} CAD</span>
                                      </div>
                                    )}
                                    {bookingData.referralDiscount && bookingData.referralDiscount > 0 && (
                                      <div className="flex justify-between items-center text-green-600 font-semibold">
                                        <span>{t('payment.referralDiscount')}</span>
                                        <span>-${bookingData.referralDiscount.toFixed(2)} CAD</span>
                                      </div>
                                    )}
                                    {bookingData.walletCredit && bookingData.walletCredit > 0 && (
                                      <div className="flex justify-between items-center text-green-600 font-semibold">
                                        <span>{t('payment.walletCredit')}</span>
                                        <span>-${bookingData.walletCredit.toFixed(2)} CAD</span>
                                      </div>
                                    )}
                                    {((bookingData.loyaltyDiscount && bookingData.loyaltyDiscount > 0) || 
                                      (bookingData.referralDiscount && bookingData.referralDiscount > 0) || 
                                      (bookingData.walletCredit && bookingData.walletCredit > 0)) && (
                                      <div className="flex justify-between border-t pt-2 mt-1">
                                        <span className="font-medium">{t('payment.afterDiscounts')}</span>
                                        <span className="font-medium">
                                          ${(subtotal - (bookingData.loyaltyDiscount || 0) - (bookingData.referralDiscount || 0) - (bookingData.walletCredit || 0)).toFixed(2)} CAD
                                        </span>
                                      </div>
                                    )}
                                  </>
                                )}
                                
                                <div className="flex justify-between">
                                    <span>{t('payment.tax')}</span>
                                    <span>${taxes.toFixed(2)} CAD</span>
                                </div>
                                {bookingData.travelFee && bookingData.travelFee.totalTravelFee && (
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span>{t('payment.travelFee')} ({bookingData.travelFee.distance || 0} km)</span>
                                            <span>${(bookingData.travelFee.totalTravelFee || 0).toFixed(2)} CAD</span>
                                        </div>
                                        <div className="text-xs text-gray-500 ml-4">
                                            {t('booking.baseFee')}: ${bookingData.travelFee.baseFee || 0} + {t('booking.additionalFee')}: ${bookingData.travelFee.additionalFee || 0}
                                        </div>
                                    </div>
                                )}
                                {requiresReservationFee && (
                                    <div className="flex justify-between">
                                        <span>{t('payment.reservationFee')} (15%)</span>
                                        <span>${reservationFee} CAD</span>
                                    </div>
                                )}
                                <div className="border-t pt-3 mt-3">
                                    <div className="flex justify-between font-semibold text-base">
                                        <span>{t('payment.total')} {requiresReservationFee ? `(${t('payment.reservationFee')})` : ''}</span>
                                        <span>${(requiresReservationFee ? parseFloat(reservationFee.toString()) : total).toFixed(2)} CAD</span>
                                    </div>
                                    {(paymentMethod === 'cash' || paymentMethod === 'interac') && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            {paymentMethod === 'cash' && requiresReservationFee 
                                                ? t('payment.remainingCash').replace('{amount}', ((total - parseFloat(reservationFee.toString())).toFixed(2)))
                                                : t('payment.remainingBalanceMessage').replace('{amount}', (total - (requiresReservationFee ? parseFloat(reservationFee.toString()) : 0)).toFixed(2))
                                            }
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t">
                                <p className="text-xs text-gray-500 mb-2">{t('payment.confirmationNumber')}</p>
                                <p className="text-sm font-medium">{bookingData.confirmationNumber}</p>
                            </div>
                            {paymentMethod === 'cash' && !requiresReservationFee && (
                                <Button 
                                    onClick={handleCashPayment} 
                                    disabled={isProcessing}
                                    className="w-full mt-6 py-3 bg-pink-500 hover:bg-pink-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isProcessing ? t('payment.confirming') : t('payment.confirmCash')}
                                </Button>
                            )}
                            
                            {paymentMethod === 'cash' && requiresReservationFee && (
                                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <p className="text-sm text-yellow-800">
                                        {t('payment.completeReservationFee')}
                                    </p>
                                </div>
                            )}
                            {error && (
                                <div className="mt-4 text-red-500 text-sm">
                                    <X className="w-4 h-4 inline mr-2" />
                                    {error}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}