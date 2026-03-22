import UserShell from "@/components/UserShell";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { LifeBuoy, Mail, Phone, MessageCircle } from "lucide-react";
import { useMarketingSettings } from "@/context/MarketingSettingsContext";

export default function UserSupport() {
  const { effective } = useMarketingSettings();

  return (
    <UserShell title="Support" subtitle="Get help from the MediLink team.">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-xl bg-primary/10">
              <LifeBuoy size={16} className="text-primary" />
            </div>
            <p className="text-sm font-extrabold text-foreground">Support Channels</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Mail size={14} className="text-primary" /> Email Support
              </p>
              <p className="text-xs text-muted-foreground mt-1">{effective.contactEmail}</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Phone size={14} className="text-primary" /> Phone Support
              </p>
              <p className="text-xs text-muted-foreground mt-1">{effective.contactPhone}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/contact">
              <Button variant="cta" size="sm">Contact Support</Button>
            </Link>
            <Link to="/developers">
              <Button variant="outline" size="sm">Developer Help</Button>
            </Link>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <p className="text-sm font-extrabold text-foreground mb-2">FAQ</p>
          <ul className="text-xs text-muted-foreground space-y-2">
            <li>How do I request an HMIS demo?</li>
            <li>How long does developer verification take?</li>
            <li>Can I add more users to my facility?</li>
            <li>Where can I update my profile?</li>
          </ul>
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <MessageCircle size={14} className="text-accent" /> We respond within 24 hours.
          </div>
        </div>
      </div>
    </UserShell>
  );
}
