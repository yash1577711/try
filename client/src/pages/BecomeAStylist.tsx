// import { useSelector, useDispatch } from "react-redux";
// import {  useLocation } from "wouter";
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
// import {  Loader2 } from "lucide-react";
// import { becomePro } from "@/app/slices/authSlice"; // Your async thunk

// import { Button } from "@/components/ui/button";
// import { CheckCircle, Star, Calendar, MapPin, Scissors, Sparkles, Eye, Hand, Users, TrendingUp, Clock, CreditCard, ArrowRight, Shield, Zap, Heart, Palette, Crown, Check, Mail } from "lucide-react";
// import heroImage from "@assets/image_1748929617772.png";
// import { useState, useEffect } from "react";
// import { Link } from "wouter";
// import Footer from '@/components/Footer';

// export default function BecomeAStylist() {
//   const dispatch = useDispatch();
//   const [, navigate] = useLocation();
//   const [isVisible, setIsVisible] = useState(false);

//   useEffect(() => {
//     setIsVisible(true);
//   }, []);
//   const { isAuthenticated, user } = useSelector(state => state.auth);
  
//   const [showConfirmationModal, setShowConfirmationModal] = useState(false);
//   const [isUpgrading, setIsUpgrading] = useState(false);

//   const handleGetStartedClick = () => {
//     // Check if the user is a logged-in client who does NOT already have a pro role
//     if (isAuthenticated && user?.roles?.includes('client') && !user?.roles?.includes('professional')) {
//       // If yes, show the confirmation modal
//       setShowConfirmationModal(true);
//     } else {
//       // If they are a guest or already a pro, send them to the standard pro signup flow
//       navigate('/get-started');
//     }
//   };

//   const handleConfirmUpgrade = async () => {
//     setIsUpgrading(true);
//     try {
//       await dispatch(becomePro()).unwrap();
//       // On success, the Redux store is updated. Redirect to onboarding.
//       navigate('/professional-details');
//     } catch (error) {
//       alert("There was an error upgrading your account. Please try again.");
//     } finally {
//       setIsUpgrading(false);
//       setShowConfirmationModal(false);
//     }
//   };  

//   return (
//     <div className="min-h-screen bg-white">
//       {/* Floating Elements */}
//       <div className="fixed inset-0 overflow-hidden pointer-events-none">
//         <div className="absolute top-20 left-10 w-20 h-20 bg-pink-200 rounded-full opacity-20 animate-bounce"></div>
//         <div className="absolute top-40 right-20 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-pulse"></div>
//         <div className="absolute bottom-40 left-20 w-12 h-12 bg-yellow-200 rounded-full opacity-20 animate-ping"></div>
//       </div>

//       {/* Hero Section */}
// <div className="relative pt-24 pb-20 bg-[#FF63E910]">
//         <div className="">
//           <div className="text-center">
//             <div className={`transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>

              
//               <h1 className="text-5xl md:text-7xl font-bold text-black mb-6 leading-tight">
//                 Turn your beauty skills into income
//               </h1>
              
//               <p className="text-base md:text-lg text-black mb-12 max-w-4xl mx-auto leading-relaxed">
//                 You create the beauty. We bring the clients.<br/>
//                 <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent font-semibold">
//                   Earn up to $3,000 CAD monthly
//                 </span>
//               </p>
//             </div>
            

            
//             <div className={`flex flex-col items-center mb-16 transition-all duration-1000 delay-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
//              <Button 
//   size="lg" 
//   className="..."
//   onClick={handleGetStartedClick}
// >
//   <Sparkles className="mr-3 h-6 w-6 group-hover:animate-spin" />
//   Get started
//   <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
// </Button>
              

//             </div>
            
//             {/* Hero Image */}
//      <div className="relative   transition-all duration-1000 delay-700  p-4 flex justify-center items-center">
//   <div className="relative rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-shadow duration-500 flex">
//     <img 
//       src="/iphon1.png"
//       alt="TressMee mobile app showcasing today's schedule"
//       className="w-1/2 h-auto  transition-transform duration-700"
//     />
//     <img 
//       src="/iphon2.png"
//       alt="TressMee mobile app showcasing services and professionals"
//       className="w-1/2 h-auto transition-transform duration-700"
//     />
//   </div>
// </div>
//           </div>
//         </div>
//       </div>

//       {/* Benefits Section */}
//       <div className="py-20 bg-gradient-to-r from-white to-purple-50">
//         <div className="max-w-6xl mx-auto px-6">
//           <div className="text-center mb-16">
//             <h2 className="text-5xl font-bold text-black mb-6">
//               Why choose TressMee
//             </h2>
//             <p className="text-base md:text-lg text-black">Everything you need to build and grow your beauty business</p>
//           </div>
          
//           {/* First row - 3 cards */}
//           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
//             <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-pink-100">
//               <div className="mb-8">
//                 <img 
//                   src="https://images.unsplash.com/photo-1556742393-d75f468bfcb0?w=400&h=300&fit=crop&crop=center" 
//                   alt="Beauty professional working with client visibility" 
//                   className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
//                 />
//               </div>
//               <h3 className="text-2xl font-bold text-gray-900 mb-4">Increase visibility</h3>
//               <p className="text-gray-600 leading-relaxed text-lg">
//                 Get discovered by more customers in your area with our smart search system.
//               </p>

//             </div>
            
//             <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-purple-100">
//               <div className="mb-8">
//                 <img 
//                   src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=400&h=300&fit=crop&crop=center" 
//                   alt="Professional appointment booking with no cancellations" 
//                   className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
//                 />
//               </div>
//               <h3 className="text-2xl font-bold text-gray-900 mb-4">No more no-shows</h3>
//               <p className="text-gray-600 leading-relaxed text-lg">
//                 Secure deposits guarantee bookings. Say goodbye to cancellations and lost time.
//               </p>

//             </div>
            
//             <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-blue-100">
//               <div className="mb-8">
//                 <img 
//                   src="https://images.unsplash.com/photo-1434626881859-194d67b2b86f?w=400&h=300&fit=crop&crop=center" 
//                   alt="Flexible scheduling for beauty professionals" 
//                   className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
//                 />
//               </div>
//               <h3 className="text-2xl font-bold text-gray-900 mb-4">Flexible scheduling</h3>
//               <p className="text-gray-600 leading-relaxed text-lg">
//                 Set your own hours and availability. Work when you want with complete flexibility.
//               </p>

//             </div>
//           </div>
          
//           {/* Second row - 2 cards centered */}
//           <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-20">
//             <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-green-100">
//               <div className="mb-8">
//                 <img 
//                   src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center" 
//                   alt="Beauty products showcase and display" 
//                   className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
//                 />
//               </div>
//               <h3 className="text-2xl font-bold text-gray-900 mb-4">Showcase Your Products</h3>
//               <p className="text-gray-600 leading-relaxed text-lg">
//                 Put your products in the spotlight by displaying what you sell directly on your profile.
//               </p>

//             </div>
            
//             <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-orange-100">
//               <div className="mb-8">
//                 <img 
//                   src="https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=300&fit=crop&crop=center" 
//                   alt="Digital marketing and social media feature" 
//                   className="w-full h-48 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
//                 />
//               </div>
//               <h3 className="text-2xl font-bold text-gray-900 mb-4">We Market You</h3>
//               <p className="text-gray-600 leading-relaxed text-lg">
//                 TressMee invests in digital ads and social media to showcase your profile and work.
//               </p>

//             </div>
//           </div>

//           {/* How it Works */}
//           <div className="text-center mb-16">
//             <h2 className="text-4xl font-bold text-gray-900 mb-4">How it works</h2>
//             <p className="text-base md:text-lg text-black">Start earning in 3 simple steps</p>
//           </div>
          
//           <div className="relative">
//             {/* Connection lines */}
//             <div className="hidden md:block absolute top-10 left-1/2 transform -translate-x-1/2 w-3/4 h-px bg-gray-200"></div>
            
//             <div className="grid md:grid-cols-3 gap-8 relative">
//               {/* Step 1 */}
//               <div className="text-center relative">
//                 <div className="relative inline-block">
//                   <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center shadow-lg relative z-10">
//                     <CheckCircle className="h-10 w-10 text-white" />
//                   </div>
//                   <div className="absolute -top-2 -right-2 bg-gray-900 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold z-20">
//                     1
//                   </div>
//                 </div>
//                 <h3 className="text-xl font-bold text-gray-900 mb-3">Apply</h3>
//                 <p className="text-gray-600 text-sm leading-relaxed">
//                   Complete your professional profile
//                 </p>
//               </div>
              
