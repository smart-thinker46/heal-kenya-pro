import { useEffect, useMemo, useState } from "react";
import UserShell from "@/components/UserShell";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { Link } from "react-router-dom";
import { Code2, ShieldCheck, Clock, Loader2 } from "lucide-react";

type DeveloperRequest = {
  id: string;
  status: "new" | "reviewing" | "approved" | "declined";
  created_at: string;
  approved_at?: string | null;
  approval_note?: string | null;
  key_status: "not_issued" | "issued" | "revoked";
  key_ref?: string | null;
  key_issued_at?: string | null;
};

const steps = [
  { title: "Submit request", desc: "Provide your organization details and use case." },
  { title: "Verification", desc: "Admin approves eligible health organizations." },
  { title: "API access", desc: "Receive credentials and integration guidance." },
];

export default function UserDevelopers() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [request, setRequest] = useState<DeveloperRequest | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const data = await api.get<DeveloperRequest | null>("/developer-requests/me");
        setRequest(data);
      } catch (e: any) {
        setErr("Unable to load developer request status.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const statusLabel = useMemo(() => {
    const map: Record<string, string> = {
      new: "Submitted",
      reviewing: "Under review",
      approved: "Approved",
      declined: "Declined",
    };
    return request ? map[request.status] || request.status : "";
  }, [request]);

  const keyLabel = useMemo(() => {
    const map: Record<string, string> = {
      not_issued: "Keys not issued",
      issued: "Keys issued",
      revoked: "Keys revoked",
    };
    return request ? map[request.key_status] || request.key_status : "";
  }, [request]);

  const formatDate = useMemo(() => {
    return (value?: string | null) => {
      if (!value) return "";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return "";
      return new Intl.DateTimeFormat("en-KE", {
        dateStyle: "medium",
      }).format(date);
    };
  }, []);

  const lastUpdate = request?.approved_at || request?.key_issued_at || request?.created_at || null;

  return (
    <UserShell title="Developers Portal" subtitle="Request API access and track your integration.">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-primary/10">
              <Code2 size={16} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-foreground">API Access</p>
              <p className="text-xs text-muted-foreground">
                API keys are issued after organization verification.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {steps.map((s) => (
              <div key={s.title} className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm font-semibold text-foreground">{s.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/developers">
              <Button variant="cta" size="sm">Open Developers Portal</Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="sm">Talk to Support</Button>
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <p className="text-sm font-extrabold text-foreground mb-2">Request Status</p>
            {loading ? (
              <div className="flex items-center justify-center py-10 text-muted-foreground text-sm">
                <Loader2 size={16} className="animate-spin mr-2" />
                Loading request status...
              </div>
            ) : (
              <>
                {err ? <p className="text-destructive text-sm mb-4">{err}</p> : null}
                {request ? (
                  <div className="rounded-xl border border-border bg-background p-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                      <Clock size={12} /> Last update: {formatDate(lastUpdate)}
                    </div>
                    <p className="text-sm font-semibold text-foreground">{statusLabel}</p>
                    <p className="text-xs text-muted-foreground mt-1">{keyLabel}</p>
                    {request.approval_note ? (
                      <p className="text-xs text-muted-foreground mt-2">{request.approval_note}</p>
                    ) : null}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">
                    Submit your request to start verification.
                  </div>
                )}
              </>
            )}
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <p className="text-sm font-extrabold text-foreground mb-2">Security</p>
            <p className="text-xs text-muted-foreground mb-3">
              API access is limited to verified health organizations.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck size={14} className="text-accent" />
              Compliance-first onboarding.
            </div>
          </div>
        </div>
      </div>
    </UserShell>
  );
}
