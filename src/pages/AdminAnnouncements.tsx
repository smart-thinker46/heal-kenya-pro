import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Button } from "@/components/ui/button";
import { Loader2, Megaphone, Pin, Trash2 } from "lucide-react";

type Announcement = {
  id: string;
  title: string;
  body: string;
  audience: string;
  pinned: boolean;
  created_at: string;
};

export default function AdminAnnouncements() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Announcement[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("all");
  const [pinned, setPinned] = useState(false);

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

  const fetchAnnouncements = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<Announcement[]>("/admin/announcements");
      setItems(data || []);
    } catch {
      setError("Unable to load announcements right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    fetchAnnouncements();
  }, [ready]);

  const canSave = useMemo(() => title.trim() && body.trim(), [title, body]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setBody("");
    setAudience("all");
    setPinned(false);
  };

  const submit = async () => {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: title.trim(),
        body: body.trim(),
        audience: audience.trim() || "all",
        pinned,
      };
      if (editingId) {
        await api.patch(`/admin/announcements/${editingId}`, payload);
      } else {
        await api.post("/admin/announcements", payload);
      }
      resetForm();
      fetchAnnouncements();
    } catch {
      setError("Unable to save announcement.");
    } finally {
      setSaving(false);
    }
  };

  const editAnnouncement = (item: Announcement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setBody(item.body);
    setAudience(item.audience || "all");
    setPinned(Boolean(item.pinned));
  };

  const deleteAnnouncement = async (id: string) => {
    if (!confirm("Delete this announcement?")) return;
    setSaving(true);
    setError(null);
    try {
      await api.del(`/admin/announcements/${id}`);
      fetchAnnouncements();
    } catch {
      setError("Unable to delete announcement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Announcements"
      subtitle="Create platform announcements for users."
      actions={
        <Button variant="cta-outline" size="sm" onClick={fetchAnnouncements} disabled={loading || saving}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Refresh
        </Button>
      }
    >
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <p className="text-lg font-extrabold text-foreground">Compose Announcement</p>
              <p className="text-sm text-muted-foreground">Post updates visible to users.</p>
            </div>
            {editingId ? (
              <Button variant="outline" size="sm" onClick={resetForm} disabled={saving}>
                Cancel edit
              </Button>
            ) : null}
          </div>

          {error ? <p className="text-destructive text-sm mb-4">{error}</p> : null}

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Audience</label>
              <input
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="all"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Announcement title"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Body</label>
              <textarea
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                placeholder="Write the announcement content..."
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="h-4 w-4 rounded border border-input"
              />
              Pin this announcement
            </label>

            <Button variant="cta" size="lg" className="w-full" disabled={!canSave || saving} onClick={submit}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Megaphone size={16} />}
              {saving ? "Saving..." : editingId ? "Update Announcement" : "Publish Announcement"}
            </Button>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <p className="text-lg font-extrabold text-foreground mb-1">Recent Announcements</p>
          <p className="text-sm text-muted-foreground mb-5">Latest updates posted to users.</p>

          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading...
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No announcements yet.</div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="rounded-2xl border border-border bg-background p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-foreground truncate">{item.title}</p>
                        {item.pinned ? <Pin size={14} className="text-accent" /> : null}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Audience: {item.audience || "all"} • {new Date(item.created_at).toLocaleString("en-KE")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">{item.body}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => editAnnouncement(item)} disabled={saving}>
                        Edit
                      </Button>
                      <button
                        className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteAnnouncement(item.id)}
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
