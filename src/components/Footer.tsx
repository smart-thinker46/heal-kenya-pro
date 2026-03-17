import { Link } from "react-router-dom";
import { Linkedin, Twitter, Mail, Phone, MapPin } from "lucide-react";
import logo from "@/assets/medilink-logo.png";

const Footer = () => {
  return (
    <footer className="hero-gradient text-white">
      <div className="kenya-stripe" />
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src={logo} alt="MediLink" className="h-10 w-10 object-contain" />
              <span className="font-extrabold text-xl">
                MediLink <span className="text-accent">HMIS</span>
              </span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              Kenya's most advanced Hospital Management Information System. Built in Nairobi, trusted across East Africa.
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                <Linkedin size={18} />
              </a>
              <a href="#" className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                <Twitter size={18} />
              </a>
              <a href="mailto:info@medilink.co.ke" className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-4">Product</h4>
            <div className="flex flex-col gap-2">
              <Link to="/features" className="text-white/70 hover:text-accent text-sm transition-colors">Features</Link>
              <Link to="/pricing" className="text-white/70 hover:text-accent text-sm transition-colors">Pricing</Link>
              <a href="#" className="text-white/70 hover:text-accent text-sm transition-colors">Documentation</a>
              <a href="#" className="text-white/70 hover:text-accent text-sm transition-colors">API Reference</a>
              <a href="#" className="text-white/70 hover:text-accent text-sm transition-colors">Release Notes</a>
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
                <span>Westlands, Nairobi, Kenya</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Phone size={16} className="shrink-0" />
                <span>+254 700 000 000</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Mail size={16} className="shrink-0" />
                <span>info@medilink.co.ke</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/50 text-sm">© 2025 MediLink HMIS. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-white/50">
            <a href="#" className="hover:text-white/80 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white/80 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white/80 transition-colors">HIPAA Compliance</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
