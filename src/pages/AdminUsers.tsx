import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Button } from "@/components/ui/button";
import { Loader2, Search, UserX, UserCheck, Trash2, Pencil, Plus } from "lucide-react";

type SiteUser = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  occupation: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export default function AdminUsers() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<SiteUser[]>([]);
  const [showDeleted, setShowDeleted] = useState(false);

  const [editing, setEditing] = useState<SiteUser | null>(null);
  const [editForm, setEditForm] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    occupation: "",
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

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<SiteUser[]>(`/admin/users${showDeleted ? "?include_deleted=1" : ""}`);
      setItems(data || []);
    } catch {
      setError("Unable to load users right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    fetchUsers();
  }, [ready, showDeleted]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((u) => {
      const name = `${u.first_name || ""} ${u.last_name || ""}`.trim().toLowerCase();
      return (
        u.email.toLowerCase().includes(s) ||
        name.includes(s) ||
        String(u.phone || "").toLowerCase().includes(s) ||
        String(u.occupation || "").toLowerCase().includes(s)
      );
    });
  }, [items, q]);

  const startEdit = (u: SiteUser) => {
    setEditing(u);
    setEditForm({
      first_name: u.first_name || "",
      last_name: u.last_name || "",
      phone: u.phone || "",
      occupation: u.occupation || "",
    });
  };

  const stopEdit = () => {
    setEditing(null);
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/users/${editing.id}`, {
        first_name: editForm.first_name.trim() || null,
        last_name: editForm.last_name.trim() || null,
        phone: editForm.phone.trim() || null,
        occupation: editForm.occupation.trim() || null,
      });
      stopEdit();
      fetchUsers();
    } catch {
      setError("Unable to save user changes.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u: SiteUser) => {
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/admin/users/${u.id}`, { is_active: !u.is_active });
      fetchUsers();
    } catch {
      setError("Unable to update user status.");
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = async (u: SiteUser) => {
    if (!confirm(`Delete ${u.email}? This cannot be undone.`)) return;
    setSaving(true);
    setError(null);
    try {
      await api.del(`/admin/users/${u.id}`);
      fetchUsers();
    } catch (e: any) {
      setError(e?.message || "Unable to delete user.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Users"
      subtitle="View and manage registered website users."
      actions={
        <Button variant="cta-outline" size="sm" onClick={fetchUsers} disabled={loading || saving}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Refresh
        </Button>
      }
    >
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-96">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Search users by email, name, phone, occupation..."
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} />
            Show deleted
          </label>
          <div className="flex items-center gap-2">
            <Button
              variant="cta"
              size="sm"
              disabled
              title="User creation requires a server-side admin function (we can add this next)."
            >
              <Plus size={16} /> Add User
            </Button>
          </div>
        </div>

        {error ? <p className="text-destructive text-sm mt-4">{error}</p> : null}

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-[900px] w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-2 pr-4 font-semibold">User</th>
                <th className="py-2 pr-4 font-semibold">Email</th>
                <th className="py-2 pr-4 font-semibold">Phone</th>
                <th className="py-2 pr-4 font-semibold">Occupation</th>
                <th className="py-2 pr-4 font-semibold">Status</th>
                <th className="py-2 pr-2 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-muted-foreground">
                    <Loader2 size={18} className="animate-spin inline-block mr-2" />
                    Loading users...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-muted-foreground">
                    No users found.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const name = `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Unnamed";
                  const status = u.deleted_at ? "Deleted" : u.is_active ? "Active" : "Disabled";
                  return (
                    <tr key={u.id} className="border-t border-border">
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-foreground">{name}</div>
                        <div className="text-xs text-muted-foreground">
                          Joined {new Date(u.created_at).toLocaleDateString("en-KE")}
                        </div>
                      </td>
                      <td className="py-3 pr-4">{u.email}</td>
                      <td className="py-3 pr-4">{u.phone || "-"}</td>
                      <td className="py-3 pr-4">{u.occupation || "-"}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={[
                            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold",
                            status === "Active"
                              ? "bg-accent/15 text-accent"
                              : status === "Disabled"
                                ? "bg-muted text-muted-foreground"
                                : "bg-destructive/10 text-destructive",
                          ].join(" ")}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 pr-2 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                            title="Edit"
                            onClick={() => startEdit(u)}
                            disabled={saving}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                            title={u.is_active ? "Disable" : "Enable"}
                            onClick={() => toggleActive(u)}
                            disabled={saving || Boolean(u.deleted_at)}
                          >
                            {u.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                          </button>
                          <button
                            className="p-2 rounded-xl hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                            title="Delete"
                            onClick={() => deleteUser(u)}
                            disabled={saving}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={stopEdit} aria-hidden="true" />
          <div className="absolute inset-x-4 top-16 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[620px] bg-card border border-border rounded-2xl shadow-2xl p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-sm font-extrabold text-foreground">Edit User</p>
                <p className="text-xs text-muted-foreground">{editing.email}</p>
              </div>
              <button className="p-2 rounded-xl hover:bg-muted" onClick={stopEdit} aria-label="Close">
                <span className="text-muted-foreground">X</span>
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">First Name</label>
                <input
                  value={editForm.first_name}
                  onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Last Name</label>
                <input
                  value={editForm.last_name}
                  onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Phone</label>
                <input
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Occupation</label>
                <input
                  value={editForm.occupation}
                  onChange={(e) => setEditForm({ ...editForm, occupation: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-6">
              <Button variant="outline" onClick={stopEdit} disabled={saving}>
                Cancel
              </Button>
              <Button variant="cta" onClick={saveEdit} disabled={saving}>
                {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                Save
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
