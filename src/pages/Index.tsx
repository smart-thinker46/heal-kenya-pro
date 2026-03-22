import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ScrollAnimate from "@/components/ScrollAnimate";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";
import medicHero from "@/assets/medic-hero.png";
import { LINKS, SITE } from "@/content/site";
import { useMarketingSettings } from "@/context/MarketingSettingsContext";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { api } from "@/lib/api";
import {
  Shield,
  Activity,
  Users,
  Brain,
  Video,
  BarChart3,
  Pill,
  Calendar,
  FileText,
  Smartphone,
  Building2,
  Search,
  Wallet,
  Star,
  ArrowRight,
} from "lucide-react";

const trustStats = [
  { value: "Encrypted", label: "Sensitive data at rest" },
  { value: "RBAC", label: "Role-based access" },
  { value: "Audit Logs", label: "Trace key actions" },
  { value: "Kenya-ready", label: "Built for local workflows" },
];

const hmisFeatures = [
  { icon: Users, title: "Patient Management", desc: "Complete patient lifecycle from registration to discharge with digital records.", color: "text-primary" },
  { icon: BarChart3, title: "Real-Time Analytics", desc: "Live dashboards and insights to drive data-informed decisions.", color: "text-primary" },
  { icon: Shield, title: "Secure by Design", desc: "Role-based access, audit trails, and encryption for sensitive data.", color: "text-primary" },
  { icon: Brain, title: "AI-Powered Insights", desc: "Predictive analytics and intelligent clinical decision support.", color: "text-gold", premium: true },
  { icon: Video, title: "Telemedicine", desc: "Integrated video consultations for remote patient care.", color: "text-gold", premium: true },
  { icon: Activity, title: "Lab & Diagnostics", desc: "Seamless lab integration with automated result reporting.", color: "text-accent" },
  { icon: Pill, title: "Pharmacy Management", desc: "Stock tracking, prescriptions, and automated reorder alerts.", color: "text-accent" },
  { icon: Calendar, title: "Appointment Scheduling", desc: "Smart booking system with SMS reminders and queue management.", color: "text-primary" },
  { icon: FileText, title: "Billing & Insurance", desc: "NHIF & SHA integration with automated claims processing.", color: "text-accent" },
];

const testimonials = [
  { name: "Hospital Administrator", role: "Nairobi, Kenya", quote: "The workflows feel built for real facilities. Our teams adopted it quickly and the reporting is finally consistent." },
  { name: "Clinical Lead", role: "Coastal Kenya", quote: "Having secure records plus integrated scheduling reduced back-and-forth and made follow-ups much smoother." },
  { name: "Pharmacy Manager", role: "Western Kenya", quote: "Stock visibility and prescription-linked purchases improved our accuracy and reduced lost inventory." },
];

const defaultFaqs = [
  {
    question: "Is the MediLink App free for patients?",
    answer:
      "Yes. Patients can search, book, and manage their care for free. Payment applies only to paid services or consultations.",
  },
  {
    question: "How does MediLink HMIS onboarding work?",
    answer:
      "We run a short discovery, migrate existing data where needed, train staff, and go live in phases to avoid disruption.",
  },
  {
    question: "Do you support Kenyan compliance requirements?",
    answer:
      "Yes. We follow role-based access, audit trails, and encryption to protect sensitive records while aligning with local workflows.",
  },
  {
    question: "Can pharmacies use the smart barcode POS?",
    answer:
      "Yes. The POS supports barcode scanning, inventory tracking, and optional smart suggestions that improve over time.",
  },
  {
    question: "Can we integrate our existing systems?",
    answer:
      "Yes. The Developers Portal provides API access for verified organizations to integrate referrals, appointments, and inventory.",
  },
  {
    question: "How fast can we go live?",
    answer:
      "Small clinics can go live in days. Larger facilities typically launch within 2-6 weeks depending on data and training needs.",
  },
];

