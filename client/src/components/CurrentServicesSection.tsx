
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, DollarSign, Clock, Edit, Trash } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { translateServiceDisplayName } from "@/utils/serviceTranslations";

// --- HELPER FUNCTIONS ---
// Helper function to check if promotion is active (not expired)
const isPromotionActive = (service: Service) => {
  return service.isOnPromotion && 
         service.promoDiscountType && 
         service.promoDiscountValue && 
         (!service.promoEndDate || new Date(service.promoEndDate) >= new Date());
};

// Helper function to calculate discounted price
const calculateDiscountedPrice = (service: Service) => {
  if (!isPromotionActive(service)) {
    return service.price;
  }

  const originalPrice = service.price;
  const discountType = service.promoDiscountType!; // Safe to use ! since isPromotionActive checks these
  const discountValue = service.promoDiscountValue!; // Safe to use ! since isPromotionActive checks these

  let discountedPrice;

  if (discountType === 'percentage') {
    // Percentage discount: price * (1 - discount / 100)
    discountedPrice = originalPrice * (1 - discountValue / 100);
  } else if (discountType === 'fixed') {
    // Fixed amount discount: price - discount
    discountedPrice = originalPrice - discountValue;
  } else {
    // Invalid discount type, return original price
    return originalPrice;
  }

  // Ensure price doesn't go below 0
  return Math.max(0, Math.round(discountedPrice * 100) / 100);
};

interface Service {
  _id: string;
  price: number;
  duration: number;
  serviceDefinition: { name: string; category: { categoryId: string } };
  variationName?: string;
  images: { url: string; objectKey: string }[];
  isOnPromotion?: boolean;
  promoDiscountType?: "percentage" | "fixed";
  promoDiscountValue?: number;
  promoDescription?: string;
  promoEndDate?: string;
}

interface CurrentServicesSectionProps {
  services: Record<string, Service[]>;
  serviceDefinitions: Record<string, { categoryName: string; services: { _id: string; name: string; variations: string[] }[] }>;
  handleUpdateService: (serviceId: string, updates: { price?: number; duration?: number }) => Promise<void>;
  handleRemoveService: (serviceId: string) => Promise<void>;
  handleSavePromotion: (serviceId: string, promoData: { discountType: string; discountValue: string; description: string; endDate: string }) => Promise<void>;
  handleRemovePromotion: (service: Service) => Promise<void>;
  openImageUploadModal: (service: Service) => void;
}

