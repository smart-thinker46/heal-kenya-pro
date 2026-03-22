import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Button } from "@/components/ui/button";
import { Loader2, Send, Trash2, Mail, Users } from "lucide-react";

type EmailMessage = {
  id: string;
  audience: "single" | "all";
  to_email: string | null;
  subject: string;
  body: string;
  status: "draft" | "queued" | "sent" | "failed";
  created_at: string;
  sent_at: string | null;
  error_message: string | null;
};

export default function AdminEmails() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<EmailMessage[]>([]);

  const [audience, setAudience] = useState<"single" | "all">("single");
  const [toEmail, setToEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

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
    setReady(true);
  }, [navigate]);

  const fetchEmails = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<EmailMessage[]>("/admin/emails");
      setItems(data || []);
    } catch {
      setError("Unable to load email history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    fetchEmails();
  }, [ready]);

  const canSend = useMemo(() => {
    if (!subject.trim() || !body.trim()) return false;
    if (audience === "single" && !toEmail.trim()) return false;
    return true;
  }, [audience, body, subject, toEmail]);

  const queueEmail = async () => {
    if (!canSend) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        audience,
        to_email: audience === "single" ? toEmail.trim() : null,
        subject: subject.trim(),
        body: body.trim(),
        status: "queued",
      };
      await api.post("/admin/emails", payload);

      setToEmail("");
      setSubject("");
      setBody("");
      fetchEmails();
    } catch {
      setError("Unable to queue email. Check your database migrations and RLS.");
    } finally {
      setSaving(false);
    }
  };

  const deleteMessage = async (id: string) => {
    if (!confirm("Delete this email record?")) return;
    setSaving(true);
    setError(null);
    try {
      await api.del(`/admin/emails/${id}`);
      fetchEmails();
    } catch {
      setError("Unable to delete email record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Emails"
      subtitle="Compose and queue bulk or single emails (requires an email worker/function to actually send)."
      actions={
        <Button variant="cta-outline" size="sm" onClick={fetchEmails} disabled={loading || saving}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Refresh
        </Button>
      }
    >
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <p className="text-lg font-extrabold text-foreground">Compose</p>
              <p className="text-sm text-muted-foreground">Queue an email to send.</p>
            </div>
          </div>

          {error ? <p className="text-destructive text-sm mb-4">{error}</p> : null}

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Audience</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as any)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="single">Single recipient</option>
                <option value="all">All registered users</option>
              </select>
            </div>

            {audience === "single" ? (
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">To</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={toEmail}
                    onChange={(e) => setToEmail(e.target.value)}
                    className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="user@example.com"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground flex items-center gap-2">
                <Users size={16} className="text-muted-foreground" />
                This will be sent to all users in `site_users`.
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Subject</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Subject..."
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Body</label>
              <textarea
                rows={8}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                placeholder="Write your email..."
              />
            </div>

            <Button variant="cta" size="lg" className="w-full" disabled={!canSend || saving} onClick={queueEmail}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {saving ? "Queuing..." : "Queue Email"}
            </Button>
            <p className="text-xs text-muted-foreground">
              To actually send, we’ll connect an email provider (Resend/SendGrid) via the backend worker next.
            </p>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <p className="text-lg font-extrabold text-foreground mb-1">History</p>
          <p className="text-sm text-muted-foreground mb-5">Recently queued/sent messages.</p>

          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading...
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No emails yet.</div>
          ) : (
            <div className="space-y-3">
              {items.map((m) => (
                <div key={m.id} className="rounded-2xl border border-border bg-background p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-bold text-foreground truncate">{m.subject}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {m.audience === "all" ? "Audience: All users" : `To: ${m.to_email}`}
                        {" • "}
                        {new Date(m.created_at).toLocaleString("en-KE")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Status: {m.status}</p>
                      {m.error_message ? (
                        <p className="text-xs text-destructive mt-2">Error: {m.error_message}</p>
                      ) : null}
                    </div>
                    <button
                      className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteMessage(m.id)}
                      disabled={saving}
                      title="Delete record"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
