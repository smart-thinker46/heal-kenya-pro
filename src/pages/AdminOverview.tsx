import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Loader2, Users, Inbox, BarChart3, FileText } from "lucide-react";

type StatCard = {
  label: string;
  value: string;
  icon: any;
  hint?: string;
};

export default function AdminOverview() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [stats, setStats] = useState({
    users: 0,
    pendingRequests: 0,
    pageViews7d: 0,
    blogPosts: 0,
  });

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

  useEffect(() => {
    if (!ready) return;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const data = await api.get<{
          users: number;
          pendingRequests: number;
          pageViews7d: number;
          blogPosts: number;
        }>("/admin/overview");
        setStats(data);
      } catch (e: any) {
        setErr("Unable to load admin overview right now.");
      } finally {
        setLoading(false);
      }
    })();
  }, [ready]);

  const cards: StatCard[] = useMemo(() => {
    return [
      { label: "Registered Users", value: String(stats.users), icon: Users, hint: "Website accounts" },
      { label: "Pending Requests", value: String(stats.pendingRequests), icon: Inbox, hint: "Demo/onboarding" },
      { label: "Page Views (7d)", value: String(stats.pageViews7d), icon: BarChart3, hint: "Marketing site" },
      { label: "Blog Posts", value: String(stats.blogPosts), icon: FileText, hint: "Draft + published" },
    ];
  }, [stats.blogPosts, stats.pageViews7d, stats.pendingRequests, stats.users]);

  return (
    <AdminShell title="Admin Overview" subtitle="Key stats across users, requests, content and traffic.">
      {loading ? (
        <div className="flex items-center justify-center py-24 text-muted-foreground">
          <Loader2 size={18} className="animate-spin mr-2" />
          Loading...
        </div>
      ) : (
        <>
          {err ? <p className="text-destructive text-sm mb-6">{err}</p> : null}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="bg-card rounded-2xl border border-border p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">{c.label}</p>
                      <p className="text-3xl font-extrabold text-foreground mt-2">{c.value}</p>
                      {c.hint ? <p className="text-xs text-muted-foreground mt-1">{c.hint}</p> : null}
                    </div>
                    <div className="p-3 rounded-2xl bg-primary/10">
                      <Icon size={18} className="text-primary" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </AdminShell>
  );
}
