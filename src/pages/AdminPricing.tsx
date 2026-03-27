import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdminShell from "@/components/AdminShell";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save, RefreshCw, KeyRound, Pencil } from "lucide-react";

type HmisModule = {
  id: number;
  key: string;
  name: string;
  description: string | null;
  category: string;
  price_kes: number;
  active: boolean;
  sort_order: number;
};

type HmisPlan = {
  key: string;
  name: string;
  price_kes: number | null;
  billing_period: string;
  description: string | null;
  features?: any;
  highlight: boolean;
  enterprise: boolean;
  active: boolean;
  sort_order: number;
};

type HmisLicense = {
  id: string;
  facility_code: string;
  key_suffix: string;
  facility_location: string | null;
  status: string;
  expires_at: string | null;
  seat_limit: number;
  enabled_module_ids: number[] | null;
  issued_to_org: string | null;
  issued_to_email: string | null;
  admin_note: string | null;
  licenseKey?: string | null;
};

export default function AdminPricing() {
  const navigate = useNavigate();
  const location = useLocation();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"modules" | "plans" | "licenses">("modules");
  const [error, setError] = useState<string | null>(null);
  const [modules, setModules] = useState<HmisModule[]>([]);
  const [plans, setPlans] = useState<HmisPlan[]>([]);
  const [planFeatureText, setPlanFeatureText] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const [savingId, setSavingId] = useState<string | number | null>(null);
  const [licenseFacilityQuery, setLicenseFacilityQuery] = useState("");
  const [licenses, setLicenses] = useState<HmisLicense[]>([]);
  const [licenseEditorOpen, setLicenseEditorOpen] = useState(false);
  const [editingLicense, setEditingLicense] = useState<HmisLicense | null>(null);
  const [licenseSeatLimit, setLicenseSeatLimit] = useState<string>("");
  const [licenseExpiresAt, setLicenseExpiresAt] = useState<string>("");
  const [licenseHospitalCode, setLicenseHospitalCode] = useState<string>("");
  const [licenseFacilityLocation, setLicenseFacilityLocation] = useState<string>("");
  const [licenseExtendModules, setLicenseExtendModules] = useState<boolean>(true);
  const [licenseSelectedModuleIds, setLicenseSelectedModuleIds] = useState<number[]>([]);
  const [licenseModuleSearch, setLicenseModuleSearch] = useState("");
  const [createLicenseOpen, setCreateLicenseOpen] = useState(false);
  const [createFacilityCode, setCreateFacilityCode] = useState("");
  const [createHospitalCode, setCreateHospitalCode] = useState("");
  const [createFacilityLocation, setCreateFacilityLocation] = useState("");
  const [createIsDemo, setCreateIsDemo] = useState(false);
  const [createSeatLimit, setCreateSeatLimit] = useState("10");
  const [createDurationDays, setCreateDurationDays] = useState("30");
  const [createExpiresAt, setCreateExpiresAt] = useState("");
  const [createIssuedToOrg, setCreateIssuedToOrg] = useState("");
  const [createIssuedToEmail, setCreateIssuedToEmail] = useState("");
  const [createAdminNote, setCreateAdminNote] = useState("");
  const [createSelectedModuleIds, setCreateSelectedModuleIds] = useState<number[]>([]);
  const [createModuleSearch, setCreateModuleSearch] = useState("");
  const [keyRevealOpen, setKeyRevealOpen] = useState(false);
  const [revealedKey, setRevealedKey] = useState("");
  const [revealedFacilityCode, setRevealedFacilityCode] = useState("");
  const [revealedSuffix, setRevealedSuffix] = useState("");
  const [revealedKeyStored, setRevealedKeyStored] = useState(true);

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

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const [modulesResp, plansResp] = await Promise.all([
        api.get<HmisModule[]>("/admin/hmis/modules"),
        api.get<HmisPlan[]>("/admin/hmis/plans"),
      ]);
      setModules(Array.isArray(modulesResp) ? modulesResp : []);
      setPlans(Array.isArray(plansResp) ? plansResp : []);
    } catch (e: any) {
      setError(e?.message || "Unable to load pricing data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!ready) return;
    refresh();
  }, [ready]);

  useEffect(() => {
    if (!plans.length) return;
    setPlanFeatureText((prev) => {
      const next = { ...prev };
      for (const plan of plans) {
        if (next[plan.key] === undefined) {
          next[plan.key] = formatPlanFeatures(plan.features);
        }
      }
      return next;
    });
  }, [plans]);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(location.search || "");
    if (params.get("createLicense") !== "1") return;
    setTab("licenses");
    openCreateLicense();
    params.delete("createLicense");
    const nextSearch = params.toString();
    navigate({ pathname: location.pathname, search: nextSearch ? `?${nextSearch}` : "" }, { replace: true });
  }, [ready, location.pathname, location.search, navigate]);

  const filteredModules = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return modules;
    return modules.filter((m) => {
      return (
        String(m.name || "").toLowerCase().includes(s) ||
        String(m.key || "").toLowerCase().includes(s) ||
        String(m.category || "").toLowerCase().includes(s) ||
        String(m.id).includes(s)
      );
    });
  }, [modules, q]);

  const updateModuleField = (id: number, patch: Partial<HmisModule>) => {
    setModules((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const saveModule = async (module: HmisModule) => {
    setSavingId(module.id);
    setError(null);
    try {
      const saved = await api.patch<HmisModule>(`/admin/hmis/modules/${module.id}`, {
        name: module.name,
        description: module.description,
        category: module.category,
        price_kes: Number(module.price_kes || 0),
        active: Boolean(module.active),
        sort_order: Number(module.sort_order || 0),
      });
      if (saved) {
        setModules((prev) => prev.map((m) => (m.id === module.id ? saved : m)));
      }
    } catch (e: any) {
      setError(e?.message || "Unable to save module.");
    } finally {
      setSavingId(null);
    }
  };

  const updatePlanField = (key: string, patch: Partial<HmisPlan>) => {
    setPlans((prev) => prev.map((p) => (p.key === key ? { ...p, ...patch } : p)));
  };

  function formatPlanFeatures(features: any) {
    if (!Array.isArray(features)) return "";
    return features
      .map((item) => {
        if (typeof item === "string") return `+ ${item}`;
        if (!item || typeof item !== "object") return "";
        const text = String(item.text ?? item.label ?? "").trim();
        if (!text) return "";
        const included = item.included === undefined ? true : Boolean(item.included);
        return `${included ? "+" : "-"} ${text}`.trim();
      })
      .filter(Boolean)
      .join("\n");
  }

  function parsePlanFeatures(value: string) {
    return String(value || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        let included = true;
        let text = line;
        if (line.startsWith("-") || line.startsWith("!")) {
          included = false;
          text = line.replace(/^[-!]\s*/, "");
        } else if (line.startsWith("+") || line.startsWith("✓")) {
          included = true;
          text = line.replace(/^[+✓]\s*/, "");
        }
        text = text.trim();
        if (!text) return null;
        return { text, included };
      })
      .filter(Boolean);
  }

  const savePlan = async (plan: HmisPlan) => {
    setSavingId(plan.key);
    setError(null);
    try {
      const saved = await api.patch<HmisPlan>(`/admin/hmis/plans/${plan.key}`, {
        name: plan.name,
        price_kes: plan.price_kes === null ? null : Number(plan.price_kes || 0),
        billing_period: plan.billing_period,
        description: plan.description,
        features: Array.isArray(plan.features) ? plan.features : [],
        highlight: Boolean(plan.highlight),
        enterprise: Boolean(plan.enterprise),
        active: Boolean(plan.active),
        sort_order: Number(plan.sort_order || 0),
      });
      if (saved) {
        setPlans((prev) => prev.map((p) => (p.key === plan.key ? saved : p)));
      }
    } catch (e: any) {
      setError(e?.message || "Unable to save plan.");
    } finally {
      setSavingId(null);
    }
  };

  const loadLicenses = async () => {
    setSavingId("licenses");
    setError(null);
    try {
      const base = licenseFacilityQuery.trim()
        ? `facility_code=${encodeURIComponent(licenseFacilityQuery.trim())}`
        : "";
      const qs = base ? `?${base}&include_key=1` : "?include_key=1";
      const list = await api.get<HmisLicense[]>(`/admin/hmis/licenses${qs}`);
      setLicenses(Array.isArray(list) ? list : []);
    } catch (e: any) {
      setError(e?.message || "Unable to load licenses.");
    } finally {
      setSavingId(null);
    }
  };

  const rotateLicenseKey = async (licenseId: string) => {
    const ok = window.confirm("Rotate this license key? The old key will stop working.");
    if (!ok) return;
    setSavingId(licenseId);
    setError(null);
    try {
      const updated = await api.patch<any>(`/admin/hmis/licenses/${licenseId}`, { rotateKey: true });
      if (updated?.licenseKey) {
        setRevealedKey(String(updated.licenseKey));
        setRevealedFacilityCode(String(updated?.facility_code || ""));
        setRevealedSuffix(String(updated?.key_suffix || ""));
        setRevealedKeyStored(true);
        setKeyRevealOpen(true);
      }
      await loadLicenses();
    } catch (e: any) {
      setError(e?.message || "Unable to rotate key.");
    } finally {
      setSavingId(null);
    }
  };

  const viewLicenseKey = async (license: HmisLicense) => {
    setSavingId(license.id);
    setError(null);
    try {
      const data = await api.get<any>(`/admin/hmis/licenses/${license.id}/key`);
      if (data?.licenseKey) {
        setRevealedKey(String(data.licenseKey));
        setRevealedFacilityCode(String(data?.facility_code || license.facility_code || ""));
        setRevealedSuffix(String(data?.key_suffix || license.key_suffix || ""));
        setRevealedKeyStored(true);
        setKeyRevealOpen(true);
      } else {
        setError("License key is not available.");
      }
    } catch (e: any) {
      setError(e?.message || "Unable to reveal license key.");
    } finally {
      setSavingId(null);
    }
  };

  const setLicenseStatus = async (license: HmisLicense, nextStatus: "ACTIVE" | "REVOKED") => {
    const message =
      nextStatus === "REVOKED"
        ? `Revoke license for ${license.facility_code}? This will immediately block access.`
        : `Reactivate license for ${license.facility_code}?`;
    const ok = window.confirm(message);
    if (!ok) return;

    setSavingId(license.id);
    setError(null);
    try {
      await api.patch(`/admin/hmis/licenses/${license.id}`, { status: nextStatus });
      await loadLicenses();
    } catch (e: any) {
      setError(e?.message || "Unable to update license status.");
    } finally {
      setSavingId(null);
    }
  };

  const deleteLicense = async (license: HmisLicense) => {
    const ok = window.confirm(`Delete license for ${license.facility_code}? This cannot be undone.`);
    if (!ok) return;
    setSavingId(license.id);
    setError(null);
    try {
      await api.del(`/admin/hmis/licenses/${license.id}`);
      await loadLicenses();
    } catch (e: any) {
      setError(e?.message || "Unable to delete license.");
    } finally {
      setSavingId(null);
    }
  };

  const openLicenseEditor = (license: HmisLicense) => {
    setEditingLicense(license);
    setLicenseSeatLimit(String(license.seat_limit ?? 10));
    setLicenseExpiresAt(String(license.expires_at ?? ""));
    setLicenseHospitalCode(String(license.key_suffix || ""));
    setLicenseFacilityLocation(String(license.facility_location || ""));
    setLicenseExtendModules(true);
    setLicenseSelectedModuleIds(
      Array.isArray(license.enabled_module_ids)
        ? Array.from(new Set(license.enabled_module_ids)).sort((a, b) => a - b)
        : [],
    );
    setLicenseModuleSearch("");
    setLicenseEditorOpen(true);
  };

  const filteredLicenseModules = useMemo(() => {
    const s = licenseModuleSearch.trim().toLowerCase();
    const base = modules
      .slice()
      .sort((a, b) => {
        const active = Number(Boolean(b.active)) - Number(Boolean(a.active));
        if (active !== 0) return active;
        const category = String(a.category || "").localeCompare(String(b.category || ""), "en");
        if (category !== 0) return category;
        const sort = Number(a.sort_order || 0) - Number(b.sort_order || 0);
        if (sort !== 0) return sort;
        return String(a.name || "").localeCompare(String(b.name || ""), "en");
      })
      .filter(Boolean);

    if (!s) return base;
    return base.filter((m) => {
      return (
        String(m.name || "").toLowerCase().includes(s) ||
        String(m.key || "").toLowerCase().includes(s) ||
        String(m.category || "").toLowerCase().includes(s) ||
        String(m.id).includes(s)
      );
    });
  }, [modules, licenseModuleSearch]);

  const toggleSelectedModule = (moduleId: number) => {
    setLicenseSelectedModuleIds((prev) => {
      if (prev.includes(moduleId)) {
        return prev.filter((id) => id !== moduleId);
      }
      return [...prev, moduleId].sort((a, b) => a - b);
    });
  };

  const setSelectedModule = (moduleId: number, selected: boolean) => {
    setLicenseSelectedModuleIds((prev) => {
      if (selected) {
        if (prev.includes(moduleId)) return prev;
        return [...prev, moduleId].sort((a, b) => a - b);
      }
      if (!prev.includes(moduleId)) return prev;
      return prev.filter((id) => id !== moduleId);
    });
  };

  function openCreateLicense() {
    setCreateFacilityCode("");
    setCreateHospitalCode("");
    setCreateFacilityLocation("");
    setCreateIsDemo(false);
    setCreateSeatLimit("10");
    setCreateDurationDays("30");
    setCreateExpiresAt("");
    setCreateIssuedToOrg("");
    setCreateIssuedToEmail("");
    setCreateAdminNote("");
    setCreateSelectedModuleIds([]);
    setCreateModuleSearch("");
    setCreateLicenseOpen(true);
  }

  const normalizeSuffix = (value: string) =>
    String(value || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 4);

  const formatKeyForDisplay = (value: string) =>
    String(value || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 32)
      .replace(/(.{4})/g, "$1-")
      .replace(/-$/, "");

  const filteredCreateModules = useMemo(() => {
    const s = createModuleSearch.trim().toLowerCase();
    const base = modules
      .slice()
      .sort((a, b) => {
        const active = Number(Boolean(b.active)) - Number(Boolean(a.active));
        if (active !== 0) return active;
        const category = String(a.category || "").localeCompare(String(b.category || ""), "en");
        if (category !== 0) return category;
        const sort = Number(a.sort_order || 0) - Number(b.sort_order || 0);
        if (sort !== 0) return sort;
        return String(a.name || "").localeCompare(String(b.name || ""), "en");
      })
      .filter(Boolean);

    if (!s) return base;
    return base.filter((m) => {
      return (
        String(m.name || "").toLowerCase().includes(s) ||
        String(m.key || "").toLowerCase().includes(s) ||
        String(m.category || "").toLowerCase().includes(s) ||
        String(m.id).includes(s)
      );
    });
  }, [modules, createModuleSearch]);

  const toggleCreateSelectedModule = (moduleId: number) => {
    setCreateSelectedModuleIds((prev) => {
      if (prev.includes(moduleId)) return prev.filter((id) => id !== moduleId);
      return [...prev, moduleId].sort((a, b) => a - b);
    });
  };

  const setCreateSelectedModule = (moduleId: number, selected: boolean) => {
    setCreateSelectedModuleIds((prev) => {
      if (selected) {
        if (prev.includes(moduleId)) return prev;
        return [...prev, moduleId].sort((a, b) => a - b);
      }
      if (!prev.includes(moduleId)) return prev;
      return prev.filter((id) => id !== moduleId);
    });
  };

  const selectAllCreateModules = () => {
    setCreateSelectedModuleIds((prev) => {
      const next = new Set(prev);
      for (const m of filteredCreateModules) next.add(m.id);
      return Array.from(next).sort((a, b) => a - b);
    });
  };

  const clearCreateModules = () => setCreateSelectedModuleIds([]);

  const createLicense = async () => {
    const facilityCode = createFacilityCode.trim();
    if (!facilityCode) {
      setError("Facility code is required.");
      return;
    }
    const hospitalCode = normalizeSuffix(createHospitalCode);
    if (!hospitalCode || hospitalCode.length !== 4) {
      setError("Hospital code must be exactly 4 characters (A–Z, 0–9).");
      return;
    }

    const seatLimit = Number(createSeatLimit);
    if (!Number.isFinite(seatLimit) || seatLimit <= 0) {
      setError("Seat limit must be a positive number.");
      return;
    }

    if (!createSelectedModuleIds.length) {
      setError("Select at least one module.");
      return;
    }

    const durationDays = createIsDemo ? 7 : Number(createDurationDays);
    const expiresAt = createIsDemo ? "" : createExpiresAt.trim();
    if (!expiresAt && (!Number.isFinite(durationDays) || durationDays <= 0)) {
      setError("Provide either an expiry date (ISO) or a positive duration (days).");
      return;
    }

    const adminNote = (() => {
      const raw = createAdminNote.trim();
      if (createIsDemo) {
        if (!raw) return "[DEMO]";
        if (raw.toUpperCase().includes("DEMO")) return raw;
        return `${raw} [DEMO]`;
      }
      return raw || undefined;
    })();

    setSavingId("create-license");
    setError(null);
    try {
      const issued = await api.post<any>("/admin/hmis/licenses", {
        facilityCode,
        hospitalCode,
        facilityLocation: createFacilityLocation.trim() || undefined,
        seatLimit,
        durationDays: expiresAt ? undefined : durationDays,
        expiresAt: expiresAt || undefined,
        enabledModuleIds: createSelectedModuleIds,
        issuedToOrg: createIssuedToOrg.trim() || undefined,
        issuedToEmail: createIssuedToEmail.trim() || undefined,
        adminNote,
        demo: Boolean(createIsDemo),
      });

      if (issued?.licenseKey) {
        setRevealedKey(String(issued.licenseKey));
        setRevealedFacilityCode(facilityCode);
        setRevealedSuffix(hospitalCode);
        setRevealedKeyStored(Boolean(issued?.licenseKeyStored ?? true));
        setKeyRevealOpen(true);
      }
      setCreateLicenseOpen(false);
      await loadLicenses();
    } catch (e: any) {
      setError(e?.message || "Unable to create license.");
    } finally {
      setSavingId(null);
    }
  };

  const selectAllFilteredModules = () => {
    setLicenseSelectedModuleIds((prev) => {
      const next = new Set(prev);
      for (const m of filteredLicenseModules) next.add(m.id);
      return Array.from(next).sort((a, b) => a - b);
    });
  };

  const clearSelectedModules = () => setLicenseSelectedModuleIds([]);

  const saveLicenseEdits = async () => {
    if (!editingLicense) return;

    const seatLimit = Number(licenseSeatLimit);
    if (!Number.isFinite(seatLimit) || seatLimit <= 0) {
      setError("Seat limit must be a positive number.");
      return;
    }
    if (!licenseSelectedModuleIds.length) {
      setError("Select at least one module.");
      return;
    }
    const hospitalCode = normalizeSuffix(licenseHospitalCode);
    if (!hospitalCode || hospitalCode.length !== 4) {
      setError("Hospital code must be exactly 4 characters (A–Z, 0–9).");
      return;
    }

    setSavingId(editingLicense.id);
    setError(null);
    try {
      await api.patch(`/admin/hmis/licenses/${editingLicense.id}`, {
        seatLimit,
        expiresAt: licenseExpiresAt.trim() ? licenseExpiresAt.trim() : null,
        enabledModuleIds: licenseSelectedModuleIds,
        extendModules: Boolean(licenseExtendModules),
        hospitalCode,
        facilityLocation: licenseFacilityLocation.trim() ? licenseFacilityLocation.trim() : null,
      });
      setLicenseEditorOpen(false);
      setEditingLicense(null);
      await loadLicenses();
    } catch (e: any) {
      setError(e?.message || "Unable to update license.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AdminShell
      title="Modules & Pricing"
      subtitle="Manage HMIS modules, plan pricing, and facility licenses."
      actions={
        <Button variant="cta-outline" size="sm" onClick={refresh} disabled={loading}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
        </Button>
      }
    >
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          className={[
            "px-3 py-2 rounded-xl text-sm font-semibold border",
            tab === "modules" ? "bg-primary/10 border-primary/20 text-primary" : "bg-background border-border text-foreground",
          ].join(" ")}
          onClick={() => setTab("modules")}
        >
          Modules
        </button>
        <button
          type="button"
          className={[
            "px-3 py-2 rounded-xl text-sm font-semibold border",
            tab === "plans" ? "bg-primary/10 border-primary/20 text-primary" : "bg-background border-border text-foreground",
          ].join(" ")}
          onClick={() => setTab("plans")}
        >
          Plans
        </button>
        <button
          type="button"
          className={[
            "px-3 py-2 rounded-xl text-sm font-semibold border",
            tab === "licenses" ? "bg-primary/10 border-primary/20 text-primary" : "bg-background border-border text-foreground",
          ].join(" ")}
          onClick={() => setTab("licenses")}
        >
          Licenses
        </button>
      </div>

      {error ? (
        <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="mt-6 rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          <Loader2 className="inline-block animate-spin mr-2" size={16} />
          Loading pricing settings...
        </div>
      ) : tab === "modules" ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <input
              className="w-full sm:w-[360px] rounded-xl border border-border bg-background px-3 py-2 text-sm"
              placeholder="Search modules (e.g. EMR, Billing, 13...)"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {filteredModules.length} module{filteredModules.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="overflow-auto rounded-2xl border border-border bg-card">
            <table className="min-w-[980px] w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-3">ID</th>
                  <th className="text-left px-4 py-3">Key</th>
                  <th className="text-left px-4 py-3">Name</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-4 py-3">Price (KES/mo)</th>
                  <th className="text-left px-4 py-3">Active</th>
                  <th className="text-right px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredModules.map((m) => (
                  <tr key={m.id} className="border-t border-border">
                    <td className="px-4 py-3 font-semibold">{m.id}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{m.key}</td>
                    <td className="px-4 py-3">
                      <input
                        className="w-full rounded-lg border border-border bg-background px-2 py-1 text-sm"
                        value={m.name}
                        onChange={(e) => updateModuleField(m.id, { name: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        className="w-full rounded-lg border border-border bg-background px-2 py-1 text-sm"
                        value={m.category || ""}
                        onChange={(e) => updateModuleField(m.id, { category: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        className="w-[140px] rounded-lg border border-border bg-background px-2 py-1 text-sm"
                        value={Number(m.price_kes || 0)}
                        onChange={(e) => updateModuleField(m.id, { price_kes: Number(e.target.value) })}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={Boolean(m.active)}
                        onChange={(e) => updateModuleField(m.id, { active: e.target.checked })}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="cta"
                        size="sm"
                        onClick={() => saveModule(m)}
                        disabled={savingId === m.id}
                      >
                        {savingId === m.id ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Save
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === "plans" ? (
        <div className="mt-6 space-y-4">
          <div className="overflow-auto rounded-2xl border border-border bg-card">
            <table className="min-w-[1400px] w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-3">Key</th>
                  <th className="text-left px-4 py-3">Name</th>
                  <th className="text-left px-4 py-3">Price (KES)</th>
                  <th className="text-left px-4 py-3">Period</th>
                  <th className="text-left px-4 py-3">Description</th>
                  <th className="text-left px-4 py-3">Features</th>
                  <th className="text-left px-4 py-3">Active</th>
                  <th className="text-right px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.key} className="border-t border-border">
                    <td className="px-4 py-3 font-semibold">{p.key}</td>
                    <td className="px-4 py-3">
                      <input
                        className="w-full rounded-lg border border-border bg-background px-2 py-1 text-sm"
                        value={p.name}
                        onChange={(e) => updatePlanField(p.key, { name: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        className="w-[160px] rounded-lg border border-border bg-background px-2 py-1 text-sm"
                        value={p.price_kes === null ? "" : Number(p.price_kes || 0)}
                        onChange={(e) =>
                          updatePlanField(p.key, {
                            price_kes: e.target.value === "" ? null : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        className="w-[140px] rounded-lg border border-border bg-background px-2 py-1 text-sm"
                        value={p.billing_period || "month"}
                        onChange={(e) => updatePlanField(p.key, { billing_period: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <textarea
                        className="w-[220px] min-h-[72px] rounded-lg border border-border bg-background px-2 py-2 text-sm"
                        value={p.description || ""}
                        onChange={(e) => updatePlanField(p.key, { description: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <textarea
                        className="w-[260px] min-h-[100px] rounded-lg border border-border bg-background px-2 py-2 text-xs"
                        placeholder="+ Included feature\n- Not included feature"
                        value={planFeatureText[p.key] ?? formatPlanFeatures(p.features)}
                        onChange={(e) => {
                          const next = e.target.value;
                          setPlanFeatureText((prev) => ({ ...prev, [p.key]: next }));
                          updatePlanField(p.key, { features: parsePlanFeatures(next) });
                        }}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={Boolean(p.active)}
                        onChange={(e) => updatePlanField(p.key, { active: e.target.checked })}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="cta"
                        size="sm"
                        onClick={() => savePlan(p)}
                        disabled={savingId === p.key}
                      >
                        {savingId === p.key ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Save
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <input
              className="w-full sm:w-[360px] rounded-xl border border-border bg-background px-3 py-2 text-sm"
              placeholder="Search by facility code (optional)"
              value={licenseFacilityQuery}
              onChange={(e) => setLicenseFacilityQuery(e.target.value)}
            />
            <Button variant="cta-outline" size="sm" onClick={openCreateLicense}>
              Create License
            </Button>
            <Button variant="cta" size="sm" onClick={loadLicenses} disabled={savingId === "licenses"}>
              {savingId === "licenses" ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Load
            </Button>
          </div>

          {licenses.length ? (
          <div className="overflow-auto rounded-2xl border border-border bg-card">
            <table className="min-w-[1320px] w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-3">Organization</th>
                  <th className="text-left px-4 py-3">Facility</th>
                  <th className="text-left px-4 py-3">Location</th>
                  <th className="text-left px-4 py-3">Key</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Expires</th>
                  <th className="text-left px-4 py-3">Seats</th>
                  <th className="text-left px-4 py-3">Modules</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {licenses.map((l) => (
                  <tr key={l.id} className="border-t border-border">
                    <td className="px-4 py-3">
                      <div className="font-semibold">{l.issued_to_org || "-"}</div>
                      <div className="text-xs text-muted-foreground">{l.issued_to_email || ""}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{l.facility_code}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{l.facility_location || "-"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                      {l.licenseKey
                        ? formatKeyForDisplay(l.licenseKey)
                        : `XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-${String(l.key_suffix || "").toUpperCase()}`}
                    </td>
                    <td className="px-4 py-3">{l.status}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {l.expires_at ? new Date(l.expires_at).toLocaleString("en-KE") : "-"}
                    </td>
                    <td className="px-4 py-3">{l.seat_limit}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {Array.isArray(l.enabled_module_ids) ? l.enabled_module_ids.length : 0}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button
                        variant="cta-outline"
                        size="sm"
                        onClick={() => openLicenseEditor(l)}
                        disabled={savingId === l.id}
                      >
                        <Pencil size={14} /> Edit
                      </Button>
                      <Button
                        variant="cta-outline"
                        size="sm"
                        onClick={() => viewLicenseKey(l)}
                        disabled={savingId === l.id}
                      >
                        View Key
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteLicense(l)}
                        disabled={savingId === l.id}
                      >
                        Delete
                      </Button>
                      {String(l.status || "").toUpperCase() === "REVOKED" ? (
                        <Button
                          variant="cta-outline"
                          size="sm"
                          onClick={() => setLicenseStatus(l, "ACTIVE")}
                          disabled={savingId === l.id}
                        >
                          Reactivate
                        </Button>
                      ) : (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setLicenseStatus(l, "REVOKED")}
                          disabled={savingId === l.id}
                        >
                          Cancel
                        </Button>
                      )}
                      <Button
                        variant="cta"
                        size="sm"
                        onClick={() => rotateLicenseKey(l.id)}
                        disabled={savingId === l.id}
                      >
                        {savingId === l.id ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />}
                        Rotate Key
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              Load licenses to manage module entitlements and renewals.
            </div>
          )}
        </div>
      )}

      <Dialog
        open={licenseEditorOpen}
        onOpenChange={(open) => {
          setLicenseEditorOpen(open);
          if (!open) setEditingLicense(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit License Modules</DialogTitle>
            <DialogDescription>
              {editingLicense ? (
                <>
                  Facility <span className="font-semibold">{editingLicense.facility_code}</span> • Status{" "}
                  <span className="font-semibold">{editingLicense.status}</span>
                </>
              ) : (
                "Update modules, seats and expiry."
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="seatLimit">Seat limit</Label>
              <Input
                id="seatLimit"
                type="number"
                min={1}
                value={licenseSeatLimit}
                onChange={(e) => setLicenseSeatLimit(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiresAt">Expires at (ISO)</Label>
              <Input
                id="expiresAt"
                placeholder="2026-12-31T23:59:59Z (leave blank for no expiry)"
                value={licenseExpiresAt}
                onChange={(e) => setLicenseExpiresAt(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Clearing this field removes the expiry date.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="licenseHospitalCode">Hospital code (4 chars)</Label>
              <Input
                id="licenseHospitalCode"
                placeholder="KDH1"
                maxLength={4}
                value={licenseHospitalCode}
                onChange={(e) => setLicenseHospitalCode(normalizeSuffix(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">
                This is stored as the key suffix. Rotate the key to issue a new key with this suffix.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="licenseFacilityLocation">Facility location</Label>
              <Input
                id="licenseFacilityLocation"
                placeholder="Nairobi, Kenya"
                value={licenseFacilityLocation}
                onChange={(e) => setLicenseFacilityLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Switch checked={licenseExtendModules} onCheckedChange={setLicenseExtendModules} />
                <span className="text-sm font-medium">
                  {licenseExtendModules ? "Extend modules" : "Replace modules"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Selected: <span className="font-semibold">{licenseSelectedModuleIds.length}</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="cta-outline" size="sm" onClick={selectAllFilteredModules}>
                Select all
              </Button>
              <Button type="button" variant="cta-outline" size="sm" onClick={clearSelectedModules}>
                Clear
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="moduleSearch">Modules</Label>
            <Input
              id="moduleSearch"
              placeholder="Search modules (e.g. Billing, EMR, 13...)"
              value={licenseModuleSearch}
              onChange={(e) => setLicenseModuleSearch(e.target.value)}
            />
            <ScrollArea className="h-[340px] rounded-xl border border-border bg-card">
              <div className="p-3 space-y-1">
                {filteredLicenseModules.length ? (
                  filteredLicenseModules.map((m) => {
                    const checked = licenseSelectedModuleIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        className={[
                          "w-full flex items-start gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                          checked ? "border-primary/30 bg-primary/5" : "border-border hover:bg-muted/40",
                        ].join(" ")}
                        onClick={() => toggleSelectedModule(m.id)}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(next) => setSelectedModule(m.id, next === true)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold">
                              {m.name} <span className="text-xs text-muted-foreground">#{m.id}</span>
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {m.category}
                              {m.active ? "" : " • Inactive"}
                            </span>
                          </div>
                          {m.description ? (
                            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{m.description}</p>
                          ) : null}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-sm text-muted-foreground p-2">No modules found.</p>
                )}
              </div>
            </ScrollArea>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="cta-outline"
              onClick={() => {
                setLicenseEditorOpen(false);
                setEditingLicense(null);
              }}
              disabled={savingId === (editingLicense?.id || "")}
            >
              Cancel
            </Button>
            <Button type="button" variant="cta" onClick={saveLicenseEdits} disabled={savingId === (editingLicense?.id || "")}>
              {savingId === (editingLicense?.id || "") ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createLicenseOpen} onOpenChange={setCreateLicenseOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Facility License</DialogTitle>
            <DialogDescription>Issue a new HMIS license key and choose which modules are enabled.</DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl border border-border bg-muted/20 px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">Demo key (7 days)</p>
              <p className="text-xs text-muted-foreground">
                For testing only. Automatically expires after 7 days.
              </p>
            </div>
            <Switch
              checked={createIsDemo}
              onCheckedChange={(next) => {
                setCreateIsDemo(Boolean(next));
                if (next) {
                  setCreateDurationDays("7");
                  setCreateExpiresAt("");
                }
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="createFacilityCode">Facility code</Label>
              <Input
                id="createFacilityCode"
                placeholder="KDH-2026-001"
                value={createFacilityCode}
                onChange={(e) => setCreateFacilityCode(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="createHospitalCode">Hospital code (4 chars)</Label>
              <Input
                id="createHospitalCode"
                placeholder="KDH1"
                value={createHospitalCode}
                maxLength={4}
                onChange={(e) => setCreateHospitalCode(normalizeSuffix(e.target.value))}
              />
              <p className="text-xs text-muted-foreground">License keys are 32 characters and end with this code.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="createSeatLimit">Seat limit</Label>
              <Input
                id="createSeatLimit"
                type="number"
                min={1}
                value={createSeatLimit}
                onChange={(e) => setCreateSeatLimit(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="createDurationDays">Duration (days)</Label>
              <Input
                id="createDurationDays"
                type="number"
                min={1}
                value={createDurationDays}
                onChange={(e) => setCreateDurationDays(e.target.value)}
                disabled={createIsDemo}
              />
              <p className="text-xs text-muted-foreground">Used only if “Expires at” is blank.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="createExpiresAt">Expires at (ISO)</Label>
              <Input
                id="createExpiresAt"
                placeholder="2026-12-31T23:59:59Z"
                value={createExpiresAt}
                onChange={(e) => setCreateExpiresAt(e.target.value)}
                disabled={createIsDemo}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="createFacilityLocation">Facility location</Label>
              <Input
                id="createFacilityLocation"
                placeholder="Nairobi, Kenya"
                value={createFacilityLocation}
                onChange={(e) => setCreateFacilityLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="createIssuedToOrg">Issued to organization (optional)</Label>
              <Input
                id="createIssuedToOrg"
                placeholder="Kenyatta District Hospital"
                value={createIssuedToOrg}
                onChange={(e) => setCreateIssuedToOrg(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="createIssuedToEmail">Issued to email (optional)</Label>
              <Input
                id="createIssuedToEmail"
                placeholder="admin@hospital.co.ke"
                value={createIssuedToEmail}
                onChange={(e) => setCreateIssuedToEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="createAdminNote">Admin note (optional)</Label>
            <Input
              id="createAdminNote"
              placeholder="Issued manually"
              value={createAdminNote}
              onChange={(e) => setCreateAdminNote(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-xs text-muted-foreground">
              Selected: <span className="font-semibold">{createSelectedModuleIds.length}</span> • Showing{" "}
              <span className="font-semibold">{filteredCreateModules.length}</span> module
              {filteredCreateModules.length === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              <Button type="button" variant="cta-outline" size="sm" onClick={selectAllCreateModules}>
                Select all
              </Button>
              <Button type="button" variant="cta-outline" size="sm" onClick={clearCreateModules}>
                Clear
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-end justify-between gap-3 flex-wrap">
              <Label htmlFor="createModuleSearch">Modules</Label>
              <p className="text-xs text-muted-foreground">
                Total: <span className="font-semibold">{modules.length}</span>
              </p>
            </div>
            <Input
              id="createModuleSearch"
              placeholder="Search modules (e.g. Billing, EMR, 13...)"
              value={createModuleSearch}
              onChange={(e) => setCreateModuleSearch(e.target.value)}
            />
            <ScrollArea className="h-[340px] rounded-xl border border-border bg-card">
              <div className="p-3 space-y-1">
                {modules.length === 0 ? (
                  <div className="p-2">
                    <p className="text-sm text-muted-foreground">
                      No modules loaded yet. Click <span className="font-semibold">Refresh</span> at the top of the page.
                    </p>
                  </div>
                ) : filteredCreateModules.length ? (
                  filteredCreateModules.map((m) => {
                    const checked = createSelectedModuleIds.includes(m.id);
                    return (
                      <button
                        key={`create:${m.id}`}
                        type="button"
                        className={[
                          "w-full flex items-start gap-3 rounded-lg border px-3 py-2 text-left transition-colors",
                          checked ? "border-primary/30 bg-primary/5" : "border-border hover:bg-muted/40",
                        ].join(" ")}
                        onClick={() => toggleCreateSelectedModule(m.id)}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(next) => setCreateSelectedModule(m.id, next === true)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold">
                              {m.name} <span className="text-xs text-muted-foreground">#{m.id}</span>
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {m.category}
                              {m.active ? "" : " • Inactive"}
                            </span>
                          </div>
                          {m.description ? (
                            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{m.description}</p>
                          ) : null}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-sm text-muted-foreground p-2">No modules found.</p>
                )}
              </div>
            </ScrollArea>
          </div>

          <DialogFooter>
            <Button type="button" variant="cta-outline" onClick={() => setCreateLicenseOpen(false)} disabled={savingId === "create-license"}>
              Cancel
            </Button>
            <Button type="button" variant="cta" onClick={createLicense} disabled={savingId === "create-license"}>
              {savingId === "create-license" ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />}
              Issue license key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={keyRevealOpen} onOpenChange={setKeyRevealOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>License Key</DialogTitle>
            <DialogDescription>
              Share this key with the facility. It ends with <span className="font-semibold">{revealedSuffix || "----"}</span>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="licenseKeyValue">Key</Label>
            <Input id="licenseKeyValue" value={formatKeyForDisplay(revealedKey)} readOnly />
            {!revealedKeyStored ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3">
                <p className="text-xs font-bold text-destructive">Save this key now</p>
                <p className="text-xs text-destructive/80 mt-1">
                  Key storage is not enabled, so you won’t be able to reveal this key later from the dashboard. Configure{" "}
                  <span className="font-semibold">HMIS_LICENSE_KEY_ENCRYPTION_KEY</span> and rotate the key once to store it.
                </p>
              </div>
            ) : null}
            {revealedFacilityCode ? (
              <p className="text-xs text-muted-foreground">
                Facility: <span className="font-semibold">{revealedFacilityCode}</span>
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="cta-outline"
              onClick={() => {
                try {
                  if (navigator?.clipboard?.writeText) {
                    navigator.clipboard.writeText(String(revealedKey || "").trim());
                  } else {
                    window.prompt("Copy license key:", String(revealedKey || "").trim());
                  }
                } catch {
                  window.prompt("Copy license key:", String(revealedKey || "").trim());
                }
              }}
            >
              Copy
            </Button>
            <Button type="button" variant="cta" onClick={() => setKeyRevealOpen(false)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
