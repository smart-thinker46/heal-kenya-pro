import { useEffect, useMemo, useState } from "react";
import UserShell from "@/components/UserShell";
import { api } from "@/lib/api";
import { Megaphone, Calendar, Loader2 } from "lucide-react";

type Announcement = {
  id: string;
  title: string;
  body: string;
  audience: string;
  pinned: boolean;
  created_at: string;
};

export default function UserAnnouncements() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [items, setItems] = useState<Announcement[]>([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const data = await api.get<Announcement[]>("/announcements");
        setItems(Array.isArray(data) ? data : []);
      } catch (e: any) {
        setErr("Unable to load announcements right now.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const formatDate = useMemo(() => {
    return (value: string) => {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return "";
      return new Intl.DateTimeFormat("en-KE", { month: "short", year: "numeric" }).format(date);
    };
  }, []);

  return (
    <UserShell title="Announcements" subtitle="Platform news and product updates.">
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <div className="p-2 rounded-xl bg-primary/10">
            <Megaphone size={16} className="text-primary" />
          </div>
          <p className="text-sm font-extrabold text-foreground">Latest Announcements</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground text-sm">
            <Loader2 size={16} className="animate-spin mr-2" />
            Loading announcements...
          </div>
        ) : (
          <>
            {err ? <p className="text-destructive text-sm mb-4">{err}</p> : null}
            {items.length ? (
              <div className="space-y-4">
                {items.map((a) => (
                  <div key={a.id} className="rounded-xl border border-border bg-background p-5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm font-semibold text-foreground">{a.title}</p>
                      <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                        <Calendar size={12} />
                        {formatDate(a.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{a.body}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-background p-6 text-sm text-muted-foreground">
                No announcements available yet.
              </div>
            )}
          </>
        )}
      </div>
    </UserShell>
  );
}
