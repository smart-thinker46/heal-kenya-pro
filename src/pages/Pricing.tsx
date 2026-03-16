import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle2, Star, ArrowRight, X } from "lucide-react";
import medicHero from "@/assets/medic-hero.png";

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

const Pricing = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={medicHero} alt="" className="w-full h-full object-cover" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-bl from-[hsl(145,100%,25%)]/80 via-[hsl(209,100%,36%)]/80 to-[hsl(0,100%,37%)]/70" />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="animate-fade-up text-4xl lg:text-5xl font-extrabold text-white mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="animate-fade-up animate-fade-up-delay-1 text-white/70 max-w-xl mx-auto text-lg">
            No hidden fees. No long-term contracts. Plans for every hospital size.
          </p>
        </div>
      </section>

      <section className="section-light py-20">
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
                      <li key={f.text} className="flex items-center gap-2 text-sm">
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

          <ScrollAnimate className="text-center mt-16">
            <p className="text-muted-foreground">
              Need a custom plan? <Link to="/contact" className="text-primary font-semibold hover:underline">Talk to our team</Link>
            </p>
          </ScrollAnimate>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Pricing;