//               {/* Step 2 */}
//               <div className="text-center relative">
//                 <div className="relative inline-block">
//                   <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center shadow-lg relative z-10">
//                     <Sparkles className="h-10 w-10 text-white" />
//                   </div>
//                   <div className="absolute -top-2 -right-2 bg-gray-900 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold z-20">
//                     2
//                   </div>
//                 </div>
//                 <h3 className="text-xl font-bold text-gray-900 mb-3">Get Approved</h3>
//                 <p className="text-gray-600 text-sm leading-relaxed">
//                   Quick review process
//                 </p>
//               </div>
              
//               {/* Step 3 */}
//               <div className="text-center relative">
//                 <div className="relative inline-block">
//                   <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center shadow-lg relative z-10">
//                     <Users className="h-10 w-10 text-white" />
//                   </div>
//                   <div className="absolute -top-2 -right-2 bg-gray-900 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold z-20">
//                     3
//                   </div>
//                 </div>
//                 <h3 className="text-xl font-bold text-gray-900 mb-3">Start Earning</h3>
//                 <p className="text-gray-600 text-sm leading-relaxed">
//                   Begin accepting bookings
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Services Section */}
//       <div className="py-20 bg-white">
//         <div className="max-w-6xl mx-auto px-6">
//           <div className="text-center mb-16">
//             <h2 className="text-4xl font-semibold text-gray-900 mb-4">Perfect for all beauty professionals</h2>
//             <p className="text-base md:text-lg text-black">Join your specialty community</p>
//           </div>
          
//           <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
//             <div className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-pink-300 hover:shadow-lg transition-all cursor-pointer">
//               <div className="bg-pink-100 rounded-2xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform">
//                 <Scissors className="h-8 w-8 text-pink-600" />
//               </div>
//               <h3 className="font-semibold text-lg text-gray-900 mb-3 text-center">Hair Stylists</h3>
//               <p className="text-gray-600 text-sm text-center">Cuts, colors, styling, treatments</p>
//             </div>
            
//             <div className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all cursor-pointer">
//               <div className="bg-purple-100 rounded-2xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform">
//                 <Sparkles className="h-8 w-8 text-purple-600" />
//               </div>
//               <h3 className="font-semibold text-lg text-gray-900 mb-3 text-center">Makeup Artists</h3>
//               <p className="text-gray-600 text-sm text-center">Bridal, events, everyday looks</p>
//             </div>
            
//             <div className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-pink-300 hover:shadow-lg transition-all cursor-pointer">
//               <div className="bg-pink-100 rounded-2xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform">
//                 <Hand className="h-8 w-8 text-pink-600" />
//               </div>
//               <h3 className="font-semibold text-lg text-gray-900 mb-3 text-center">Nail Artists</h3>
//               <p className="text-gray-600 text-sm text-center">Manicures, pedicures, nail art</p>
//             </div>
            
//             <div className="group bg-white rounded-2xl p-8 border border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all cursor-pointer">
//               <div className="bg-purple-100 rounded-2xl p-4 w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform">
//                 <Eye className="h-8 w-8 text-purple-600" />
//               </div>
//               <h3 className="font-semibold text-lg text-gray-900 mb-3 text-center">Lash Artists</h3>
//               <p className="text-gray-600 text-sm text-center">Extensions, lifts, tinting</p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Pricing Plans */}
//       <div className="py-20 bg-white">
//         <div className="max-w-7xl mx-auto px-6">
//           <div className="text-center mb-16">
//             <h2 className="text-4xl font-semibold text-gray-900 mb-4">Simple, transparent pricing</h2>
//             <p className="text-base md:text-lg text-black">Choose the plan that works for you</p>
//           </div>
          
//           {/* Plans Container */}
//           <div className="grid lg:grid-cols-3 gap-6 mb-8 max-w-6xl mx-auto">
//             {/* FREE Plan */}
//             <div className="relative bg-gradient-to-b from-pink-50 to-purple-50 rounded-xl border-2 border-pink-200 p-6 transition-all duration-300 hover:shadow-lg flex flex-col">
//               <div className="text-center mb-6">
//                 <h3 className="text-2xl font-bold text-gray-900 mb-2">FREE</h3>
//                 <div className="mb-4">
//                   <span className="text-3xl font-bold text-gray-900">0 CAD</span>
//                   <span className="text-gray-500 ml-1">/month</span>
//                 </div>
                
//                 {/* Commission Badge */}
//                 <div className="inline-block bg-white rounded-xl px-4 py-3 mb-4 shadow-sm">
//                   <div className="text-2xl font-bold text-gray-900">15%</div>
//                   <div className="text-gray-600 text-xs">commission</div>
//                 </div>
//               </div>

//               <div className="space-y-3 mb-6 flex-grow">
//                 {[
//                   'Showcase services & products',
//                   'Booking management',
//                   'Receive instant payment',
//                   'Secure payments',
//                   'Basic analytics',
//                   'Client messaging'
//                 ].map((feature, index) => (
//                   <div key={index} className="flex items-center gap-2">
//                     <div className="w-5 h-5 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
//                       <Check className="w-3 h-3 text-white" />
//                     </div>
//                     <span className="text-gray-700 text-sm">{feature}</span>
//                   </div>
//                 ))}
//               </div>

//               <div className="mt-auto">
//                 <Button
//                   className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
//                 >
//                   Start now
//                 </Button>
//               </div>
//             </div>

//             {/* PRO Plan */}
//             <div className="relative bg-gradient-to-b from-pink-50 to-purple-50 rounded-xl border-2 border-pink-200 p-6 transition-all duration-300 hover:shadow-lg flex flex-col">
//               <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
//                 <span className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-medium">
//                   MOST POPULAR
//                 </span>
//               </div>

//               <div className="text-center mb-6 mt-3">
//                 <h3 className="text-2xl font-bold text-gray-900 mb-2">PRO</h3>
//                 <div className="mb-4">
//                   <span className="text-3xl font-bold text-gray-900">19.95 CAD</span>
//                   <span className="text-gray-500 ml-1">/month</span>
//                 </div>
                
//                 {/* Commission Badge */}
//                 <div className="inline-block bg-white rounded-xl px-4 py-3 mb-4 shadow-sm">
//                   <div className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">0%</div>
//                   <div className="text-gray-600 text-xs">commission</div>
//                 </div>
//               </div>

//               <div className="space-y-3 mb-6 flex-grow">
//                 {[
//                   'Everything in Free +',
//                   'Zero commission',
//                   'Advanced analytics',
//                   'Top search placement',
//                   'Homepage and Social Media Feature',
//                   'View profile visitors'
//                 ].map((feature, index) => (
//                   <div key={index} className="flex items-center gap-2">
//                     <div className="w-5 h-5 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
//                       <Check className="w-3 h-3 text-white" />
//                     </div>
//                     <span className="text-gray-700 text-sm">{feature}</span>
//                   </div>
//                 ))}
//               </div>

//               <div className="mt-auto">
//                 <Button
//                   className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
//                 >
//                   Start 15 days free trial
//                 </Button>
//               </div>
//             </div>

//             {/* PREMIUM Plan */}
//             <div className="relative bg-gradient-to-b from-pink-50 to-purple-50 rounded-xl border-2 border-pink-200 p-6 transition-all duration-300 hover:shadow-lg flex flex-col">
//               <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
//                 <span className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-medium">
//                   PROMO
//                 </span>
//               </div>

//               <div className="text-center mb-6 mt-3">
//                 <h3 className="text-2xl font-bold text-gray-900 mb-2">PRO</h3>
//                 <div className="mb-4">
//                   <span className="text-3xl font-bold text-gray-900">39.99 CAD</span>
//                   <span className="text-gray-500 ml-1">/ 3 months</span>
//                 </div>
                
//                 {/* Commission Badge */}
//                 <div className="inline-block bg-white rounded-xl px-4 py-3 mb-4 shadow-sm">
//                   <div className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">0%</div>
//                   <div className="text-gray-600 text-xs">commission</div>
//                 </div>
//               </div>

