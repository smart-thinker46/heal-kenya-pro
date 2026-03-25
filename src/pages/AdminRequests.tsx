import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, Search, XCircle, Clock, MessageSquare, Code2, BadgeCheck } from "lucide-react";

type DemoRequest = {
  id: string;
  name: string;
  hospital: string;
  email: string;
  phone: string | null;
  message: string | null;
  status: string;
  created_at: string;
  updated_at: string | null;
  admin_note: string | null;
};

type DeveloperRequest = {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: string | null;
  use_case: string | null;
  integration_type: string | null;
  expected_volume: string | null;
  timeline: string | null;
  status: string;
  created_at: string;
  approved_at: string | null;
  approved_by: string | null;
  approval_note: string | null;
  key_status: string;
  key_ref: string | null;
  key_issued_at: string | null;
};

type LicenseRequest = {
  id: string;
  user_id?: string | null;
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

export default function AdminRequests() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "pending" | "approved" | "declined">("pending");
  const [items, setItems] = useState<DemoRequest[]>([]);
  const [devStatus, setDevStatus] = useState<"all" | "new" | "reviewing" | "approved" | "declined">("new");
  const [devItems, setDevItems] = useState<DeveloperRequest[]>([]);
  const [licenseStatus, setLicenseStatus] = useState<
    "all" | "submitted" | "reviewing" | "approved" | "declined" | "invoice_sent" | "paid"
  >("submitted");
  const [licenseItems, setLicenseItems] = useState<LicenseRequest[]>([]);
  const [adminUserId, setAdminUserId] = useState<string | null>(null);

  useEffect(() => {
    const session = getSession();
    if (!session?.user) {
      navigate("/auth");
      return;
    }
    if (!isAdminUser(session.user)) {
      navigate("/");
      return;
    }
    setAdminUserId(session.user.id);
    setReady(true);
  }, [navigate]);

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const [demo, dev, licenses] = await Promise.all([
        api.get<DemoRequest[]>(`/admin/demo-requests?status=${status}`),
        api.get<DeveloperRequest[]>(`/admin/developer-requests?status=${devStatus}`),
        api.get<LicenseRequest[]>(`/admin/license-requests?status=${licenseStatus}`),
      ]);
      setItems(demo || []);
      setDevItems(dev || []);
      setLicenseItems(licenses || []);
    } catch {
      setError("Unable to load requests right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    fetchRequests();
  }, [ready, status, devStatus, licenseStatus]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((r) => {
      return (
        r.email.toLowerCase().includes(s) ||
        r.name.toLowerCase().includes(s) ||
        r.hospital.toLowerCase().includes(s) ||
        String(r.phone || "").toLowerCase().includes(s) ||
        String(r.message || "").toLowerCase().includes(s)
      );
    });
  }, [items, q]);

  const filteredDev = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return devItems;
    return devItems.filter((r) => {
      return (
        r.email.toLowerCase().includes(s) ||
        r.name.toLowerCase().includes(s) ||
        r.organization.toLowerCase().includes(s) ||
        String(r.role || "").toLowerCase().includes(s) ||
        String(r.use_case || "").toLowerCase().includes(s) ||
        String(r.integration_type || "").toLowerCase().includes(s)
      );
    });
  }, [devItems, q]);

  const filteredLicenses = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return licenseItems;
    return licenseItems.filter((r) => {
      return (
        r.organization.toLowerCase().includes(s) ||
        String(r.contact_name || "").toLowerCase().includes(s) ||
        String(r.contact_email || "").toLowerCase().includes(s) ||
        String(r.contact_phone || "").toLowerCase().includes(s) ||
        String(r.facility_size || "").toLowerCase().includes(s)
      );
    });
  }, [licenseItems, q]);

  const setRequestStatus = async (id: string, next: "approved" | "declined" | "pending") => {
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/demo-requests/${id}`, { status: next });
      fetchRequests();
    } catch {
      setError("Unable to update request.");
    } finally {
      setSaving(false);
    }
  };

  const setDevStatusValue = async (id: string, next: "new" | "reviewing" | "approved" | "declined") => {
    setSaving(true);
    setError(null);
    try {
      const payload: Record<string, any> = { status: next };
      if (next === "approved") {
        payload.approved_at = new Date().toISOString();
        payload.approved_by = adminUserId;
      }
      if (next === "declined") {
        payload.approved_at = null;
        payload.approved_by = null;
        payload.key_status = "not_issued";
        payload.key_ref = null;
        payload.key_issued_at = null;
      }
      await api.patch(`/admin/developer-requests/${id}`, payload);
      fetchRequests();
    } catch {
      setError("Unable to update developer request.");
    } finally {
      setSaving(false);
    }
  };

  const addApprovalNote = async (req: DeveloperRequest) => {
    const note = prompt("Approval note (optional):", req.approval_note || "") ?? null;
    if (note === null) return;
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/developer-requests/${req.id}`, { approval_note: note.trim() || null });
      fetchRequests();
    } catch {
      setError("Unable to save approval note.");
    } finally {
      setSaving(false);
    }
  };

  const issueKey = async (req: DeveloperRequest) => {
    const ref = prompt("API key reference or label (optional):", req.key_ref || "") ?? null;
    if (ref === null) return;
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/developer-requests/${req.id}`, {
        key_status: "issued",
        key_ref: ref.trim() || null,
        key_issued_at: new Date().toISOString(),
      });
      fetchRequests();
    } catch {
      setError("Unable to mark API key as issued.");
    } finally {
      setSaving(false);
    }
  };

  const revokeKey = async (req: DeveloperRequest) => {
    if (!confirm("Revoke API key for this request?")) return;
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/developer-requests/${req.id}`, { key_status: "revoked" });
      fetchRequests();
    } catch {
      setError("Unable to revoke API key.");
    } finally {
      setSaving(false);
    }
  };

  const addNote = async (req: DemoRequest) => {
    const note = prompt("Admin note (optional):", req.admin_note || "") ?? null;
    if (note === null) return;
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/demo-requests/${req.id}`, { admin_note: note.trim() || null });
      fetchRequests();
    } catch {
      setError("Unable to save note.");
    } finally {
      setSaving(false);
    }
  };

  const badge = (s: string) => {
    const v = String(s || "").toLowerCase();
    if (v === "approved") return "bg-accent/15 text-accent";
    if (v === "declined") return "bg-destructive/10 text-destructive";
    return "bg-muted text-muted-foreground";
  };

  const devBadge = (s: string) => {
    const v = String(s || "").toLowerCase();
    if (v === "approved") return "bg-accent/15 text-accent";
    if (v === "declined") return "bg-destructive/10 text-destructive";
    if (v === "reviewing") return "bg-primary/10 text-primary";
    return "bg-muted text-muted-foreground";
  };

  const licenseBadge = (s: string) => {
    const v = String(s || "").toLowerCase();
    if (v === "approved" || v === "paid") return "bg-accent/15 text-accent";
    if (v === "invoice_sent") return "bg-primary/10 text-primary";
    if (v === "declined") return "bg-destructive/10 text-destructive";
    if (v === "reviewing") return "bg-primary/10 text-primary";
    return "bg-muted text-muted-foreground";
  };

  const setLicenseStatusValue = async (
    id: string,
    next: "submitted" | "reviewing" | "approved" | "declined" | "invoice_sent" | "paid",
  ) => {
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/license-requests/${id}`, { status: next });
      fetchRequests();
    } catch {
      setError("Unable to update license request.");
    } finally {
      setSaving(false);
    }
  };

  const addLicenseNote = async (req: LicenseRequest) => {
    const note = prompt("Admin note (optional):", req.admin_note || "") ?? null;
    if (note === null) return;
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/license-requests/${req.id}`, { admin_note: note.trim() || null });
      fetchRequests();
    } catch {
      setError("Unable to save license note.");
    } finally {
      setSaving(false);
    }
  };

  const issueHmisLicense = async (req: LicenseRequest, modules: any[]) => {
    if (String(req.status || "").toLowerCase() !== "paid") {
      setError("Mark the request as paid first before issuing a license.");
      return;
    }

    const facilityCode = prompt("Facility code (e.g. KDH-2026-001):", "") ?? null;
    if (facilityCode === null) return;
    const trimmedCode = facilityCode.trim();
    if (!trimmedCode) {
      setError("Facility code is required.");
      return;
    }

    const hospitalCode = prompt("Hospital code (4 characters, used as license key suffix):", "") ?? null;
    if (hospitalCode === null) return;
    const trimmedHospitalCode = String(hospitalCode || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 4);
    if (trimmedHospitalCode.length !== 4) {
      setError("Hospital code must be exactly 4 characters (A–Z, 0–9).");
      return;
    }

    const seatLimitRaw = prompt("Seat limit (devices/users allowed):", "10") ?? null;
    if (seatLimitRaw === null) return;
    const durationDaysRaw = prompt("License duration (days):", "30") ?? null;
    if (durationDaysRaw === null) return;
    const facilityLocation = prompt("Facility location (optional):", "") ?? null;
    if (facilityLocation === null) return;

    const enabledModuleIds = Array.from(
      new Set(
        (Array.isArray(modules) ? modules : [])
          .map((m) => Number(m?.id))
          .filter((v) => Number.isFinite(v) && v > 0),
      ),
    ).sort((a, b) => a - b);

    if (!enabledModuleIds.length) {
      setError("No modules selected in this request.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const issued = await api.post<any>("/admin/hmis/licenses", {
        facilityCode: trimmedCode,
        hospitalCode: trimmedHospitalCode,
        durationDays: Number(durationDaysRaw || 30),
        seatLimit: Number(seatLimitRaw || 10),
        enabledModuleIds,
        issuedToOrg: req.organization,
        issuedToEmail: req.contact_email || null,
        issuedToUserId: (req as any)?.user_id || null,
        licenseRequestId: req.id,
        facilityLocation: facilityLocation.trim() || undefined,
        adminNote: `Issued from license request ${req.id}`,
      });

      if (issued?.licenseKey) {
        prompt("HMIS license key (copy and send to the facility):", String(issued.licenseKey));
      }
    } catch (e: any) {
      setError(e?.message || "Unable to issue HMIS license.");
    } finally {
      setSaving(false);
    }
  };

  const viewLicenseMessages = async (req: LicenseRequest) => {
    setSaving(true);
    setError(null);
    try {
      const list = await api.get<any[]>(`/admin/license-requests/${req.id}/messages`);
      const lines = (Array.isArray(list) ? list : []).map((m) => {
        const who = String(m?.sender_role || "").toLowerCase() === "admin" ? "Admin" : "User";
        const when = m?.created_at ? new Date(m.created_at).toLocaleString("en-KE") : "";
        return `[${who}${when ? ` • ${when}` : ""}] ${String(m?.message || "")}`;
      });
      window.alert(lines.length ? lines.join("\n\n") : "No messages yet.");
    } catch (e: any) {
      setError(e?.message || "Unable to load messages.");
    } finally {
      setSaving(false);
    }
  };

  const replyToLicenseRequest = async (req: LicenseRequest) => {
    const message = prompt(`Reply to ${req.organization}:`, "") ?? null;
    if (message === null) return;
    const trimmed = message.trim();
    if (!trimmed) return;
    setSaving(true);
    setError(null);
    try {
      await api.post(`/admin/license-requests/${req.id}/messages`, { message: trimmed });
      window.alert("Message sent.");
    } catch (e: any) {
      setError(e?.message || "Unable to send message.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Requests"
      subtitle="Manage demo requests, developer access, and license purchase requests."
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="cta-outline"
            size="sm"
            onClick={() => navigate("/admin/pricing?createLicense=1")}
            disabled={saving}
          >
            <BadgeCheck size={16} />
            Create License
          </Button>
          <Button variant="cta-outline" size="sm" onClick={fetchRequests} disabled={loading || saving}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            Refresh
          </Button>
        </div>
      }
    >
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="relative w-full sm:w-96">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Search requests..."
              />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
              <option value="all">All</option>
            </select>
          </div>
        </div>

        {error ? <p className="text-destructive text-sm mt-4">{error}</p> : null}

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading requests...
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No requests found.</div>
          ) : (
            filtered.map((r) => (
              <div key={r.id} className="rounded-2xl border border-border bg-background p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-extrabold text-foreground">{r.name}</p>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${badge(r.status)}`}>
                        {r.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {r.hospital} • {r.email} {r.phone ? `• ${r.phone}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      <Clock size={12} className="inline-block mr-1" />
                      {new Date(r.created_at).toLocaleString("en-KE")}
                      {r.updated_at ? ` • Updated ${new Date(r.updated_at).toLocaleString("en-KE")}` : ""}
                    </p>
                    {r.message ? (
                      <p className="text-sm text-foreground/80 mt-4 whitespace-pre-wrap">{r.message}</p>
                    ) : null}
                    {r.admin_note ? (
                      <p className="text-xs text-muted-foreground mt-4">
                        <MessageSquare size={12} className="inline-block mr-1" />
                        Note: {r.admin_note}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => addNote(r)} disabled={saving}>
                      Add Note
                    </Button>
                    <Button
                      variant="cta-outline"
                      size="sm"
                      onClick={() => setRequestStatus(r.id, "pending")}
                      disabled={saving}
                    >
                      Pending
                    </Button>
                    <Button
                      variant="cta"
                      size="sm"
                      onClick={() => setRequestStatus(r.id, "approved")}
                      disabled={saving}
                    >
                      <CheckCircle2 size={16} /> Approve
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setRequestStatus(r.id, "declined")}
                      disabled={saving}
                    >
                      <XCircle size={16} /> Decline
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm mt-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Code2 size={16} className="text-primary" />
            </div>
            <div>
              <p className="font-extrabold text-foreground">Developer Requests</p>
              <p className="text-xs text-muted-foreground">Access requests from the Developers Portal.</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <select
              value={devStatus}
              onChange={(e) => setDevStatus(e.target.value as any)}
              className="bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="new">New</option>
              <option value="reviewing">Reviewing</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
              <option value="all">All</option>
            </select>
          </div>
        </div>

        {error ? <p className="text-destructive text-sm mt-4">{error}</p> : null}

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading developer requests...
            </div>
          ) : filteredDev.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No developer requests found.</div>
          ) : (
            filteredDev.map((r) => (
              <div key={r.id} className="rounded-2xl border border-border bg-background p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-extrabold text-foreground">{r.name}</p>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${devBadge(r.status)}`}>
                        {r.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {r.organization} • {r.email} {r.role ? `• ${r.role}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {r.approved_at ? `Approved ${new Date(r.approved_at).toLocaleString("en-KE")}` : "Not approved yet"}{" "}
                      • API Key: {r.key_status}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      <Clock size={12} className="inline-block mr-1" />
                      {new Date(r.created_at).toLocaleString("en-KE")}
                    </p>
                    {r.integration_type ? (
                      <p className="text-sm text-foreground/80 mt-3">
                        Integration: <span className="font-semibold">{r.integration_type}</span>
                      </p>
                    ) : null}
                    {r.expected_volume ? (
                      <p className="text-sm text-foreground/80 mt-1">Volume: {r.expected_volume}</p>
                    ) : null}
                    {r.timeline ? (
                      <p className="text-sm text-foreground/80 mt-1">Timeline: {r.timeline}</p>
                    ) : null}
                    {r.use_case ? (
                      <p className="text-sm text-foreground/80 mt-4 whitespace-pre-wrap">{r.use_case}</p>
                    ) : null}
                    {r.approval_note ? (
                      <p className="text-xs text-muted-foreground mt-3">
                        <MessageSquare size={12} className="inline-block mr-1" />
                        Approval note: {r.approval_note}
                      </p>
                    ) : null}
                    {r.key_ref ? (
                      <p className="text-xs text-muted-foreground mt-1">Key ref: {r.key_ref}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => addApprovalNote(r)} disabled={saving}>
                      Add Note
                    </Button>
                    <Button
                      variant="cta-outline"
                      size="sm"
                      onClick={() => setDevStatusValue(r.id, "reviewing")}
                      disabled={saving}
                    >
                      Reviewing
                    </Button>
                    <Button
                      variant="cta"
                      size="sm"
                      onClick={() => setDevStatusValue(r.id, "approved")}
                      disabled={saving}
                    >
                      <CheckCircle2 size={16} /> Approve
                    </Button>
                    <Button
                      variant="cta-outline"
                      size="sm"
                      onClick={() => issueKey(r)}
                      disabled={saving || r.status !== "approved"}
                      title={r.status !== "approved" ? "Approve the organization first" : "Mark API key as issued"}
                    >
                      Issue Key
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => revokeKey(r)}
                      disabled={saving || r.key_status !== "issued"}
                    >
                      Revoke Key
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDevStatusValue(r.id, "declined")}
                      disabled={saving}
                    >
                      <XCircle size={16} /> Decline
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm mt-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <BadgeCheck size={16} className="text-primary" />
            </div>
            <div>
              <p className="font-extrabold text-foreground">License Requests</p>
              <p className="text-xs text-muted-foreground">
                Module-based HMIS license requests from the pricing page.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <Button
              variant="cta-outline"
              size="sm"
              onClick={() => navigate("/admin/pricing?createLicense=1")}
              disabled={saving}
            >
              <BadgeCheck size={16} />
              Create License
            </Button>
            <select
              value={licenseStatus}
              onChange={(e) => setLicenseStatus(e.target.value as any)}
              className="bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="submitted">Submitted</option>
              <option value="reviewing">Reviewing</option>
              <option value="approved">Approved</option>
              <option value="invoice_sent">Invoice Sent</option>
              <option value="paid">Paid</option>
              <option value="declined">Declined</option>
              <option value="all">All</option>
            </select>
          </div>
        </div>

        {error ? <p className="text-destructive text-sm mt-4">{error}</p> : null}

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading license requests...
            </div>
          ) : filteredLicenses.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No license requests found.</div>
          ) : (
            filteredLicenses.map((r) => {
              let modules: any[] = [];
              if (Array.isArray(r.modules)) {
                modules = r.modules;
              } else if (typeof (r as any).modules === "string") {
                try {
                  modules = JSON.parse((r as any).modules);
                } catch {
                  modules = [];
                }
              }
              return (
              <div key={r.id} className="rounded-2xl border border-border bg-background p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-extrabold text-foreground">{r.organization}</p>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${licenseBadge(r.status)}`}>
                        {r.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {r.contact_name || "Facility Admin"} • {r.contact_email || "-"}{" "}
                      {r.contact_phone ? `• ${r.contact_phone}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      <Clock size={12} className="inline-block mr-1" />
                      {new Date(r.created_at).toLocaleString("en-KE")}
                      {r.updated_at ? ` • Updated ${new Date(r.updated_at).toLocaleString("en-KE")}` : ""}
                    </p>
                    {r.facility_size ? (
                      <p className="text-xs text-muted-foreground mt-2">Facility size: {r.facility_size}</p>
                    ) : null}
                    {r.module_count ? (
                      <p className="text-xs text-muted-foreground mt-2">
                        Modules: {r.module_count}
                        {r.estimated_total
                          ? ` • Estimate KES ${Number(r.estimated_total).toLocaleString()}`
                          : ""}
                      </p>
                    ) : null}
                    {r.payment_status ? (
                      <p className="text-xs text-muted-foreground mt-2">
                        Payment: {r.payment_status}
                        {r.paid_at ? ` • Paid ${new Date(r.paid_at).toLocaleString("en-KE")}` : ""}
                        {r.payment_ref ? ` • Ref ${r.payment_ref}` : ""}
                      </p>
                    ) : null}
                    {modules.length ? (
                      <div className="text-xs text-muted-foreground mt-3">
                        <p className="font-semibold text-foreground/80 mb-1">Selected modules</p>
                        <div className="flex flex-wrap gap-2">
                          {modules.map((m: any) => (
                            <span
                              key={`${r.id}:${m.id}`}
                              className="rounded-full border border-border bg-muted px-2 py-1"
                            >
                              {m.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {r.admin_note ? (
                      <p className="text-xs text-muted-foreground mt-3">
                        <MessageSquare size={12} className="inline-block mr-1" />
                        Note: {r.admin_note}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => addLicenseNote(r)} disabled={saving}>
                      Add Note
                    </Button>
                    <Button
                      variant="cta-outline"
                      size="sm"
                      onClick={() => setLicenseStatusValue(r.id, "reviewing")}
                      disabled={saving}
                    >
                      Reviewing
                    </Button>
                    <Button
                      variant="cta"
                      size="sm"
                      onClick={() => setLicenseStatusValue(r.id, "approved")}
                      disabled={saving}
                    >
                      <CheckCircle2 size={16} /> Approve
                    </Button>
                    <Button
                      variant="cta-outline"
                      size="sm"
                      onClick={() => setLicenseStatusValue(r.id, "invoice_sent")}
                      disabled={saving}
                    >
                      Invoice Sent
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLicenseStatusValue(r.id, "paid")}
                      disabled={saving}
                    >
                      Mark Paid
                    </Button>
                    <Button
                      variant="cta-outline"
                      size="sm"
                      onClick={() => issueHmisLicense(r, modules)}
                      disabled={saving || String(r.status || "").toLowerCase() !== "paid" || modules.length === 0}
                      title={String(r.status || "").toLowerCase() !== "paid" ? "Mark as paid first" : "Issue facility license key"}
                    >
                      <BadgeCheck size={16} /> Issue License
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => viewLicenseMessages(r)}
                      disabled={saving}
                    >
                      Messages
                    </Button>
                    <Button
                      variant="cta-outline"
                      size="sm"
                      onClick={() => replyToLicenseRequest(r)}
                      disabled={saving}
                    >
                      Reply
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setLicenseStatusValue(r.id, "declined")}
                      disabled={saving}
                    >
                      <XCircle size={16} /> Decline
                    </Button>
                  </div>
                </div>
              </div>
            );
            })
          )}
        </div>
      </div>
    </AdminShell>
  );
}
