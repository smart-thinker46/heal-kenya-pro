import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Button } from "@/components/ui/button";
import { HelpCircle, Loader2, Trash2 } from "lucide-react";

type FaqItem = {
  id: string;
  question: string;
  answer: string;
  order_index: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string | null;
};

export default function AdminFaqs() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<FaqItem[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [orderIndex, setOrderIndex] = useState("0");
  const [isActive, setIsActive] = useState(true);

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

  const fetchFaqs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<FaqItem[]>("/admin/faqs");
      setItems(data || []);
    } catch {
      setError("Unable to load Q&A items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    fetchFaqs();
  }, [ready]);

  const canSave = useMemo(() => question.trim() && answer.trim(), [question, answer]);

  const resetForm = () => {
    setEditingId(null);
    setQuestion("");
    setAnswer("");
    setOrderIndex("0");
    setIsActive(true);
  };

  const submit = async () => {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        question: question.trim(),
        answer: answer.trim(),
        order_index: Number(orderIndex),
        is_active: isActive,
      };
      if (editingId) {
        await api.patch(`/admin/faqs/${editingId}`, payload);
      } else {
        await api.post("/admin/faqs", payload);
      }
      resetForm();
      fetchFaqs();
    } catch {
      setError("Unable to save Q&A item.");
    } finally {
      setSaving(false);
    }
  };

  const editItem = (item: FaqItem) => {
    setEditingId(item.id);
    setQuestion(item.question);
    setAnswer(item.answer);
    setOrderIndex(String(item.order_index ?? 0));
    setIsActive(Boolean(item.is_active));
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Delete this Q&A item?")) return;
    setSaving(true);
    setError(null);
    try {
      await api.del(`/admin/faqs/${id}`);
      fetchFaqs();
    } catch {
      setError("Unable to delete Q&A item.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Q&A (FAQ)"
      subtitle="Manage questions and answers shown on the home page."
      actions={
        <Button variant="cta-outline" size="sm" onClick={fetchFaqs} disabled={loading || saving}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Refresh
        </Button>
      }
    >
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <p className="text-lg font-extrabold text-foreground">Create Q&A</p>
              <p className="text-sm text-muted-foreground">Add or update FAQ items.</p>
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
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Question</label>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Question..."
              />
            </div>

            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Answer</label>
              <textarea
                rows={5}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 resize-y"
                placeholder="Answer..."
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Order</label>
                <input
                  type="number"
                  value={orderIndex}
                  onChange={(e) => setOrderIndex(e.target.value)}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border border-input"
                />
                Visible on site
              </label>
            </div>

            <Button variant="cta" size="lg" className="w-full" disabled={!canSave || saving} onClick={submit}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <HelpCircle size={16} />}
              {saving ? "Saving..." : editingId ? "Update Q&A" : "Publish Q&A"}
            </Button>
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-7 shadow-sm">
          <p className="text-lg font-extrabold text-foreground mb-1">Current Q&A</p>
          <p className="text-sm text-muted-foreground mb-5">Ordered by the number you set.</p>

          {loading ? (
            <div className="text-center py-16 text-muted-foreground">
              <Loader2 size={18} className="animate-spin inline-block mr-2" />
              Loading...
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">No Q&A items yet.</div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="rounded-2xl border border-border bg-background p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-foreground truncate">{item.question}</p>
                        {!item.is_active ? (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-slate-500/10 text-slate-500 border-slate-500/20">
                            Hidden
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Order: {item.order_index}</p>
                      <p className="text-xs text-muted-foreground mt-2">{item.answer}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => editItem(item)} disabled={saving}>
                        Edit
                      </Button>
                      <button
                        className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteItem(item.id)}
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
