import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { KenyaStripe } from "@/components/KenyaFlag";
import { api } from "@/lib/api";
import { Calendar, User, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  author_name: string;
  published_at: string | null;
  created_at: string;
}

const BlogPostPage = () => {
  const { slug } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) {
        setPost(null);
        setLoading(false);
        return;
      }
      try {
        const data = await api.get<BlogPost>(`/blog/${slug}`);
        setPost(data || null);
      } catch {
        setPost(null);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="pt-28 pb-20">
          <div className="container mx-auto px-4 max-w-3xl animate-pulse">
            <div className="h-8 bg-muted rounded w-3/4 mb-4" />
            <div className="h-4 bg-muted rounded w-1/3 mb-8" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-4 bg-muted rounded w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="pt-28 pb-20 text-center">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl font-bold text-foreground mb-4">Post Not Found</h1>
            <p className="text-muted-foreground mb-6">The blog post you're looking for doesn't exist.</p>
            <Link to="/blog">
              <Button variant="cta">Back to Blog</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SEO
        title={post?.title || "Blog"}
        description={post?.excerpt || "Read the latest updates from MediLink Kenya."}
        image={post?.cover_image_url && post.cover_image_url.startsWith("http") ? post.cover_image_url : undefined}
        type="article"
      />
      <Navbar />

      <section className="hero-gradient pt-28 pb-12">
        <div className="container mx-auto px-4 max-w-3xl relative z-10">
          <Link to="/blog" className="inline-flex items-center gap-1 text-white/60 hover:text-white text-sm mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Blog
          </Link>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-white mb-4 leading-tight">
            {post.title}
          </h1>
          <p className="text-white/70 font-semibold mb-3">
            <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
          </p>
          <div className="flex items-center gap-4 text-white/50 text-sm">
            <span className="flex items-center gap-1">
              <User size={14} /> {post.author_name}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {new Date(post.published_at || post.created_at).toLocaleDateString("en-KE", {
                year: "numeric", month: "long", day: "numeric",
              })}
            </span>
          </div>
        </div>
      </section>

      <KenyaStripe />

      <section className="section-light py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          {post.cover_image_url && (
            <img
              src={post.cover_image_url}
              alt={post.title}
              className="w-full rounded-lg mb-8 shadow-lg"
            />
          )}
          <div
            className="prose prose-lg max-w-none text-foreground prose-headings:text-foreground prose-a:text-accent"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BlogPostPage;
