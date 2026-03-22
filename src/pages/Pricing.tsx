import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle2, Star, ArrowRight, X, HelpCircle } from "lucide-react";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";


const plans = [
  {
    name: "Basic",
    price: "Free",
    period: "for small clinics",
    desc: "Get started with essential hospital management tools at no cost.",
    features: [
      { text: "Up to 50 patients/month", included: true },
      { text: "Patient registration & records", included: true },
      { text: "Basic outpatient module", included: true },
      { text: "Basic reporting (MOH forms)", included: true },
      { text: "Email support", included: true },
      { text: "1 user account", included: true },
      { text: "Advanced analytics", included: false },
      { text: "NHIF/SHA integration", included: false },
      { text: "AI features", included: false },
    ],
    highlight: false,
    enterprise: false,
  },
  {
    name: "Pro",
    price: "KES 9,999",
    period: "/month",
    desc: "For growing hospitals that need advanced tools and integrations.",
    features: [
      { text: "Unlimited patients", included: true },
      { text: "All core modules (20+)", included: true },
      { text: "Advanced analytics & dashboards", included: true },
      { text: "NHIF/SHA claims integration", included: true },
      { text: "SMS & WhatsApp notifications", included: true },
      { text: "Up to 25 user accounts", included: true },
      { text: "Priority phone & email support", included: true },
      { text: "DHIS2 integration", included: true },
      { text: "AI features", included: false },
    ],
    highlight: true,
    enterprise: false,
  },
  {
    name: "Enterprise",
    price: "KES 29,999",
    period: "/month or custom",
    desc: "For large hospitals and hospital networks requiring full power.",
    features: [
      { text: "Everything in Pro", included: true },
      { text: "AI-Powered Clinical Insights", included: true },
      { text: "Telemedicine module", included: true },
      { text: "Blockchain audit trails", included: true },
      { text: "Multi-branch management", included: true },
      { text: "Unlimited user accounts", included: true },
      { text: "Dedicated account manager", included: true },
      { text: "Custom integrations & API", included: true },
      { text: "On-premise deployment option", included: true },
    ],
    highlight: false,
    enterprise: true,
  },
];

const faqs = [
  { q: "Can I switch plans later?", a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect at the next billing cycle." },
  { q: "Is there a setup fee?", a: "No setup fees. Our team handles onboarding, data migration, and training at no extra cost for Pro and Enterprise plans." },
  { q: "Do you support NHIF/SHA billing?", a: "Yes, our Pro and Enterprise plans include full NHIF and SHA claims integration with automated processing." },
  { q: "What payment methods do you accept?", a: "We accept M-Pesa, bank transfer, credit/debit cards, and purchase orders for Enterprise clients." },
];

const Pricing = () => {
  return (
    <div className="min-h-screen">
      <SEO
        title="Pricing"
        description="Flexible pricing for MediLink HMIS and MediLink App. Choose a plan that fits your facility size and workflow needs."
      />
      <Navbar />

      {/* Hero */}
      <section className="hero-gradient pt-28 pb-16">
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-5">
            <KenyaBadge />
            <span className="text-white/80 text-sm">Affordable for Kenyan Hospitals</span>
          </div>
          <h1 className="animate-fade-up animate-fade-up-delay-1 text-3xl lg:text-5xl font-extrabold text-white mb-4">
            HMIS{" "}
            <span className="text-gold">Pricing</span>
          </h1>
          <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 font-semibold mb-2">
            <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
          </p>
          <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-xl mx-auto">
            No hidden fees. Plans for clinics, hospitals, and networks.
          </p>
        </div>
      </section>

      <KenyaStripe />

      {/* Pricing Cards */}
      <section className="section-light py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <ScrollAnimate key={plan.name}>
                <div className={`relative bg-card rounded-2xl border p-8 card-hover h-full flex flex-col ${
                  plan.enterprise ? "border-gold/30 gold-glow" : plan.highlight ? "border-accent/30 shadow-xl md:scale-105" : "border-border"
                }`}>
                  {plan.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs font-bold px-4 py-1 rounded-full">
                      Most Popular
                    </div>
                  )}
                  {plan.enterprise && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold text-gold-foreground text-xs font-bold px-4 py-1 rounded-full flex items-center gap-1">
                      <Star size={12} /> Enterprise
                    </div>
                  )}
                  <h3 className="text-2xl font-bold text-card-foreground mb-2">{plan.name}</h3>
                  <div className="mb-2">
                    <span className="text-4xl font-extrabold text-card-foreground">{plan.price}</span>
                    <span className="text-muted-foreground text-sm ml-1">{plan.period}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-6">{plan.desc}</p>
                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li key={f.text} className="flex items-center gap-2.5 text-sm">
                        {f.included ? (
                          <CheckCircle2 size={16} className="text-accent shrink-0" />
                        ) : (
                          <X size={16} className="text-muted-foreground/40 shrink-0" />
                        )}
                        <span className={f.included ? "text-card-foreground" : "text-muted-foreground/50"}>{f.text}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/contact">
                    <Button variant={plan.highlight ? "cta" : "cta-outline"} className="w-full">
                      {plan.enterprise ? "Contact Sales" : "Get Started"} <ArrowRight size={16} />
                    </Button>
                  </Link>
                </div>
              </ScrollAnimate>
            ))}
          </div>

          <ScrollAnimate className="text-center mt-12">
            <p className="text-muted-foreground">
              Need a custom plan or app onboarding? <Link to="/contact" className="text-primary font-semibold hover:underline">Talk to our team</Link>
            </p>
          </ScrollAnimate>
        </div>
      </section>

      {/* FAQs (unique to pricing) */}
      <section className="py-24 bg-card border-t border-border">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <ScrollAnimate className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-foreground mb-4">Frequently Asked Questions</h2>
          </ScrollAnimate>
          <div className="space-y-6">
            {faqs.map((faq, i) => (
              <ScrollAnimate key={faq.q} delay={i * 80}>
                <div className="bg-background rounded-2xl border border-border p-6">
                  <div className="flex items-start gap-3">
                    <HelpCircle size={20} className="text-primary shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-card-foreground mb-2">{faq.q}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Pricing;
