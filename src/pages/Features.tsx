import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import KenyaFlag from "@/components/KenyaFlag";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";
import {
  Users, BarChart3, Shield, Brain, Video, Activity,
  Pill, Calendar, FileText, Heart, Stethoscope, Building2,
  Bed, Syringe, Baby, Eye, Bone, Microscope,
  ClipboardList, Truck, CreditCard, UserCheck, Clock,
  Wifi, Database, Lock, Smartphone, Globe, Layers,
  ArrowRight, Star, Zap, HeartPulse, CheckCircle2
} from "lucide-react";

const coreModules = [
  { icon: Users, title: "Patient Registration", desc: "Digital patient intake with biometric ID support" },
  { icon: Stethoscope, title: "Outpatient (OPD)", desc: "Queue management, consultations, referrals" },
  { icon: Bed, title: "Inpatient (IPD)", desc: "Admissions, bed management, discharge summaries" },
  { icon: ClipboardList, title: "Medical Records (EMR)", desc: "Comprehensive electronic medical records" },
  { icon: Calendar, title: "Appointments", desc: "Smart scheduling with SMS/WhatsApp reminders" },
  { icon: Heart, title: "Radiology & Imaging", desc: "PACS integration, digital imaging workflows" },
  { icon: Building2, title: "Theatre Management", desc: "Surgical scheduling, team assignment, equipment" },
  { icon: Eye, title: "Ophthalmology", desc: "Specialized eye clinic management module" },
  { icon: Bone, title: "Orthopedics", desc: "Fracture tracking, surgical planning" },
  { icon: Clock, title: "Queue Management", desc: "Digital queuing with display screens" },
  { icon: Layers, title: "Interoperability", desc: "HL7 FHIR, API-first architecture" },
  { icon: Database, title: "Data Warehouse", desc: "Centralized analytics and reporting hub" },
  { icon: Lock, title: "Access Control", desc: "Role-based permissions, audit trails" },
];

const advancedModules = [
  { icon: Activity, title: "Emergency & Triage", desc: "Priority-based triage with real-time tracking" },
  { icon: Pill, title: "Pharmacy", desc: "Stock management, prescriptions, dispensing" },
  { icon: Microscope, title: "Laboratory", desc: "Order tests, auto-results, LIS integration" },
  { icon: FileText, title: "Billing & Finance", desc: "Invoicing, receipts, revenue cycle management" },
  { icon: CreditCard, title: "Insurance & NHIF/SHA", desc: "Claims processing, pre-authorization, SHA" },
  { icon: Syringe, title: "Immunization", desc: "Vaccination tracking, KEPI integration" },
  { icon: Baby, title: "Maternity & MCH", desc: "Antenatal, delivery, postnatal tracking" },
  { icon: HeartPulse, title: "ICU Management", desc: "Critical care monitoring, ventilator tracking" },
  { icon: Truck, title: "Supply Chain", desc: "Procurement, stores, vendor management" },
  { icon: BarChart3, title: "Reports & Analytics", desc: "MOH reports, DHIS2 integration, dashboards" },
  { icon: UserCheck, title: "HR & Payroll", desc: "Staff management, attendance, leave tracking" },
  { icon: Smartphone, title: "Mobile App", desc: "Patient portal and staff mobile access" },
  { icon: Wifi, title: "Offline Mode", desc: "Works without internet, syncs when connected" },
];

const premiumModules = [
  { icon: Brain, title: "AI Clinical Support", desc: "Intelligent diagnosis suggestions and alerts" },
  { icon: Video, title: "Telemedicine", desc: "HD video consultations with recording" },
  { icon: Zap, title: "AI Analytics", desc: "Predictive bed occupancy and resource planning" },
  { icon: Globe, title: "Multi-Branch", desc: "Centralized management of multiple facilities" },
];

