import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import { api } from "@/lib/api";
import { Calendar, User, ArrowRight, BookOpen } from "lucide-react";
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

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await api.get<BlogPost[]>("/blog");
        setPosts(data || []);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div className="min-h-screen">
      <SEO
        title="Blog"
        description="Updates and insights from MediLink Kenya on connected care, HMIS, and healthcare operations."
      />
      <Navbar />

      {/* Hero */}
      <section className="hero-gradient pt-28 pb-16">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <div className="animate-fade-up inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-5">
              <KenyaBadge />
              <span className="text-white/80 text-sm">Insights & Updates</span>
            </div>
            <h1 className="animate-fade-up animate-fade-up-delay-1 text-3xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
              MediLink <span className="text-accent">Blog</span>
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 font-semibold mb-3">
              <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
            </p>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-xl leading-relaxed">
              Stay updated with the latest in healthcare technology, product updates, and insights from the Kenyan healthcare ecosystem.
            </p>
          </div>
        </div>
      </section>

      <KenyaStripe />

      {/* Blog Posts */}
      <section className="section-light py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-card rounded-lg border border-border p-6 animate-pulse">
                  <div className="h-48 bg-muted rounded-md mb-4" />
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-full mb-1" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <ScrollAnimate className="text-center py-20">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen size={32} className="text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">No Posts Yet</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                We're working on some great content. Check back soon for insights on healthcare technology in Kenya.
              </p>
            </ScrollAnimate>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, i) => (
                <ScrollAnimate key={post.id} delay={i * 80}>
                  <Link to={`/blog/${post.slug}`} className="group">
                    <div className="bg-card rounded-lg border border-border overflow-hidden card-hover h-full flex flex-col">
                      {post.cover_image_url && (
                        <div className="h-48 overflow-hidden">
                          <img
                            src={post.cover_image_url}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                          <span className="flex items-center gap-1">
                            <User size={12} />
                            {post.author_name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {new Date(post.published_at || post.created_at).toLocaleDateString("en-KE", {
                              year: "numeric", month: "short", day: "numeric",
                            })}
                          </span>
                        </div>
                        <h3 className="font-bold text-card-foreground text-lg mb-2 group-hover:text-accent transition-colors">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-4">
                            {post.excerpt}
                          </p>
                        )}
                        <span className="text-accent text-sm font-medium flex items-center gap-1">
                          Read More <ArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                </ScrollAnimate>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Blog;
