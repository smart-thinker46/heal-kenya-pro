import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { getSession, setSession } from "@/lib/auth";
import { Loader2, Mail, Lock, User, Phone, Briefcase } from "lucide-react";
import { KenyaStripe } from "@/components/KenyaFlag";
import { isAdminUser } from "@/utils/admin";
import SEO from "@/components/SEO";
import AnimatedTagline from "@/components/AnimatedTagline";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [occupation, setOccupation] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const session = getSession();
    if (!session?.user) return;
    navigate(isAdminUser(session.user) ? "/admin/overview" : "/");
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (isLogin) {
      try {
        const data = await api.post<{ token: string; user: any }>("/auth/login", { email, password });
        setSession({ token: data.token, user: data.user });
        navigate(isAdminUser(data.user) ? "/admin/overview" : "/");
      } catch (e: any) {
        setError(e?.message || "Login failed");
      }
    } else {
      const fn = firstName.trim();
      const ln = lastName.trim();
      const ph = phone.trim();
      const occ = occupation.trim();
      if (!fn || !ln || !ph || !occ) {
        setError("Please fill in all required fields.");
        setLoading(false);
        return;
      }

      try {
        const data = await api.post<{ token: string; user: any }>("/auth/register", {
          email,
          password,
          first_name: fn,
          last_name: ln,
          phone: ph,
          occupation: occ,
        });
        setSession({ token: data.token, user: data.user });
        navigate(isAdminUser(data.user) ? "/admin/overview" : "/");
      } catch (e: any) {
        setError(e?.message || "Registration failed");
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen">
      <SEO title="Sign In" description="Sign in or create a MediLink Kenya account." noindex />
      <Navbar />

      <section className="hero-gradient pt-28 pb-12">
        <div className="container mx-auto px-4 relative z-10">
          <h1 className="text-3xl lg:text-4xl font-extrabold text-white mb-2">
            {isLogin ? "Sign In" : "Create Account"}
          </h1>
          <p className="text-white/70 font-semibold mb-2">
            <AnimatedTagline>Connected care for Kenya</AnimatedTagline>
          </p>
          <p className="text-white/55">Sign in to your MediLink account to continue.</p>
        </div>
      </section>

      <KenyaStripe />

      <section className="section-light py-20">
        <div className="container mx-auto px-4 max-w-md">
          <div className="bg-card rounded-2xl border border-border p-8 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-card-foreground mb-1.5 block">First Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="John"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-card-foreground mb-1.5 block">Last Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="Doe"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              {!isLogin && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-card-foreground mb-1.5 block">Phone Number</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="+2547XXXXXXXX"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-card-foreground mb-1.5 block">Occupation</label>
                    <div className="relative">
                      <Briefcase size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="Nurse, Doctor, Admin, Patient..."
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="********"
                    minLength={6}
                  />
                </div>
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
              {message && <p className="text-accent text-sm">{message}</p>}
              <Button type="submit" variant="cta" size="lg" className="w-full" disabled={loading}>
                {loading && <Loader2 size={16} className="animate-spin" />}
                {isLogin ? "Sign In" : "Sign Up"}
              </Button>
              <p className="text-xs text-muted-foreground leading-relaxed">
                By continuing, you agree to our{" "}
                <Link to="/privacy" className="text-accent font-medium hover:underline">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link to="/terms" className="text-accent font-medium hover:underline">
                  Terms &amp; Conditions
                </Link>
                .
              </p>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-6">
              {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
              <button
                onClick={() => { setIsLogin(!isLogin); setError(""); setMessage(""); }}
                className="text-accent font-medium hover:underline"
              >
                {isLogin ? "Sign Up" : "Sign In"}
              </button>
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Auth;
