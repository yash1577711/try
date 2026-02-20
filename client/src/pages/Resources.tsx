import { useState } from "react";
import { Search, BookOpen, Video, Download, ExternalLink, Star, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Resource {
  id: number;
  title: string;
  description: string;
  type: 'guide' | 'video' | 'template' | 'checklist';
  category: 'hair-care' | 'styling' | 'booking' | 'trends' | 'maintenance';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  readTime?: number;
  duration?: number;
  rating: number;
  downloads?: number;
  imageUrl: string;
  downloadUrl?: string;
  externalUrl?: string;
}

const mockResources: Resource[] = [
  {
    id: 1,
    title: "Complete Guide to Hair Care Routines",
    description: "Learn how to maintain healthy hair between salon visits with professional tips and product recommendations.",
    type: 'guide',
    category: 'hair-care',
    difficulty: 'beginner',
    readTime: 8,
    rating: 4.8,
    downloads: 1250,
    imageUrl: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400&h=200&fit=crop"
  },
  {
    id: 2,
    title: "2025 Hair Trend Forecast",
    description: "Discover the hottest hair trends for 2025 and find styles that suit your face shape and lifestyle.",
    type: 'guide',
    category: 'trends',
    difficulty: 'beginner',
    readTime: 6,
    rating: 4.9,
    downloads: 980,
    imageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=200&fit=crop"
  },
  {
    id: 3,
    title: "How to Prepare for Your Salon Appointment",
    description: "Video guide covering everything you need to know before visiting your stylist for the best results.",
    type: 'video',
    category: 'booking',
    difficulty: 'beginner',
    duration: 12,
    rating: 4.7,
    imageUrl: "https://images.unsplash.com/photo-1560869713-7d0954f92842?w=400&h=200&fit=crop",
    externalUrl: "https://youtube.com/watch?v=example"
  },
  {
    id: 4,
    title: "Curly Hair Styling Techniques",
    description: "Professional techniques for styling and maintaining curly hair types with step-by-step instructions.",
    type: 'guide',
    category: 'styling',
    difficulty: 'intermediate',
    readTime: 15,
    rating: 4.6,
    downloads: 750,
    imageUrl: "https://images.unsplash.com/photo-1616163449942-6da5c6c2f75d?w=400&h=200&fit=crop"
  },
  {
    id: 5,
    title: "Booking Preparation Checklist",
    description: "Downloadable checklist to ensure you're fully prepared for your beauty appointment.",
    type: 'checklist',
    category: 'booking',
    difficulty: 'beginner',
    rating: 4.5,
    downloads: 2100,
    imageUrl: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=200&fit=crop",
    downloadUrl: "/downloads/booking-checklist.pdf"
  }
];

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeType, setActiveType] = useState("all");

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'hair-care', label: 'Hair Care' },
    { id: 'styling', label: 'Styling' },
    { id: 'booking', label: 'Booking Tips' },
    { id: 'trends', label: 'Trends' },
    { id: 'maintenance', label: 'Maintenance' }
  ];

  const types = [
    { id: 'all', label: 'All Types' },
    { id: 'guide', label: 'Guides' },
    { id: 'video', label: 'Videos' },
    { id: 'template', label: 'Templates' },
    { id: 'checklist', label: 'Checklists' }
  ];

  const filteredResources = mockResources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'all' || resource.category === activeCategory;
    const matchesType = activeType === 'all' || resource.type === activeType;
    
    return matchesSearch && matchesCategory && matchesType;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'guide': return <BookOpen className="h-4 w-4" />;
      case 'video': return <Video className="h-4 w-4" />;
      case 'template': return <Download className="h-4 w-4" />;
      case 'checklist': return <Download className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Resources</h1>
          <p className="text-gray-600">Expert guides, tips, and tools to help you get the most from your beauty experience</p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Tabs value={activeCategory} onValueChange={setActiveCategory}>
            <TabsList className="grid w-full grid-cols-6">
              {categories.map(category => (
                <TabsTrigger key={category.id} value={category.id}>
                  {category.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex space-x-2 overflow-x-auto pb-2">
            {types.map(type => (
              <Button
                key={type.id}
                variant={activeType === type.id ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveType(type.id)}
                className="whitespace-nowrap"
              >
                {getTypeIcon(type.id)}
                <span className="ml-2">{type.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Featured Resources */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Featured Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.slice(0, 3).map((resource) => (
              <Card key={resource.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video relative">
                  <img 
                    src={resource.imageUrl} 
                    alt={resource.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2">
                    <Badge className="bg-white/90 text-gray-900">
                      {getTypeIcon(resource.type)}
                      <span className="ml-1 capitalize">{resource.type}</span>
                    </Badge>
                  </div>
                  <div className="absolute top-2 right-2">
                    <Badge className={getDifficultyColor(resource.difficulty)}>
                      {resource.difficulty}
                    </Badge>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{resource.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{resource.description}</p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      {resource.readTime && (
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{resource.readTime} min read</span>
                        </div>
                      )}
                      {resource.duration && (
                        <div className="flex items-center space-x-1">
                          <Video className="h-4 w-4" />
                          <span>{resource.duration} min</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{resource.rating}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    {resource.downloadUrl && (
                      <Button size="sm" className="bg-pink-600 hover:bg-pink-700">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    )}
                    {resource.externalUrl && (
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Watch
                      </Button>
                    )}
                    {!resource.downloadUrl && !resource.externalUrl && (
                      <Button size="sm" className="bg-pink-600 hover:bg-pink-700">
                        Read Guide
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* All Resources */}
        <div>
          <h2 className="text-xl font-semibold mb-4">All Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource) => (
              <Card key={resource.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video relative">
                  <img 
                    src={resource.imageUrl} 
                    alt={resource.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2">
                    <Badge className="bg-white/90 text-gray-900">
                      {getTypeIcon(resource.type)}
                      <span className="ml-1 capitalize">{resource.type}</span>
                    </Badge>
                  </div>
                  <div className="absolute top-2 right-2">
                    <Badge className={getDifficultyColor(resource.difficulty)}>
                      {resource.difficulty}
                    </Badge>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{resource.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{resource.description}</p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      {resource.readTime && (
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{resource.readTime} min</span>
                        </div>
                      )}
                      {resource.duration && (
                        <div className="flex items-center space-x-1">
                          <Video className="h-4 w-4" />
                          <span>{resource.duration} min</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{resource.rating}</span>
                      </div>
                    </div>
                  </div>

                  {resource.downloads && (
                    <p className="text-sm text-gray-500 mb-3">
                      {resource.downloads.toLocaleString()} downloads
                    </p>
                  )}

                  <div className="flex space-x-2">
                    {resource.downloadUrl && (
                      <Button size="sm" className="bg-pink-600 hover:bg-pink-700">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    )}
                    {resource.externalUrl && (
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Watch
                      </Button>
                    )}
                    {!resource.downloadUrl && !resource.externalUrl && (
                      <Button size="sm" className="bg-pink-600 hover:bg-pink-700">
                        Read Guide
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {filteredResources.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}