import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";
import { LINKS, SITE } from "@/content/site";
import { useMarketingSettings } from "@/context/MarketingSettingsContext";
import {
  ArrowRight,
  Smartphone,
  Building2,
  Shield,
  Activity,
  Pill,
  Calendar,
  Users,
  Stethoscope,
  Wallet,
  Apple,
  Monitor,
  Terminal,
  Download,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const Products = () => {
  const { effective } = useMarketingSettings();
  const androidUrl = (effective.appAndroidUrl || "").trim();
  const iosUrl = (effective.appIosUrl || "").trim();
  const showAndroid = Boolean(androidUrl && androidUrl !== "#");
  const showIos = Boolean(iosUrl && iosUrl !== "#");
  const desktop = effective.desktopDownloads;
  const releaseUrl = (desktop.releasePageUrl || "").trim();
  const windowsPrimary = desktop.windowsSetupExeUrl || desktop.windowsMsiUrl || releaseUrl;
  const macPrimary = desktop.macosDmgUrl || releaseUrl;
  const linuxPrimary = desktop.linuxAppImageUrl || desktop.linuxDebUrl || desktop.linuxRpmUrl || releaseUrl;
  const windowsHref = (windowsPrimary || releaseUrl || "").trim();
  const macHref = (macPrimary || releaseUrl || "").trim();
  const linuxHref = (linuxPrimary || releaseUrl || "").trim();
  const canWindowsDownload = Boolean(windowsHref && windowsHref !== "#");
  const canMacDownload = Boolean(macHref && macHref !== "#");
  const canLinuxDownload = Boolean(linuxHref && linuxHref !== "#");
  const canRelease = Boolean(releaseUrl && releaseUrl !== "#");

  return (
    <div className="min-h-screen">
      <SEO
        title="Products"
        description="Explore the MediLink App and MediLink HMIS: patient discovery, appointments, pharmacy workflows, and hospital operations in one platform."
      />
      <Navbar />

      <section className="hero-gradient pt-28 pb-16">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="animate-fade-up inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-5">
              <KenyaBadge />
              <span className="text-white/80 text-sm">
                {SITE.shortName} products for patients, providers, and facilities
              </span>
            </div>
            <p className="animate-fade-up animate-fade-up-delay-1 text-white/70 font-semibold mb-3">
              <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
            </p>
            <h1 className="animate-fade-up animate-fade-up-delay-1 text-3xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
              Two products.{" "}
              <span className="text-accent">One connected</span>{" "}
              healthcare experience.
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-2xl leading-relaxed">
              Use the MediLink App to discover care, manage appointments, and buy medicines. Use MediLink HMIS to run facility operations end to end.
            </p>

            <div className="animate-fade-up animate-fade-up-delay-3 flex flex-wrap gap-3 mt-8">
              <a href={LINKS.app} className="inline-flex">
                <Button variant="hero-primary" size="lg">
                  Explore MediLink App <ArrowRight size={16} />
                </Button>
              </a>
              <a href={LINKS.hmis} className="inline-flex">
                <Button variant="hero-secondary" size="lg">
                  Explore MediLink HMIS
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <KenyaStripe />

      {/* App */}
      <section id="app" className="section-light py-24 scroll-mt-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="mb-12">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-primary/10">
                <Smartphone size={20} className="text-primary" />
              </div>
              <h2 className="text-2xl lg:text-4xl font-extrabold text-foreground">
                MediLink App
              </h2>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              A single app for patients, medics, hospitals, and pharmacies: search, book, consult, and follow up securely.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl">
            {[
              { icon: Users, title: "Find the right provider", desc: "Search medics, hospitals, and pharmacies by name, specialty, and location." },
              { icon: Calendar, title: "Book appointments", desc: "Smart scheduling with reminders and an easy reschedule flow." },
              { icon: Pill, title: "Prescription-ready purchases", desc: "Buy medicines and equipment with prescription checks when required." },
              { icon: Wallet, title: "Secure payments & receipts", desc: "Pay in-app and download receipts for completed payments." },
            ].map((f) => (
              <ScrollAnimate key={f.title}>
                <div className="bg-card rounded-2xl border border-border p-6 card-hover">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                      <f.icon size={22} className="text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-card-foreground mb-1">{f.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>

          <ScrollAnimate className="mt-10 flex flex-wrap gap-3">
            {showAndroid ? (
              <Button asChild variant="cta" size="lg" className="btn-shine btn-glow">
                <a href={androidUrl} target="_blank" rel="noopener noreferrer">
                  Download for Android
                </a>
              </Button>
            ) : null}
            {showIos ? (
              <Button asChild variant="cta-outline" size="lg">
                <a href={iosUrl} target="_blank" rel="noopener noreferrer">
                  Download for iOS
                </a>
              </Button>
            ) : null}
            <Link to={LINKS.demo} className="inline-flex">
              <Button variant="ghost" size="lg">Need onboarding for your facility? <ArrowRight size={16} /></Button>
            </Link>
          </ScrollAnimate>
        </div>
      </section>

      {/* HMIS */}
      <section id="hmis" className="py-24 bg-card border-y border-border scroll-mt-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="mb-12">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-accent/10">
                <Building2 size={20} className="text-accent" />
              </div>
              <h2 className="text-2xl lg:text-4xl font-extrabold text-foreground">
                MediLink HMIS
              </h2>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              A modular Hospital Management Information System to run OPD, IPD, pharmacy, lab, billing, analytics, and more.
            </p>
          </ScrollAnimate>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl">
            {[
              { icon: Stethoscope, title: "Clinical workflows", desc: "OPD/IPD, clinical documentation, referrals, and care coordination." },
              { icon: Activity, title: "Operations & reporting", desc: "Dashboards, performance tracking, and standardized reports." },
              { icon: Pill, title: "Pharmacy & stock", desc: "Inventory control, dispensing, reorder alerts, and audit trails." },
              { icon: Shield, title: "Security by design", desc: "Role-based access control, audit logs, and encryption at rest for sensitive data." },
            ].map((f) => (
              <ScrollAnimate key={f.title}>
                <div className="bg-background rounded-2xl border border-border p-6 card-hover">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-accent/10 shrink-0">
                      <f.icon size={22} className="text-accent" />
                    </div>
                    <div>
                      <h3 className="font-bold text-card-foreground mb-1">{f.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollAnimate>
            ))}
          </div>

          <ScrollAnimate className="mt-10 flex flex-wrap gap-3">
            <Link to={LINKS.demo} className="inline-flex">
              <Button variant="cta" size="lg">
                Request HMIS Demo <ArrowRight size={16} />
              </Button>
            </Link>
            <Button asChild variant="cta-outline" size="lg">
              <a href={LINKS.hmisDesktop}>
                Download Desktop <Download size={16} />
              </a>
            </Button>
            <Link to={LINKS.hmisModules} className="inline-flex">
              <Button variant="cta-outline" size="lg">
                View HMIS Modules
              </Button>
            </Link>
            <Link to={LINKS.pricing} className="inline-flex">
              <Button variant="ghost" size="lg">See Pricing <ArrowRight size={16} /></Button>
            </Link>
          </ScrollAnimate>
        </div>
      </section>

      {/* HMIS Desktop Downloads */}
      <section id="hmis-desktop" className="section-light py-24 scroll-mt-24">
        <div className="container mx-auto px-4 lg:px-8">
          <ScrollAnimate className="mb-10">
            <h2 className="text-2xl lg:text-4xl font-extrabold text-foreground">
              Download MediLink HMIS Desktop
            </h2>
            <p className="text-muted-foreground max-w-3xl mt-3 leading-relaxed">
              Install on Windows, macOS, or Linux. Once installed, the app will periodically check for updates and prompt you when a new version is available.
            </p>
          </ScrollAnimate>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Windows */}
            <ScrollAnimate>
              <div className="bg-card rounded-2xl border border-border p-6 card-hover h-full">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                    <Monitor size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-card-foreground">Windows</h3>
                    <p className="text-sm text-muted-foreground">Installer: setup.exe (recommended) or MSI</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {canWindowsDownload ? (
                    <Button asChild variant="cta" size="lg">
                      <a href={windowsHref} target="_blank" rel="noopener noreferrer">
                        Download <Download size={16} />
                      </a>
                    </Button>
                  ) : (
                    <Button variant="cta" size="lg" disabled>
                      Download <Download size={16} />
                    </Button>
                  )}
                  {canRelease ? (
                    <Button asChild variant="cta-outline" size="lg">
                      <a href={releaseUrl} target="_blank" rel="noopener noreferrer">
                        All files
                      </a>
                    </Button>
                  ) : null}
                </div>

                <Accordion type="single" collapsible className="mt-5">
                  <AccordionItem value="win-install">
                    <AccordionTrigger>Install steps</AccordionTrigger>
                    <AccordionContent>
                      <ol className="list-decimal pl-5 text-sm text-muted-foreground space-y-1">
                        <li>Download the installer.</li>
                        <li>Double click and follow the setup wizard.</li>
                        <li>Open “Medilink HMIS” from the Start Menu.</li>
                      </ol>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </ScrollAnimate>

            {/* macOS */}
            <ScrollAnimate delay={100}>
              <div className="bg-card rounded-2xl border border-border p-6 card-hover h-full">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-accent/10 shrink-0">
                    <Apple size={20} className="text-accent" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-card-foreground">macOS</h3>
                    <p className="text-sm text-muted-foreground">Installer: DMG</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {canMacDownload ? (
                    <Button asChild variant="cta" size="lg">
                      <a href={macHref} target="_blank" rel="noopener noreferrer">
                        Download <Download size={16} />
                      </a>
                    </Button>
                  ) : (
                    <Button variant="cta" size="lg" disabled>
                      Download <Download size={16} />
                    </Button>
                  )}
                  {canRelease ? (
                    <Button asChild variant="cta-outline" size="lg">
                      <a href={releaseUrl} target="_blank" rel="noopener noreferrer">
                        All files
                      </a>
                    </Button>
                  ) : null}
                </div>

                <Accordion type="single" collapsible className="mt-5">
                  <AccordionItem value="mac-install">
                    <AccordionTrigger>Install steps</AccordionTrigger>
                    <AccordionContent>
                      <ol className="list-decimal pl-5 text-sm text-muted-foreground space-y-1">
                        <li>Download the DMG and open it.</li>
                        <li>Drag “Medilink HMIS” into Applications.</li>
                        <li>Open it from Applications (right click → Open if macOS blocks it).</li>
                      </ol>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </ScrollAnimate>

            {/* Linux */}
            <ScrollAnimate delay={200}>
              <div className="bg-card rounded-2xl border border-border p-6 card-hover h-full">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-primary/10 shrink-0">
                    <Terminal size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-card-foreground">Linux</h3>
                    <p className="text-sm text-muted-foreground">AppImage (recommended), DEB, or RPM</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {canLinuxDownload ? (
                    <Button asChild variant="cta" size="lg">
                      <a href={linuxHref} target="_blank" rel="noopener noreferrer">
                        Download <Download size={16} />
                      </a>
                    </Button>
                  ) : (
                    <Button variant="cta" size="lg" disabled>
                      Download <Download size={16} />
                    </Button>
                  )}
                  {canRelease ? (
                    <Button asChild variant="cta-outline" size="lg">
                      <a href={releaseUrl} target="_blank" rel="noopener noreferrer">
                        All files
                      </a>
                    </Button>
                  ) : null}
                </div>

                <Accordion type="single" collapsible className="mt-5">
                  <AccordionItem value="linux-install">
                    <AccordionTrigger>Install commands</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3 text-sm text-muted-foreground">
                        <div>
                          <p className="font-semibold text-card-foreground mb-1">AppImage</p>
                          <pre className="bg-background border border-border rounded-xl p-3 overflow-auto text-xs">
{`curl -L -o medilink-hmis.AppImage "${desktop.linuxAppImageUrl || "<APPIMAGE_URL>"}"
chmod +x medilink-hmis.AppImage
./medilink-hmis.AppImage`}
                          </pre>
                        </div>
                        <div>
                          <p className="font-semibold text-card-foreground mb-1">Debian / Ubuntu (.deb)</p>
                          <pre className="bg-background border border-border rounded-xl p-3 overflow-auto text-xs">
{`curl -L -o medilink-hmis.deb "${desktop.linuxDebUrl || "<DEB_URL>"}"
sudo apt install ./medilink-hmis.deb`}
                          </pre>
                        </div>
                        <div>
                          <p className="font-semibold text-card-foreground mb-1">Fedora / RHEL (.rpm)</p>
                          <pre className="bg-background border border-border rounded-xl p-3 overflow-auto text-xs">
{`curl -L -o medilink-hmis.rpm "${desktop.linuxRpmUrl || "<RPM_URL>"}"
sudo dnf install ./medilink-hmis.rpm`}
                          </pre>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          If you don’t have a direct link, open the release page and copy the asset URL.
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </ScrollAnimate>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Products;
