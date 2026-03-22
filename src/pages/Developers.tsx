import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import { SITE } from "@/content/site";
import { useMarketingSettings } from "@/context/MarketingSettingsContext";
import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";
import { KeyRound, Database, LifeBuoy, FileText, Download } from "lucide-react";
import { api } from "@/lib/api";
import { getSession, onAuthChange } from "@/lib/auth";

const Developers = () => {
  const { effective } = useMarketingSettings();
  const [form, setForm] = useState({
    name: "",
    email: "",
    organization: "",
    role: "",
    useCase: "",
    integrationType: "API + Webhooks",
    expectedVolume: "",
    timeline: "",
  });
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const docsUrl = useMemo(
    () => import.meta.env.VITE_DEVELOPER_DOCS_URL || "https://medilink-ke.onrender.com/api/docs",
    [],
  );
  const sdkWebUrl = useMemo(
    () =>
      import.meta.env.VITE_SDK_WEB_URL ||
      `mailto:${effective.contactEmail}?subject=MediLink%20SDK%20(Web)%20Request`,
    [effective.contactEmail],
  );
  const sdkAndroidUrl = useMemo(
    () =>
      import.meta.env.VITE_SDK_ANDROID_URL ||
      `mailto:${effective.contactEmail}?subject=MediLink%20SDK%20(Android)%20Request`,
    [effective.contactEmail],
  );
  const sdkIosUrl = useMemo(
    () =>
      import.meta.env.VITE_SDK_IOS_URL ||
      `mailto:${effective.contactEmail}?subject=MediLink%20SDK%20(iOS)%20Request`,
    [effective.contactEmail],
  );

  useEffect(() => {
    const sync = () => {
      const session = getSession();
      const user = session?.user || null;
      if (!user) {
        setSessionUserId(null);
        return;
      }
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
      setSessionUserId(user.id);
      setForm((prev) => ({
        ...prev,
        email: user.email || prev.email,
        name: fullName || prev.name,
      }));
    };

    sync();
    const unsubscribe = onAuthChange(sync);
    return () => unsubscribe();
  }, []);

  const canSubmit =
    form.name.trim() &&
    form.email.trim() &&
    form.organization.trim() &&
    form.useCase.trim() &&
    Boolean(sessionUserId);

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || submitting || !sessionUserId) return;
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        organization: form.organization.trim(),
        role: form.role.trim() || null,
        use_case: form.useCase.trim(),
        integration_type: form.integrationType.trim() || null,
        expected_volume: form.expectedVolume.trim() || null,
        timeline: form.timeline.trim() || null,
      };
      await api.post("/developer-requests", payload);
      setSuccess("Thanks! Your request has been received. We will reach out shortly.");
      setForm({
        name: "",
        email: "",
        organization: "",
        role: "",
        useCase: "",
        integrationType: "API + Webhooks",
        expectedVolume: "",
        timeline: "",
      });
    } catch {
      setError("Unable to submit right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <SEO
        title="Developers"
        description="Developer resources for MediLink APIs, SDKs, and integration support. API access is provided to registered health organization developers."
      />
      <Navbar />

      <section className="hero-gradient pt-28 pb-16">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <div className="animate-fade-up inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-5">
              <KenyaBadge />
              <span className="text-white/80 text-sm">Developers Portal</span>
            </div>
            <h1 className="animate-fade-up animate-fade-up-delay-1 text-3xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
              Build on the {SITE.shortName} platform
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 font-semibold mb-3">
              <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
            </p>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-2xl leading-relaxed">
              Secure APIs, predictable workflows, and clear documentation for health organization developers
              integrating the MediLink App and MediLink HMIS. API keys are issued to registered organizations only.
            </p>
          </div>
        </div>
      </section>

      <KenyaStripe />

      <section className="section-light py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
          <ScrollAnimate>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">API Access</p>
                  <KeyRound size={18} className="text-primary" />
                </div>
                <p className="text-lg font-extrabold text-foreground mb-2">Secure token-based access</p>
                <p className="text-sm text-muted-foreground">
                  Request API keys for hospitals, pharmacies, and partners to integrate referrals, appointments, and
                  inventory workflows.
                </p>
              </div>

              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Sandbox</p>
                  <Database size={18} className="text-primary" />
                </div>
                <p className="text-lg font-extrabold text-foreground mb-2">Test before you launch</p>
                <p className="text-sm text-muted-foreground">
                  Access test tenants and demo data to validate integrations without impacting live users.
                </p>
              </div>

              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Support</p>
                  <LifeBuoy size={18} className="text-primary" />
                </div>
                <p className="text-lg font-extrabold text-foreground mb-2">Dedicated integration help</p>
                <p className="text-sm text-muted-foreground">
                  We help you design workflows, validate payloads, and go live with confidence.
                </p>
              </div>
            </div>
          </ScrollAnimate>

          <ScrollAnimate>
            <div className="mt-10 grid lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-border bg-card p-7 shadow-sm">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">API Docs</p>
                    <p className="text-2xl font-extrabold text-foreground mt-2">Read the documentation</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Browse endpoints, schemas, auth flows, and example payloads for integrating the MediLink platform.
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10">
                    <FileText size={18} className="text-primary" />
                  </div>
                </div>
                <a
                  href={docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold hover:bg-primary/90 transition-colors"
                >
                  Open API Docs
                </a>
              </div>

              <div className="rounded-2xl border border-border bg-card p-7 shadow-sm">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">SDK Downloads</p>
                    <p className="text-2xl font-extrabold text-foreground mt-2">Starter SDKs</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Download the latest SDKs or request direct access from our developer support team.
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-primary/10">
                    <Download size={18} className="text-primary" />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={sdkWebUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    Web SDK
                  </a>
                  <a
                    href={sdkAndroidUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    Android SDK
                  </a>
                  <a
                    href={sdkIosUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    iOS SDK
                  </a>
                </div>
              </div>
            </div>
          </ScrollAnimate>

          <ScrollAnimate>
            <div className="mt-10 rounded-2xl border border-border bg-card p-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-6">
                <div>
                  <p className="text-sm uppercase tracking-wider text-muted-foreground font-semibold">Request Access</p>
                  <p className="text-2xl font-extrabold text-foreground mt-2">Tell us about your integration</p>
                <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
                  Share your use case, expected volume, and timeline so we can onboard your organization with the right
                  credentials. Only registered users can request API keys.
                </p>
              </div>
              <Button
                type="button"
                variant="cta-outline"
                onClick={() => setForm({ ...form, integrationType: "API + Webhooks" })}
              >
                Use Default
              </Button>
            </div>

            {!sessionUserId ? (
              <div className="rounded-2xl border border-border bg-muted/30 p-6 mb-6">
                <p className="text-sm text-muted-foreground">
                  You must be signed in to request API keys for your health organization.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href="/auth"
                    className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold hover:bg-primary/90 transition-colors"
                  >
                    Sign In / Register
                  </a>
                  <a
                    href={`mailto:${effective.contactEmail}?subject=MediLink%20Developer%20Access`}
                    className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    Contact Support
                  </a>
                </div>
              </div>
            ) : null}

            {error ? <p className="text-destructive text-sm mb-4">{error}</p> : null}
            {success ? <p className="text-accent text-sm mb-4">{success}</p> : null}

              <form onSubmit={submitRequest} className="grid lg:grid-cols-3 gap-4">
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Full Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Full name"
                    required
                  />
                </div>
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Work Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="name@company.com"
                    required
                  />
                </div>
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Organization</label>
                  <input
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Organization name"
                    required
                  />
                </div>

                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Role/Title</label>
                  <input
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="CTO, Engineer, Product..."
                  />
                </div>
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Integration Type</label>
                  <input
                    value={form.integrationType}
                    onChange={(e) => setForm({ ...form, integrationType: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="API, Webhooks, HMIS..."
                  />
                </div>
                <div className="lg:col-span-1">
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Expected Volume</label>
                  <input
                    value={form.expectedVolume}
                    onChange={(e) => setForm({ ...form, expectedVolume: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="e.g. 5k requests/day"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Use Case</label>
                  <textarea
                    rows={4}
                    value={form.useCase}
                    onChange={(e) => setForm({ ...form, useCase: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                    placeholder="Describe what you want to build and which MediLink features you need..."
                    required
                  />
                </div>

                <div className="lg:col-span-3">
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Timeline</label>
                  <textarea
                    rows={2}
                    value={form.timeline}
                    onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                    placeholder="Target launch date or timeline..."
                  />
                </div>

                <div className="lg:col-span-3 flex flex-wrap items-center gap-3">
                  <Button type="submit" variant="cta" size="lg" className="btn-shine btn-glow" disabled={!canSubmit || submitting}>
                    {submitting ? "Sending..." : "Submit Request"}
                  </Button>
                  <a
                    href={`mailto:${effective.contactEmail}?subject=MediLink%20Developer%20Request`}
                    className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    Email Instead
                  </a>
                </div>
              </form>
            </div>
          </ScrollAnimate>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Developers;
