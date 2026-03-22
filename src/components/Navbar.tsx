import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/medilink-logo.png";
import { SITE, LINKS } from "@/content/site";
import { getSession, onAuthChange } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import AnimatedTagline from "@/components/AnimatedTagline";

const navLinks = [
  { label: "Products", path: LINKS.products },
  { label: "HMIS Modules", path: LINKS.hmisModules },
  { label: "Pricing", path: LINKS.pricing },
  { label: "About", path: "/about" },
  { label: "Blog", path: "/blog" },
  { label: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(() => {
    // Persist theme across reloads.
    const stored = typeof window !== "undefined" ? window.localStorage.getItem("theme") : null;
    if (stored === "dark") return true;
    if (stored === "light") return false;
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
  });
  const [sessionUser, setSessionUser] = useState(() => getSession()?.user || null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      window.localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  useEffect(() => {
    setSessionUser(getSession()?.user || null);
    const off = onAuthChange(() => {
      setSessionUser(getSession()?.user || null);
    });
    return () => off();
  }, []);

  const authLink = useMemo(() => {
    if (!sessionUser) return { label: "Sign In", to: "/auth" };
    const admin = isAdminUser(sessionUser);
    return { label: "Dashboard", to: admin ? "/admin/overview" : "/dashboard" };
  }, [sessionUser]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div className="kenya-stripe" />
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? "navbar-solid/95 backdrop-blur-xl shadow-md"
            : "bg-card"
        }`}
      >
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <img src={logo} alt={SITE.name} className="h-9 w-9 object-contain" />
              <span className={`font-extrabold text-lg leading-none ${scrolled ? "text-white" : "text-foreground"}`}>
                {SITE.shortName}{" "}
                <span className="text-accent">Kenya</span>
                <span className={`block text-[11px] tracking-wide ${scrolled ? "text-white/70" : "text-foreground/60"}`}>
                  <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
                </span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-7">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-medium transition-colors hover:text-accent ${
                    location.pathname === link.path
                      ? "text-accent"
                      : scrolled
                        ? "text-white/85"
                        : "text-foreground/80"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-2">
              <button
                onClick={() => setDark(!dark)}
                className={`p-2 rounded-md transition-colors ${
                  scrolled ? "hover:bg-white/10 text-white" : "hover:bg-muted text-foreground"
                }`}
              >
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <Link to={LINKS.app}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={scrolled ? "text-white hover:bg-white/10" : ""}
                >
                  Get the App
                </Button>
              </Link>
              <Link to={authLink.to}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={scrolled ? "text-white hover:bg-white/10" : ""}
                >
                  {authLink.label}
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="cta" size="sm">
                  Request Demo
                </Button>
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`lg:hidden p-2 ${scrolled ? "text-white" : "text-foreground"}`}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
      <div className="kenya-stripe" />

      {/* Mobile menu */}
      {isOpen && (
        <div className="lg:hidden bg-background/95 backdrop-blur-xl border-b border-border">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium py-2 ${
                  location.pathname === link.path ? "text-accent" : "text-foreground/80"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-3 pt-3 border-t border-border">
              <button onClick={() => setDark(!dark)} className="p-2 rounded-md hover:bg-muted">
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <Link to={LINKS.app}>
                <Button variant="ghost" size="sm">Get the App</Button>
              </Link>
              <Link to={authLink.to}>
                <Button variant="ghost" size="sm">{authLink.label}</Button>
              </Link>
              <Link to="/contact">
                <Button variant="cta" size="sm">Request Demo</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
