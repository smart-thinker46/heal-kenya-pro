import { Link } from "react-router-dom";
import { Linkedin, Twitter, Mail, Phone, MapPin, Instagram, Facebook, Youtube, Globe } from "lucide-react";
import logo from "@/assets/medilink-logo.png";
import { LINKS, SITE } from "@/content/site";
import { useMarketingSettings } from "@/context/MarketingSettingsContext";
import AnimatedTagline from "@/components/AnimatedTagline";

const Footer = () => {
  const { effective } = useMarketingSettings();
  const socialLinks = (effective.socialLinks || []).filter((s) => s.url && s.url !== "#");

  const iconFor = (platform: string) => {
    switch ((platform || "").toLowerCase()) {
      case "linkedin":
        return Linkedin;
      case "twitter":
        return Twitter;
      case "instagram":
        return Instagram;
      case "facebook":
        return Facebook;
      case "youtube":
        return Youtube;
      default:
        return Globe;
    }
  };

  return (
    <footer className="hero-gradient text-white">
      <div className="kenya-stripe" />
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src={logo} alt={SITE.name} className="h-10 w-10 object-contain" />
              <span className="font-extrabold text-xl">
                {SITE.shortName} <span className="text-accent">Kenya</span>
              </span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-2">
              <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
            </p>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              One organization, two products: the MediLink App for connected care, and MediLink HMIS for hospital operations.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((s) => {
                const Icon = iconFor(s.platform);
                return (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                    aria-label={s.label}
                    title={s.label}
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
              <a href={`mailto:${effective.contactEmail}`} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors" aria-label="Email">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-4">Products</h4>
            <div className="flex flex-col gap-2">
              <Link to={LINKS.products} className="text-white/70 hover:text-accent text-sm transition-colors">Overview</Link>
              <Link to={LINKS.app} className="text-white/70 hover:text-accent text-sm transition-colors">MediLink App</Link>
              <Link to={LINKS.hmis} className="text-white/70 hover:text-accent text-sm transition-colors">MediLink HMIS</Link>
              <Link to={LINKS.hmisModules} className="text-white/70 hover:text-accent text-sm transition-colors">HMIS Modules</Link>
              <Link to={LINKS.pricing} className="text-white/70 hover:text-accent text-sm transition-colors">Pricing</Link>
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-4">Company</h4>
            <div className="flex flex-col gap-2">
              <Link to="/about" className="text-white/70 hover:text-accent text-sm transition-colors">About Us</Link>
              <a href="#" className="text-white/70 hover:text-accent text-sm transition-colors">Careers</a>
              <Link to="/blog" className="text-white/70 hover:text-accent text-sm transition-colors">Blog</Link>
              <a href="#" className="text-white/70 hover:text-accent text-sm transition-colors">Partners</a>
              <Link to="/contact" className="text-white/70 hover:text-accent text-sm transition-colors">Contact</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-4">Get in Touch</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-2 text-sm text-white/70">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                <span>{effective.contactAddressLines.join(", ")}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Phone size={16} className="shrink-0" />
                <span>{effective.contactPhone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Mail size={16} className="shrink-0" />
                <span>{effective.contactEmail}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-white font-semibold">Compliance</p>
            <p className="text-white/70 text-sm">
              Review our policies for how we handle data and platform usage.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <Link to="/developers" className="text-white/80 hover:text-accent transition-colors font-medium">
              Developers Portal
            </Link>
            <Link to="/privacy" className="text-white/80 hover:text-accent transition-colors font-medium">
              View Privacy Policy
            </Link>
            <Link to="/terms" className="text-white/80 hover:text-accent transition-colors font-medium">
              View Terms &amp; Conditions
            </Link>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/50 text-sm">(c) {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-white/50">
            <Link to="/privacy" className="hover:text-white/80 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white/80 transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