const Index = () => {
  const { effective } = useMarketingSettings();
  const heroImage = effective.heroImageUrl || medicHero;

  const heroBadgeTexts = useMemo(() => {
    const base = (effective.heroBadgeText || "MediLink Kenya: App + HMIS").trim();
    const raw = [base, "MediLink HMIS", "MediLink App"].filter(Boolean);
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const t of raw) {
      const k = t.trim().toLowerCase();
      if (!k) continue;
      if (seen.has(k)) continue;
      seen.add(k);
      unique.push(t.trim());
    }
    return unique.length ? unique : ["MediLink Kenya: App + HMIS"];
  }, [effective.heroBadgeText]);

  const [heroBadgeIndex, setHeroBadgeIndex] = useState(0);
  const [faqs, setFaqs] = useState(defaultFaqs);

  useEffect(() => {
    setHeroBadgeIndex(0);
  }, [heroBadgeTexts]);

  useEffect(() => {
    if (heroBadgeTexts.length <= 1) return;
    const id = setInterval(() => {
      setHeroBadgeIndex((i) => (i + 1) % heroBadgeTexts.length);
    }, 2400);
    return () => clearInterval(id);
  }, [heroBadgeTexts]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api.get<Array<{ question: string; answer: string }>>("/faqs");
        if (mounted && Array.isArray(data) && data.length) {
          setFaqs(data);
        }
      } catch {
        // keep defaults if API fails
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen">
      <SEO
        title="Connected care platform"
        description="MediLink Kenya unites the MediLink App and MediLink HMIS: discover care, manage appointments, and run facility operations with secure records."
      />
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-gradient-to-br from-[hsl(215,67%,12%)] to-[hsl(210,100%,10%)]">
        <div className="hero-orb hero-orb--1" />
        <div className="hero-orb hero-orb--2" />
        <div className="container mx-auto px-4 lg:px-8 pt-24 pb-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: text content */}
            <div>
              <div className="animate-fade-up">
                <div className="inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-6">
                  <KenyaBadge animated />
                  <span className="text-white/80 text-sm font-medium" aria-live="polite">
                    <span key={heroBadgeIndex} className="kenya-badge-text-anim">
                      {heroBadgeTexts[heroBadgeIndex] || effective.heroBadgeText}
                    </span>
                  </span>
                </div>
              </div>

              <h1 className="hero-title-enter text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] mb-6 tracking-tight">
                {effective.heroTitle}{" "}
                <span className="text-accent">{effective.heroTitleAccent}</span>.
              </h1>

              <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 font-semibold mb-3">
                <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
              </p>

              <p className="animate-fade-up animate-fade-up-delay-2 text-lg text-white/65 font-medium mb-3 max-w-lg">
                {effective.heroSubtitle}
              </p>
              <p className="animate-fade-up animate-fade-up-delay-3 text-white/45 mb-8 max-w-md text-sm leading-relaxed">
                {effective.heroDescription}
              </p>

              <div className="hero-btn-enter hero-btn-enter-delay flex flex-wrap gap-3">
                <Link to={LINKS.products}>
                  <Button variant="hero-primary" size="lg" className="btn-shine btn-glow">
                    Explore Products
                    <ArrowRight size={16} />
                  </Button>
                </Link>
                <Link to="/products#app">
                  <Button variant="hero-secondary" size="lg">
                    Get the App
                  </Button>
                </Link>
                <Link to={LINKS.demo}>
                  <Button variant="hero-secondary" size="lg">
                    Request HMIS Demo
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
            <div className="relative animate-fade-up animate-fade-up-delay-3 hidden lg:flex items-end justify-center">
              <img
                src={heroImage}
                alt="Healthcare professional using MediLink"
                className="w-full max-w-sm mx-auto object-contain drop-shadow-2xl float-slow"
                style={{ maxHeight: "500px" }}
              />
              <div className="absolute -left-10 top-20 bg-white/10 border border-white/15 backdrop-blur-xl rounded-2xl p-4 w-56 float-medium float-delay-1">
                <div className="flex items-center gap-2 mb-2">
                  <Smartphone size={16} className="text-accent" />
                  <p className="text-white font-bold text-sm">MediLink App</p>
                </div>
                <p className="text-white/65 text-xs leading-relaxed">
                  Find medics, hospitals, pharmacies and book instantly.
                </p>
              </div>
              <div className="absolute -right-10 bottom-24 bg-white/10 border border-white/15 backdrop-blur-xl rounded-2xl p-4 w-56 float-medium float-delay-2">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 size={16} className="text-primary" />
                  <p className="text-white font-bold text-sm">MediLink HMIS</p>
                </div>
                <p className="text-white/65 text-xs leading-relaxed">
                  Run OPD/IPD, pharmacy, lab, billing, and analytics in one platform.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <KenyaStripe />

      {/* PRODUCTS */}
      <section className="section-light py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
              Built for people and facilities
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start with the MediLink App, or deploy MediLink HMIS for complete facility operations.
            </p>
          </ScrollAnimate>

          <div className="grid lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
            <ScrollAnimate>
              <div className="bg-card rounded-2xl border border-border p-8 card-hover relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-transparent" />
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Smartphone size={24} className="text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-extrabold text-card-foreground mb-2">MediLink App</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                      Patients and providers use one app to search, book, consult, and manage prescriptions.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Search size={16} className="text-accent" />
                        <span>Smart discovery</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-accent" />
                        <span>Bookings & reminders</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Pill size={16} className="text-accent" />
                        <span>Prescription flow</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wallet size={16} className="text-accent" />
                        <span>Secure payments</span>
                      </div>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link to="/products#app">
                        <Button variant="cta">Explore App <ArrowRight size={16} /></Button>
                      </Link>
                      <Link to={LINKS.demo}>
                        <Button variant="cta-outline">Onboard a facility</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollAnimate>

            <ScrollAnimate delay={100}>
              <div className="bg-card rounded-2xl border border-border p-8 card-hover relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[hsl(0,0%,0%)] via-[hsl(0,100%,37%)] to-[hsl(145,100%,25%)]" />
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-accent/10">
                    <Building2 size={24} className="text-accent" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-extrabold text-card-foreground mb-2">MediLink HMIS</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                      A modular HMIS for OPD/IPD, pharmacy, lab, billing, analytics and compliance workflows.
                    </p>
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Users size={16} className="text-primary" />
                        <span>Patient lifecycle</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity size={16} className="text-primary" />
                        <span>Operations</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-primary" />
                        <span>Billing & claims</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Shield size={16} className="text-primary" />
                        <span>Security & audit</span>
                      </div>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link to="/products#hmis">
                        <Button variant="cta">Explore HMIS <ArrowRight size={16} /></Button>
                      </Link>
                      <Link to="/contact">
                        <Button variant="cta-outline">Request Demo</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollAnimate>
          </div>
        </div>
      </section>

      {/* HMIS PREVIEW */}
      <section className="section-light py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <KenyaBadge className="justify-center mb-3" />
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
              MediLink HMIS: modules that scale
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A modular platform covering key departments, built for Kenyan healthcare operations.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {hmisFeatures.map((f, i) => (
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
                Explore HMIS Modules <ArrowRight size={16} />
              </Button>
            </Link>
          </ScrollAnimate>
        </div>
      </section>

      {/* APP HIGHLIGHTS */}
      <section className="py-20 lg:py-24 bg-card border-y border-border">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
              MediLink App: everyday healthcare, simplified
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Designed for real workflows: patients, medics, hospitals, and pharmacies working together.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {[
              { icon: Search, title: "Search & discover", desc: "Find medics, hospitals, pharmacies and services faster." },
              { icon: Calendar, title: "Book & reschedule", desc: "Appointments with reminders and simple rescheduling." },
              { icon: Pill, title: "Prescription support", desc: "Prescription-aware purchases where required." },
              { icon: Wallet, title: "Pay securely", desc: "In-app payments with receipts after payment is paid." },
            ].map((f, i) => (
              <ScrollAnimate key={f.title} delay={i * 60}>
                <div className="bg-background rounded-2xl border border-border p-6 card-hover">
                  <div className="p-3 rounded-xl bg-primary/10 w-fit mb-4">
                    <f.icon size={22} className="text-primary" />
                  </div>
                  <h3 className="font-bold text-card-foreground mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </ScrollAnimate>
            ))}
          </div>

          <ScrollAnimate className="text-center mt-12">
            <Link to="/products#app">
              <Button variant="cta" size="lg">
                Explore MediLink App <ArrowRight size={16} />
              </Button>
            </Link>
          </ScrollAnimate>
        </div>
      </section>

      {/* VIDEO */}
      <section className="hero-gradient py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-3">See MediLink in Action</h2>
            <p className="text-white/55 max-w-xl mx-auto">A quick walkthrough of the HMIS experience.</p>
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

      {/* TESTIMONIALS */}
      <section className="section-light py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
              Trusted by Healthcare Leaders
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Stories from the field, across different parts of Kenya.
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

      {/* Q&A */}
      <section className="section-light py-20 lg:py-24 border-t border-border">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-3">
              Questions & Answers
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Quick answers about MediLink App, MediLink HMIS, and onboarding.
            </p>
          </ScrollAnimate>

          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="bg-card rounded-2xl border border-border p-6">
              {faqs.map((item, index) => (
                <AccordionItem key={item.question} value={`faq-${index}`}>
                  <AccordionTrigger className="text-left text-sm font-semibold text-foreground">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,67%,10%)] to-[hsl(209,100%,15%)]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollAnimate>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-4">
              Ready to get started?
            </h2>
            <p className="text-white/55 mb-8 max-w-lg mx-auto">
              Try the MediLink App today or request a demo for MediLink HMIS.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/products#app">
                <Button variant="hero-primary" size="lg">
                  Get the App <ArrowRight size={16} />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="hero-secondary" size="lg">
                  Request HMIS Demo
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
