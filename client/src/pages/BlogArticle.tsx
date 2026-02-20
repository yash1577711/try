import { useParams, Link } from "wouter";
import { useEffect, useState } from "react";
import { Calendar, ArrowLeft, Share2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { colors } from '@/lib/colors';
import blogApi from '@/api/blogApi';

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
    avatar?: string;
  };
  createdAt: string;
}

export default function BlogArticle() {
  const { slug } = useParams();
  const [article, setArticle] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      fetchArticle();
    }
  }, [slug]);

  const fetchArticle = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await blogApi.getBlogPostBySlug(slug!);
      if (response?.data?.data) {
        setArticle(response.data.data);
      }
    } catch (err: any) {
      console.error('Error fetching blog post:', err);
      setError(err.response?.data?.message || 'Failed to load blog post');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-600">Loading article...</div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Article Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The article you are looking for does not exist.'}</p>
          <Link href="/blog">
            <Button style={{ backgroundColor: colors.pink }} className="text-white">
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateReadTime = (content: string) => {
    const text = content.replace(/<[^>]*>/g, '');
    const words = text.split(/\s+/).length;
    return Math.ceil(words / 200);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.content.replace(/<[^>]*>/g, '').substring(0, 200),
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <Link href="/blog">
            <Button 
              variant="ghost" 
              className="hover:bg-pink-50"
              style={{ 
                color: 'inherit'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>

      {/* Article Content */}
      <article className="max-w-6xl mx-auto px-4 py-12">
        {/* Article Header */}
        <div className="mb-8">
          {article.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {article.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-block text-white px-4 py-2 rounded-full text-sm font-medium"
                  style={{ backgroundColor: colors.pink }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-6">
            {article.title}
          </h1>
          
          <div className="flex items-center justify-between flex-wrap gap-4 text-gray-600 mb-8">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                {article.author.avatar ? (
                  <img 
                    src={article.author.avatar} 
                    alt={`${article.author.firstName} ${article.author.lastName}`}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-semibold">
                    {article.author.firstName?.[0]}{article.author.lastName?.[0]}
                  </div>
                )}
                <div>
                  <p className="font-medium text-gray-900">
                    {article.author.firstName} {article.author.lastName}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(article.createdAt)}
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {calculateReadTime(article.content)} min read
                </div>
              </div>
            </div>
            
            <Button 
              onClick={handleShare} 
              variant="outline" 
              size="sm" 
              className="gap-2"
              style={{ 
                borderColor: colors.pink,
                color: colors.pink
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 99, 233, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          </div>
        </div>

        {/* Featured Image */}
        {article.featuredImage && (
          <div className="mb-12">
            <img 
              src={article.featuredImage} 
              alt={article.title}
              className="w-full h-80 md:h-96 object-cover rounded-3xl shadow-lg"
            />
          </div>
        )}

        {/* Article Body */}
        <div className="prose prose-lg max-w-none">
          <div 
            className="article-content text-gray-800 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: article.content }}
            style={{
              lineHeight: '1.8',
            }}
          />
        </div>

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="mt-12 mb-12">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag, idx) => (
                <span 
                  key={idx}
                  className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-200 transition-colors"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="rounded-3xl p-8 text-center mt-16" style={{ backgroundColor: 'rgba(255, 99, 233, 0.2)', border: `1px solid ${colors.pink}` }}>
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Transform Your Look?</h3>
          <p className="text-gray-700 mb-6 text-lg">
            Find the perfect beauty professional near you to achieve your dream hair color
          </p>
          <Link href="/search">
            <Button className="text-white px-8 py-3 text-lg rounded-full" style={{ backgroundColor: colors.pink }}>
              Find Professionals
            </Button>
          </Link>
        </div>
      </article>
    </div>
  );
}