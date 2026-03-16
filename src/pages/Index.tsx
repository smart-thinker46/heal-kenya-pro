import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ScrollAnimate from "@/components/ScrollAnimate";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import medicHero from "@/assets/medic-hero.png";
import {
  Shield, Activity, Users, Brain, Video, BarChart3,
  Pill, Calendar, FileText, Heart, CheckCircle2, Star, ArrowRight, Play
} from "lucide-react";

const trustStats = [
  { value: "500+", label: "Facilities" },
  { value: "99.98%", label: "Uptime" },
  { value: "HIPAA & DPA", label: "Compliant" },
  { value: "24/7", label: "Kenyan Support" },
];

const features = [
  { icon: Users, title: "Patient Management", desc: "Complete patient lifecycle from registration to discharge with digital records.", color: "text-primary" },
  { icon: BarChart3, title: "Real-Time Analytics", desc: "Live dashboards and insights to drive data-informed decisions.", color: "text-primary" },
  { icon: Shield, title: "Secure & Compliant", desc: "HIPAA, DPA Kenya compliant with end-to-end encryption.", color: "text-primary" },
  { icon: Brain, title: "AI-Powered Insights", desc: "Predictive analytics and intelligent clinical decision support.", color: "text-gold", premium: true },
  { icon: Video, title: "Telemedicine", desc: "Integrated video consultations for remote patient care.", color: "text-gold", premium: true },
  { icon: Activity, title: "Lab & Diagnostics", desc: "Seamless lab integration with automated result reporting.", color: "text-accent" },
  { icon: Pill, title: "Pharmacy Management", desc: "Stock tracking, prescriptions, and automated reorder alerts.", color: "text-accent" },
  { icon: Calendar, title: "Appointment Scheduling", desc: "Smart booking system with SMS reminders and queue management.", color: "text-primary" },
  { icon: FileText, title: "Billing & Insurance", desc: "NHIF & SHA integration with automated claims processing.", color: "text-accent" },
];