//               <div className="space-y-3 mb-6 flex-grow">
//                 {[
//                   'Same features as Monthly Pro',
//                   'Save 33% with this plan',
//                   'Perfect for getting started'
//                 ].map((feature, index) => (
//                   <div key={index} className="flex items-center gap-2">
//                     <div className="w-5 h-5 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
//                       <Check className="w-3 h-3 text-white" />
//                     </div>
//                     <span className="text-gray-700 text-sm">{feature}</span>
//                   </div>
//                 ))}
//               </div>

//               <div className="mt-auto">
//                 <div className="text-center text-gray-600 text-xs mb-4">
//                   Then 19.95 CAD/month
//                 </div>

//                 <Button
//                   className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
//                 >
//                   Start 15 days free trial
//                 </Button>
//               </div>
//             </div>
//           </div>
          
//           {/* Support Section */}
//           <div className="mt-16 bg-gray-50 rounded-2xl p-8">
//             <div className="text-center mb-8">
//               <h3 className="text-2xl font-bold text-gray-900 mb-2">Always here for you — 24/7 customer support</h3>
//             </div>
            
//             <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
//               {/* Help Center */}
//               <div className="bg-white rounded-xl p-6 shadow-sm">
//                 <h4 className="text-lg font-semibold text-gray-900 mb-3">Help Center</h4>
//                 <p className="text-gray-600 mb-4">Get quick answers and tips.</p>
//                 <a href="#" className="block w-full text-center py-3 px-4 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors text-sm font-medium">
//                   Go to Help Center
//                 </a>
//               </div>
              
//               {/* Contact Us */}
//               <div className="bg-white rounded-xl p-6 shadow-sm">
//                 <h4 className="text-lg font-semibold text-gray-900 mb-3">Contact us</h4>
//                 <p className="text-gray-600 mb-4">Our team is here to help.</p>
//                 <Link href="/contact">
//                   <Button className="w-full py-3 px-4 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors text-sm font-medium">
//                     Contact us
//                   </Button>
//                 </Link>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//       {/* --- ADD THIS ENTIRE BLOCK --- */}
// <Dialog open={showConfirmationModal} onOpenChange={setShowConfirmationModal}>
//   <DialogContent className="sm:max-w-md">
//     <DialogHeader>
//       <DialogTitle className="text-2xl font-bold text-center">Create a Professional Account</DialogTitle>
//       <DialogDescription className="text-center pt-2">
//         You're about to create a professional account using your existing client profile.
//       </DialogDescription>
//     </DialogHeader>
//     <div className="py-4">
//       <div className="text-sm bg-gray-50 rounded-lg p-4">
//         <p className="font-semibold text-gray-800">You will be signing up as:</p>
//         <p className="text-gray-600 mt-1">{user?.firstName} {user?.lastName}</p>
//         <p className="text-gray-600">{user?.email}</p>
//       </div>
//     </div>
//     <DialogFooter className="sm:justify-center">
//       <DialogClose asChild>
//         <Button type="button" variant="outline">Cancel</Button>
//       </DialogClose>
//       <Button type="button" onClick={handleConfirmUpgrade} disabled={isUpgrading}>
//         {isUpgrading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//         Yes, create my pro account
//       </Button>
//     </DialogFooter>
//   </DialogContent>
// </Dialog>
// {/* --- END OF BLOCK --- */}

//       {/* CTA Section */}
//       <div className="py-20 bg-white">
//         <div className="max-w-4xl mx-auto px-6 text-center">
//           <h2 className="text-4xl font-semibold text-gray-900 mb-12">What are you waiting for?</h2>
          
//           <div className="flex justify-center">
//             <Button size="lg" className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-lg px-12 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all">
//               Get started today
//               <ArrowRight className="ml-2 h-5 w-5" />
//             </Button>
//           </div>
//         </div>
//       </div>

//       <Footer />
//     </div>
//   );
// }

import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from "react-redux";
import { useLocation } from "wouter";
import { becomePro } from "@/app/slices/authSlice";
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';
// @ts-ignore
import subscriptionApi from '@/api/subscriptionApi';

// --- START INLINE UI & ICONS (Self-contained for portability) ---
const Icon: React.FC<{ children: React.ReactNode, className?: string, style?: React.CSSProperties}> = ({ children, className, style }) => <div className={`flex items-center justify-center ${className || ''}`} style={style}>{children}</div>;
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'outline', size?: 'lg', children: React.ReactNode }> = ({ children, className, ...props }) => <button className={className} {...props}>{children}</button>;
const Dialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; children: React.ReactNode; }> = ({ open, onOpenChange, children }) => { if (!open) return null; return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => onOpenChange(false)}><div onClick={e => e.stopPropagation()}>{children}</div></div>; };
const DialogContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={`relative bg-white p-6 rounded-lg shadow-xl ${className}`}>{children}</div>;
const DialogHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="text-center">{children}</div>;
const DialogTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <h2 className={`text-lg font-semibold ${className}`}>{children}</h2>;
const DialogDescription: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <p className={`text-sm text-gray-500 ${className}`}>{children}</p>;
const DialogFooter: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const DialogClose: React.FC<{ children: React.ReactNode, asChild?: boolean }> = ({ children, asChild }) => { if (asChild) { const child = React.Children.only(children); if (React.isValidElement(child)) { return React.cloneElement(child as React.ReactElement<any>, { 'data-dialog-close': true, onClick: (child.props as any).onClick }); } } return <button data-dialog-close>{children}</button>; };
const Loader2: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg></Icon>;
const Sparkles: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.9 4.8-4.8 1.9 4.8 1.9L12 21l1.9-4.8 4.8-1.9-4.8-1.9L12 3z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg></Icon>;
const ArrowRight: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></Icon>;
const CheckCircle: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></Icon>;
const Users: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></Icon>;
const Check: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></Icon>;
const X: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></Icon>;
const Scissors: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg></Icon>;
const Palette: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12a9.9 9.9 0 0 0 2.26 6.33c.1.14.26.22.43.22h6.62c.2 0 .39-.1.5-.27l4.54-7.33c.13-.22.13-.5 0-.72L13.81 2.27c-.11-.17-.3-.27-.5-.27H6.69c-.17 0-.33.08-.43.22A9.97 9.97 0 0 0 2 12" opacity=".5"/><path d="M19.42 7.7a2.5 2.5 0 0 1 3.53 3.53"/><circle cx="20" cy="2" r="1.5"/></svg></Icon>;
const Hand: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11v-1a2 2 0 0 0-2-2h-2"/><path d="M4 10c-1.1 0-2 .9-2 2v7c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7c0-1.1-.9-2-2-2"/><path d="M10 10.5V8a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2.5"/><path d="M14 10V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v4"/><path d="M22 10h-4"/></svg></Icon>;
const Eye: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><path d="M8 10h8M8 14h8" strokeWidth="1.5"/></svg></Icon>;
const User: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></Icon>;
const Plus: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></Icon>;
const Minus: React.FC<{className?: string, style?: React.CSSProperties}> = ({className, style}) => <Icon className={className} style={style}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full"><line x1="5" y1="12" x2="19" y2="12"/></svg></Icon>;
// --- END INLINE UI & ICONS ---

// --- Animation Hook and Component ---
const useOnScreen = (ref: React.RefObject<HTMLElement>) => {
  const [isIntersecting, setIntersecting] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setIntersecting(entry.isIntersecting), { threshold: 0.1 });
    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [ref]);
  return isIntersecting;
};

const AnimatedSection: React.FC<{children: React.ReactNode, className?: string}> = ({ children, className }) => {
    const ref = useRef<HTMLDivElement>(null);
    const isVisible = useOnScreen(ref);
    return (
        <div ref={ref} className={`transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'} ${className}`}>
            {children}
        </div>
    );
};
// --- End Animation ---

interface Plan {
  _id: string;
  name: string;
  displayName: string;
  description: string;
  price: number;
  currency: string;
  billingCycle: string;
  commissionRate: number;
  trialDays: number;
  isPromotional: boolean;
  promotionalDiscount: number;
  features: Array<{
    name: string;
    included: boolean;
  }>;
}

