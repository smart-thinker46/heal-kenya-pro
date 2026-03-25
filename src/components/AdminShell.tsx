import { ReactNode, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearSession } from "@/lib/auth";
import { SITE } from "@/content/site";
import logo from "@/assets/medilink-logo.png";
import {
  LayoutDashboard,
  Settings,
  FileText,
  Users,
  Mail,
  Bell,
  Megaphone,
  HelpCircle,
  BarChart3,
  Inbox,
  Code2,
  LogOut,
  Menu,
} from "lucide-react";

type AdminShellProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
};

type NavItem = { label: string; to: string; icon: any; exact?: boolean };

const navAdmin: NavItem[] = [
  { label: "Overview", to: "/admin/overview", icon: LayoutDashboard, exact: true },
  { label: "Users", to: "/admin/users", icon: Users },
  { label: "Requests", to: "/admin/requests", icon: Inbox },
  { label: "Modules & Pricing", to: "/admin/pricing", icon: Code2 },
  { label: "Announcements", to: "/admin/announcements", icon: Megaphone },
  { label: "Notifications", to: "/admin/notifications", icon: Bell },
  { label: "Q&A (FAQ)", to: "/admin/faqs", icon: HelpCircle },
  { label: "Emails", to: "/admin/emails", icon: Mail },
  { label: "Analytics", to: "/admin/analytics", icon: BarChart3 },
  { label: "Blog Posts", to: "/admin/blog", icon: FileText },
  { label: "Website Settings", to: "/admin/settings", icon: Settings },
];

export default function AdminShell({ title, subtitle, actions, children }: AdminShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = useMemo(() => {
    const path = location.pathname;
    return (item: NavItem) => {
      if (item.exact) return path === item.to;
      return path === item.to || path.startsWith(`${item.to}/`) || (item.to !== "/" && path.startsWith(item.to));
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    clearSession();
    navigate("/auth");
  };

  const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => (
    <aside className="h-full w-72 shrink-0 bg-[hsl(215,67%,10%)] text-white border-r border-white/10">
      <div className="px-5 py-5">
        <div className="flex items-center gap-2">
          <img src={logo} alt={SITE.name} className="h-9 w-9 object-contain" />
          <div className="min-w-0">
            <p className="font-extrabold leading-tight truncate">
              {SITE.shortName} <span className="text-accent">Kenya</span>
            </p>
            <p className="text-[11px] text-white/60">Admin Dashboard</p>
          </div>
        </div>
      </div>

      <div className="kenya-stripe" />

      <nav className="px-3 py-5 space-y-6">
        <div>
          <p className="px-3 text-[11px] uppercase tracking-wider text-white/50 mb-2">Admin</p>
          <div className="space-y-1">
            {navAdmin.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={`${item.to}:${item.label}`}
                  to={item.to}
                  onClick={onNavigate}
                  className={[
                    "flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors",
                    active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/8 hover:text-white",
                  ].join(" ")}
                >
                  <Icon size={16} className={active ? "text-accent" : "text-white/60"} />
                  <span className="font-semibold">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="px-3">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/12 transition-colors text-sm font-semibold"
          >
            <LogOut size={16} className="text-white/70" />
            Sign Out
          </button>
        </div>
      </nav>
    </aside>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar (drawer) */}
      {mobileOpen ? (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-[85vw] max-w-sm shadow-2xl">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-40 bg-card/90 backdrop-blur border-b border-border">
          <div className="kenya-stripe" />
          <div className="px-4 lg:px-8 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                className="lg:hidden p-2 rounded-xl hover:bg-muted transition-colors"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin menu"
              >
                <Menu size={18} />
              </button>

              <div className="min-w-0">
                <h1 className="text-lg font-extrabold text-foreground truncate">{title}</h1>
                {subtitle ? <p className="text-xs text-muted-foreground truncate">{subtitle}</p> : null}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {actions}
            </div>
          </div>
        </header>

        <main className="section-light min-h-[calc(100vh-64px)] px-4 lg:px-8 py-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
