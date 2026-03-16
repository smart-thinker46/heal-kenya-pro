import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Building2, Users, HeartPulse, Globe, Target, Award, ArrowRight } from "lucide-react";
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

const About = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={medicHero} alt="" className="w-full h-full object-cover" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[hsl(0,0%,0%)]/85 via-[hsl(0,100%,37%)]/50 to-[hsl(145,100%,25%)]/60" />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="animate-fade-up text-4xl lg:text-5xl font-extrabold text-white mb-4">
            Built in Kenya, for Kenya's Healthcare Future
          </h1>
          <p className="animate-fade-up animate-fade-up-delay-1 text-white/70 max-w-2xl mx-auto text-lg">
            MediLink HMIS is proudly developed in Nairobi to solve real challenges in Kenyan hospitals — by a team that understands local healthcare inside and out.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-card border-b border-border py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((s) => (
              <ScrollAnimate key={s.label}>
                <p className="text-3xl lg:text-4xl font-extrabold text-primary">{s.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="section-light py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <ScrollAnimate>
              <img src={medicHero} alt="MediLink Team" className="rounded-2xl shadow-xl w-full object-cover max-h-[450px]" />
            </ScrollAnimate>
            <ScrollAnimate delay={200}>
              <h2 className="text-3xl font-extrabold text-foreground mb-6">Our Story</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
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

      {/* Values */}
      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-foreground mb-4">What Drives Us</h2>
          </ScrollAnimate>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {values.map((v, i) => (
              <ScrollAnimate key={v.title} delay={i * 100}>
                <div className="bg-card rounded-xl border border-border p-6 card-hover">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                      <v.icon size={24} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-card-foreground mb-2">{v.title}</h3>
                      <p className="text-sm text-muted-foreground">{v.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="hero-gradient py-20">
        <div className="container mx-auto px-4 text-center">
          <ScrollAnimate>
            <h2 className="text-3xl font-extrabold text-white mb-4">Join Our Mission</h2>
            <p className="text-white/70 mb-8 max-w-lg mx-auto">
              Whether you're a hospital administrator, a healthcare innovator, or a technology partner — let's build the future of Kenyan healthcare together.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/contact">
                <Button variant="hero-primary" size="lg">Get in Touch <ArrowRight size={18} /></Button>
              </Link>
            </div>
          </ScrollAnimate>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
