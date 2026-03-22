import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Button } from "@/components/ui/button";
import { Bell, Loader2, Trash2, Users, Repeat, PauseCircle, PlayCircle } from "lucide-react";

type NotificationRow = {
  id: string;
  title: string;
  body: string | null;
  type: string | null;
  created_at: string;
  read_at: string | null;
  scheduled_at?: string | null;
  user_id: string | null;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
};

type RecurringNotification = {
  id: string;
  title: string;
  body: string | null;
  type: string | null;
  audience: "all" | "role" | "list";
  role: string | null;
  emails: string[] | null;
  frequency: "daily" | "weekly" | "monthly";
  day_of_week: number | null;
  day_of_month: number | null;
  time_of_day: string;
  next_run_at: string;
  last_run_at: string | null;
  is_active: boolean;
  created_at: string;
};

export default function AdminNotifications() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [recurringItems, setRecurringItems] = useState<RecurringNotification[]>([]);
  const [recurringLoading, setRecurringLoading] = useState(true);

  const [audience, setAudience] = useState<"single" | "all" | "role" | "list">("single");
  const [userEmail, setUserEmail] = useState("");
  const [bulkEmails, setBulkEmails] = useState("");
  const [role, setRole] = useState("user");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState("");
  const [scheduleAt, setScheduleAt] = useState("");
  const [resultNote, setResultNote] = useState<string | null>(null);

  const [recEditingId, setRecEditingId] = useState<string | null>(null);
  const [recTitle, setRecTitle] = useState("");
  const [recBody, setRecBody] = useState("");
  const [recType, setRecType] = useState("");
  const [recAudience, setRecAudience] = useState<"all" | "role" | "list">("all");
  const [recRole, setRecRole] = useState("user");
  const [recEmails, setRecEmails] = useState("");
  const [recFrequency, setRecFrequency] = useState<"daily" | "weekly" | "monthly">("daily");
  const [recDayOfWeek, setRecDayOfWeek] = useState("1");
  const [recDayOfMonth, setRecDayOfMonth] = useState("1");
  const [recTimeOfDay, setRecTimeOfDay] = useState("09:00");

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

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<NotificationRow[]>("/admin/notifications");
      setItems(data || []);
    } catch {
      setError("Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  const fetchRecurring = async () => {
    setRecurringLoading(true);
    setError(null);
    try {
      const data = await api.get<RecurringNotification[]>("/admin/notifications/recurring");
      setRecurringItems(data || []);
    } catch {
      setError("Unable to load recurring notifications.");
    } finally {
      setRecurringLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    fetchNotifications();
    fetchRecurring();
  }, [ready]);

  const canSend = useMemo(() => {
    if (!title.trim()) return false;
    if (audience === "single" && !userEmail.trim()) return false;
    if (audience === "list" && !bulkEmails.trim()) return false;
    return true;
  }, [audience, title, userEmail, bulkEmails]);

  const parseBulkEmails = (value: string) =>
    value
      .split(/[,\n]/)
      .map((v) => v.trim())
      .filter(Boolean);

  const sendNotification = async () => {
    if (!canSend) return;
    setSaving(true);
    setError(null);
    setResultNote(null);
    try {
      const scheduled_at = scheduleAt ? new Date(scheduleAt).toISOString() : null;
      const payload: Record<string, any> = {
        audience,
        title: title.trim(),
        body: body.trim() || null,
        type: type.trim() || null,
        scheduled_at,
      };
      if (audience === "single") {
        payload.user_email = userEmail.trim();
      }
      if (audience === "list") {
        payload.emails = parseBulkEmails(bulkEmails);
      }
      if (audience === "role") {
        payload.role = role;
      }
      const response = await api.post<{ count?: number; missing?: string[] }>("/admin/notifications", payload);
      if (audience === "list") {
        const missing = response?.missing?.length ? ` Missing: ${response.missing.join(", ")}` : "";
        setResultNote(`Bulk notification queued.${missing}`);
      } else if (audience === "role") {
        setResultNote(`Role-based notification queued (${response?.count ?? 0}).`);
      } else if (audience === "all") {
        setResultNote(`Notification queued for all users (${response?.count ?? 0}).`);
      } else {
        setResultNote("Notification queued.");
      }
      setUserEmail("");
      setBulkEmails("");
      setRole("user");
      setTitle("");
      setBody("");
      setType("");
      setScheduleAt("");
      fetchNotifications();
    } catch {
      setError("Unable to send notification.");
    } finally {
      setSaving(false);
    }
  };

  const deleteNotification = async (id: string) => {
    if (!confirm("Delete this notification?")) return;
    setSaving(true);
    setError(null);
    try {
      await api.del(`/admin/notifications/${id}`);
      fetchNotifications();
    } catch {
      setError("Unable to delete notification.");
    } finally {
      setSaving(false);
    }
  };

  const resetRecurringForm = () => {
    setRecEditingId(null);
    setRecTitle("");
    setRecBody("");
    setRecType("");
    setRecAudience("all");
    setRecRole("user");
    setRecEmails("");
    setRecFrequency("daily");
    setRecDayOfWeek("1");
    setRecDayOfMonth("1");
    setRecTimeOfDay("09:00");
  };

  const createRecurring = async () => {
    if (!recTitle.trim() || !recTimeOfDay) return;
    if (recFrequency === "weekly" && !recDayOfWeek) return;
    if (recFrequency === "monthly" && !recDayOfMonth) return;
    setSaving(true);
    setError(null);
    try {
      const payload: Record<string, any> = {
        title: recTitle.trim(),
        body: recBody.trim() || null,
        type: recType.trim() || null,
        audience: recAudience,
        role: recAudience === "role" ? recRole : null,
        emails: recAudience === "list" ? parseBulkEmails(recEmails) : null,
        frequency: recFrequency,
        day_of_week: recFrequency === "weekly" ? Number(recDayOfWeek) : null,
        day_of_month: recFrequency === "monthly" ? Number(recDayOfMonth) : null,
        time_of_day: recTimeOfDay,
      };
      await api.post("/admin/notifications/recurring", payload);
      resetRecurringForm();
      fetchRecurring();
    } catch {
      setError("Unable to create recurring notification.");
    } finally {
      setSaving(false);
    }
  };

  const updateRecurring = async () => {
    if (!recEditingId) return;
    if (!recTitle.trim() || !recTimeOfDay) return;
    if (recFrequency === "weekly" && !recDayOfWeek) return;
    if (recFrequency === "monthly" && !recDayOfMonth) return;
    setSaving(true);
    setError(null);
    try {
      const payload: Record<string, any> = {
        title: recTitle.trim(),
        body: recBody.trim() || null,
        type: recType.trim() || null,
        audience: recAudience,
        role: recAudience === "role" ? recRole : null,
        emails: recAudience === "list" ? parseBulkEmails(recEmails) : null,
        frequency: recFrequency,
        day_of_week: recFrequency === "weekly" ? Number(recDayOfWeek) : null,
        day_of_month: recFrequency === "monthly" ? Number(recDayOfMonth) : null,
        time_of_day: recTimeOfDay,
      };
      await api.patch(`/admin/notifications/recurring/${recEditingId}`, payload);
      resetRecurringForm();
      fetchRecurring();
    } catch {
      setError("Unable to update recurring notification.");
    } finally {
      setSaving(false);
    }
  };

  const editRecurring = (item: RecurringNotification) => {
    setRecEditingId(item.id);
    setRecTitle(item.title);
    setRecBody(item.body || "");
    setRecType(item.type || "");
    setRecAudience(item.audience || "all");
    setRecRole(item.role || "user");
    setRecEmails(item.emails ? item.emails.join(", ") : "");
    setRecFrequency(item.frequency || "daily");
    setRecDayOfWeek(String(item.day_of_week ?? 1));
    setRecDayOfMonth(String(item.day_of_month ?? 1));
    setRecTimeOfDay(item.time_of_day || "09:00");
  };

  const toggleRecurring = async (item: RecurringNotification) => {
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/notifications/recurring/${item.id}`, { is_active: !item.is_active });
      fetchRecurring();
    } catch {
      setError("Unable to update recurring notification.");
    } finally {
      setSaving(false);
    }
  };

  const deleteRecurring = async (id: string) => {
    if (!confirm("Delete this recurring notification?")) return;
    setSaving(true);
    setError(null);
    try {
      await api.del(`/admin/notifications/recurring/${id}`);
      fetchRecurring();
    } catch {
      setError("Unable to delete recurring notification.");
    } finally {
      setSaving(false);
    }
  };

  const formatRecipient = (item: NotificationRow) => {
    const name = [item.first_name, item.last_name].filter(Boolean).join(" ").trim();
    if (name) return `${name} (${item.email || "unknown"})`;
    return item.email || "Unknown user";
  };

  const getScheduleStatus = (item: NotificationRow) => {
    if (!item.scheduled_at) return "Sent";
    const when = new Date(item.scheduled_at);
    if (Number.isNaN(when.getTime())) return "Sent";
    return when.getTime() > Date.now() ? "Queued" : "Sent";
  };

  return (
    <AdminShell
      title="Notifications"
      subtitle="Send in-app notifications to users."
      actions={
        <Button
          variant="cta-outline"
          size="sm"
          onClick={() => {
            fetchNotifications();
            fetchRecurring();
          }}
          disabled={loading || saving}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Refresh
        </Button>
      }
    >
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <p className="text-lg font-extrabold text-foreground">Send Notification</p>
              <p className="text-sm text-muted-foreground">Deliver a message to one user or all users.</p>
            </div>
          </div>

          {error ? <p className="text-destructive text-sm mb-4">{error}</p> : null}
          {resultNote ? <p className="text-xs text-emerald-600 mb-4">{resultNote}</p> : null}

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Audience</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as "single" | "all" | "role" | "list")}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="single">Single user</option>
                <option value="role">Target by role</option>
                <option value="list">Bulk upload (emails)</option>
                <option value="all">All users</option>
              </select>
            </div>

            {audience === "single" ? (
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">User email</label>
                <input
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="user@example.com"
                />
              </div>
            ) : audience === "role" ? (
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            ) : audience === "list" ? (
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Bulk emails</label>
                <textarea
                  rows={4}
                  value={bulkEmails}
                  onChange={(e) => setBulkEmails(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                  placeholder="user1@example.com, user2@example.com"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Use commas or new lines. We will skip emails not found in `site_users`.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground flex items-center gap-2">
                <Users size={16} className="text-muted-foreground" />
                This will notify every active user.
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Notification title"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Body</label>
              <textarea
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                placeholder="Write the message..."
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Type (optional)</label>
              <input
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="info, alert, onboarding"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Schedule (optional)</label>
              <input
                type="datetime-local"
                value={scheduleAt}
                onChange={(e) => setScheduleAt(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Leave empty to send immediately.
              </p>
            </div>

            <Button variant="cta" size="lg" className="w-full" disabled={!canSend || saving} onClick={sendNotification}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Bell size={16} />}
              {saving ? "Sending..." : "Send Notification"}
            </Button>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <p className="text-lg font-extrabold text-foreground mb-1">Notification History</p>
          <p className="text-sm text-muted-foreground mb-5">Recent messages sent to users.</p>

          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading...
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No notifications yet.</div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="rounded-2xl border border-border bg-background p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-foreground truncate">{item.title}</p>
                        <span
                          className={[
                            "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                            getScheduleStatus(item) === "Queued"
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                              : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                          ].join(" ")}
                        >
                          {getScheduleStatus(item)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        To: {formatRecipient(item)} • {new Date(item.created_at).toLocaleString("en-KE")}
                      </p>
                      {item.scheduled_at ? (
                        <p className="text-xs text-muted-foreground mt-1">
                          Scheduled: {new Date(item.scheduled_at).toLocaleString("en-KE")}
                        </p>
                      ) : null}
                      {item.type ? (
                        <p className="text-xs text-muted-foreground mt-1">Type: {item.type}</p>
                      ) : null}
                      {item.body ? <p className="text-xs text-muted-foreground mt-2">{item.body}</p> : null}
                      <p className="text-xs text-muted-foreground mt-2">
                        {item.read_at ? "Read" : "Unread"}
                      </p>
                    </div>
                    <button
                      className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteNotification(item.id)}
                      disabled={saving}
                      title="Delete"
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

      <div className="mt-10 grid lg:grid-cols-2 gap-8">
        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <p className="text-lg font-extrabold text-foreground">Recurring Notifications</p>
                <p className="text-sm text-muted-foreground">Automate recurring messages.</p>
              </div>
              {recEditingId ? (
                <Button variant="outline" size="sm" onClick={resetRecurringForm} disabled={saving}>
                  Cancel edit
                </Button>
              ) : null}
            </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Audience</label>
              <select
                value={recAudience}
                onChange={(e) => setRecAudience(e.target.value as "all" | "role" | "list")}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="all">All users</option>
                <option value="role">Target by role</option>
                <option value="list">Bulk emails</option>
              </select>
            </div>

            {recAudience === "role" ? (
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Role</label>
                <select
                  value={recRole}
                  onChange={(e) => setRecRole(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            ) : recAudience === "list" ? (
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Emails</label>
                <textarea
                  rows={3}
                  value={recEmails}
                  onChange={(e) => setRecEmails(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                  placeholder="user1@example.com, user2@example.com"
                />
              </div>
            ) : null}

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Title</label>
              <input
                value={recTitle}
                onChange={(e) => setRecTitle(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Recurring notification title"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Body</label>
              <textarea
                rows={4}
                value={recBody}
                onChange={(e) => setRecBody(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                placeholder="Message..."
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Type (optional)</label>
              <input
                value={recType}
                onChange={(e) => setRecType(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="info, alert"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Frequency</label>
                <select
                  value={recFrequency}
                  onChange={(e) => setRecFrequency(e.target.value as "daily" | "weekly" | "monthly")}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Time of day</label>
                <input
                  type="time"
                  value={recTimeOfDay}
                  onChange={(e) => setRecTimeOfDay(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {recFrequency === "weekly" ? (
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Day of week</label>
                <select
                  value={recDayOfWeek}
                  onChange={(e) => setRecDayOfWeek(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="1">Monday</option>
                  <option value="2">Tuesday</option>
                  <option value="3">Wednesday</option>
                  <option value="4">Thursday</option>
                  <option value="5">Friday</option>
                  <option value="6">Saturday</option>
                  <option value="0">Sunday</option>
                </select>
              </div>
            ) : null}

            {recFrequency === "monthly" ? (
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Day of month</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={recDayOfMonth}
                  onChange={(e) => setRecDayOfMonth(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            ) : null}

            <Button
              variant="cta"
              size="lg"
              className="w-full"
              onClick={recEditingId ? updateRecurring : createRecurring}
              disabled={saving || !recTitle.trim()}
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Repeat size={16} />}
              {saving ? "Saving..." : recEditingId ? "Update Recurring Notification" : "Create Recurring Notification"}
            </Button>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <p className="text-lg font-extrabold text-foreground mb-1">Recurring Queue</p>
          <p className="text-sm text-muted-foreground mb-5">Active schedules and next run times.</p>

          {recurringLoading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading...
            </div>
          ) : recurringItems.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No recurring notifications yet.</div>
          ) : (
            <div className="space-y-3">
              {recurringItems.map((item) => (
                <div key={item.id} className="rounded-2xl border border-border bg-background p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-foreground truncate">{item.title}</p>
                        <span
                          className={[
                            "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                            item.is_active
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                              : "bg-slate-500/10 text-slate-500 border-slate-500/20",
                          ].join(" ")}
                        >
                          {item.is_active ? "Active" : "Paused"}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {item.frequency} • {item.time_of_day} • Next: {new Date(item.next_run_at).toLocaleString("en-KE")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Audience: {item.audience}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => editRecurring(item)} disabled={saving}>
                        Edit
                      </Button>
                      <button
                        className="p-2 rounded-xl hover:bg-muted/40 text-muted-foreground"
                        onClick={() => toggleRecurring(item)}
                        disabled={saving}
                        title={item.is_active ? "Pause" : "Resume"}
                      >
                        {item.is_active ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
                      </button>
                      <button
                        className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteRecurring(item.id)}
                        disabled={saving}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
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
