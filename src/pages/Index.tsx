import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ScrollAnimate from "@/components/ScrollAnimate";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import medicHero from "@/assets/medic-hero.png";
import {
  Shield, Activity, Users, Brain, Video, BarChart3,
  Pill, Calendar, FileText, Heart, CheckCircle2, Star, ArrowRight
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

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background medic image */}
        <div className="absolute inset-0">
          <img src={medicHero} alt="" className="w-full h-full object-cover" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,67%,15%)]/90 via-[hsl(209,100%,36%)]/75 to-[hsl(145,100%,25%)]/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(0,0%,0%)]/60 to-transparent" />
        </div>
        {/* Animated accents */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "1.5s" }} />
          <svg className="absolute bottom-20 left-0 w-full h-20 opacity-10" viewBox="0 0 1200 80">
            <polyline fill="none" stroke="hsl(145 100% 39%)" strokeWidth="2"
              points="0,40 200,40 240,40 260,10 280,70 300,40 340,40 600,40 640,40 660,10 680,70 700,40 740,40 1000,40 1040,40 1060,10 1080,70 1100,40 1200,40" />
          </svg>
        </div>

        <div className="container mx-auto px-4 lg:px-8 pt-24 pb-16 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="animate-fade-up">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
                  <Star size={14} className="text-gold" />
                  <span className="text-white/80 text-sm font-medium">Kenya's #1 HMIS Platform</span>
                </div>
              </div>

              <h1 className="animate-fade-up animate-fade-up-delay-1 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
                Intelligent Hospital Management{" "}
                <span className="text-accent">for Kenya</span>
              </h1>

              <p className="animate-fade-up animate-fade-up-delay-2 text-xl text-white/80 font-medium mb-3">
                Streamline operations. Empower clinicians. Elevate patient care.
              </p>

              <p className="animate-fade-up animate-fade-up-delay-3 text-white/60 mb-8 max-w-lg">
                Trusted by hospitals across Kenya. Built with local understanding and global standards. From outpatient to ICU, MediLink powers every department.
              </p>

              <div className="animate-fade-up animate-fade-up-delay-4 flex flex-wrap gap-4 mb-12">
                <Link to="/contact">
                  <Button variant="hero-primary" size="lg">
                    Request Free Demo
                    <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link to="/pricing">
                  <Button variant="hero-secondary" size="lg">
                    Start Free Trial
                  </Button>
                </Link>
              </div>
            </div>

            {/* Hero Image with Glass Card */}
            <div className="relative animate-fade-up animate-fade-up-delay-3">
              <div className="glass-card p-2 rounded-2xl">
                <img
                  src={medicHero}
                  alt="Kenyan healthcare professional using MediLink HMIS"
                  className="rounded-xl w-full object-cover max-h-[500px]"
                />
              </div>
              {/* Floating stat card */}
              <div className="absolute -bottom-4 -left-4 glass-card px-5 py-3 animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                    <Heart size={20} className="text-accent" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg">1M+</p>
                    <p className="text-white/60 text-xs">Patients Managed</p>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 glass-card px-5 py-3 animate-float" style={{ animationDelay: "1s" }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <Shield size={20} className="text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-lg">99.98%</p>
                    <p className="text-white/60 text-xs">Uptime</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/5 backdrop-blur-lg border-t border-white/10">
          <div className="container mx-auto px-4 py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {trustStats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-white font-bold text-xl lg:text-2xl">{stat.value}</p>
                  <p className="text-white/60 text-sm">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Preview */}
      <section className="section-light py-20 lg:py-28">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-4">
              Everything Your Hospital Needs
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive, modular platform covering over 35 hospital departments — from outpatient to pharmacy, lab to billing.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <ScrollAnimate key={f.title} delay={i * 80}>
                <div className="bg-card rounded-xl border border-border p-6 card-hover relative overflow-hidden group">
                  {/* Accent strip */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    f.premium ? "bg-gold" : f.color === "text-accent" ? "bg-accent" : "bg-primary"
                  }`} />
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
                      <p className="text-sm text-muted-foreground">{f.desc}</p>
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

      {/* Video Section */}
      <section className="hero-gradient py-20 lg:py-28">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-4">See MediLink in Action</h2>
            <p className="text-white/70 max-w-xl mx-auto">Watch how MediLink HMIS transforms hospital operations across Kenya.</p>
          </ScrollAnimate>
          <ScrollAnimate>
            <div className="glass-card p-2 rounded-2xl max-w-4xl mx-auto">
              <video
                className="w-full rounded-xl"
                controls
                poster=""
              >
                <source src="/videos/medilink-hmis.mp4" type="video/mp4" />
              </video>
            </div>
          </ScrollAnimate>
        </div>
      </section>

      {/* Quick Pricing Preview */}
      <section className="section-light py-20 lg:py-28">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-4">Simple, Transparent Pricing</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Plans built for every hospital size — from clinics to national referral hospitals.</p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { name: "Basic", price: "Free", period: "for small clinics", features: ["Up to 50 patients/mo", "Basic reporting", "Email support", "1 user"], highlight: false },
              { name: "Pro", price: "KES 9,999", period: "/month", features: ["Unlimited patients", "Advanced analytics", "Priority support", "Up to 25 users", "NHIF/SHA integration"], highlight: true },
              { name: "Enterprise", price: "KES 29,999", period: "/month", features: ["Everything in Pro", "AI-Powered Insights", "Telemedicine", "Unlimited users", "Dedicated account manager", "Custom integrations"], highlight: false, enterprise: true },
            ].map((plan) => (
              <ScrollAnimate key={plan.name}>
                <div className={`relative bg-card rounded-2xl border p-8 card-hover ${
                  plan.enterprise ? "border-gold/30 gold-glow" : plan.highlight ? "border-accent/30 shadow-lg scale-105" : "border-border"
                }`}>
                  {plan.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs font-bold px-4 py-1 rounded-full">
                      Most Popular
                    </div>
                  )}
                  {plan.enterprise && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold text-gold-foreground text-xs font-bold px-4 py-1 rounded-full">
                      Enterprise
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-card-foreground mb-2">{plan.name}</h3>
                  <div className="mb-6">
                    <span className="text-3xl font-extrabold text-card-foreground">{plan.price}</span>
                    <span className="text-muted-foreground text-sm ml-1">{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 size={16} className="text-accent shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/pricing">
                    <Button variant={plan.highlight ? "cta" : "cta-outline"} className="w-full">
                      Choose Plan
                    </Button>
                  </Link>
                </div>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="hero-gradient py-20">
        <div className="container mx-auto px-4 text-center">
          <ScrollAnimate>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-4">
              Ready to Transform Your Hospital?
            </h2>
            <p className="text-white/70 mb-8 max-w-lg mx-auto">
              Join 500+ facilities already using MediLink HMIS. Get started with a free demo today.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/contact">
                <Button variant="hero-primary" size="lg">
                  Request Free Demo <ArrowRight size={18} />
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
