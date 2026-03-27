import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Star, ArrowRight, X, HelpCircle } from "lucide-react";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";
import { api } from "@/lib/api";
import { getSession, onAuthChange } from "@/lib/auth";

type HmisModule = {
  id: number;
  key: string;
  name: string;
  description: string | null;
  category: string;
  price_kes: number;
  active: boolean;
  sort_order: number;
};

type HmisPlan = {
  key: string;
  name: string;
  price_kes: number | null;
  billing_period: string;
  description: string | null;
  features: any;
  highlight: boolean;
  enterprise: boolean;
  active: boolean;
  sort_order: number;
};

const planTemplates = [
  {
    key: "basic",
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
    key: "pro",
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
    key: "enterprise",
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

const normalizePlanFeatures = (
  value: any,
  fallback: { text: string; included: boolean }[],
) => {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value
    .map((item) => {
      if (!item) return null;
      if (typeof item === "string") return { text: item, included: true };
      if (typeof item !== "object") return null;
      const text = String(item.text ?? item.label ?? "").trim();
      if (!text) return null;
      const included = item.included === undefined ? true : Boolean(item.included);
      return { text, included };
    })
    .filter(Boolean) as { text: string; included: boolean }[];
  return cleaned.length ? cleaned : fallback;
};

const moduleCatalogFallback = [
  {
    id: 1,
    name: "Patient Registration",
    desc: "Fast intake, demographics, and triage workflows.",
    price: 1200,
  },
  {
    id: 6,
    name: "EMR & Clinical Notes",
    desc: "Structured notes, diagnoses, and history tracking.",
    price: 1500,
  },
  {
    id: 10,
    name: "Pharmacy & Inventory",
    desc: "Stock control, dispensing, and reorder alerts.",
    price: 1300,
  },
  {
    id: 8,
    name: "Laboratory",
    desc: "Lab orders, results, and quality controls.",
    price: 1300,
  },
  {
    id: 9,
    name: "Radiology",
    desc: "Imaging orders, reports, and turnaround.",
    price: 1200,
  },
  {
    id: 13,
    name: "Billing & Claims",
    desc: "Invoices, NHIF/SHA claims, and receipts.",
    price: 1600,
  },
  {
    id: 4,
    name: "Appointments",
    desc: "Scheduling, reminders, and queue management.",
    price: 900,
  },
  {
    id: 19,
    name: "Analytics & Reports",
    desc: "Dashboards, KPIs, and MOH reporting.",
    price: 1100,
  },
  {
    id: 11,
    name: "Theatre & Procedures",
    desc: "Surgery workflows and procedure tracking.",
    price: 1400,
  },
  {
    id: 21,
    name: "Telemedicine",
    desc: "Virtual consults and follow-up care.",
    price: 1500,
  },
];

const Pricing = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState(getSession());
  const [selectedModules, setSelectedModules] = useState<number[]>([]);
  const [modules, setModules] = useState<HmisModule[]>([]);
  const [plans, setPlans] = useState<HmisPlan[]>([]);
  const [moduleQuery, setModuleQuery] = useState("");
  const [expandedModules, setExpandedModules] = useState<number[]>([]);
  const [organization, setOrganization] = useState("");
  const [facilitySize, setFacilitySize] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [licenseRequestId, setLicenseRequestId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const effectiveModules = modules.length
    ? modules
    : moduleCatalogFallback.map((m) => ({
        id: m.id,
        key: String(m.id),
        name: m.name,
        description: m.desc,
        category: "CORE",
        price_kes: m.price,
        active: true,
        sort_order: m.id,
      }));

  const mergedPlans = useMemo(() => {
    const byKey = new Map(
      (Array.isArray(plans) ? plans : [])
        .filter((p) => p && typeof p.key === "string")
        .map((p) => [String(p.key).toLowerCase(), p]),
    );
    return planTemplates.map((template) => {
      const remote = byKey.get(template.key);
      const priceKes = remote?.price_kes ?? null;
      const nextPrice =
        priceKes === 0
          ? "Free"
          : Number.isFinite(priceKes as any) && Number(priceKes) > 0
            ? `KES ${Number(priceKes).toLocaleString("en-KE")}`
            : template.price;
      const nextPeriod =
        remote?.billing_period === "month" ? "/month" : remote?.billing_period ? `/${remote.billing_period}` : template.period;
      return {
        ...template,
        name: remote?.name || template.name,
        price: nextPrice,
        period: template.key === "basic" ? template.period : nextPeriod,
        desc: remote?.description || template.desc,
        features: normalizePlanFeatures(remote?.features, template.features),
        highlight: typeof remote?.highlight === "boolean" ? remote.highlight : template.highlight,
        enterprise: typeof remote?.enterprise === "boolean" ? remote.enterprise : template.enterprise,
      };
    });
  }, [plans]);

  const selectedList = useMemo(
    () => effectiveModules.filter((module) => selectedModules.includes(module.id)),
    [selectedModules, effectiveModules],
  );
  const filteredModules = useMemo(() => {
    const q = moduleQuery.trim().toLowerCase();
    if (!q) return effectiveModules;
    return effectiveModules.filter((module) => {
      const name = String(module.name || "").toLowerCase();
      const key = String(module.key || "").toLowerCase();
      const category = String(module.category || "").toLowerCase();
      return (
        name.includes(q) ||
        key.includes(q) ||
        category.includes(q) ||
        String(module.id).includes(q)
      );
    });
  }, [effectiveModules, moduleQuery]);
  const estimatedTotal = useMemo(
    () => selectedList.reduce((sum, module) => sum + Number(module.price_kes || 0), 0),
    [selectedList],
  );

  const toggleModule = (moduleId: number) => {
    setSelectedModules((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId],
    );
  };

  const selectAllModules = () => {
    setSelectedModules(effectiveModules.map((module) => module.id));
  };

  const clearModules = () => {
    setSelectedModules([]);
  };

  const toggleModuleDetails = (id: number) => {
    setExpandedModules((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  useEffect(() => {
    return onAuthChange(() => setSession(getSession()));
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api.get<{ plans?: HmisPlan[]; modules?: HmisModule[] }>("/hmis/pricing");
        if (!mounted) return;
        setPlans(Array.isArray(data?.plans) ? data.plans : []);
        setModules(Array.isArray(data?.modules) ? data.modules : []);
      } catch {
        // fallback to baked-in catalog
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    const fullName = [session.user.first_name, session.user.last_name].filter(Boolean).join(" ");
    if (fullName && !contactName) setContactName(fullName);
    if (session.user.email && !contactEmail) setContactEmail(session.user.email);
  }, [session?.user, contactName, contactEmail]);

  const handleLicenseRequest = async () => {
    setSubmitError("");
    setPaymentError("");
    setLicenseRequestId(null);

    if (!session?.user) {
      navigate("/auth");
      return;
    }
    if (!organization.trim()) {
      setSubmitError("Organization name is required.");
      return;
    }
    if (!contactPhone.trim()) {
      setSubmitError("Contact phone is required.");
      return;
    }
    if (!selectedList.length) {
      setSubmitError("Select at least one module before requesting a license.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        organization: organization.trim(),
        facility_size: facilitySize.trim() || null,
        contact_name: contactName.trim() || null,
        contact_email: contactEmail.trim() || null,
        contact_phone: contactPhone.trim(),
        request_type: "modules",
        modules: selectedList.map((module) => ({
          id: module.id,
          name: module.name,
          price: Number(module.price_kes || 0),
        })),
      };
      const res = await api.post<{ id: string }>("/license-requests", payload);
      setLicenseRequestId(res?.id || null);
    } catch (err: any) {
      setSubmitError(err?.message || "Unable to submit license request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayWithIntaSend = async () => {
    if (!licenseRequestId) return;
    if (!session?.user) {
      navigate("/auth");
      return;
    }
    setPaymentError("");
    setPaying(true);
    try {
      const res = await api.post<{ checkout_url: string }>("/payments/intasend/checkout", {
        license_request_id: licenseRequestId,
      });
      if (res?.checkout_url) {
        window.location.assign(res.checkout_url);
      } else {
        setPaymentError("Checkout URL not returned. Please try again.");
      }
    } catch (err: any) {
      setPaymentError(err?.message || "Unable to start IntaSend checkout.");
    } finally {
      setPaying(false);
    }
  };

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

      <section className="section-light py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
            <ScrollAnimate>
              <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <h2 className="text-2xl font-bold text-card-foreground">
                      Build a Module Plan
                    </h2>
                    <p className="text-sm text-muted-foreground mt-2">
                      Choose only the HMIS modules you need right now. Pricing updates instantly.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="text-xs font-semibold text-primary hover:underline"
                      onClick={selectAllModules}
                    >
                      Select All
                    </button>
                    <span className="text-xs text-muted-foreground">|</span>
                    <button
                      type="button"
                      className="text-xs font-semibold text-muted-foreground hover:text-primary"
                      onClick={clearModules}
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 flex-wrap">
                  <input
                    className="flex-1 min-w-[240px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
                    placeholder="Search modules (e.g. EMR, Billing, 13...)"
                    value={moduleQuery}
                    onChange={(e) => setModuleQuery(e.target.value)}
                  />
                  <span className="text-xs text-muted-foreground">
                    Showing {filteredModules.length} module{filteredModules.length === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="mt-4 grid sm:grid-cols-2 gap-3">
                  {filteredModules.map((module) => {
                    const checked = selectedModules.includes(module.id);
                    const expanded = expandedModules.includes(module.id);
                    return (
                      <label
                        key={module.id}
                        className={`flex gap-3 rounded-xl border p-3 cursor-pointer transition ${
                          checked
                            ? "border-primary/40 bg-primary/5 shadow-sm"
                            : "border-border hover:border-primary/30"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1"
                          checked={checked}
                          onChange={() => toggleModule(module.id)}
                        />
                        <div>
                          <div className="text-sm font-semibold text-card-foreground">
                            {module.name}
                          </div>
                          <div className="text-xs font-semibold text-primary mt-2">
                            KES {Number(module.price_kes || 0).toLocaleString("en-KE")} / month
                          </div>
                          <button
                            type="button"
                            className="mt-2 text-xs font-semibold text-primary hover:underline"
                            onClick={(event) => {
                              event.preventDefault();
                              event.stopPropagation();
                              toggleModuleDetails(module.id);
                            }}
                          >
                            {expanded ? "Show less" : "Know more"}
                          </button>
                          {expanded ? (
                            <div className="mt-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs text-muted-foreground">
                              {module.description || "Summary coming soon for this module."}
                            </div>
                          ) : null}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </ScrollAnimate>

            <ScrollAnimate delay={120}>
              <div className="bg-card rounded-2xl border border-border p-8 shadow-sm lg:sticky lg:top-24">
                <h3 className="text-xl font-bold text-card-foreground mb-2">
                  Estimated Monthly Total
                </h3>
                <p className="text-sm text-muted-foreground">
                  {selectedList.length
                    ? `${selectedList.length} module${selectedList.length > 1 ? "s" : ""} selected`
                    : "Select modules to see your estimate."}
                </p>

                <div className="mt-6 rounded-xl border border-border bg-background p-4">
                  {selectedList.length ? (
                    <ul className="space-y-2 text-sm text-card-foreground">
                      {selectedList.map((module) => (
                        <li key={module.id} className="flex items-center justify-between gap-4">
                          <span>{module.name}</span>
                          <span className="text-muted-foreground">
                            KES {Number(module.price_kes || 0).toLocaleString("en-KE")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No modules selected yet.
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between text-lg font-extrabold text-card-foreground">
                  <span>Total</span>
                  <span>KES {estimatedTotal.toLocaleString()}</span>
                </div>

                <div className="mt-6 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Organization Name</label>
                    <input
                      className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Facility or organization name"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Facility Size (optional)</label>
                    <input
                      className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                      value={facilitySize}
                      onChange={(e) => setFacilitySize(e.target.value)}
                      placeholder="e.g. 40 beds, 3 branches"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Contact Name</label>
                    <input
                      className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Facility admin"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Contact Email</label>
                    <input
                      className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="admin@facility.com"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Contact Phone</label>
                    <input
                      className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+254..."
                      required
                    />
                  </div>
                </div>

                {submitError ? (
                  <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {submitError}
                  </div>
                ) : null}

                {licenseRequestId ? (
                  <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                    License request submitted. Reference: {licenseRequestId}. You can track it in your dashboard.
                  </div>
                ) : null}
                {paymentError ? (
                  <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {paymentError}
                  </div>
                ) : null}

                <div className="mt-6 flex flex-col gap-3">
                  <Button
                    variant="cta"
                    className="w-full"
                    onClick={handleLicenseRequest}
                    disabled={submitting}
                  >
                    {session?.user ? "Request License Key" : "Sign in to Request"}{" "}
                    <ArrowRight size={16} />
                  </Button>
                  {licenseRequestId ? (
                    <Button
                      variant="cta-outline"
                      className="w-full"
                      onClick={handlePayWithIntaSend}
                      disabled={paying}
                    >
                      {paying ? "Redirecting..." : "Pay with IntaSend"}
                    </Button>
                  ) : null}
                  <Link to="/contact">
                    <Button variant="cta-outline" className="w-full">
                      Talk to Sales
                    </Button>
                  </Link>
                  {licenseRequestId ? (
                    <Link to="/dashboard/licenses" className="text-xs text-accent font-semibold text-center">
                      View license request status
                    </Link>
                  ) : null}
                </div>

                <p className="text-xs text-muted-foreground mt-5">
                  Estimates shown here are for monthly licensing. Final pricing is confirmed
                  after facility verification and onboarding.
                </p>
              </div>
            </ScrollAnimate>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="section-light py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {mergedPlans.map((plan) => (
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
                    {plan.features
                      .filter((f) => f.included)
                      .map((f) => (
                        <li key={f.text} className="flex items-center gap-2.5 text-sm">
                          <CheckCircle2 size={16} className="text-accent shrink-0" />
                          <span className="text-card-foreground">{f.text}</span>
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