const ModuleCard = ({ icon: Icon, title, desc, tier }: { icon: any; title: string; desc: string; tier: "blue" | "green" | "gold" }) => {
  const colors = {
    blue: { strip: "bg-primary", bg: "bg-primary/10", text: "text-primary" },
    green: { strip: "bg-accent", bg: "bg-accent/10", text: "text-accent" },
    gold: { strip: "bg-gold", bg: "bg-gold/10", text: "text-gold" },
  };
  const c = colors[tier];
  return (
    <div className="bg-card rounded-2xl border border-border p-5 card-hover relative overflow-hidden group">
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${c.strip} group-hover:w-1.5 transition-all`} />
      <div className="flex items-start gap-4">
        <div className={`p-2.5 rounded-xl shrink-0 ${c.bg}`}>
          <Icon size={22} className={c.text} />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-card-foreground text-sm">{title}</h3>
            {tier === "gold" && (
              <span className="text-[10px] font-bold uppercase bg-gold/20 text-gold px-2 py-0.5 rounded-full">Premium</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
        </div>
      </div>
    </div>
  );
};

const Features = () => {
  return (
    <div className="min-h-screen">
      <SEO
        title="Features"
        description="MediLink HMIS modules and MediLink App capabilities: EMR, appointments, analytics, pharmacy, telemedicine, and secure workflows."
      />
      <Navbar />

      {/* Hero */}
      <section className="hero-gradient pt-28 pb-16">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="max-w-2xl">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-5">
                <Star size={14} className="text-gold" />
                <span className="text-white/80 text-sm">35+ Integrated Modules</span>
              </div>
            </div>
            <h1 className="animate-fade-up animate-fade-up-delay-1 text-3xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
              Comprehensive Hospital{" "}
              <span className="text-accent">Modules</span>
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 font-semibold mb-3">
              <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
            </p>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-xl leading-relaxed">
              Every department. Every workflow. One unified platform built specifically for Kenyan healthcare.
            </p>
          </div>
        </div>
      </section>

      <KenyaStripe />

      {/* Core Modules */}
      <section className="section-light py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="mb-12">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <h2 className="text-2xl lg:text-3xl font-extrabold text-foreground">Core Modules</h2>
            </div>
            <p className="text-muted-foreground ml-6">Essential hospital management tools included in all plans.</p>
          </ScrollAnimate>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {coreModules.map((m, i) => (
              <ScrollAnimate key={m.title} delay={i * 40}>
                <ModuleCard {...m} tier="blue" />
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* Advanced Modules */}
      <section className="py-24 bg-card border-y border-border">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="mb-12">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-3 h-3 rounded-full bg-accent" />
              <h2 className="text-2xl lg:text-3xl font-extrabold text-foreground">Advanced Modules</h2>
            </div>
            <p className="text-muted-foreground ml-6">Powerful tools for growing hospitals on Pro & Enterprise plans.</p>
          </ScrollAnimate>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {advancedModules.map((m, i) => (
              <ScrollAnimate key={m.title} delay={i * 40}>
                <ModuleCard {...m} tier="green" />
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* Premium / AI Modules */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,67%,10%)] to-[hsl(209,100%,15%)]" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <ScrollAnimate className="mb-12">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-3 h-3 rounded-full bg-gold" />
              <h2 className="text-2xl lg:text-3xl font-extrabold text-white">Premium & AI-Powered</h2>
              <KenyaFlag size="sm" className="ml-2" />
            </div>
            <p className="text-white/60 ml-6">Next-generation features for Enterprise hospitals.</p>
          </ScrollAnimate>
          <div className="grid sm:grid-cols-2 gap-6 max-w-3xl">
            {premiumModules.map((m, i) => (
              <ScrollAnimate key={m.title} delay={i * 80}>
                <div className="glass-card p-6 rounded-2xl card-hover group relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-gold via-gold/50 to-transparent" />
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-gold/10 shrink-0">
                      <m.icon size={24} className="text-gold" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white mb-1">{m.title}</h3>
                      <p className="text-sm text-white/60 leading-relaxed">{m.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>

          <ScrollAnimate className="mt-14">
            <Link to="/contact">
              <Button variant="hero-primary" size="lg" className="text-base px-8">
                Request a Full Demo <ArrowRight size={16} />
              </Button>
            </Link>
          </ScrollAnimate>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Features;
