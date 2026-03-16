import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Building2, Users, HeartPulse, Globe, Target, Award, ArrowRight, MapPin, Briefcase } from "lucide-react";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import KenyaFlag from "@/components/KenyaFlag";
import medicHero from "@/assets/medic-hero.png";

const stats = [
  { value: "500+", label: "Facilities Trust Us" },
  { value: "1M+", label: "Patients Managed" },
  { value: "99.98%", label: "Platform Uptime" },
  { value: "47", label: "Counties Covered" },
];

const values = [
  { icon: Target, title: "Mission", desc: "To digitize and elevate healthcare delivery in Kenya through intelligent, secure, and accessible hospital management technology." },
  { icon: HeartPulse, title: "Patient First", desc: "Every feature we build starts with the question: how does this improve patient outcomes and experience?" },
  { icon: Globe, title: "Local Expertise", desc: "We understand Kenyan healthcare — from NHIF/SHA workflows to county hospital challenges. Our team lives and works here." },
  { icon: Award, title: "Excellence", desc: "We hold ourselves to global standards — HIPAA compliance, HL7 FHIR interoperability, and enterprise-grade security." },
];

const team = [
  { name: "Dr. Peter Mwangi", role: "Founder & CEO", desc: "15+ years in health IT across East Africa" },
  { name: "Grace Achieng", role: "CTO", desc: "Former engineer at leading healthtech companies" },
  { name: "David Kiprop", role: "Head of Product", desc: "Designed systems for county hospitals across Kenya" },
  { name: "Sarah Njeri", role: "Head of Customer Success", desc: "10+ years in hospital administration" },
];

const About = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={medicHero} alt="" className="w-full h-full object-cover object-top" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(215,67%,10%)] via-[hsl(215,67%,10%)]/90 to-[hsl(0,100%,37%)]/20" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <div className="animate-fade-up flex items-center gap-3 mb-6">
              <KenyaFlag size="sm" />
              <KenyaBadge />
            </div>
            <h1 className="animate-fade-up animate-fade-up-delay-1 text-4xl lg:text-6xl font-extrabold text-white mb-6 leading-tight">
              Built in Kenya,{" "}
              <span className="text-accent">for Kenya's</span>{" "}
              Healthcare Future
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/60 max-w-xl text-lg leading-relaxed">
              Proudly developed in Nairobi to solve real challenges in Kenyan hospitals — by a team that understands local healthcare inside and out.
            </p>
          </div>
        </div>
      </section>

      <KenyaStripe />

      {/* Stats */}
      <section className="bg-card border-b border-border py-14">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((s) => (
              <ScrollAnimate key={s.label}>
                <p className="text-3xl lg:text-5xl font-extrabold text-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground mt-2">{s.label}</p>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="section-light py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <ScrollAnimate>
              <div className="relative">
                <img src={medicHero} alt="MediLink Team" className="rounded-2xl shadow-2xl w-full object-cover max-h-[480px]" />
                {/* Kenya stripe overlay on image */}
                <div className="absolute bottom-0 left-0 right-0 flex h-2 rounded-b-2xl overflow-hidden">
                  <div className="flex-1 bg-[hsl(0,0%,0%)]" />
                  <div className="flex-1 bg-[hsl(0,100%,37%)]" />
                  <div className="flex-1 bg-[hsl(145,100%,25%)]" />
                </div>
              </div>
            </ScrollAnimate>
            <ScrollAnimate delay={200}>
              <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-6">Our Story</h2>
              <div className="space-y-5 text-muted-foreground leading-relaxed">
                <p>
                  MediLink HMIS was born from a simple observation: Kenyan hospitals deserve world-class technology that understands local realities. Too many facilities were stuck between expensive imported systems that didn't fit and basic tools that couldn't scale.
                </p>
                <p>
                  Founded in Nairobi, our team of healthcare professionals, engineers, and data scientists set out to build something different — a comprehensive, intelligent, and affordable HMIS that speaks the language of Kenyan healthcare.
                </p>
                <p>
                  Today, MediLink powers over 500 facilities across 47 counties, managing millions of patient encounters and helping hospitals operate more efficiently, more securely, and more compassionately.
                </p>
              </div>
            </ScrollAnimate>
          </div>
        </div>
      </section>

      {/* Team (unique to About) */}
      <section className="py-24 bg-card border-y border-border">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-4">Our Leadership Team</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">A team of healthcare and technology experts passionate about transforming Kenyan hospitals.</p>
          </ScrollAnimate>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {team.map((t, i) => (
              <ScrollAnimate key={t.name} delay={i * 100}>
                <div className="bg-background rounded-2xl border border-border p-6 text-center card-hover relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[hsl(0,0%,0%)] via-[hsl(0,100%,37%)] to-[hsl(145,100%,25%)]" />
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Briefcase size={24} className="text-primary" />
                  </div>
                  <h3 className="font-bold text-card-foreground mb-1">{t.name}</h3>
                  <p className="text-xs text-accent font-semibold mb-2">{t.role}</p>
                  <p className="text-xs text-muted-foreground">{t.desc}</p>
                </div>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-light py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-4">What Drives Us</h2>
          </ScrollAnimate>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {values.map((v, i) => (
              <ScrollAnimate key={v.title} delay={i * 100}>
                <div className="bg-card rounded-2xl border border-border p-7 card-hover">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                      <v.icon size={24} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-card-foreground mb-2">{v.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,67%,10%)] via-[hsl(209,100%,20%)] to-[hsl(145,100%,20%)]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollAnimate>
            <KenyaFlag size="md" className="mx-auto mb-6" />
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-6">Join Our Mission</h2>
            <p className="text-white/60 mb-10 max-w-lg mx-auto text-lg">
              Whether you're a hospital administrator, a healthcare innovator, or a technology partner — let's build the future of Kenyan healthcare together.
            </p>
            <Link to="/contact">
              <Button variant="hero-primary" size="lg" className="text-base px-8 py-6 shadow-lg shadow-accent/25">
                Get in Touch <ArrowRight size={18} />
              </Button>
            </Link>
          </ScrollAnimate>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
