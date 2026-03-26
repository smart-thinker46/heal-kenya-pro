import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { KenyaStripe } from "@/components/KenyaFlag";
import KenyaFlag from "@/components/KenyaFlag";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";
import { api } from "@/lib/api";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  ArrowRight,
  Brain,
  Building2,
  CreditCard,
  Layers,
  Loader2,
  Shield,
  Star,
  Stethoscope,
} from "lucide-react";

type HmisModule = {
  id: number;
  key: string;
  name: string;
  description: string | null;
  category: string;
  price_kes: number;
  sort_order: number;
};

const ModuleCard = ({
  icon: Icon,
  title,
  desc,
  tier,
  priceKes,
}: {
  icon: any;
  title: string;
  desc: string;
  tier: "blue" | "green" | "gold";
  priceKes?: number | null;
}) => {
  const [open, setOpen] = useState(false);
  const colors = {
    blue: { strip: "bg-primary", bg: "bg-primary/10", text: "text-primary" },
    green: { strip: "bg-accent", bg: "bg-accent/10", text: "text-accent" },
    gold: { strip: "bg-gold", bg: "bg-gold/10", text: "text-gold" },
  };
  const c = colors[tier];
  const normalizedDesc = String(desc || "").trim().replace(/\s+/g, " ");
  const previewDesc = (() => {
    if (!normalizedDesc) return "Explore this HMIS module.";
    const idx = normalizedDesc.indexOf(". ");
    if (idx !== -1 && idx < 140) return normalizedDesc.slice(0, idx + 1);
    if (normalizedDesc.length <= 140) return normalizedDesc;
    return `${normalizedDesc.slice(0, 140).trim()}…`;
  })();
  return (
    <div className="bg-card rounded-2xl border border-border p-5 card-hover relative overflow-hidden group">
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${c.strip} group-hover:w-1.5 transition-all`} />
      <div className="flex items-start gap-4">
        <div className={`p-2.5 rounded-xl shrink-0 ${c.bg}`}>
          <Icon size={22} className={c.text} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-card-foreground text-sm truncate">{title}</h3>
            {tier === "gold" ? (
              <span className="text-[10px] font-bold uppercase bg-gold/20 text-gold px-2 py-0.5 rounded-full">
                Premium
              </span>
            ) : null}
          </div>
          {!open ? <p className="text-xs text-muted-foreground leading-relaxed">{previewDesc}</p> : null}
          <Collapsible open={open} onOpenChange={setOpen}>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                About
              </span>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 px-2 text-xs font-bold">
                  {open ? "Less" : "More"}
                </Button>
              </CollapsibleTrigger>
            </div>
            <CollapsibleContent className="mt-2 rounded-xl border border-border bg-background/50 p-3">
              <p className="text-xs text-muted-foreground leading-relaxed">{normalizedDesc || previewDesc}</p>
            </CollapsibleContent>
          </Collapsible>
          {Number.isFinite(Number(priceKes)) ? (
            <p className="text-[11px] font-bold text-muted-foreground mt-2">
              KES {Number(priceKes).toLocaleString("en-KE")} / month
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const Features = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modules, setModules] = useState<HmisModule[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.get<HmisModule[]>("/hmis/modules");
        if (!mounted) return;
        setModules(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (!mounted) return;
        setError(e?.message || "Unable to load HMIS modules right now.");
        setModules([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const grouped = useMemo(() => {
    const order = ["CLINICAL", "ADMIN", "FINANCE", "ADVANCED"];
    const byCat = new Map<string, HmisModule[]>();
    for (const m of modules) {
      const cat = String(m.category || "OTHER").trim().toUpperCase();
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat)!.push(m);
    }
    for (const list of byCat.values()) {
      list.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id);
    }
    const cats = Array.from(byCat.keys()).sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return cats.map((category) => ({ category, modules: byCat.get(category)! }));
  }, [modules]);

  const categoryMeta = (categoryRaw: string) => {
    const category = String(categoryRaw || "").toUpperCase();
    if (category === "CLINICAL") {
      return {
        label: "Clinical Modules",
        desc: "OPD, IPD, EMR, lab, pharmacy, radiology, theatre, and patient workflows.",
        dot: "bg-primary",
        icon: Stethoscope,
        tier: "blue" as const,
      };
    }
    if (category === "ADMIN") {
      return {
        label: "Operations & Admin",
        desc: "Facility management, staff workflows, reporting, security, and integrations.",
        dot: "bg-accent",
        icon: Shield,
        tier: "green" as const,
      };
    }
    if (category === "FINANCE") {
      return {
        label: "Billing & Finance",
        desc: "Billing, insurance, accounting, POS, revenue cycle, and finance controls.",
        dot: "bg-gold",
        icon: CreditCard,
        tier: "gold" as const,
      };
    }
    if (category === "ADVANCED") {
      return {
        label: "Advanced (Enterprise)",
        desc: "Advanced automations, analytics, orchestration, and specialized tooling.",
        dot: "bg-gold",
        icon: Brain,
        tier: "gold" as const,
      };
    }
    return {
      label: categoryRaw ? `${categoryRaw} Modules` : "Modules",
      desc: "Explore the MediLink HMIS module catalog.",
      dot: "bg-muted-foreground",
      icon: Layers,
      tier: "green" as const,
    };
  };

  const moduleCount = modules.length;

  return (
    <div className="min-h-screen">
      <SEO
        title="HMIS Modules"
        description="Explore the MediLink HMIS module catalog: clinical workflows, finance, administration, integrations, analytics, and more."
      />
      <Navbar />

      {/* Hero */}
      <section className="hero-gradient pt-28 pb-16">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="max-w-2xl">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-5">
                <Star size={14} className="text-gold" />
                <span className="text-white/80 text-sm">
                  {loading ? "Loading modules…" : `${moduleCount}+ Integrated Modules`}
                </span>
              </div>
            </div>
            <h1 className="animate-fade-up animate-fade-up-delay-1 text-3xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
              Comprehensive Hospital <span className="text-accent">Modules</span>
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 font-semibold mb-3">
              <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
            </p>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-xl leading-relaxed">
              Browse the full MediLink HMIS module catalog. Your license determines which modules are enabled for your facility.
            </p>
            <div className="animate-fade-up animate-fade-up-delay-2 mt-8 flex flex-wrap gap-3">
              <Link to="/pricing" className="inline-flex">
                <Button variant="hero-primary" size="lg">
                  See Pricing <ArrowRight size={16} />
                </Button>
              </Link>
              <Link to="/contact" className="inline-flex">
                <Button variant="hero-secondary" size="lg">
                  Request a Demo <ArrowRight size={16} />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <KenyaStripe />

      {/* Modules Catalog */}
      <section className="section-light py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="mb-8">
            <div className="flex items-start justify-between gap-4 flex-col lg:flex-row">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-accent/10">
                    <Building2 size={20} className="text-accent" />
                  </div>
                  <h2 className="text-2xl lg:text-3xl font-extrabold text-foreground">HMIS Modules Catalog</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  This is the full list of HMIS modules available on the platform.
                </p>
              </div>
            </div>
          </ScrollAnimate>

          {loading ? (
            <div className="rounded-2xl border border-border bg-background p-8 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading HMIS modules...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-8">
              <p className="font-bold text-destructive">Unable to load modules</p>
              <p className="text-sm text-destructive/80 mt-1">{error}</p>
            </div>
          ) : grouped.length === 0 ? (
            <div className="rounded-2xl border border-border bg-background p-8 text-muted-foreground">
              No modules available right now.
            </div>
          ) : (
            <div className="space-y-14">
              {grouped.map((group) => {
                const meta = categoryMeta(group.category);
                return (
                  <div key={group.category}>
                    <ScrollAnimate className="mb-6">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-3 h-3 rounded-full ${meta.dot}`} />
                        <h3 className="text-xl lg:text-2xl font-extrabold text-foreground">
                          {meta.label}{" "}
                          <span className="text-sm font-bold text-muted-foreground">({group.modules.length})</span>
                        </h3>
                        {group.category === "ADVANCED" ? <KenyaFlag size="sm" className="ml-1" /> : null}
                      </div>
                      <p className="text-muted-foreground ml-6">{meta.desc}</p>
                    </ScrollAnimate>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {group.modules.map((m, i) => (
                        <ScrollAnimate key={`${m.id}-${m.key}`} delay={Math.min(200, i * 20)}>
                          <ModuleCard
                            icon={meta.icon}
                            title={m.name}
                            desc={m.description || "Explore this HMIS module."}
                            tier={meta.tier}
                            priceKes={m.price_kes}
                          />
                        </ScrollAnimate>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,67%,10%)] to-[hsl(209,100%,15%)]" />
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <ScrollAnimate className="max-w-3xl">
            <h2 className="text-2xl lg:text-4xl font-extrabold text-white">Need help choosing modules?</h2>
            <p className="text-white/60 mt-3 leading-relaxed">
              Tell us your facility size and workflow. We’ll recommend the right module set and issue your license.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/pricing" className="inline-flex">
                <Button variant="hero-primary" size="lg">
                  Request License <ArrowRight size={16} />
                </Button>
              </Link>
              <Link to="/contact" className="inline-flex">
                <Button variant="hero-secondary" size="lg">
                  Talk to Sales <ArrowRight size={16} />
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

export default Features;
