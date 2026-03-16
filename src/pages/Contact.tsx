import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Mail, Linkedin, Twitter, Send, CheckCircle2, Clock, Headphones, Loader2 } from "lucide-react";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import { supabase } from "@/integrations/supabase/client";

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", hospital: "", email: "", phone: "", message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error: dbError } = await supabase
        .from("demo_requests")
        .insert({
          name: form.name.trim(),
          hospital: form.hospital.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          message: form.message.trim() || null,
        });
      if (dbError) throw dbError;
      setSubmitted(true);
    } catch (err: any) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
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
              Let's Transform{" "}
              <span className="text-accent">Your Hospital</span>
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-xl leading-relaxed">
              See MediLink HMIS in action. Our team in Nairobi is ready to show you how we can transform your hospital.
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
                <p className="font-bold text-card-foreground text-sm">Westlands, Nairobi</p>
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
                  <h3 className="text-xl font-bold text-card-foreground mb-6">Request a Free Demo</h3>
                  <form onSubmit={handleSubmit} className="space-y-5">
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
                        <label className="text-sm font-medium text-card-foreground mb-1.5 block">Hospital Name *</label>
                        <input
                          required
                          value={form.hospital}
                          onChange={(e) => setForm({ ...form, hospital: e.target.value })}
                          className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                          placeholder="Kenyatta National Hospital"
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
                        placeholder="Tell us about your hospital and what you need..."
                      />
                    </div>
                    {error && <p className="text-destructive text-sm">{error}</p>}
                    <Button type="submit" variant="cta" size="lg" className="w-full" disabled={loading}>
                      {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                      {loading ? "Submitting..." : "Request Demo"}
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
                        <p className="text-muted-foreground text-sm">Westlands Commercial Centre, Ring Road<br />Westlands, Nairobi, Kenya</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-xl bg-accent/10 shrink-0">
                        <Phone size={20} className="text-accent" />
                      </div>
                      <div>
                        <p className="font-medium text-card-foreground text-sm">Phone</p>
                        <p className="text-muted-foreground text-sm">+254 700 000 000</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-xl bg-primary/10 shrink-0">
                        <Mail size={20} className="text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-card-foreground text-sm">Email</p>
                        <p className="text-muted-foreground text-sm">info@medilink.co.ke</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6 pt-6 border-t border-border">
                    <a href="#" className="p-2.5 rounded-xl bg-muted hover:bg-primary/10 transition-colors">
                      <Linkedin size={18} className="text-muted-foreground" />
                    </a>
                    <a href="#" className="p-2.5 rounded-xl bg-muted hover:bg-primary/10 transition-colors">
                      <Twitter size={18} className="text-muted-foreground" />
                    </a>
                    <a href="mailto:info@medilink.co.ke" className="p-2.5 rounded-xl bg-muted hover:bg-primary/10 transition-colors">
                      <Mail size={18} className="text-muted-foreground" />
                    </a>
                  </div>
                </div>
              </ScrollAnimate>

              <ScrollAnimate delay={300}>
                <div className="rounded-2xl overflow-hidden border border-border shadow-lg h-[300px]">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.819039735636!2d36.8058!3d-1.2635!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f17391a19f7fd%3A0x12345!2sWestlands%2C+Nairobi!5e0!3m2!1sen!2ske!4v1"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="MediLink HMIS Office Location"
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
