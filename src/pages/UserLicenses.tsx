import UserShell from "@/components/UserShell";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BadgeCheck, FileText, ArrowRight } from "lucide-react";

const licenseOptions = [
  {
    title: "Facility License",
    desc: "For hospitals, clinics, and pharmacies using MediLink HMIS.",
  },
  {
    title: "Partner License",
    desc: "For integrators and partners building on MediLink APIs.",
  },
  {
    title: "Training License",
    desc: "For training institutes and onboarding programs.",
  },
];

export default function UserLicenses() {
  return (
    <UserShell title="Get License" subtitle="Request or manage MediLink licensing.">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-xl bg-primary/10">
              <BadgeCheck size={16} className="text-primary" />
            </div>
            <p className="text-sm font-extrabold text-foreground">License Options</p>
          </div>
          <div className="space-y-3">
            {licenseOptions.map((l) => (
              <div key={l.title} className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm font-semibold text-foreground">{l.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{l.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <p className="text-sm font-extrabold text-foreground mb-2">Next Steps</p>
          <p className="text-xs text-muted-foreground mb-4">
            Our team will verify your organization before issuing a license.
          </p>
          <div className="space-y-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground">Request a license</p>
              <p className="text-xs text-muted-foreground mt-1">
                Submit your facility details and preferred license type.
              </p>
              <Link to="/contact" className="text-xs text-accent font-semibold mt-2 inline-flex items-center gap-1">
                Contact licensing team <ArrowRight size={12} />
              </Link>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground">View licensing terms</p>
              <p className="text-xs text-muted-foreground mt-1">
                Review compliance, data sharing, and support coverage.
              </p>
              <Link to="/terms" className="text-xs text-accent font-semibold mt-2 inline-flex items-center gap-1">
                Open terms <ArrowRight size={12} />
              </Link>
            </div>
          </div>
          <div className="mt-6">
            <Link to="/contact">
              <Button variant="cta" size="sm">
                Request License
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </UserShell>
  );
}