const testimonials = [
  { name: "Dr. Amina Osei", role: "Medical Director, Nairobi Women's Hospital", quote: "MediLink transformed how we manage patient records. Our efficiency improved by 40% in just three months." },
  { name: "James Kariuki", role: "CIO, Mombasa General Hospital", quote: "The NHIF integration alone saved us hundreds of hours per month. This system truly understands Kenyan healthcare." },
  { name: "Dr. Faith Wanjiku", role: "Chief of Staff, Kisumu County Referral", quote: "Finally, a local HMIS that doesn't need constant foreign support. The team in Nairobi responds within hours." },
];

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* ─── HERO ─── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Left gradient half */}
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(215,67%,10%)] via-[hsl(215,67%,10%)]/95 to-transparent z-[1]" />
        {/* Medic image on the right */}
        <div className="absolute inset-0">
          <img
            src={medicHero}
            alt="Kenyan healthcare professional"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(215,67%,10%)] via-[hsl(215,67%,10%)]/80 to-[hsl(209,100%,36%)]/30" />
        </div>
        {/* Accent glows */}
        <div className="absolute top-1/3 left-0 w-[600px] h-[600px] bg-accent/8 rounded-full blur-[120px] z-[2]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] z-[2]" />

        <div className="container mx-auto px-4 lg:px-8 pt-28 pb-32 relative z-10">
          <div className="max-w-2xl">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-5 py-2 mb-8">
                <KenyaBadge />
                <span className="text-white/90 text-sm font-medium">Kenya's #1 HMIS Platform</span>
                <Star size={14} className="text-gold" />
              </div>
            </div>

            <h1 className="animate-fade-up animate-fade-up-delay-1 text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05] mb-8 tracking-tight">
              Intelligent{" "}
              <span className="bg-gradient-to-r from-accent to-[hsl(145,100%,50%)] bg-clip-text text-transparent">
                Hospital
              </span>
              <br />
              Management
              <br />
              <span className="text-gold">for Kenya</span>
            </h1>

            <p className="animate-fade-up animate-fade-up-delay-2 text-lg lg:text-xl text-white/70 font-medium mb-4 leading-relaxed max-w-xl">
              Streamline operations. Empower clinicians. Elevate patient care.
            </p>
            <p className="animate-fade-up animate-fade-up-delay-3 text-white/50 mb-10 max-w-lg leading-relaxed">
              Trusted by 500+ hospitals across Kenya. Built with local understanding and global standards.
            </p>

            <div className="animate-fade-up animate-fade-up-delay-4 flex flex-wrap gap-4">
              <Link to="/contact">
                <Button variant="hero-primary" size="lg" className="text-base px-8 py-6 shadow-lg shadow-accent/25">
                  Request Free Demo
                  <ArrowRight size={18} />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="hero-secondary" size="lg" className="text-base px-8 py-6">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Trust Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-[hsl(0,0%,0%)]/40 backdrop-blur-xl border-t border-white/10 z-10">
          <div className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {trustStats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-white font-extrabold text-2xl lg:text-3xl">{stat.value}</p>
                  <p className="text-white/50 text-sm mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── KENYA STRIPE DIVIDER ─── */}
      <KenyaStripe />

      {/* ─── FEATURES PREVIEW ─── */}
      <section className="section-light py-24 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-16">
            <KenyaBadge className="justify-center mb-4" />
            <h2 className="text-3xl lg:text-5xl font-extrabold text-foreground mb-4">
              Everything Your Hospital Needs
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              A comprehensive, modular platform covering over 35 hospital departments — from outpatient to pharmacy, lab to billing.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <ScrollAnimate key={f.title} delay={i * 80}>
                <div className="bg-card rounded-2xl border border-border p-7 card-hover relative overflow-hidden group">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    f.premium ? "bg-gold" : f.color === "text-accent" ? "bg-accent" : "bg-primary"
                  } group-hover:w-1.5 transition-all`} />
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${
                      f.premium ? "bg-gold/10" : f.color === "text-accent" ? "bg-accent/10" : "bg-primary/10"
                    }`}>
                      <f.icon size={24} className={f.color} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-card-foreground">{f.title}</h3>
                        {f.premium && (
                          <span className="text-[10px] font-bold uppercase bg-gold/20 text-gold px-2 py-0.5 rounded-full">
                            Premium
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>

          <ScrollAnimate className="text-center mt-14">
            <Link to="/features">
              <Button variant="cta-outline" size="lg" className="text-base">
                See All 35+ Modules <ArrowRight size={16} />
              </Button>
            </Link>
          </ScrollAnimate>
        </div>
      </section>

      {/* ─── VIDEO SECTION ─── */}
      <section className="hero-gradient py-24 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <h2 className="text-3xl lg:text-5xl font-extrabold text-white mb-4">See MediLink in Action</h2>
            <p className="text-white/60 max-w-xl mx-auto text-lg">Watch how MediLink HMIS transforms hospital operations across Kenya.</p>
          </ScrollAnimate>
          <ScrollAnimate>
            <div className="relative glass-card p-3 rounded-3xl max-w-4xl mx-auto group">
              <video className="w-full rounded-2xl" controls poster="">
                <source src="/videos/medilink-hmis.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none group-hover:opacity-0 transition-opacity">
                <div className="w-20 h-20 rounded-full bg-accent/90 flex items-center justify-center shadow-2xl shadow-accent/40">
                  <Play size={32} className="text-white ml-1" fill="white" />
                </div>
              </div>
            </div>
          </ScrollAnimate>
        </div>
      </section>

      <KenyaStripe />

      {/* ─── TESTIMONIALS (unique to Home) ─── */}
      <section className="section-light py-24 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-16">
            <h2 className="text-3xl lg:text-5xl font-extrabold text-foreground mb-4">
              Trusted by Healthcare Leaders
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">
              Hear from hospital administrators and doctors who chose MediLink HMIS.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((t, i) => (
              <ScrollAnimate key={t.name} delay={i * 120}>
                <div className="bg-card rounded-2xl border border-border p-8 card-hover h-full flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[hsl(0,0%,0%)] via-[hsl(0,100%,37%)] to-[hsl(145,100%,25%)]" />
                  <div className="flex gap-1 mb-5">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} size={16} className="text-gold fill-gold" />
                    ))}
                  </div>
                  <p className="text-muted-foreground italic leading-relaxed flex-1 mb-6">"{t.quote}"</p>
                  <div className="border-t border-border pt-5">
                    <p className="font-bold text-card-foreground text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,67%,10%)] via-[hsl(209,100%,20%)] to-[hsl(145,100%,20%)]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIvPjwvc3ZnPg==')] opacity-50" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollAnimate>
            <h2 className="text-3xl lg:text-5xl font-extrabold text-white mb-6">
              Ready to Transform Your Hospital?
            </h2>
            <p className="text-white/60 mb-10 max-w-lg mx-auto text-lg">
              Join 500+ facilities already using MediLink HMIS. Get started with a free demo today.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/contact">
                <Button variant="hero-primary" size="lg" className="text-base px-8 py-6 shadow-lg shadow-accent/25">
                  Request Free Demo <ArrowRight size={18} />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="hero-secondary" size="lg" className="text-base px-8 py-6">
                  Learn Our Story
                </Button>
              </Link>
            </div>
          </ScrollAnimate>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
