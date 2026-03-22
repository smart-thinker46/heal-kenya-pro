import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollAnimate from "@/components/ScrollAnimate";
import { KenyaStripe, KenyaBadge } from "@/components/KenyaFlag";
import { SITE } from "@/content/site";
import { useMarketingSettings } from "@/context/MarketingSettingsContext";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";

const Terms = () => {
  const lastUpdated = "March 21, 2026";
  const { effective } = useMarketingSettings();
  return (
    <div className="min-h-screen">
      <SEO
        title="Terms & Conditions"
        description="Review the terms and conditions for using MediLink Kenya services, including the MediLink App, HMIS, and website."
      />
      <Navbar />

      <section className="hero-gradient pt-28 pb-16">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <div className="animate-fade-up inline-flex items-center gap-2 bg-white/8 border border-white/12 rounded-md px-4 py-1.5 mb-5">
              <KenyaBadge />
              <span className="text-white/80 text-sm">Terms of Service</span>
            </div>
            <h1 className="animate-fade-up animate-fade-up-delay-1 text-3xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
              Terms for using {SITE.name}
            </h1>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/70 font-semibold mb-3">
              <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
            </p>
            <p className="animate-fade-up animate-fade-up-delay-2 text-white/55 max-w-2xl leading-relaxed">
              These Terms govern your use of the MediLink App, MediLink HMIS, and this website (together, the "Services").
            </p>
          </div>
        </div>
      </section>

      <KenyaStripe />

      <section className="section-light py-20 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <ScrollAnimate>
            <div className="bg-card border border-border rounded-2xl p-8 lg:p-10">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-6 border-b border-border">
                <p className="text-sm text-muted-foreground">
                  Last updated: <span className="text-foreground font-semibold">{lastUpdated}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Questions:{" "}
                  <a className="text-accent font-semibold hover:underline" href={`mailto:${effective.contactEmail}`}>
                    {effective.contactEmail}
                  </a>
                </p>
              </div>

              <div
                className="prose prose-slate max-w-none mt-6 dark:prose-invert
                prose-h2:text-primary prose-h2:mt-10 prose-h2:mb-4 prose-h2:tracking-tight
                prose-h3:text-accent prose-h3:mt-7 prose-h3:mb-3 prose-h3:tracking-tight
                prose-p:my-3 prose-li:my-1"
              >
                <h2>1. Acceptance</h2>
                <p>
                  By accessing or using the Services, you agree to these Terms. If you do not agree, do not use the Services.
                </p>

                <h2>2. Accounts</h2>
                <ul>
                  <li>You are responsible for your account credentials and for activity under your account.</li>
                  <li>You must provide accurate information and keep it updated.</li>
                  <li>We may suspend accounts to protect users and the platform (for example suspected fraud or abuse).</li>
                </ul>

                <h2>3. Roles and Access to Medical Data</h2>
                <p>
                  The Services are role-based (patient, medic, hospital admin, pharmacy admin). Access to patient medical data
                  is restricted and should only occur within permitted workflows (for example care delivery, authorized sharing,
                  and clinical operations). We maintain audit logs to support investigations and compliance.
                </p>

                <h2>4. Medical Disclaimer</h2>
                <p>
                  MediLink provides tools to facilitate healthcare access and operations. The Services do not replace professional
                  medical advice, diagnosis, or treatment. In an emergency, contact local emergency services immediately.
                </p>

                <h2>5. Payments, Wallet, and Subscriptions</h2>
                <ul>
                  <li>Some features may require payment or an active subscription.</li>
                  <li>Payments are processed through supported payment providers. Wallet balances reflect successful transactions.</li>
                  <li>You may not attempt to reverse-engineer, forge, or manipulate transactions.</li>
                </ul>

                <h2>6. Prescriptions and Pharmacy Purchases</h2>
                <p>
                  Some medicines may require a valid prescription. Pharmacies and providers are responsible for complying with
                  applicable laws and professional requirements. MediLink may display prescription requirements but cannot guarantee
                  availability or fulfillment.
                </p>

                <h2>7. AI Features</h2>
                <p>
                  If you use AI features (for example assistance or search), you understand AI outputs may be incomplete or incorrect.
                  You must not rely on AI as a substitute for professional judgement. We may restrict AI access based on subscription
                  status and security policies.
                </p>

                <h2>8. Acceptable Use</h2>
                <p>You agree not to:</p>
                <ul>
                  <li>Access data you are not authorized to access, including patient records.</li>
                  <li>Attempt to bypass security controls, rate limits, or verification mechanisms.</li>
                  <li>Upload malicious code, or use the Services for fraud, harassment, or illegal activity.</li>
                  <li>Scrape, copy, or misuse platform data at scale without permission.</li>
                </ul>

                <h2>9. Content and Intellectual Property</h2>
                <p>
                  The Services and their content are owned by MediLink or its licensors. You retain rights to content you upload,
                  but you grant us a limited license to host and process it to provide the Services.
                </p>

                <h2>10. Termination</h2>
                <p>
                  You may stop using the Services at any time. We may suspend or terminate access if you violate these Terms or if
                  needed to protect users, facilities, and the platform.
                </p>

                <h2>11. Disclaimers and Limitation of Liability</h2>
                <p>
                  The Services are provided "as is" and "as available" to the fullest extent permitted by law. We do not guarantee
                  uninterrupted availability. To the fullest extent permitted by law, MediLink is not liable for indirect, incidental,
                  special, consequential, or punitive damages.
                </p>

                <h2>12. Changes</h2>
                <p>
                  We may update these Terms from time to time. When we do, we will update the "Last updated" date above.
                </p>

                <h2>13. Contact</h2>
                <p>
                  Questions about these Terms: <a href={`mailto:${effective.contactEmail}`}>{effective.contactEmail}</a>.
                </p>
              </div>
            </div>
          </ScrollAnimate>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Terms;
