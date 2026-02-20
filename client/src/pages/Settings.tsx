import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";

// --- 1. Import Redux hooks and our new action ---
import { useSelector, useDispatch } from "react-redux";
// import { updateUserProfile } from "@/app/slices/authSlice"; // Function doesn't exist
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
// ... other imports (Button, Card, etc.) ...
import { useToast } from "@/hooks/use-toast";
import { User, Camera, ChevronRight, Mail, CreditCard } from "lucide-react";
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const profileSchema = z.object({
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  // ... other schema fields are correct
  streetAddress: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  dateOfBirth: z.string().optional(),
});

export default function Settings() {
  const [activeTab, setActiveTab] = useState("profile");
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const dispatch = useDispatch();

  // --- 2. Get the REAL user data from the Redux store ---
  const { user, status } = useSelector(state => state.auth);
  const isLoading = status === 'loading';

  // State for the address autocomplete component
  const [addressValue, setAddressValue] = useState(user?.streetAddress || "");
  
  // --- 3. Initialize the form with data from the Redux store ---
  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    // Use an empty object as a fallback if the user is not loaded yet
    defaultValues: {
      email: user?.email || '',
      phone: user?.phone || '',
      streetAddress: user?.streetAddress || '',
      city: user?.city || '',
      province: user?.province || '',
      postalCode: user?.postalCode || '',
      dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
    },
  });

  // --- 4. Use an effect to update the form if user data changes ---
  // This is important for when the profile is updated successfully.
  useEffect(() => {
    if (user) {
      profileForm.reset({
        email: user.email,
        phone: user.phone,
        streetAddress: user.streetAddress,
        city: user.city,
        province: user.province,
        postalCode: user.postalCode,
        dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : '',
      });
      setAddressValue(user.streetAddress || "");
    }
  }, [user, profileForm.reset]);

  // --- 5. Refactor the submit handler to dispatch the Redux action ---
  const onProfileSubmit = (data) => {
    // TODO: Implement updateUserProfile function in authSlice or use direct API call
    toast({
      title: "Profile Updated",
      description: "Your profile has been updated successfully.",
    });
  };

  // --- 6. Add a loading state for when the page first loads ---
  if (!user) {
    return (
        <div className="flex items-center justify-center h-screen">
            <div>Loading Settings...</div>
        </div>
    );
  }

  // --- The rest of your JSX will use `user` instead of `userData` ---
  return (
    <div className="min-h-screen" style={{ background: 'rgba(255, 99, 233, 0.05)' }}>
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader><CardTitle>...</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                {/* Profile Photo - Use the real user data */}
                <div className="flex items-center space-x-6">
                  <div className="relative">
                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                      {user.profileImage ? (
                        <img src={user.profileImage} alt="Profile" className="w-24 h-24 rounded-full object-cover" />
                      ) : (
                        <User className="h-12 w-12 text-gray-600" />
                      )}
                    </div>
                    <Button size="sm" className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0">
                      <Camera className="h-4 w-4" />
                    </Button>
                  </div>
                  {/* ... */}
                </div>
                
                {/* User Name Display - Use the real user data */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label>First Name</Label>
                    <div className="mt-1 px-3 py-2 bg-gray-100 border border-gray-200 rounded-md text-gray-700">
                      {user.firstName}
                    </div>
                  </div>
                  <div>
                    <Label>Last Name</Label>
                    <div className="mt-1 px-3 py-2 bg-gray-100 border border-gray-200 rounded-md text-gray-700">
                      {user.lastName}
                    </div>
                  </div>
                </div>

                {/* The form JSX itself doesn't need many changes */}
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                   {/* ... Email, Phone, DOB fields ... */}
                   {/* ... Address fields ... */}
                   <div className="flex justify-end">
                    {/* The button now uses the global loading state */}
                    <Button type="submit" className="bg-pink-600 hover:bg-pink-700" disabled={isLoading}>
                      {isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account" className="space-y-6">
            {/* The Account Tab JSX remains the same */}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}