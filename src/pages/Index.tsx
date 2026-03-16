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
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-gradient-to-br from-[hsl(215,67%,12%)] to-[hsl(210,100%,10%)]">
        <div className="container mx-auto px-4 lg:px-8 pt-24 pb-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: text content */}
            <div>
              <div className="animate-fade-up">
                <div className="inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-6">
                  <KenyaBadge />
                  <span className="text-white/80 text-sm font-medium">Kenya's #1 HMIS Platform</span>
                </div>
              </div>

              <h1 className="animate-fade-up animate-fade-up-delay-1 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] mb-6 tracking-tight">
                Intelligent Hospital
                <br />
                Management{" "}
                <span className="text-accent">for Kenya</span>
              </h1>

              <p className="animate-fade-up animate-fade-up-delay-2 text-lg text-white/65 font-medium mb-3 max-w-lg">
                Streamline operations. Empower clinicians. Elevate patient care.
              </p>
              <p className="animate-fade-up animate-fade-up-delay-3 text-white/45 mb-8 max-w-md text-sm leading-relaxed">
                Trusted by 500+ hospitals across Kenya. Built with local understanding and global standards.
              </p>

              <div className="animate-fade-up animate-fade-up-delay-4 flex flex-wrap gap-3">
                <Link to="/contact">
                  <Button variant="hero-primary" size="lg">
                    Request Free Demo
                    <ArrowRight size={16} />
                  </Button>
                </Link>
                <Link to="/pricing">
                  <Button variant="hero-secondary" size="lg">
                    Start Free Trial
                  </Button>
                </Link>
              </div>

              {/* Trust stats inline */}
              <div className="animate-fade-up animate-fade-up-delay-4 grid grid-cols-2 sm:grid-cols-4 gap-6 mt-12 pt-8 border-t border-white/10">
                {trustStats.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-white font-bold text-xl">{stat.value}</p>
                    <p className="text-white/40 text-xs mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: medic image */}
            <div className="relative animate-fade-up animate-fade-up-delay-3 hidden lg:block">
              <div className="relative">
                <img
                  src={medicHero}
                  alt="Kenyan healthcare professional using MediLink HMIS"
                  className="w-full max-w-md mx-auto rounded-lg object-cover object-top shadow-2xl shadow-black/30"
                  style={{ maxHeight: "520px" }}
                />
                {/* Decorative border accent */}
                <div className="absolute -bottom-2 -right-2 w-full h-full border-2 border-accent/30 rounded-lg -z-10" />
                <div className="absolute -top-2 -left-2 w-full h-full border-2 border-primary/20 rounded-lg -z-10" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <KenyaStripe />

      {/* ─── FEATURES PREVIEW ─── */}
      <section className="section-light py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <KenyaBadge className="justify-center mb-3" />
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
              Everything Your Hospital Needs
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive, modular platform covering over 35 hospital departments — from outpatient to pharmacy, lab to billing.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <ScrollAnimate key={f.title} delay={i * 60}>
                <div className="bg-card rounded-lg border border-border p-6 card-hover relative overflow-hidden group">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    f.premium ? "bg-gold" : f.color === "text-accent" ? "bg-accent" : "bg-primary"
                  }`} />
                  <div className="flex items-start gap-4">
                    <div className={`p-2.5 rounded-lg ${
                      f.premium ? "bg-gold/10" : f.color === "text-accent" ? "bg-accent/10" : "bg-primary/10"
                    }`}>
                      <f.icon size={22} className={f.color} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <h3 className="font-bold text-card-foreground text-sm">{f.title}</h3>
                        {f.premium && (
                          <span className="text-[10px] font-bold uppercase bg-gold/15 text-gold px-2 py-0.5 rounded">
                            Premium
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>

          <ScrollAnimate className="text-center mt-12">
            <Link to="/features">
              <Button variant="cta-outline" size="lg">
                See All 35+ Modules <ArrowRight size={16} />
              </Button>
            </Link>
          </ScrollAnimate>
        </div>
      </section>

      {/* ─── VIDEO SECTION ─── */}
      <section className="hero-gradient py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-3">See MediLink in Action</h2>
            <p className="text-white/55 max-w-xl mx-auto">Watch how MediLink HMIS transforms hospital operations across Kenya.</p>
          </ScrollAnimate>
          <ScrollAnimate>
            <div className="relative glass-card p-2 rounded-lg max-w-4xl mx-auto group">
              <video className="w-full rounded-md" controls poster="">
                <source src="/videos/medilink-hmis.mp4" type="video/mp4" />
              </video>
            </div>
          </ScrollAnimate>
        </div>
      </section>

      <KenyaStripe />

      {/* ─── TESTIMONIALS ─── */}
      <section className="section-light py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
              Trusted by Healthcare Leaders
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Hear from hospital administrators and doctors who chose MediLink HMIS.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <ScrollAnimate key={t.name} delay={i * 100}>
                <div className="bg-card rounded-lg border border-border p-7 card-hover h-full flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[hsl(0,0%,0%)] via-[hsl(0,100%,37%)] to-[hsl(145,100%,25%)]" />
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} size={14} className="text-gold fill-gold" />
                    ))}
                  </div>
                  <p className="text-muted-foreground italic text-sm leading-relaxed flex-1 mb-5">"{t.quote}"</p>
                  <div className="border-t border-border pt-4">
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
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,67%,10%)] to-[hsl(209,100%,15%)]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollAnimate>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-4">
              Ready to Transform Your Hospital?
            </h2>
            <p className="text-white/55 mb-8 max-w-lg mx-auto">
              Join 500+ facilities already using MediLink HMIS. Get started with a free demo today.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/contact">
                <Button variant="hero-primary" size="lg">
                  Request Free Demo <ArrowRight size={16} />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="hero-secondary" size="lg">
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
