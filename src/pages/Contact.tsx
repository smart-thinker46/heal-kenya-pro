import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Mail, Linkedin, Twitter, Instagram, Facebook, Youtube, Globe, Send, CheckCircle2, Clock, Headphones, Loader2 } from "lucide-react";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import { api } from "@/lib/api";
import { SITE } from "@/content/site";
import { useMarketingSettings } from "@/context/MarketingSettingsContext";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";
import { getSession, onAuthChange } from "@/lib/auth";

const Contact = () => {
  const { effective } = useMarketingSettings();
  const socialLinks = (effective.socialLinks || []).filter((s) => s.url && s.url !== "#");
  const iconFor = (platform: string) => {
    switch ((platform || "").toLowerCase()) {
      case "linkedin":
        return Linkedin;
      case "twitter":
        return Twitter;
      case "instagram":
        return Instagram;
      case "facebook":
        return Facebook;
      case "youtube":
        return Youtube;
      default:
        return Globe;
    }
  };
  const mapLabel = (effective.mapLocationLabel || "Westlands, Nairobi").trim();
  const mapSrc =
    (effective.mapEmbedUrl || "").trim() ||
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.819039735636!2d36.8058!3d-1.2635!2m3!1f0!2f0!3f0!2m3!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f17391a19f7fd%3A0x12345!2sWestlands%2C+Nairobi!5e0!3m2!1sen!2ske!4v1";
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "", hospital: "", email: "", phone: "", message: "",
  });
  const [interest, setInterest] = useState<"HMIS_DEMO" | "APP_ONBOARDING" | "PARTNERSHIP" | "OTHER">("HMIS_DEMO");

  useEffect(() => {
    const sync = () => {
      const session = getSession();
      const user = session?.user || null;
      if (!user) {
        setSessionUserId(null);
        return;
      }
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
      setSessionUserId(user.id);
      setForm((prev) => ({
        ...prev,
        name: fullName || prev.name,
        email: user.email || prev.email,
      }));
    };
    sync();
    const unsubscribe = onAuthChange(sync);
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionUserId) {
      setError("Please sign in to request a demo.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await api.post("/demo-requests", {
        name: form.name.trim(),
        hospital: form.hospital.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        interest,
        message: form.message.trim() || null,
      });
      setSubmitted(true);
    } catch (err: any) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <SEO
        title="Contact"
        description="Contact MediLink Kenya for onboarding, partnerships, or support. Reach us by email, phone, or visit our office."
      />
      <Navbar />

      {/* Hero */}
      <section className="hero-gradient pt-28 pb-16">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <div className="animate-fade-up inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-5">
              <KenyaBadge />
              <span className="text-white/80 text-sm">Based in Nairobi, Kenya</span>
            </div>
            <h1 className="animate-fade-up animate-fade-up-delay-1 text-3xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
              Talk to the{" "}
              <span className="text-accent">{SITE.shortName}</span>{" "}
              team
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 font-semibold mb-3">
              <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
            </p>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-xl leading-relaxed">
              Whether you want a MediLink HMIS demo, app onboarding for your facility, or a partnership conversation, we'll respond quickly.
            </p>
          </div>
        </div>
      </section>

      <KenyaStripe />

      {/* Quick contact highlights (unique to Contact) */}
      <section className="bg-card border-b border-border py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-3 justify-center">
              <div className="p-2.5 rounded-xl bg-accent/10">
                <Headphones size={20} className="text-accent" />
              </div>
              <div>
                <p className="font-bold text-card-foreground text-sm">24/7 Support</p>
                <p className="text-xs text-muted-foreground">Always here for you</p>
              </div>
            </div>
            <div className="flex items-center gap-3 justify-center">
              <div className="p-2.5 rounded-xl bg-primary/10">
                <Clock size={20} className="text-primary" />
              </div>
              <div>
                <p className="font-bold text-card-foreground text-sm">Response in 24hrs</p>
                <p className="text-xs text-muted-foreground">Demo scheduling</p>
              </div>
            </div>
            <div className="flex items-center gap-3 justify-center">
              <div className="p-2.5 rounded-xl bg-gold/10">
                <MapPin size={20} className="text-gold" />
              </div>
              <div>
                <p className="font-bold text-card-foreground text-sm">{mapLabel}</p>
                <p className="text-xs text-muted-foreground">Visit us anytime</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Form + Contact Info */}
      <section className="section-light py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 max-w-6xl mx-auto">
            {/* Form */}
            <ScrollAnimate>
              {submitted ? (
                <div className="bg-card rounded-2xl border border-accent/30 p-12 text-center">
                  <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={32} className="text-accent" />
                  </div>
                  <h3 className="text-2xl font-bold text-card-foreground mb-3">Thank You!</h3>
                  <p className="text-muted-foreground">
                    We've received your request. Our team will contact you within 24 hours to schedule your personalized demo.
                  </p>
                </div>
              ) : (
	                <div className="bg-card rounded-2xl border border-border p-8 shadow-xl relative overflow-hidden">
	                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[hsl(0,0%,0%)] via-[hsl(0,100%,37%)] to-[hsl(145,100%,25%)]" />
	                  <h3 className="text-xl font-bold text-card-foreground mb-6">Send a request</h3>
                    {!sessionUserId ? (
                      <div className="rounded-2xl border border-border bg-muted/30 p-4 mb-6">
                        <p className="text-sm text-muted-foreground">
                          You must be signed in to request a demo or onboarding.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <a
                            href="/auth"
                            className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold hover:bg-primary/90 transition-colors"
                          >
                            Sign In / Register
                          </a>
                          <a
                            href={`mailto:${effective.contactEmail}?subject=MediLink%20Demo%20Request`}
                            className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                          >
                            Contact Support
                          </a>
                        </div>
                      </div>
                    ) : null}
	                  <form onSubmit={handleSubmit} className="space-y-5">
	                    <div>
	                      <label className="text-sm font-medium text-card-foreground mb-1.5 block">I'm interested in *</label>
	                      <select
	                        value={interest}
	                        onChange={(e) => setInterest(e.target.value as any)}
	                        className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
	                      >
	                        <option value="HMIS_DEMO">MediLink HMIS demo</option>
	                        <option value="APP_ONBOARDING">MediLink App onboarding (facility)</option>
	                        <option value="PARTNERSHIP">Partnership</option>
	                        <option value="OTHER">Other</option>
	                      </select>
	                    </div>
	                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-card-foreground mb-1.5 block">Your Name *</label>
                        <input
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                          placeholder="Dr. Jane Mwangi"
                        />
                      </div>
	                      <div>
	                        <label className="text-sm font-medium text-card-foreground mb-1.5 block">Facility/Organization *</label>
	                        <input
	                          required
	                          value={form.hospital}
	                          onChange={(e) => setForm({ ...form, hospital: e.target.value })}
	                          className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
	                          placeholder="Your facility or organization"
	                        />
	                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-card-foreground mb-1.5 block">Email *</label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                          placeholder="jane@hospital.co.ke"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-card-foreground mb-1.5 block">Phone</label>
                        <input
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                          placeholder="+254 700 000 000"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-1.5 block">Message</label>
	                      <textarea
	                        rows={4}
	                        value={form.message}
	                        onChange={(e) => setForm({ ...form, message: e.target.value })}
	                        className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
	                        placeholder="Tell us what you want to achieve and we'll guide you..."
	                      />
                    </div>
                    {error && <p className="text-destructive text-sm">{error}</p>}
	                    <Button type="submit" variant="cta" size="lg" className="w-full" disabled={loading || !sessionUserId}>
	                      {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
	                      {loading ? "Submitting..." : "Submit Request"}
	                    </Button>
                  </form>
                </div>
              )}
            </ScrollAnimate>

            {/* Contact Info + Map */}
            <div className="space-y-8">
              <ScrollAnimate delay={200}>
                <div className="bg-card rounded-2xl border border-border p-8">
                  <h3 className="text-xl font-bold text-card-foreground mb-6">Contact Information</h3>
                  <div className="space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-xl bg-primary/10 shrink-0">
                        <MapPin size={20} className="text-primary" />
                      </div>
	                      <div>
	                        <p className="font-medium text-card-foreground text-sm">Office Location</p>
	                        <p className="text-muted-foreground text-sm">{effective.contactAddressLines.join(", ")}</p>
	                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-xl bg-accent/10 shrink-0">
                        <Phone size={20} className="text-accent" />
                      </div>
	                      <div>
	                        <p className="font-medium text-card-foreground text-sm">Phone</p>
	                        <p className="text-muted-foreground text-sm">{effective.contactPhone}</p>
	                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-xl bg-primary/10 shrink-0">
                        <Mail size={20} className="text-primary" />
                      </div>
	                      <div>
	                        <p className="font-medium text-card-foreground text-sm">Email</p>
	                        <p className="text-muted-foreground text-sm">{effective.contactEmail}</p>
	                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6 pt-6 border-t border-border">
                    {socialLinks.map((s) => {
                      const Icon = iconFor(s.platform);
                      return (
                        <a
                          key={s.id}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 rounded-xl bg-muted hover:bg-primary/10 transition-colors"
                          aria-label={s.label}
                          title={s.label}
                        >
                          <Icon size={18} className="text-muted-foreground" />
                        </a>
                      );
                    })}
                    <a href={`mailto:${effective.contactEmail}`} className="p-2.5 rounded-xl bg-muted hover:bg-primary/10 transition-colors">
                      <Mail size={18} className="text-muted-foreground" />
                    </a>
                  </div>
                </div>
              </ScrollAnimate>

              <ScrollAnimate delay={300}>
                <div className="rounded-2xl overflow-hidden border border-border shadow-lg h-[300px]">
                  <iframe
                    src={mapSrc}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`${SITE.shortName} location map`}
                  />
                </div>
              </ScrollAnimate>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
