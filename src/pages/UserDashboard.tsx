import UserShell from "@/components/UserShell";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Bell, Code2, BadgeCheck, Megaphone, User, ArrowRight, FileText, LifeBuoy } from "lucide-react";

const quickLinks = [
  { label: "Notifications", to: "/dashboard/notifications", icon: Bell },
  { label: "Announcements", to: "/dashboard/announcements", icon: Megaphone },
  { label: "Developers Portal", to: "/dashboard/developers", icon: Code2 },
  { label: "Get License", to: "/dashboard/licenses", icon: BadgeCheck },
  { label: "Profile Settings", to: "/dashboard/profile", icon: User },
  { label: "Support", to: "/dashboard/support", icon: LifeBuoy },
];

const resources = [
  { title: "MediLink App Guide", desc: "User guides and onboarding docs.", action: "Open Guide", to: "/products" },
  { title: "HMIS Demo Request", desc: "Schedule a demo with our team.", action: "Request Demo", to: "/contact" },
  { title: "Security & Compliance", desc: "Learn how we protect your data.", action: "View Policy", to: "/privacy" },
];

export default function UserDashboard() {
  return (
    <UserShell
      title="User Dashboard"
      subtitle="Manage your account, requests, and platform updates."
      actions={
        <Link to="/developers">
          <Button variant="cta-outline" size="sm">
            Developers Portal
          </Button>
        </Link>
      }
    >
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Your Workspace</p>
                <h2 className="text-2xl font-extrabold text-foreground mt-2">Welcome back</h2>
                <p className="text-sm text-muted-foreground mt-2 max-w-xl">
                  Track updates, developer requests, and licensing from one place.
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-primary/10">
                <FileText size={18} className="text-primary" />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/dashboard/notifications">
                <Button variant="cta" size="sm">View Notifications</Button>
              </Link>
              <Link to="/dashboard/profile">
                <Button variant="outline" size="sm">Update Profile</Button>
              </Link>
              <Link to="/developers">
                <Button variant="outline" size="sm">Request API Access</Button>
              </Link>
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <p className="text-sm font-extrabold text-foreground mb-1">Quick Links</p>
            <p className="text-xs text-muted-foreground mb-5">Shortcuts to the most used areas.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link key={link.to} to={link.to} className="group">
                    <div className="rounded-xl border border-border bg-background p-4 flex items-center justify-between gap-3 hover:border-primary/40 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10">
                          <Icon size={16} className="text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{link.label}</p>
                          <p className="text-xs text-muted-foreground">Open</p>
                        </div>
                      </div>
                      <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <p className="text-sm font-extrabold text-foreground mb-2">Recent Updates</p>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>New developer access approvals are reviewed within 48 hours.</li>
              <li>HMIS onboarding toolkit updated for 2026 facilities.</li>
              <li>Mobile app performance enhancements deployed.</li>
            </ul>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <p className="text-sm font-extrabold text-foreground mb-2">Resources</p>
            <div className="space-y-3">
              {resources.map((r) => (
                <div key={r.title} className="rounded-xl border border-border bg-background p-4">
                  <p className="text-sm font-semibold text-foreground">{r.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{r.desc}</p>
                  <Link to={r.to} className="text-xs text-accent font-semibold mt-2 inline-flex items-center gap-1">
                    {r.action} <ArrowRight size={12} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </UserShell>
  );
}
