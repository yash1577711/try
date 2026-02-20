
              {/* Navigation Buttons */}
              <div className="flex flex-col sm:flex-row justify-between pt-6 lg:pt-10 border-t space-y-3 sm:space-y-0">
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 lg:space-x-4">
                  {step > 1 && (
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={prevStep}
                      className="w-full sm:w-auto px-6 lg:px-10 py-3 lg:py-4 text-sm lg:text-lg"
                    >
                      Back
                    </Button>
                  )}
                  
                  {step > 1 && step <= 9 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      onClick={async () => {
                        await saveProgress();
                        // Redirect to dedicated profile saved page for better UX
                        setLocation('/profile-saved');
                      }}
                      disabled={isSaving}
                      className="w-full sm:w-auto px-6 lg:px-10 py-3 lg:py-4 text-sm lg:text-lg text-purple-600 hover:bg-purple-50 border border-purple-200"
                    >
                      {isSaving ? (
                        <>
                          <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <Clock className="mr-2 h-4 w-4 lg:h-5 lg:w-5" />
                          Continue Later
                        </>
                      )}
                    </Button>
                  )}
                </div>
                
                {step <= 8 ? (
                  <Button 
                    type="button" 
                    onClick={step === 8 ? handleSubmit : nextStep}
                    className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 lg:px-10 py-3 lg:py-4 text-sm lg:text-lg sm:ml-auto"
                    disabled={
                      (step === 2 && authMethod === 'manual' && (!formData.email || !formData.password || !formData.confirmPassword || formData.password !== formData.confirmPassword || formData.password.length < 8)) ||
                      (step === 3 && (!formData.firstName || !formData.lastName || !formData.email || !formData.phone)) ||
                      (step === 4 && (!formData.businessName || formData.categories.length === 0)) ||
                      (step === 5 && (() => {
                        // Must have at least one service selected
                        if (formData.services.length === 0) return true;
                        
                        // Must answer the "sell products" question
                        if (formData.sellsProducts === null) return true;
                        
                        // Check that all selected services have proper sub-service selections and pricing
                        const hasInvalidServices = formData.services.some(serviceId => {
                          let service = null;
                          formData.categories.forEach(categoryValue => {
                            const services = getServicesForCategory(categoryValue);
                            const foundService = services.find(s => s.id === serviceId);
                            if (foundService) service = foundService;
                          });
                          
                          const hasSubServices = service && (service as any).subServices && (service as any).subServices.length > 0;
                          const selectedSubServices = formData.serviceDetails[serviceId] || [];
                          
                          if (hasSubServices) {
                            // If service has sub-services, must select at least one
                            if (selectedSubServices.length === 0) return true;
                            
                            // All selected sub-services must have valid prices
                            return selectedSubServices.some(subService => {
                              const price = formData.servicePricing[`${serviceId}-${subService}`];
                              return !price || parseFloat(price) < 5;
                            });
                          } else {
                            // Service without sub-services must have a valid price
                            const price = formData.servicePricing[serviceId];
                            return !price || parseFloat(price) < 5;
                          }
                        });
                        
                        if (hasInvalidServices) return true;
                        
                        // If selling products, must have at least one valid product
                        if (formData.sellsProducts === true) {
                          if (formData.productList.length === 0) return true;
                          
                          const hasInvalidProducts = formData.productList.some(product => 
                            !product.name.trim() || !product.price || parseFloat(product.price) < 5 || !product.image
                          );
                          
                          if (hasInvalidProducts) return true;
                        }
                        
                        return false;
                      })()) ||
                      (step === 6 && (!formData.streetAddress || !formData.city || !formData.state || !formData.postalCode || !formData.experience || !formData.bio || formData.providesInHomeServices === null || (formData.providesInHomeServices && (!formData.serviceRadius || !formData.transportationMethod)) || formData.paymentMethods.length === 0 || formData.portfolioPhotos.filter(photo => photo).length < 4 || !formData.profilePicture)) ||
                      (step === 7 && (!formData.timezone || !Object.values(formData.availability).some(day => day.available))) ||
                      (step === 8 && (!formData.selectedPlan || !formData.termsAccepted))
                    }
                  >
                    {step === 8 ? (formData.selectedPlan === 'freemium' ? 'Complete Setup' : 'Start your free trial') : 'Continue'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Pricing Tip Popup */}
      {showPricingTip && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="text-center">
