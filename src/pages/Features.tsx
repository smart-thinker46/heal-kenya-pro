import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import medicHero from "@/assets/medic-hero.png";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  Users, BarChart3, Shield, Brain, Video, Activity,
  Pill, Calendar, FileText, Heart, Stethoscope, Building2,
  Bed, Syringe, Baby, Eye, Bone, Microscope,
  ClipboardList, Truck, CreditCard, UserCheck, Clock,
  Wifi, Database, Lock, Smartphone, Globe, Layers,
  ArrowRight, Star, Zap, HeartPulse
} from "lucide-react";

const modules = [
  { icon: Users, title: "Patient Registration", desc: "Digital patient intake with biometric ID support", tier: "blue" },
  { icon: Stethoscope, title: "Outpatient (OPD)", desc: "Queue management, consultations, referrals", tier: "blue" },
  { icon: Bed, title: "Inpatient (IPD)", desc: "Admissions, bed management, discharge summaries", tier: "blue" },
  { icon: Activity, title: "Emergency & Triage", desc: "Priority-based triage with real-time tracking", tier: "green" },
  { icon: Pill, title: "Pharmacy", desc: "Stock management, prescriptions, dispensing", tier: "green" },
  { icon: Microscope, title: "Laboratory", desc: "Order tests, auto-results, LIS integration", tier: "green" },
  { icon: Heart, title: "Radiology & Imaging", desc: "PACS integration, digital imaging workflows", tier: "blue" },
  { icon: FileText, title: "Billing & Finance", desc: "Invoicing, receipts, revenue cycle management", tier: "green" },
  { icon: CreditCard, title: "Insurance & NHIF/SHA", desc: "Claims processing, pre-authorization, SHA integration", tier: "green" },
  { icon: Calendar, title: "Appointments", desc: "Smart scheduling with SMS/WhatsApp reminders", tier: "blue" },
  { icon: ClipboardList, title: "Medical Records (EMR)", desc: "Comprehensive electronic medical records", tier: "blue" },
  { icon: Syringe, title: "Immunization", desc: "Vaccination tracking, KEPI integration", tier: "green" },
  { icon: Baby, title: "Maternity & MCH", desc: "Antenatal, delivery, postnatal tracking", tier: "green" },
  { icon: Eye, title: "Ophthalmology", desc: "Specialized eye clinic management module", tier: "blue" },
  { icon: Bone, title: "Orthopedics", desc: "Fracture tracking, surgical planning", tier: "blue" },
  { icon: HeartPulse, title: "ICU Management", desc: "Critical care monitoring, ventilator tracking", tier: "green" },
  { icon: Building2, title: "Theatre Management", desc: "Surgical scheduling, team assignment, equipment tracking", tier: "blue" },
  { icon: Truck, title: "Supply Chain", desc: "Procurement, stores, requisitions, vendor management", tier: "green" },
  { icon: BarChart3, title: "Reports & Analytics", desc: "MOH reports, DHIS2 integration, custom dashboards", tier: "blue" },
  { icon: UserCheck, title: "HR & Payroll", desc: "Staff management, attendance, leave tracking", tier: "green" },
  { icon: Clock, title: "Queue Management", desc: "Digital queuing with display screens", tier: "blue" },
  { icon: Database, title: "Data Warehouse", desc: "Centralized analytics and reporting hub", tier: "blue" },
  { icon: Lock, title: "Access Control", desc: "Role-based permissions, audit trails", tier: "blue" },
  { icon: Smartphone, title: "Mobile App", desc: "Patient portal and staff mobile access", tier: "green" },
  { icon: Brain, title: "AI Clinical Support", desc: "Intelligent diagnosis suggestions and alerts", tier: "gold" },
  { icon: Video, title: "Telemedicine", desc: "HD video consultations with recording", tier: "gold" },
  { icon: Zap, title: "AI Analytics", desc: "Predictive bed occupancy and resource planning", tier: "gold" },
  { icon: Globe, title: "Multi-Branch", desc: "Centralized management of multiple facilities", tier: "gold" },
  { icon: Layers, title: "Interoperability", desc: "HL7 FHIR, API-first architecture", tier: "blue" },
  { icon: Wifi, title: "Offline Mode", desc: "Works without internet, syncs when connected", tier: "green" },
];

const Features = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={medicHero} alt="" className="w-full h-full object-cover" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(0,0%,0%)]/85 via-[hsl(209,100%,36%)]/75 to-[hsl(145,100%,25%)]/60" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 text-center relative z-10">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <Star size={14} className="text-gold" />
              <span className="text-white/80 text-sm">35+ Integrated Modules</span>
            </div>
          </div>
          <h1 className="animate-fade-up animate-fade-up-delay-1 text-4xl lg:text-5xl font-extrabold text-white mb-4">
            Comprehensive Hospital Modules
          </h1>
          <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 max-w-2xl mx-auto text-lg">
            Every department. Every workflow. One unified platform built specifically for Kenyan healthcare.
          </p>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="section-light py-20">
        <div className="container mx-auto px-4 lg:px-8">
          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-6 mb-12">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-3 h-3 rounded-full bg-primary" /> Core Module
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-3 h-3 rounded-full bg-accent" /> Advanced Module
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-3 h-3 rounded-full bg-gold" /> Premium / AI-Powered
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {modules.map((m, i) => (
              <ScrollAnimate key={m.title} delay={i * 40}>
                <div className="bg-card rounded-xl border border-border p-5 card-hover relative overflow-hidden group">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    m.tier === "gold" ? "bg-gold" : m.tier === "green" ? "bg-accent" : "bg-primary"
                  }`} />
                  <div className="flex items-start gap-4">
                    <div className={`p-2.5 rounded-lg shrink-0 ${
                      m.tier === "gold" ? "bg-gold/10" : m.tier === "green" ? "bg-accent/10" : "bg-primary/10"
                    }`}>
                      <m.icon size={22} className={
                        m.tier === "gold" ? "text-gold" : m.tier === "green" ? "text-accent" : "text-primary"
                      } />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-card-foreground text-sm">{m.title}</h3>
                        {m.tier === "gold" && (
                          <span className="text-[10px] font-bold uppercase bg-gold/20 text-gold px-2 py-0.5 rounded-full">Premium</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{m.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>

          <ScrollAnimate className="text-center mt-16">
            <Link to="/contact">
              <Button variant="cta" size="lg">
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