const CurrentServicesSection = ({
  services,
  serviceDefinitions,
  handleUpdateService,
  handleRemoveService,
  handleSavePromotion,
  handleRemovePromotion,
  openImageUploadModal,
}: CurrentServicesSectionProps) => {
  const { language } = useLanguage();
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoService, setPromoService] = useState<Service | null>(null);
  const [promoData, setPromoData] = useState({ discountType: "percentage", discountValue: "", description: "", endDate: "" });
  const [isSaving, setIsSaving] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editFormData, setEditFormData] = useState({ price: "", duration: "" });

  const formatDurationToValue = (minutes: number): string => {
    if (!minutes) return "";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h > 0 && m > 0) return `${h}h ${m}min`;
    if (h > 0) return `${h}h`;
    if (m > 0) return `${m}min`;
    return "";
  };

  const parseDuration = (durationStr: string): number => {
    if (!durationStr) return 0;
    const hoursMatch = durationStr.match(/(\d+)h/);
    const minsMatch = durationStr.match(/(\d+)min/);
    let total = 0;
    if (hoursMatch) total += parseInt(hoursMatch[1]) * 60;
    if (minsMatch) total += parseInt(minsMatch[1]);
    return total;
  };

  const getDurationOptions = () => (
    <>
      <option value="">Select time</option>
      <option value="15min">15 minutes</option>
      <option value="30min">30 minutes</option>
      <option value="45min">45 minutes</option>
      <option value="1h">1 hour</option>
      <option value="1h15min">1h 15min</option>
      <option value="1h30min">1h 30min</option>
      <option value="1h45min">1h 45min</option>
      <option value="2h">2 hours</option>
      <option value="2h30min">2h 30min</option>
      <option value="3h">3 hours</option>
      <option value="3h30min">3h 30min</option>
      <option value="4h">4 hours</option>
      <option value="4h30min">4h 30min</option>
      <option value="5h">5 hours</option>
      <option value="6h">6 hours</option>
      <option value="6h30min">6h 30min</option>
      <option value="7h">7 hours</option>
      <option value="8h">8 hours</option>
    </>
  );

  const startEditing = (service: Service) => {
    setEditingService(service);
    setEditFormData({
      price: service.price.toString(),
      duration: formatDurationToValue(service.duration),
    });
  };

  const handleEditChange = (field: string, value: string) => {
    setEditFormData((prev) => ({ ...prev, [field]: value }));
  };

  const saveChanges = async () => {
    if (!editingService) return;
    setIsSaving(true);
    try {
      await handleUpdateService(editingService._id, {
        price: Number(editFormData.price),
        duration: parseDuration(editFormData.duration),
      });
      setEditingService(null);
    } catch (err) {
      alert("Error updating service.");
    } finally {
      setIsSaving(false);
    }
  };

  if (Object?.values(services)?.flat().length === 0) return null;

  return (
    <section className="mt-12 pt-6 border-t border-gray-200">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Your Current Services</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(services).map(([categoryId, categoryServices]) =>
          categoryServices.map((service) => (
            <div key={service._id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 relative">
              {isPromotionActive(service) && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold py-1 px-3 rounded-bl-lg">
                  Promo: {service.promoDiscountType === "percentage" ? `${service.promoDiscountValue}% off` : `$${service.promoDiscountValue} off`}
                </div>
              )}
              <div className="p-5 sm:p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xl font-bold text-gray-800">{translateServiceDisplayName(service.serviceDefinition.name, service.variationName, language)}</h4>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => startEditing(service)}
                      className="text-gray-600 hover:text-pink-500"
                    >
                      <Edit className="h-5 w-5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleRemoveService(service._id)}
                      className="text-gray-600 hover:text-red-500"
                    >
                      <Trash className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-gray-400" />
                    {isPromotionActive(service) ? (
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-500 line-through">${service.price}</span>
                        <span className="text-lg font-semibold text-green-600">
                          ${calculateDiscountedPrice(service).toFixed(2)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-lg font-semibold text-gray-800">${service.price}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-gray-400" />
                    <span className="text-lg font-semibold text-gray-800">{formatDurationToValue(service.duration)}</span>
                  </div>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <Carousel className="w-full">
                    <CarouselContent>
                      {service.images.length > 0 ? (
                        service.images.map((img, index) => (
                          <CarouselItem key={img.objectKey}>
                            <img
                              src={img.url}
                              className="w-full h-48 object-cover rounded-lg shadow-md"
                              alt={`${translateServiceDisplayName(service.serviceDefinition.name, service.variationName, language)} image ${index + 1}`}
                              loading={index === 0 ? "eager" : "lazy"}
                            />
                          </CarouselItem>
                        ))
                      ) : (
                        <CarouselItem>
                          <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                            <span className="text-gray-500 font-medium">No Images</span>
                          </div>
                        </CarouselItem>
                      )}
                    </CarouselContent>
                    {service.images.length > 1 && (
                      <>
                        <CarouselPrevious className="left-2 bg-white/80 text-gray-600 hover:bg-white" />
                        <CarouselNext className="right-2 bg-white/80 text-gray-600 hover:bg-white" />
                      </>
                    )}
                  </Carousel>
                  <div className="mt-4 flex justify-center gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setPromoService(service);
                        setPromoData({
                          discountType: service.promoDiscountType || "percentage",
                          discountValue: service.promoDiscountValue?.toString() || "",
                          description: service.promoDescription || "",
                          endDate: service.promoEndDate || "",
                        });
                        setShowPromoModal(true);
                      }}
                      className="border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg"
                    >
                      {isPromotionActive(service) ? "Edit Promo" : "Add Promo"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Promotion Modal */}
      <Dialog open={showPromoModal} onOpenChange={setShowPromoModal}>
        <DialogContent className="max-w-md bg-white rounded-xl shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Add/Edit Promotion</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Discount Type</label>
              <Select
                value={promoData.discountType}
                onValueChange={(v) => setPromoData((d) => ({ ...d, discountType: v }))}
              >
                <SelectTrigger className="border-gray-300 focus:ring-pink-500 rounded-lg shadow-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed">Fixed Amount</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Discount Value</label>
              <Input
                type="number"
                value={promoData.discountValue}
                onChange={(e) => setPromoData((d) => ({ ...d, discountValue: e.target.value }))}
                className="border-gray-300 focus:ring-pink-500 rounded-lg shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <Input
                value={promoData.description}
                onChange={(e) => setPromoData((d) => ({ ...d, description: e.target.value }))}
                className="border-gray-300 focus:ring-pink-500 rounded-lg shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <Input
                type="date"
                value={promoData.endDate}
                onChange={(e) => setPromoData((d) => ({ ...d, endDate: e.target.value }))}
                min={new Date().toISOString().split("T")[0]}
                className="border-gray-300 focus:ring-pink-500 rounded-lg shadow-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowPromoModal(false)}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setIsSaving(true);
                handleSavePromotion(promoService!._id, promoData).then(() => {
                  setShowPromoModal(false);
                  setIsSaving(false);
                });
              }}
              disabled={isSaving}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-lg"
            >
              {isSaving ? <Loader2 className="animate-spin mr-2" /> : null} Save Promotion
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Service Details Modal */}
      <Dialog open={!!editingService} onOpenChange={() => setEditingService(null)}>
        <DialogContent className="max-w-md bg-white rounded-xl shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">Edit Service Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="number"
                  value={editFormData.price}
                  onChange={(e) => handleEditChange("price", e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 shadow-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={editFormData.duration}
                  onChange={(e) => handleEditChange("duration", e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 shadow-sm appearance-none"
                >
                  {getDurationOptions()}
                </select>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="outline"
              onClick={() => setEditingService(null)}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              onClick={saveChanges}
              disabled={isSaving}
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-lg"
            >
              {isSaving ? <Loader2 className="animate-spin mr-2" /> : null} Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default CurrentServicesSection;