export default function BecomeAStylist() {
  const { t, language } = useLanguage();
  const dispatch = useDispatch();
  const [, navigate] = useLocation();
  const { isAuthenticated, user } = useSelector((state: any) => state.auth);
  
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number>(0);
  const [allPlans, setAllPlans] = useState<Plan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  const handleGetStartedClick = () => {
    // If user is not authenticated, navigate to professional signup
    if (!isAuthenticated) {
      navigate('/professional-signup');
      return;
    }
    
    // If user is authenticated and is a client (but not a professional), show confirmation modal
    if (isAuthenticated && user?.roles?.includes('client') && !user?.roles?.includes('professional')) {
      setShowConfirmationModal(true);
    } else {
      // Redirect to subscription selection first
      navigate('/subscription-selection');
    }
  };

  const handleConfirmUpgrade = async () => {
    setIsUpgrading(true);
    try {
      await dispatch(becomePro()).unwrap();
      navigate('/onboarding');
    } catch (error) {
      alert("There was an error upgrading your account. Please try again.");
    } finally {
      setIsUpgrading(false);
      setShowConfirmationModal(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoadingPlans(true);
      const response = await subscriptionApi.getPlans();
      const plans = response.data.data.plans;
      
      // Order: free, pro, promo
      const orderedPlans = [
        plans.find((p: Plan) => p.name === 'free'),
        plans.find((p: Plan) => p.name === 'pro'),
        plans.find((p: Plan) => p.name === 'promo')
      ].filter(Boolean);
      
      setAllPlans(orderedPlans);
    } catch (err: any) {
      console.error('Failed to load subscription plans:', err);
    } finally {
      setLoadingPlans(false);
    }
  };  

  const pricingFeatures = [
    { feature: t('becomeAStylist.featureCustomProfile'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureUnlimitedServices'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureCalendarManagement'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureDashboardStats'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureInAppMessaging'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featurePhotoGallery'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureOnlinePayments'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureProfileColor'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureAppointmentReminders'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureEmailSMSCampaigns'), free: false, pro: true, promo: true },
    { feature: t('becomeAStylist.featurePromotions'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureClientList'), free: true, pro: true, promo: true },
    { feature: t('becomeAStylist.featureExtraOptions'), free: false, pro: true, promo: true },
    { feature: t('becomeAStylist.featureAdvancedAnalytics'), free: false, pro: true, promo: true },
    { feature: t('becomeAStylist.featureSellProducts'), free: false, pro: true, promo: true },
    { feature: t('becomeAStylist.featureLoyaltyRewards'), free: false, pro: true, promo: true },
    { feature: t('becomeAStylist.featureStories'), free: false, pro: true, promo: true },
    { feature: t('becomeAStylist.featureProfileVisitors'), free: false, pro: true, promo: true },
    { feature: t('becomeAStylist.featureFeaturedProfile'), free: false, pro: true, promo: true },
    { feature: t('becomeAStylist.featureCommissionBooking'), free: true, pro: false, promo: false },
    { feature: t('becomeAStylist.featureCommissionTravel'), free: true, pro: true, promo: true },
  ];

  // Functions matching ProfessionalPlan.tsx exactly
  const formatPrice = (plan: any) => {
    if (!plan) return '';
    const monthText = language === 'fr' ? 'MOIS' : 'MONTH';
    const monthsText = language === 'fr' ? 'MOIS' : 'MONTHS';
    if (plan.name === 'free') {
      return `0 CAD/${monthText}`;
    }
    if (plan.name === 'promo') {
      return `${plan.price} CAD/3 ${monthsText}`;
    }
    return `${plan.price} CAD/${monthText}`;
  };

  const getFreePlanFeatures = () => [
    t('becomeAStylist.featureCustomProfile'),
    t('becomeAStylist.featureUnlimitedServices'),
    t('becomeAStylist.featureCalendarManagement'),
    t('becomeAStylist.featureDashboardStats'),
    t('becomeAStylist.featureInAppMessaging'),
    t('becomeAStylist.featurePhotoGallery'),
    t('becomeAStylist.featureOnlinePayments'),
    t('becomeAStylist.featureProfileColor'),
    t('becomeAStylist.featureAppointmentReminders'),
    t('becomeAStylist.featurePromotions'),
    t('becomeAStylist.featureClientList'),
    t('becomeAStylist.featureCommissionBooking'),
    t('becomeAStylist.featureCommissionTravel'),
    t('becomeAStylist.featureAcceptCashPayment')
  ];

  const getProPlanFeatures = () => [
    t('becomeAStylist.featureCustomProfile'),
    t('becomeAStylist.featureUnlimitedServices'),
    t('becomeAStylist.featureCalendarManagement'),
    t('becomeAStylist.featureDashboardStats'),
    t('becomeAStylist.featureInAppMessaging'),
    t('becomeAStylist.featurePhotoGallery'),
    t('becomeAStylist.featureOnlinePayments'),
    t('becomeAStylist.featureAppointmentReminders'),
    t('becomeAStylist.featureEmailSMSCampaigns'),
    t('becomeAStylist.featurePromotions'),
    t('becomeAStylist.featureAdvancedAnalytics'),
    t('becomeAStylist.featureSellProducts'),
    t('becomeAStylist.featureLoyaltyRewards'),
    t('becomeAStylist.featureStories'),
    t('becomeAStylist.featureProfileVisitors'),
    t('becomeAStylist.featureFeaturedProfile'),
    t('becomeAStylist.featureCommissionTravel')
  ];

  return (
    <div className="min-h-screen bg-white text-gray-800 overflow-x-hidden">
      <div className="relative isolate overflow-hidden" style={{ background: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Section - Text Content */}
            <AnimatedSection className="text-center lg:text-left">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-gray-900 mb-4 sm:mb-6">
                {t('becomeAStylist.title')}
              </h1>
              <p className="text-base sm:text-lg lg:text-xl leading-7 sm:leading-8 text-gray-700 mb-3 sm:mb-4">
                {t('becomeAStylist.platformDedicated')}
              </p>
              <p className="text-lg sm:text-xl lg:text-2xl font-semibold mb-6 sm:mb-8" style={{ color: '#FF63E9' }}>
                {t('becomeAStylist.earnMore')}
              </p>
              <div className="mt-6 sm:mt-10 flex justify-center lg:justify-start">
                <Button 
                  size="lg" 
                  className="inline-flex items-center justify-center rounded-lg px-6 sm:px-8 py-2.5 sm:py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105" 
                  style={{ backgroundColor: '#FF63E9' }}
                  onClick={handleGetStartedClick}
                >
                  {t('becomeAStylist.getStarted')}
                </Button>
              </div>
            </AnimatedSection>
            
            {/* Right Section - Image */}
            <AnimatedSection className="relative flex justify-center items-center hidden lg:flex">
              <div className="relative flex items-center justify-center">
                <img 
                  src="/BecomeAPro.png" 
                  alt={t('becomeAStylist.becomeABeautyPro')} 
                  className="w-full h-auto max-w-2xl max-h-[1000px] rounded-lg"
                />
                    </div>
            </AnimatedSection>
            </div>
        </div>
      </div>

      <div className="py-8 sm:py-12 md:py-16 lg:py-20 bg-white">
        <div className="max-w-[95%] sm:max-w-[90%] md:max-w-[85%] mx-auto px-3 sm:px-4">
            <AnimatedSection className="text-center mb-6 sm:mb-10 md:mb-12 lg:mb-16">
                <p className="text-sm sm:text-base md:text-lg font-semibold mb-2 px-2" style={{ color: '#FF63E9' }}>{t('becomeAStylist.everythingYouNeed')}</p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 px-2">{t('becomeAStylist.whyChooseTressMee')}</h2>
            </AnimatedSection>
            <AnimatedSection className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5 md:gap-6">
                {[
                    {
                        title: t('becomeAStylist.simplifyYourBusiness'),
                        description: t('becomeAStylist.simplifyYourBusinessDesc'),
                        image: "/WhyUs2/image 264.png"
                    },
                    {
                        title: t('becomeAStylist.noMoreNoShows'),
                        description: t('becomeAStylist.noMoreNoShowsDesc'),
                        image: "/WhyUs2/Screenshot 2025-11-06 132839 1.png"
                    },
                    {
                        title: t('becomeAStylist.flexibleScheduling'),
                        description: t('becomeAStylist.flexibleSchedulingDesc'),
                        image: "/WhyUs2/image 263.png"
                    },
                    {
                        title: t('becomeAStylist.showcaseYourProducts'),
                        description: t('becomeAStylist.showcaseYourProductsDesc'),
                        image: "/WhyUs2/image 262.png"
                    },
                    {
                        title: t('becomeAStylist.weMarketYou'),
                        description: t('becomeAStylist.weMarketYouDesc'),
                        image: "/WhyUs2/Rectangle 11.png"
                    }
                ].map((card, index) => (
                    <div 
                        key={index} 
                        className="rounded-lg overflow-hidden flex flex-col"
                        style={{ 
                            backgroundColor: colors.grey,
                            boxShadow: '-2px 4px 8px rgba(0, 0, 0, 0.1), 2px 4px 8px rgba(0, 0, 0, 0.1), 0px 4px 8px rgba(0, 0, 0, 0.1)'
                        }}
                    >
                        {/* Top Section - Illustration */}
                        <div className="p-2 sm:p-3 md:p-4 pb-2 sm:pb-2.5 md:pb-3">
                            <div className="relative w-full h-32 sm:h-40 md:h-48 flex items-center justify-center bg-white rounded-lg overflow-hidden">
                                <img 
                                    src={card.image} 
                                    alt={card.title} 
                                    className="w-full h-32 sm:h-40 md:h-48 object-cover"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                    }}
                                />
                            </div>
                        </div>
                        {/* Bottom Section - Text */}
                        <div className="px-3 sm:px-3.5 md:px-4 pb-3 sm:pb-3.5 md:pb-4 flex-1 flex flex-col">
                            <h3 className="text-sm sm:text-base md:text-lg font-bold text-black text-left mb-2 sm:mb-2.5 md:mb-3" style={{ fontFamily: 'sans-serif' }}>
                                {card.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 text-left leading-relaxed flex-1" style={{ fontFamily: 'sans-serif' }}>
                                {card.description}
                            </p>
                        </div>
                   </div>
                ))}
            </AnimatedSection>
        </div>
      </div>

      <div className="py-8 sm:py-12 md:py-16 lg:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <AnimatedSection className="text-center mb-8 sm:mb-12 md:mb-16">
                <p 
                    className="mb-2 text-xs sm:text-sm md:text-base" 
                    style={{ 
                        fontFamily: 'Roboto',
                        fontStyle: 'normal',
                        fontWeight: 600,
                        lineHeight: '16px',
                        color: '#FF63E9'
                    }}
                >
                    {t('becomeAStylist.startEarningIn3Steps')}
                </p>
                <h2 
                    className="font-bold capitalize text-2xl sm:text-3xl md:text-4xl lg:text-[40px]" 
                    style={{ 
                        fontFamily: 'Roboto',
                        fontStyle: 'normal',
                        fontWeight: 700,
                        lineHeight: '47px',
                        color: '#000'
                    }}
                >
                    {t('becomeAStylist.howItWorks')}
                </h2>
            </AnimatedSection>
            
            <div className="relative" style={{ minHeight: 'auto' }}>
                {/* Horizontal Timeline Line - Desktop only */}
                <div className="hidden md:block absolute left-0 right-0" style={{ top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}>
                    <div style={{ width: '100%', height: '0px', border: '1px solid #595757' }}></div>
                </div>
                
                {/* Mobile: Modern Vertical Stack */}
                <div className="md:hidden relative">
                    {/* Connecting Line */}
                    <div className="absolute left-6 top-12 bottom-12 w-0.5" style={{ backgroundColor: '#FF63E9', opacity: 0.3 }}></div>
                    
                    <div className="space-y-6 sm:space-y-8">
                        {/* Step 1 */}
                        <AnimatedSection className="relative pl-16 sm:pl-20">
                            {/* Step Number Circle */}
                            <div className="absolute left-0 top-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-lg bg-white border" style={{ borderColor: '#FF63E9' }}>
                                <span 
                                    className="font-bold text-lg sm:text-xl" 
                                    style={{ 
                                        fontFamily: 'Belanosima',
                                        fontWeight: 600,
                                        color: '#FF63E9'
                                    }}
                                >
                                    01
                                </span>
                            </div>
                            
                            {/* Card Content */}
                            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300" style={{ borderLeft: '3px solid #FF63E9' }}>
                                <h3 
                                    className="text-base sm:text-lg font-semibold mb-2 sm:mb-3" 
                                    style={{ 
                                        fontFamily: 'Actor',
                                        fontStyle: 'normal',
                                        fontWeight: 600,
                                        lineHeight: '119.22%',
                                        color: '#111827'
                                    }}
                                >
                                    {t('becomeAStylist.applyToBecomeProfessional')}
                                </h3>
                                <p 
                                    className="text-sm sm:text-base leading-relaxed" 
                                    style={{ 
                                        fontFamily: 'Actor',
                                        fontStyle: 'normal',
                                        fontWeight: 400,
                                        lineHeight: '145%',
                                        color: '#6B7280'
                                    }}
                                >
                                    {t('becomeAStylist.applyToBecomeProfessionalDesc')}
                                </p>
                            </div>
                        </AnimatedSection>
                        
                        {/* Step 2 */}
                        <AnimatedSection className="relative pl-16 sm:pl-20">
                            {/* Step Number Circle */}
                            <div className="absolute left-0 top-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-lg bg-white border" style={{ borderColor: '#FF63E9' }}>
                                <span 
                                    className="font-bold text-lg sm:text-xl" 
                                    style={{ 
                                        fontFamily: 'Belanosima',
                                        fontWeight: 600,
                                        color: '#FF63E9'
                                    }}
                                >
                                    02
                                </span>
                            </div>
                            
                            {/* Card Content */}
                            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300" style={{ borderLeft: '3px solid #FF63E9' }}>
                                <h3 
                                    className="text-base sm:text-lg font-semibold mb-2 sm:mb-3" 
                                    style={{ 
                                        fontFamily: 'Actor',
                                        fontStyle: 'normal',
                                        fontWeight: 600,
                                        lineHeight: '119.22%',
                                        color: '#111827'
                                    }}
                                >
                                    {t('becomeAStylist.getApproved')}
                                </h3>
                                <p 
                                    className="text-sm sm:text-base leading-relaxed" 
                                    style={{ 
                                        fontFamily: 'Actor',
                                        fontStyle: 'normal',
                                        fontWeight: 400,
                                        lineHeight: '145%',
                                        color: '#6B7280'
                                    }}
                                >
                                    {t('becomeAStylist.getApprovedDesc')}
                                </p>
                            </div>
                        </AnimatedSection>
                        
                        {/* Step 3 */}
                        <AnimatedSection className="relative pl-16 sm:pl-20">
                            {/* Step Number Circle */}
                            <div className="absolute left-0 top-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-lg bg-white border" style={{ borderColor: '#FF63E9' }}>
                                <span 
                                    className="font-bold text-lg sm:text-xl" 
                                    style={{ 
                                        fontFamily: 'Belanosima',
                                        fontWeight: 600,
                                        color: '#FF63E9'
                                    }}
                                >
                                    03
                                </span>
                            </div>
                            
                            {/* Card Content */}
                            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300" style={{ borderLeft: '3px solid #FF63E9' }}>
                                <h3 
                                    className="text-base sm:text-lg font-semibold mb-2 sm:mb-3" 
                                    style={{ 
                                        fontFamily: 'Actor',
                                        fontStyle: 'normal',
                                        fontWeight: 600,
                                        lineHeight: '119.22%',
                                        color: '#111827'
                                    }}
                                >
                                    {t('becomeAStylist.startEarning')}
                                </h3>
                                <p 
                                    className="text-sm sm:text-base leading-relaxed" 
                                    style={{ 
                                        fontFamily: 'Actor',
                                        fontStyle: 'normal',
                                        fontWeight: 400,
                                        lineHeight: '145%',
                                        color: '#6B7280'
                                    }}
                                >
                                    {t('becomeAStylist.startEarningDesc')}
                                </p>
                            </div>
                        </AnimatedSection>
                    </div>
                </div>
                
                {/* Desktop: Zig-zag Layout */}
                <div className="hidden md:block relative" style={{ minHeight: '556px' }}>
                    {/* Top Row - Steps 1 and 3 */}
                    <div className="relative grid md:grid-cols-3 gap-8 md:gap-12 mb-0">
                        {/* Step 1 - Left Side */}
                        <AnimatedSection className="relative">
                            <div className="flex items-start gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        <h3 
                                            className="text-lg md:text-xl lg:text-[22px]" 
                                            style={{ 
                                                fontFamily: 'Actor',
                                                fontStyle: 'normal',
                                                fontWeight: 400,
                                                lineHeight: '119.22%',
                                                color: '#595757'
                                            }}
                                        >
                                            {t('becomeAStylist.applyToBecomeProfessional')}
                                        </h3>
                                        {/* Vertical Divider Line */}
                                        <div style={{ width: '0.4px', height: '46.55px', borderLeft: '0.4px solid #595757' }}></div>
                                        <span 
                                            className="text-7xl md:text-8xl lg:text-[100px]" 
                                            style={{ 
                                                fontFamily: 'Belanosima',
                                                fontStyle: 'normal',
                                                fontWeight: 400,
                                                lineHeight: '98.83%',
                                                textAlign: 'center',
                                                letterSpacing: '0.08em',
                                                color: '#FF63E9',
                                                opacity: 0.7,
                                                textShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)'
                                            }}
                                        >
                                            01
                                        </span>
                                    </div>
                                    <p 
                                        className="text-base md:text-lg lg:text-[20px]" 
                                        style={{ 
                                            fontFamily: 'Actor',
                                            fontStyle: 'normal',
                                            fontWeight: 400,
                                            lineHeight: '145%',
                                            color: '#595757'
                                        }}
                                    >
                                        {t('becomeAStylist.applyToBecomeProfessionalDesc')}
                                    </p>
                                </div>
                            </div>
                            {/* Vertical Line Down to Timeline */}
                            <div className="absolute left-1/2 transform -translate-x-1/2" style={{ top: '100%', bottom: '50%', zIndex: 2 }}>
                                <div style={{ width: '1px', height: '102.41px', borderLeft: '1px solid #595757' }}></div>
                                <div 
                                    className="absolute" 
                                    style={{ 
                                        top: 0,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        width: '15.89px',
                                        height: '14.9px',
                                        border: '1px solid #595757',
                                        borderRadius: '50%',
                                        boxSizing: 'border-box',
                                        marginTop: '-7.45px'
                                    }}
                                ></div>
                            </div>
                        </AnimatedSection>
                        
                        {/* Empty middle column */}
                        <div></div>
                        
                        {/* Step 3 - Right Side */}
                        <AnimatedSection className="relative">
                            <div className="flex items-start gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        <h3 
                                            className="text-lg md:text-xl lg:text-[22px]" 
                                            style={{ 
                                                fontFamily: 'Actor',
                                                fontStyle: 'normal',
                                                fontWeight: 400,
                                                lineHeight: '119.22%',
                                                color: '#595757'
                                            }}
                                        >
                                            {t('becomeAStylist.startEarning')}
                                        </h3>
                                        {/* Vertical Divider Line */}
                                        <div style={{ width: '0.4px', height: '46.55px', borderLeft: '0.4px solid #595757' }}></div>
                                        <span 
                                            className="text-7xl md:text-8xl lg:text-[100px]" 
                                            style={{ 
                                                fontFamily: 'Belanosima',
                                                fontStyle: 'normal',
                                                fontWeight: 400,
                                                lineHeight: '98.83%',
                                                textAlign: 'center',
                                                letterSpacing: '0.08em',
                                                color: '#FF63E9',
                                                opacity: 0.7,
                                                textShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)'
                                            }}
                                        >
                                            03
                                        </span>
                                    </div>
                                    <p 
                                        className="text-base md:text-lg lg:text-[20px]" 
                                        style={{ 
                                            fontFamily: 'Actor',
                                            fontStyle: 'normal',
                                            fontWeight: 400,
                                            lineHeight: '145%',
                                            color: '#595757'
                                        }}
                                    >
                                        {t('becomeAStylist.startEarningDesc')}
                                    </p>
                                </div>
                            </div>
                            {/* Vertical Line Down to Timeline */}
                            <div className="absolute left-1/2 transform -translate-x-1/2" style={{ top: '100%', bottom: '50%', zIndex: 2 }}>
                                <div style={{ width: '1px', height: '102.41px', borderLeft: '1px solid #595757' }}></div>
                                <div 
                                    className="absolute" 
                                    style={{ 
                                        top: 0,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        width: '15.89px',
                                        height: '14.9px',
                                        border: '1px solid #595757',
                                        borderRadius: '50%',
                                        boxSizing: 'border-box',
                                        marginTop: '-7.45px'
                                    }}
                                ></div>
                            </div>
                        </AnimatedSection>
                    </div>
                    
                    {/* Vertical Line for Step 2 - positioned relative to parent container */}
                    <div className="absolute left-1/2 transform -translate-x-1/2 w-px" style={{ top: '50%', height: '102.41px', zIndex: 2, borderLeft: '1px solid #595757' }}>
                        <div 
                            className="absolute" 
                            style={{ 
                                bottom: 0,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: '15.89px',
                                height: '14.9px',
                                border: '1px solid #595757',
                                borderRadius: '50%',
                                boxSizing: 'border-box',
                                marginBottom: '-7.45px'
                            }}
                        ></div>
                    </div>
                    
                    {/* Bottom Row - Step 2 */}
                    <div className="relative" style={{ marginTop: '250px' }}>
                        <AnimatedSection className="relative flex justify-center">
                            <div className="flex items-start gap-4 max-w-md">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-3">
                                        <h3 
                                            className="text-lg md:text-xl lg:text-[22px]" 
                                            style={{ 
                                                fontFamily: 'Actor',
                                                fontStyle: 'normal',
                                                fontWeight: 400,
                                                lineHeight: '119.22%',
                                                color: '#595757'
                                            }}
                                        >
                                            {t('becomeAStylist.getApproved')}
                                        </h3>
                                        {/* Vertical Divider Line */}
                                        <div style={{ width: '0.4px', height: '46.55px', borderLeft: '0.4px solid #595757' }}></div>
                                        <span 
                                            className="text-7xl md:text-8xl lg:text-[100px]" 
                                            style={{ 
                                                fontFamily: 'Belanosima',
                                                fontStyle: 'normal',
                                                fontWeight: 400,
                                                lineHeight: '98.83%',
                                                textAlign: 'center',
                                                letterSpacing: '0.08em',
                                                color: '#FF63E9',
                                                opacity: 0.7,
                                                textShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)'
                                            }}
                                        >
                                            02
                                        </span>
                                    </div>
                                    <p 
                                        className="text-base md:text-lg lg:text-[20px]" 
                                        style={{ 
                                            fontFamily: 'Actor',
                                            fontStyle: 'normal',
                                            fontWeight: 400,
                                            lineHeight: '145%',
                                            color: '#595757'
                                        }}
                                    >
                                        {t('becomeAStylist.getApprovedDesc')}
                                    </p>
                                </div>
                            </div>
                        </AnimatedSection>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Perfect For All Beauty Professionals Section */}
      <div className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
            <AnimatedSection className="text-center mb-8 sm:mb-10 md:mb-12">
                <p className="text-sm sm:text-base md:text-lg font-semibold mb-2 px-2" style={{ color: '#FF63E9' }}>{t('becomeAStylist.joinSpecialityCommunity')}</p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 px-2">{t('becomeAStylist.perfectForAllBeautyProfessionals')}</h2>
            </AnimatedSection>
            
            <AnimatedSection className="grid grid-cols-2 md:grid-cols-5 gap-6">
                {[
                    { icon: <img src="/JoinUs/Group.png" alt="Hair Stylists" className="w-16 h-16 object-contain" />, title: t('becomeAStylist.hairStylists') },
                    { icon: <img src="/JoinUs/makeup-brush-4_svgrepo.com.png" alt="Makeup Artists" className="w-16 h-16 object-contain" />, title: t('becomeAStylist.makeupArtists') },
                    { icon: <img src="/JoinUs/fluent-emoji-high-contrast_nail-polish.png" alt="Nail Artists" className="w-16 h-16 object-contain" />, title: t('becomeAStylist.nailArtists') },
                    { icon: <img src="/JoinUs/fluent-emoji-high-contrast_nail-polish.png" alt="Lash Artists" className="w-16 h-16 object-contain" />, title: t('becomeAStylist.lashArtists') },
                    { icon: <img src="/JoinUs/icons8-beautician-100 1.png" alt="Estheticians" className="w-16 h-16 object-contain" />, title: t('becomeAStylist.estheticians') }
                ].map((card, index) => (
                    <div 
                        key={index}
                        className="rounded-lg p-6 flex flex-col items-center justify-center text-center shadow-sm w-full"
                        style={{ 
                            backgroundColor: 'rgba(255, 99, 233, 0.2)',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                        }}
                    >
                        <div className="mb-4 flex items-center justify-center">
                            {card.icon}
                        </div>
                        <h3 className="text-base font-semibold text-gray-900" style={{ fontFamily: 'sans-serif' }}>
                            {card.title}
                        </h3>
                    </div>
                ))}
            </AnimatedSection>
        </div>
      </div>
      
      <div className="py-8 sm:py-12 md:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <AnimatedSection className="text-center mb-6 sm:mb-8 md:mb-12 lg:mb-16">
            <p className="text-sm sm:text-base md:text-lg mb-2 px-2" style={{ color: colors.pink }}>{t('becomeAStylist.choosePlanThatWorks')}</p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 px-2">{t('becomeAStylist.simpleTransparentPricing')}</h2>
          </AnimatedSection>
          
          {/* Cards Layout for Small Screens */}
          <AnimatedSection className="md:hidden">
            <div className="grid grid-cols-1 gap-10 sm:gap-12 md:gap-12 max-w-6xl mx-auto pt-4 sm:pt-6">
              {/* FREE PLAN CARD */}
              <div 
                className="bg-white border-2 rounded-lg overflow-visible relative flex flex-col"
                style={{
                  borderColor: '#E5E7EB'
                }}
              >
                {/* Header Banner */}
                <div 
                  className="text-center flex flex-col justify-center rounded-full"
                  style={{ 
                    backgroundColor: colors.pink,
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                    marginTop: '-1.6rem',
                    marginLeft: 'auto',
                    marginRight: 'auto',
                    position: 'relative',
                    zIndex: 10,
                    width: '60%',
                    minHeight: '40px',
                    paddingLeft: '0.75rem',
                    paddingRight: '0.75rem',
                    paddingTop: '0.5rem',
                    paddingBottom: '0.5rem'
                  }}
                >
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-white uppercase">{t('becomeAStylist.free')}</h3>
                </div>
                
                {/* Price */}
                <div className="px-4 sm:px-6 pt-6 sm:pt-8 pb-3 sm:pb-4 text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
                    {loadingPlans ? '...' : formatPrice(allPlans.find(p => p.name === 'free'))}
                  </div>
                </div>

                {/* Features */}
                <div className="px-4 sm:px-6 pb-4 sm:pb-6 flex-1">
                  <ul className="space-y-1.5 sm:space-y-2">
                    {getFreePlanFeatures().map((feature, index) => (
                      <li key={index} className="text-xs sm:text-sm text-gray-900 font-normal leading-relaxed">
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* PRO PLAN CARD */}
              <div 
                className="bg-white border-2 rounded-lg overflow-visible relative flex flex-col"
                style={{
                  borderColor: colors.pink
                }}
              >
                {/* Header Banner */}
                <div 
                  className="text-center flex flex-col justify-center rounded-full"
                  style={{ 
                    backgroundColor: colors.pink,
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                    marginTop: '-1.6rem',
                    marginLeft: 'auto',
                    marginRight: 'auto',
                    position: 'relative',
                    zIndex: 10,
                    width: '60%',
                    minHeight: '40px',
                    paddingLeft: '0.75rem',
                    paddingRight: '0.75rem',
                    paddingTop: '0.5rem',
                    paddingBottom: '0.5rem'
                  }}
                >
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-white uppercase">{t('becomeAStylist.pro')}</h3>
                  <p className="text-xs sm:text-xs text-white uppercase mt-0.5">{t('becomeAStylist.daysTrial')}</p>
                </div>
                
                {/* Price */}
                <div className="px-4 sm:px-6 py-4 sm:py-6 text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
                    {loadingPlans ? '...' : formatPrice(allPlans.find(p => p.name === 'pro'))}
                  </div>
                </div>

                {/* Features */}
                <div className="px-4 sm:px-6 pb-4 sm:pb-6 flex-1">
                  <ul className="space-y-1.5 sm:space-y-2">
                    {getProPlanFeatures().map((feature, index) => (
                      <li key={index} className="text-xs sm:text-sm text-gray-900 leading-relaxed">
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* PROMO PLAN CARD */}
              <div 
                className="bg-white border-2 rounded-lg overflow-visible relative flex flex-col"
                style={{
                  borderColor: '#E5E7EB'
                }}
              >
                {/* Header Banner */}
                <div 
                  className="text-center flex flex-col justify-center rounded-full"
                  style={{ 
                    backgroundColor: colors.pink,
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                    marginTop: '-1.6rem',
                    marginLeft: 'auto',
                    marginRight: 'auto',
                    position: 'relative',
                    zIndex: 10,
                    width: '60%',
                    minHeight: '40px',
                    paddingLeft: '0.75rem',
                    paddingRight: '0.75rem',
                    paddingTop: '0.5rem',
                    paddingBottom: '0.5rem'
                  }}
                >
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-white uppercase">{t('becomeAStylist.promo')}</h3>
                  <p className="text-xs sm:text-xs text-white uppercase mt-0.5">{t('becomeAStylist.daysTrial')}</p>
                </div>
                
                {/* Price */}
                <div className="px-4 sm:px-6 py-4 sm:py-6 text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
                    {loadingPlans ? '...' : formatPrice(allPlans.find(p => p.name === 'promo'))}
                  </div>
                </div>

                {/* Description */}
                <div className="px-4 sm:px-6 pb-4 sm:pb-6 flex-1">
                  <p className="text-sm sm:text-base md:text-lg font-bold leading-relaxed" style={{ color: colors.pink }}>
                    {t('subscriptionSelection.promoDescription')}
                  </p>
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* Table Layout for Medium and Larger Screens */}
          <AnimatedSection className="hidden md:block">
            <div className="rounded-2xl shadow-lg overflow-x-auto" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr style={{ 
                    background: 'linear-gradient(to right, transparent 0%, rgba(255, 99, 233, 0.3) 10%, rgba(255, 99, 233, 0.6) 45%, rgba(255, 99, 233, 1) 95%, rgba(255, 99, 233, 1) 100%)'
                  }}>
                    <th scope="col" className="px-4 md:px-6 py-3 md:py-5 text-left text-xs md:text-sm font-bold text-gray-900">{t('becomeAStylist.features')}</th>
                    <th scope="col" className="px-4 md:px-6 py-3 md:py-5 text-center text-xs md:text-sm font-bold text-gray-900">
                      <div>{t('becomeAStylist.free')}</div>
                      <div className="text-xs font-normal mt-1">{loadingPlans ? '...' : formatPrice(allPlans.find(p => p.name === 'free'))}</div>
                    </th>
                    <th scope="col" className="px-4 md:px-6 py-3 md:py-5 text-center text-xs md:text-sm font-bold text-gray-900">
                      <div>{t('becomeAStylist.pro')}</div>
                      <div className="text-xs font-normal mt-1">{loadingPlans ? '...' : formatPrice(allPlans.find(p => p.name === 'pro'))}</div>
                      <div className="text-xs font-normal mt-1">{t('becomeAStylist.daysTrial')}</div>
                    </th>
                    <th scope="col" className="px-4 md:px-6 py-3 md:py-5 text-center text-xs md:text-sm font-bold text-gray-900">
                      <div>{t('becomeAStylist.promo')}</div>
                      <div className="text-xs font-normal mt-1">{loadingPlans ? '...' : formatPrice(allPlans.find(p => p.name === 'promo'))}</div>
                      <div className="text-xs font-normal mt-1">{t('becomeAStylist.daysTrial')}</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                    {pricingFeatures.map((item, index) => (
                      <tr 
                        key={index} 
                        style={{ 
                          backgroundColor: index % 2 === 0 ? 'white' : 'rgba(255, 99, 233, 0.05)'
                        }}
                      >
                        <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-medium text-gray-900" style={{ fontFamily: 'sans-serif' }}>{item.feature}</td>
                        <td className="px-4 md:px-6 py-3 md:py-4 text-center">
                          {item.free ? (
                            <Check className="w-5 md:w-6 mx-auto" style={{ color: '#10B981' }} />
                          ) : (
                            <X className="w-5 md:w-6 mx-auto" style={{ color: '#EF4444' }} />
                          )}
                        </td>
                        <td className="px-4 md:px-6 py-3 md:py-4 text-center">
                          {item.pro ? (
                            <Check className="w-5 md:w-6 mx-auto" style={{ color: '#10B981' }} />
                          ) : (
                            <X className="w-5 md:w-6 mx-auto" style={{ color: '#EF4444' }} />
                          )}
                        </td>
                        <td className="px-4 md:px-6 py-3 md:py-4 text-center">
                          {item.promo ? (
                            <Check className="w-5 md:w-6 mx-auto" style={{ color: '#10B981' }} />
                          ) : (
                            <X className="w-5 md:w-6 mx-auto" style={{ color: '#EF4444' }} />
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </AnimatedSection>
        </div>
      </div>

      {/* Frequently Asked Questions Section */}
      <div className="py-8 sm:py-12 md:py-16 lg:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <AnimatedSection className="text-center mb-6 sm:mb-8 md:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 px-2" style={{ fontFamily: 'sans-serif' }}>{t('becomeAStylist.frequentlyAskedQuestions')}</h2>
                </AnimatedSection>
          
          <AnimatedSection>
            <div className="space-y-0">
              {[
                {
                  question: t('becomeAStylist.faqWhyJoin'),
                  answer: t('becomeAStylist.faqWhyJoinAnswer')
                },
                {
                  question: t('becomeAStylist.faqHowGrowBusiness'),
                  answer: t('becomeAStylist.faqHowGrowBusinessAnswer')
                },
                {
                  question: t('becomeAStylist.faqWorkAnywhere'),
                  answer: t('becomeAStylist.faqWorkAnywhereAnswer')
                },
                {
                  question: t('becomeAStylist.faqGetPaid'),
                  answer: t('becomeAStylist.faqGetPaidAnswer')
                },
                {
                  question: t('becomeAStylist.faqHiddenFees'),
                  answer: t('becomeAStylist.faqHiddenFeesAnswer')
                },
                {
                  question: t('becomeAStylist.faqSellProducts'),
                  answer: t('becomeAStylist.faqSellProductsAnswer')
                },
                {
                  question: t('becomeAStylist.faqWhatMakesDifferent'),
                  answer: t('becomeAStylist.faqWhatMakesDifferentAnswer')
                }
              ].map((faq, index) => {
                const isExpanded = expandedFaq === index;
                return (
                  <div key={index} className="border-b border-gray-200">
                    <div className="flex w-full">
                      {/* Pink vertical bar */}
                      <div 
                        className="flex-shrink-0 w-1"
                        style={{ 
                          backgroundColor: '#FF63E9',
                          borderRadius: '4px'
                        }}
                      />
                      
                      <button
                        onClick={() => setExpandedFaq(isExpanded ? -1 : index)}
                        className="flex-1 flex items-start gap-3 sm:gap-4 py-4 sm:py-5 md:py-6 px-3 sm:px-4 md:px-6 text-left hover:bg-gray-50 transition-colors w-full"
                      >
                        {/* Question and Answer */}
                        <div className="flex-1 w-full">
                          <div className="flex items-center justify-between w-full gap-2 sm:gap-4">
                            <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 pr-2 sm:pr-4 flex-1" style={{ fontFamily: 'sans-serif' }}>
                              {faq.question}
                            </h3>
                            <div className="flex-shrink-0 w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full bg-gray-200 flex items-center justify-center">
                              {isExpanded ? (
                                <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-gray-600" />
                              ) : (
                                <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-gray-600" />
                              )}
                            </div>
                          </div>
                          {isExpanded && (
                            <p className="mt-3 sm:mt-4 text-sm sm:text-base text-gray-600 leading-relaxed pr-4 sm:pr-8 md:pr-12" style={{ fontFamily: 'sans-serif' }}>
                              {faq.answer}
                            </p>
                          )}
                        </div>
                      </button>
                    </div>
                  </div>
                );
              })}
              
              {/* See More Link */}
              <div className="text-center pt-8 sm:pt-10 md:pt-12 pb-2 sm:pb-4">
                <button 
                  onClick={() => navigate('/faq')}
                  className="inline-flex items-center gap-2 text-base sm:text-lg font-semibold" 
                  style={{ color: '#FF63E9', fontFamily: 'sans-serif' }}
                >
                  {t('becomeAStylist.seeMore')}
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" style={{ color: '#FF63E9' }} />
                </button>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </div>

      <div className="bg-white py-8 sm:py-12 md:py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <AnimatedSection className="text-center mb-6 sm:mb-8 md:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 px-2" style={{ fontFamily: 'sans-serif' }}>{t('becomeAStylist.support247')}</h2>
          </AnimatedSection>
          
          <AnimatedSection>
            <div className="grid md:grid-cols-2 gap-0 max-w-4xl mx-auto">
              {/* Left Section - Customer Support */}
              <div className="flex flex-col items-center justify-center text-center px-4 sm:px-6 md:px-8 py-8 sm:py-10 md:py-12 border-b md:border-b-0 md:border-r border-gray-300">
                <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6" style={{ color: '#FF63E9', fontFamily: 'sans-serif' }}>
                  {t('becomeAStylist.haveQuestionFeedback')}
                </h3>
                <Button 
                  onClick={() => navigate('/contact')}
                  className="inline-flex items-center justify-center px-5 sm:px-6 py-2.5 sm:py-3 rounded-lg text-white text-sm sm:text-base font-semibold"
                  style={{ backgroundColor: '#FF63E9', fontFamily: 'sans-serif' }}
                >
                  {t('becomeAStylist.contactUs')}
                  <ArrowRight className="ml-2 w-5 h-5 flex-shrink-0" style={{ color: 'white' }} />
                </Button>
              </div>
              
              {/* Right Section - Become a Beauty Pro */}
              <div className="flex flex-col items-center justify-center text-center px-4 sm:px-6 md:px-8 py-8 sm:py-10 md:py-12">
                <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6" style={{ color: '#FF63E9', fontFamily: 'sans-serif' }}>
                  {t('becomeAStylist.readyToShowcase')}
                </h3>
                <Button 
                  onClick={handleGetStartedClick}
                  className="inline-flex items-center justify-center px-5 sm:px-6 py-2.5 sm:py-3 rounded-lg text-white text-sm sm:text-base font-semibold"
                  style={{ backgroundColor: '#FF63E9', fontFamily: 'sans-serif' }}
                >
                  {t('becomeAStylist.getStartedToday')}
                  <ArrowRight className="ml-2 w-5 h-5 flex-shrink-0" style={{ color: 'white' }} />
                </Button>
              </div>
            </div>
                </AnimatedSection>
            </div>
      </div>
      
      <Dialog open={showConfirmationModal} onOpenChange={setShowConfirmationModal}>
        <DialogContent className="sm:max-w-md bg-white rounded-lg shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">{t('becomeAStylist.createProfessionalAccount')}</DialogTitle>
            <DialogDescription className="text-center pt-2 text-gray-600">
              {t('becomeAStylist.upgradeToProfessionalAccount')}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div 
              className="rounded-lg p-4 border text-center"
              style={{
                backgroundColor: '#FFF0FC',
                borderColor: '#FF63E9',
              }}
            >
              <p 
                className="text-sm mb-2"
                style={{ color: '#FF63E9' }}
              >
                {t('becomeAStylist.youWillBeRegisteringAs')}
              </p>
              <p className="text-sm font-medium text-gray-800">
                {t('becomeAStylist.newAccount')}: {user?.email}
              </p>
            </div>
          </div>
          <DialogFooter className="sm:justify-center flex gap-3">
            <DialogClose asChild>
              <Button 
                type="button" 
                variant="outline" 
                className="bg-white hover:bg-white px-6 py-2 rounded-lg border"
                style={{
                  borderColor: '#FF63E9',
                  color: '#FF63E9',
                }}
                onClick={() => setShowConfirmationModal(false)}
              >
                {t('common.cancel')}
              </Button>
            </DialogClose>
            <Button 
              type="button" 
              onClick={handleConfirmUpgrade} 
              disabled={isUpgrading}
              className="hover:opacity-90 disabled:opacity-50 px-6 py-2 rounded-lg"
              style={{
                backgroundColor: '#FFF0FC',
                border: 'none',
                color: '#FF63E9',
              }}
            >
              {isUpgrading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} 
              {t('becomeAStylist.createAccount')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
}