import { useEffect, useMemo, useState } from "react";
import UserShell from "@/components/UserShell";
import { api } from "@/lib/api";
import { Bell, CheckCircle2, Clock, Loader2 } from "lucide-react";

type NotificationItem = {
  id: string;
  title: string;
  body?: string | null;
  type?: string | null;
  created_at: string;
  read_at?: string | null;
  scheduled_at?: string | null;
};

export default function UserNotifications() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [items, setItems] = useState<NotificationItem[]>([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const data = await api.get<NotificationItem[]>("/notifications");
        setItems(Array.isArray(data) ? data : []);
      } catch (e: any) {
        setErr("Unable to load notifications right now.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const formatTime = useMemo(() => {
    return (value: string) => {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return "";
      return new Intl.DateTimeFormat("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    };
  }, []);

  return (
    <UserShell title="Notifications" subtitle="Your latest updates and alerts.">
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-xl bg-primary/10">
            <Bell size={16} className="text-primary" />
          </div>
          <p className="text-sm font-extrabold text-foreground">Latest Notifications</p>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground text-sm">
            <Loader2 size={16} className="animate-spin mr-2" />
            Loading notifications...
          </div>
        ) : (
          <>
            {err ? <p className="text-destructive text-sm mb-4">{err}</p> : null}
            {items.length ? (
              <div className="space-y-3">
                {items.map((n) => (
                  <div key={n.id} className="rounded-xl border border-border bg-background p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{n.title}</p>
                        {n.body ? <p className="text-xs text-muted-foreground mt-1">{n.body}</p> : null}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {n.read_at ? <CheckCircle2 size={12} className="text-accent" /> : <Clock size={12} />}
                        {formatTime(n.created_at)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-background p-6 text-sm text-muted-foreground">
                No notifications yet.
              </div>
            )}
          </>
        )}
      </div>
    </UserShell>
  );
}
