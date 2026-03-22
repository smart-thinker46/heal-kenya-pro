import { useMemo, useState } from "react";
import UserShell from "@/components/UserShell";
import { Button } from "@/components/ui/button";
import { getSession, setSession } from "@/lib/auth";
import { User, Mail, Phone, Briefcase, Save } from "lucide-react";

export default function UserProfile() {
  const session = getSession();
  const user = session?.user;

  const initial = useMemo(() => {
    return {
      first_name: user?.first_name || "",
      last_name: user?.last_name || "",
      phone: user?.phone || "",
      occupation: user?.occupation || "",
      email: user?.email || "",
    };
  }, [user]);

  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(false);

  const saveLocal = () => {
    if (!session?.token || !user) return;
    setSession({
      token: session.token,
      user: {
        ...user,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        phone: form.phone.trim(),
        occupation: form.occupation.trim(),
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <UserShell title="Profile Settings" subtitle="Update your basic profile details.">
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm max-w-2xl">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-card-foreground mb-1.5 block">First Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-card-foreground mb-1.5 block">Last Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-card-foreground mb-1.5 block">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={form.email}
                readOnly
                className="w-full bg-muted/40 border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-muted-foreground"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-card-foreground mb-1.5 block">Phone</label>
            <div className="relative">
              <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-card-foreground mb-1.5 block">Occupation</label>
            <div className="relative">
              <Briefcase size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={form.occupation}
                onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <Button variant="cta" size="sm" onClick={saveLocal}>
            <Save size={16} /> Save Changes
          </Button>
          {saved ? <span className="text-xs text-accent font-semibold">Saved</span> : null}
        </div>
      </div>
    </UserShell>
  );
}
