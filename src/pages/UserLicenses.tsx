import { useEffect, useState } from "react";
import UserShell from "@/components/UserShell";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BadgeCheck, FileText, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";

type LicenseRequest = {
  id: string;
  organization: string;
  facility_size: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  request_type: string;
  plan_name: string | null;
  modules: Array<{ id: string; name: string; price: number }> | null;
  module_count: number | null;
  estimated_total: number | null;
  status: string;
  payment_status?: string | null;
  payment_ref?: string | null;
  payment_url?: string | null;
  paid_at?: string | null;
  admin_note: string | null;
  created_at: string;
  updated_at: string | null;
};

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
  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState<LicenseRequest | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.get<LicenseRequest | null>("/license-requests/me");
        if (mounted) {
          let normalized = data;
          if (data && typeof (data as any).modules === "string") {
            try {
              normalized = { ...data, modules: JSON.parse((data as any).modules) };
            } catch {
              normalized = { ...data, modules: null };
            }
          }
          setRequest(normalized);
        }
      } catch {
        if (mounted) setError("Unable to load license request status.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const badge = (status: string) => {
    const v = String(status || "").toLowerCase();
    if (v === "approved" || v === "paid") return "bg-accent/15 text-accent";
    if (v === "invoice_sent") return "bg-primary/10 text-primary";
    if (v === "declined") return "bg-destructive/10 text-destructive";
    return "bg-muted text-muted-foreground";
  };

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
          <p className="text-sm font-extrabold text-foreground mb-2">Latest License Request</p>
          <p className="text-xs text-muted-foreground mb-4">
            Our team will verify your organization before issuing a license.
          </p>

          {loading ? (
            <div className="rounded-xl border border-border bg-background p-4 text-xs text-muted-foreground">
              Loading license request status...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
              {error}
            </div>
          ) : request ? (
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-foreground">{request.organization}</p>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${badge(request.status)}`}>
                  {request.status}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Submitted {new Date(request.created_at).toLocaleString("en-KE")}
              </p>
              {request.module_count ? (
                <p className="text-xs text-muted-foreground mt-2">
                  Modules selected: {request.module_count}
                  {request.estimated_total
                    ? ` • Estimated KES ${Number(request.estimated_total).toLocaleString()}`
                    : ""}
                </p>
              ) : null}
              {request.payment_status ? (
                <p className="text-xs text-muted-foreground mt-2">
                  Payment: {request.payment_status}
                  {request.paid_at ? ` • Paid ${new Date(request.paid_at).toLocaleString("en-KE")}` : ""}
                </p>
              ) : null}
              {request.payment_url ? (
                <a
                  href={request.payment_url}
                  className="text-xs text-accent font-semibold mt-2 inline-flex items-center gap-1"
                  target="_blank"
                  rel="noreferrer"
                >
                  Continue payment <ArrowRight size={12} />
                </a>
              ) : null}
              {request.admin_note ? (
                <p className="text-xs text-muted-foreground mt-3">Admin note: {request.admin_note}</p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground">No license requests yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Submit your facility details and preferred license type to get started.
              </p>
            </div>
          )}

          <div className="mt-6 space-y-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground">Request a license</p>
              <p className="text-xs text-muted-foreground mt-1">
                Select modules and submit your facility details from the pricing page.
              </p>
              <Link to="/pricing" className="text-xs text-accent font-semibold mt-2 inline-flex items-center gap-1">
                Go to pricing <ArrowRight size={12} />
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
            <Link to="/pricing">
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
