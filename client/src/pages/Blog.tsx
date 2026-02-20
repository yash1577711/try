import React, { useState, useMemo, useEffect } from "react";
import { Link } from "wouter";
import Footer from '../components/Footer';
import { colors } from '@/lib/colors';
import { useLanguage } from '@/contexts/LanguageContext';
import blogApi from '@/api/blogApi';

// --- START INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode, className?: string}> = ({ children, className }) => <div className={className}>{children}</div>;
const Search: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg></Icon>;
const ArrowRight: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></Icon>;
const Mail: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg></Icon>;
const Check: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg></Icon>;
const Calendar: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg></Icon>;
// --- END INLINE ICONS ---

// --- START INLINE UI COMPONENTS ---
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, className, ...props }) => (
  <button className={`inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 ${className}`} {...props}>{children}</button>
);
const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input className={`w-full p-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 transition-colors duration-200 ${className}`} {...props} />
);
// --- END INLINE UI COMPONENTS ---

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  content: string;
  featuredImage?: string;
  tags: string[];
  author: {
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

export default function Blog() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [articlesPerPage, setArticlesPerPage] = useState(6);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    document.title = 'Beauty Tips & Trends in Canada | TressMee Blog';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Explore beauty tips, trends, and expert advice from professionals across Canada. Stay inspired with the TressMee blog.');
    }
    
    // Update Open Graph tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogTitle) ogTitle.setAttribute('content', 'Beauty Tips & Trends in Canada | TressMee Blog');
    if (ogDescription) ogDescription.setAttribute('content', 'Explore beauty tips, trends, and expert advice from professionals across Canada. Stay inspired with the TressMee blog.');
    if (ogUrl) ogUrl.setAttribute('content', 'https://tressmee.com/blog');
    
    // Update Twitter tags
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    if (twitterTitle) twitterTitle.setAttribute('content', 'Beauty Tips & Trends in Canada | TressMee Blog');
    if (twitterDescription) twitterDescription.setAttribute('content', 'Explore beauty tips, trends, and expert advice from professionals across Canada. Stay inspired with the TressMee blog.');
    if (twitterUrl) twitterUrl.setAttribute('content', 'https://tressmee.com/blog');
    
    // Update canonical URL
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', 'https://tressmee.com/blog');
  }, []);

  useEffect(() => {
    fetchBlogPosts();
  }, [currentPage, selectedTag]);

  const fetchBlogPosts = async () => {
    try {
      setIsLoading(true);
      const params: any = {
        page: currentPage,
        limit: 12,
      };
      if (selectedTag !== "All") {
        params.tag = selectedTag;
      }
      const response = await blogApi.getBlogPosts(params);
      if (response?.data?.data?.posts) {
        setBlogPosts(response.data.data.posts);
        setTotalPages(response.data.data.totalPages || 1);
      }
    } catch (error) {
      console.error('Error fetching blog posts:', error);
      setBlogPosts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Extract all unique tags from posts
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    blogPosts.forEach(post => {
      post.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [blogPosts]);
  // Calculate reading time (average 200 words per minute)
  const calculateReadTime = (content: string) => {
    const text = content.replace(/<[^>]*>/g, '');
    const words = text.split(/\s+/).length;
    return Math.ceil(words / 200);
  };

  // Generate excerpt from content
  const generateExcerpt = (content: string, maxLength: number = 150) => {
    const text = content.replace(/<[^>]*>/g, '').trim();
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         generateExcerpt(post.content).toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTag = selectedTag === "All" || post.tags?.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  const featuredPost = useMemo(() => blogPosts[0], [blogPosts]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setEmail("");
      setTimeout(() => setIsSubscribed(false), 3000);
    }
  };
  
  const displayedPosts = filteredPosts;

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative pt-24 pb-16 overflow-hidden" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)' }}>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-4 tracking-tighter">
            TressMee Blog
          </h1>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder={t('blog.searchPlaceholder') || "Search articles..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-3 bg-white text-gray-900 !rounded-full"
                style={{ 
                  borderColor: colors.pink,
                  borderWidth: '1px',
                  borderStyle: 'solid'
                }}
              />
            </div>
          </div>

          {/* Tag Filters */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => setSelectedTag("All")}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedTag === "All"
                    ? "text-white"
                    : "text-gray-700 bg-gray-100 hover:bg-gray-200"
                }`}
                style={selectedTag === "All" ? { backgroundColor: colors.pink } : {}}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedTag === tag
                      ? "text-white"
                      : "text-gray-700 bg-gray-100 hover:bg-gray-200"
                  }`}
                  style={selectedTag === tag ? { backgroundColor: colors.pink } : {}}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="text-center py-20">
            <div className="text-gray-600">Loading blog posts...</div>
          </div>
        ) : displayedPosts.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No blog posts found</h2>
            <p className="text-gray-600">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <>
            {/* Featured Post */}
            {featuredPost && (
              <div className="mb-12">
                <Link href={`/blog/${featuredPost.slug}`}>
                  <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow cursor-pointer" style={{ border: `1px solid ${colors.pink}` }}>
                    <div className="md:flex">
                      {featuredPost.featuredImage && (
                        <div className="md:w-1/2 h-64 md:h-auto">
                          <img
                            src={featuredPost.featuredImage}
                            alt={featuredPost.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className={`p-6 md:p-8 ${featuredPost.featuredImage ? 'md:w-1/2' : 'w-full'}`}>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="px-3 py-1 text-xs font-semibold rounded-full text-white" style={{ backgroundColor: colors.pink }}>
                            Featured
                          </span>
                          {featuredPost.tags?.slice(0, 2).map((tag, idx) => (
                            <span key={idx} className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                          {featuredPost.title}
                        </h2>
                        <p className="text-gray-600 mb-4 line-clamp-3">
                          {generateExcerpt(featuredPost.content, 200)}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>{featuredPost.author?.firstName} {featuredPost.author?.lastName}</span>
                            <span>{formatDate(featuredPost.createdAt)}</span>
                            <span>{calculateReadTime(featuredPost.content)} min read</span>
                          </div>
                          <ArrowRight className="w-5 h-5" style={{ color: colors.pink }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* Blog Posts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {displayedPosts.filter(post => post._id !== featuredPost?._id).map((post) => (
                <Link key={post._id} href={`/blog/${post.slug}`}>
                  <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer h-full flex flex-col" style={{ border: `1px solid ${colors.pink}` }}>
                    {post.featuredImage && (
                      <div className="h-48 overflow-hidden">
                        <img
                          src={post.featuredImage}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {post.tags?.slice(0, 2).map((tag, idx) => (
                          <span key={idx} className="px-2 py-1 text-xs bg-pink-100 text-pink-700 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4 flex-grow line-clamp-3">
                        {generateExcerpt(post.content)}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{post.author?.firstName} {post.author?.lastName}</span>
                        <span>{formatDate(post.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4">
                <Button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  variant="outline"
                  style={{ borderColor: colors.pink, color: colors.pink }}
                >
                  Previous
                </Button>
                <span className="text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  variant="outline"
                  style={{ borderColor: colors.pink, color: colors.pink }}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}

        {/* Newsletter Section */}
        <div className="mt-20 rounded-2xl p-10 text-center" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)', border: `1px solid ${colors.pink}` }}>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Subscribe to Our Blog</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Get the latest beauty tips, trends, and news delivered to your inbox.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex gap-2">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
              required
            />
            <Button
              type="submit"
              style={{ backgroundColor: colors.pink }}
              className="text-white"
            >
              Subscribe
            </Button>
          </form>
          {isSubscribed && (
            <div className="mt-4 text-green-600 flex items-center justify-center gap-2">
              <Check className="w-5 h-5" />
              Successfully subscribed!
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
