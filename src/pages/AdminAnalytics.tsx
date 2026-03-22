import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Button } from "@/components/ui/button";
import { BarChart3, Loader2, RefreshCw } from "lucide-react";

type PageEvent = {
  id: string;
  path: string;
  referrer: string | null;
  user_agent: string | null;
  created_at: string;
};

export default function AdminAnalytics() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<PageEvent[]>([]);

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

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<{ events: PageEvent[] }>("/admin/analytics?days=7&limit=3000");
      setEvents(data?.events || []);
    } catch {
      setError("Unable to load analytics. Make sure migrations were applied.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    fetchEvents();
  }, [ready]);

  const topPaths = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of events) {
      const p = String(e.path || "/");
      m.set(p, (m.get(p) || 0) + 1);
    }
    return Array.from(m.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
  }, [events]);

  const viewsByDay = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of events) {
      const d = new Date(e.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      m.set(key, (m.get(key) || 0) + 1);
    }
    return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [events]);

  const total = events.length;

  return (
    <AdminShell
      title="Analytics"
      subtitle="Basic traffic analytics (page views)."
      actions={
        <Button variant="cta-outline" size="sm" onClick={fetchEvents} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          Refresh
        </Button>
      }
    >
      {error ? <p className="text-destructive text-sm mb-6">{error}</p> : null}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Page Views (7 days)</p>
              <p className="text-3xl font-extrabold text-foreground mt-2">{total}</p>
              <p className="text-xs text-muted-foreground mt-1">Counts events in the last 7 days.</p>
            </div>
            <div className="p-3 rounded-2xl bg-primary/10">
              <BarChart3 size={18} className="text-primary" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6 shadow-sm">
          <p className="text-sm font-extrabold text-foreground mb-1">Views by day</p>
          <p className="text-xs text-muted-foreground mb-4">Last 7 days (based on event timestamps).</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {viewsByDay.slice(-8).map(([day, count]) => (
              <div key={day} className="rounded-xl border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">{day}</p>
                <p className="text-xl font-extrabold text-foreground mt-1">{count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 bg-card rounded-2xl border border-border p-6 shadow-sm">
        <p className="text-sm font-extrabold text-foreground mb-1">Top pages</p>
        <p className="text-xs text-muted-foreground mb-4">Most visited routes in the last 7 days.</p>
        {loading ? (
          <div className="text-center py-10 text-muted-foreground">
            <Loader2 size={18} className="animate-spin inline-block mr-2" />
            Loading...
          </div>
        ) : topPaths.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">No analytics events yet.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {topPaths.map(([path, count]) => (
              <div key={path} className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm font-bold text-foreground truncate">{path}</p>
                <p className="text-xs text-muted-foreground mt-1">{count} views</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
