import { useEffect, useMemo, useState } from "react";
import UserShell from "@/components/UserShell";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BadgeCheck, ArrowRight, Copy, MessageSquare } from "lucide-react";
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

type HmisLicense = {
  id: string;
  facility_code: string;
  key_suffix: string;
  facility_location: string | null;
  status: string;
  expires_at: string;
  seat_limit: number;
  enabled_module_ids: number[];
  issued_to_org: string | null;
  issued_to_email: string | null;
  admin_note: string | null;
  licenseKey: string | null;
  created_at: string;
  updated_at: string | null;
};

type RequestMessage = {
  id: string;
  sender_role: "user" | "admin";
  message: string;
  created_at: string;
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
  const [requests, setRequests] = useState<LicenseRequest[]>([]);
  const [selectedRequestId, setSelectedRequestId] = useState<string>("");
  const [error, setError] = useState("");
  const [licenses, setLicenses] = useState<HmisLicense[]>([]);
  const [licenseError, setLicenseError] = useState("");
  const [messages, setMessages] = useState<RequestMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageDraft, setMessageDraft] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.get<LicenseRequest[]>("/license-requests/me");
        if (!mounted) return;
        const normalized = (Array.isArray(data) ? data : []).map((r: any) => {
          if (r && typeof r.modules === "string") {
            try {
              return { ...r, modules: JSON.parse(r.modules) };
            } catch {
              return { ...r, modules: null };
            }
          }
          return r;
        });
        setRequests(normalized);
        if (normalized.length && !selectedRequestId) setSelectedRequestId(normalized[0].id);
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

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLicenseError("");
      try {
        const data = await api.get<HmisLicense[]>("/hmis/licenses/me");
        if (!mounted) return;
        setLicenses(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (!mounted) return;
        setLicenseError(e?.message || "Unable to load HMIS licenses.");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const selectedRequest = useMemo(() => {
    return requests.find((r) => r.id === selectedRequestId) || null;
  }, [requests, selectedRequestId]);

  const formatKeyForDisplay = (value: string) =>
    String(value || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1-")
      .replace(/-$/, "");

  const loadMessages = async () => {
    if (!selectedRequestId) return;
    setMessagesLoading(true);
    try {
      const data = await api.get<RequestMessage[]>(`/license-requests/${selectedRequestId}/messages`);
      setMessages(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || "Unable to load messages.");
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    setMessages([]);
    setMessageDraft("");
    if (!selectedRequestId) return;
    loadMessages();
  }, [selectedRequestId]);

  const sendMessage = async () => {
    if (!selectedRequestId) return;
    const text = messageDraft.trim();
    if (!text) return;
    setSendingMessage(true);
    try {
      await api.post(`/license-requests/${selectedRequestId}/messages`, { message: text });
      setMessageDraft("");
      await loadMessages();
    } catch (e: any) {
      setError(e?.message || "Unable to send message.");
    } finally {
      setSendingMessage(false);
    }
  };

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
          <p className="text-sm font-extrabold text-foreground mb-2">Your License Requests</p>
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
          ) : requests.length ? (
            <>
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {requests.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={[
                      "px-3 py-2 rounded-xl text-xs font-bold border",
                      r.id === selectedRequestId
                        ? "bg-primary/10 border-primary/20 text-primary"
                        : "bg-background border-border text-foreground/70 hover:bg-muted/40",
                    ].join(" ")}
                    onClick={() => setSelectedRequestId(r.id)}
                  >
                    {r.organization}
                  </button>
                ))}
              </div>

              {selectedRequest ? (
                <div className="rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-foreground">{selectedRequest.organization}</p>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${badge(selectedRequest.status)}`}>
                      {selectedRequest.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Submitted {new Date(selectedRequest.created_at).toLocaleString("en-KE")}
                  </p>
                  {selectedRequest.module_count ? (
                    <p className="text-xs text-muted-foreground mt-2">
                      Modules selected: {selectedRequest.module_count}
                      {selectedRequest.estimated_total
                        ? ` • Estimated KES ${Number(selectedRequest.estimated_total).toLocaleString()}`
                        : ""}
                    </p>
                  ) : null}
                  {selectedRequest.payment_status ? (
                    <p className="text-xs text-muted-foreground mt-2">
                      Payment: {selectedRequest.payment_status}
                      {selectedRequest.paid_at ? ` • Paid ${new Date(selectedRequest.paid_at).toLocaleString("en-KE")}` : ""}
                    </p>
                  ) : null}
                  {selectedRequest.payment_url ? (
                    <a
                      href={selectedRequest.payment_url}
                      className="text-xs text-accent font-semibold mt-2 inline-flex items-center gap-1"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Continue payment <ArrowRight size={12} />
                    </a>
                  ) : null}
                  {selectedRequest.admin_note ? (
                    <p className="text-xs text-muted-foreground mt-3">Admin note: {selectedRequest.admin_note}</p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-4 rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <p className="text-sm font-semibold text-foreground inline-flex items-center gap-2">
                    <MessageSquare size={16} /> Messages
                  </p>
                  <button
                    type="button"
                    className="text-xs font-semibold text-primary hover:underline"
                    onClick={loadMessages}
                    disabled={messagesLoading}
                  >
                    Refresh
                  </button>
                </div>

                {messagesLoading ? (
                  <p className="text-xs text-muted-foreground">Loading messages…</p>
                ) : messages.length ? (
                  <div className="space-y-2 max-h-52 overflow-auto pr-1">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={[
                          "rounded-lg border px-3 py-2 text-xs",
                          m.sender_role === "admin"
                            ? "border-primary/20 bg-primary/5"
                            : "border-border bg-muted/20",
                        ].join(" ")}
                      >
                        <p className="font-bold">
                          {m.sender_role === "admin" ? "Admin" : "You"}{" "}
                          <span className="font-normal text-muted-foreground">
                            • {new Date(m.created_at).toLocaleString("en-KE")}
                          </span>
                        </p>
                        <p className="mt-1 whitespace-pre-wrap">{m.message}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No messages yet.</p>
                )}

                <div className="mt-3 flex items-center gap-2">
                  <input
                    value={messageDraft}
                    onChange={(e) => setMessageDraft(e.target.value)}
                    className="flex-1 bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Write a message to admin…"
                  />
                  <Button variant="cta" size="sm" onClick={sendMessage} disabled={sendingMessage || !messageDraft.trim()}>
                    Send
                  </Button>
                </div>
              </div>
            </>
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
              <p className="text-sm font-semibold text-foreground">Your HMIS License Keys</p>
              <p className="text-xs text-muted-foreground mt-1">
                When your license is issued, the key will appear here.
              </p>
              {licenseError ? (
                <p className="text-xs text-destructive mt-2">{licenseError}</p>
              ) : licenses.length ? (
                <div className="mt-3 space-y-3">
                  {licenses.map((l) => (
                    <div key={l.id} className="rounded-xl border border-border bg-muted/20 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-foreground">
                            {l.issued_to_org || "Facility"} • {l.facility_code}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Status: {l.status} • Expires {new Date(l.expires_at).toLocaleDateString("en-KE")}
                            {l.facility_location ? ` • ${l.facility_location}` : ""}
                          </p>
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${badge(l.status)}`}>
                          {l.status}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <div className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-xs font-mono">
                          {l.licenseKey ? formatKeyForDisplay(l.licenseKey) : "Key not available yet."}
                        </div>
	                      <Button
	                        variant="cta-outline"
	                        size="sm"
	                        disabled={!l.licenseKey}
	                        onClick={async () => {
	                          const value = l.licenseKey || "";
	                          if (!value) return;
	                          try {
	                            if (navigator?.clipboard?.writeText) {
	                              await navigator.clipboard.writeText(value);
	                              return;
	                            }
	                          } catch {
	                            // fall back below
	                          }
	                          try {
	                            const el = document.createElement("textarea");
	                            el.value = value;
	                            el.setAttribute("readonly", "true");
	                            el.style.position = "fixed";
	                            el.style.left = "-9999px";
	                            el.style.top = "0";
	                            document.body.appendChild(el);
	                            el.focus();
	                            el.select();
	                            const ok = document.execCommand("copy");
	                            document.body.removeChild(el);
	                            if (ok) return;
	                          } catch {
	                            // final fall back below
	                          }
	                          window.prompt("Copy license key:", value);
	                        }}
	                      >
	                        <Copy size={14} /> Copy
	                      </Button>
                      </div>
                      {l.admin_note ? (
                        <p className="text-xs text-muted-foreground mt-2">Note: {l.admin_note}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground mt-2">No HMIS licenses issued to your account yet.</p>
              )}
            </div>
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
