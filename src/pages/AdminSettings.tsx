import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ScrollAnimate from "@/components/ScrollAnimate";
import { MarketingOfficial, MarketingSocialLink, useMarketingSettings } from "@/context/MarketingSettingsContext";
import AdminShell from "@/components/AdminShell";
import {
  Loader2,
  Save,
  Image as ImageIcon,
  Mail,
  Phone,
  MapPin,
  Trash2,
  Plus,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
  Youtube,
  Globe,
} from "lucide-react";

const AdminSettings = () => {
  const navigate = useNavigate();
  const { admin, effective, settings, upsert, error, loading } = useMarketingSettings();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    hero_badge_text: effective.heroBadgeText,
    hero_title: effective.heroTitle,
    hero_title_accent: effective.heroTitleAccent,
    hero_subtitle: effective.heroSubtitle,
    hero_description: effective.heroDescription,
    hero_image_url: effective.heroImageUrl || "",
    contact_email: effective.contactEmail,
    contact_phone: effective.contactPhone,
    contact_address_lines: effective.contactAddressLines.join("\n"),
    officials: effective.officials as MarketingOfficial[],
    social_links: effective.socialLinks as MarketingSocialLink[],
    app_android_url: effective.appAndroidUrl,
    app_ios_url: effective.appIosUrl,
    desktop_release_page_url: effective.desktopDownloads.releasePageUrl,
    desktop_windows_setup_exe_url: effective.desktopDownloads.windowsSetupExeUrl,
    desktop_windows_msi_url: effective.desktopDownloads.windowsMsiUrl,
    desktop_macos_dmg_url: effective.desktopDownloads.macosDmgUrl,
    desktop_linux_appimage_url: effective.desktopDownloads.linuxAppImageUrl,
    desktop_linux_deb_url: effective.desktopDownloads.linuxDebUrl,
    desktop_linux_rpm_url: effective.desktopDownloads.linuxRpmUrl,
    desktop_updater_latest_json_url: effective.desktopDownloads.updaterLatestJsonUrl,
    map_location_label: effective.mapLocationLabel,
    map_embed_url: effective.mapEmbedUrl,
  });

  const canEdit = admin.isAuthenticated && admin.isAdmin;

  const newOfficialId = () => {
    // crypto.randomUUID exists in modern browsers; fallback keeps ids stable enough for admin editing.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const c: any = typeof crypto !== "undefined" ? crypto : null;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
    return `off_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  };

  useEffect(() => {
    // If not logged in, go to auth. If logged in but not admin, go home.
    if (loading) return;
    if (!admin.isAuthenticated) {
      navigate("/auth");
      return;
    }
    if (!admin.isAdmin) {
      navigate("/");
    }
  }, [admin.isAuthenticated, admin.isAdmin, navigate]);

  useEffect(() => {
    // When settings change, refresh defaults in the form (without losing in-progress edits if user started typing).
    // This will only run on first load for most sessions.
    if (!settings) return;
    const desktopRaw = (settings as any).desktop_downloads;
    const desktop =
      desktopRaw && typeof desktopRaw === "object" && !Array.isArray(desktopRaw) ? desktopRaw : null;
    const desktopField = (key: string, fallback: string) =>
      typeof desktop?.[key] === "string" ? String(desktop[key]) : fallback;
    setForm((prev) => ({
      ...prev,
      hero_badge_text: settings.hero_badge_text ?? prev.hero_badge_text,
      hero_title: settings.hero_title ?? prev.hero_title,
      hero_title_accent: settings.hero_title_accent ?? prev.hero_title_accent,
      hero_subtitle: settings.hero_subtitle ?? prev.hero_subtitle,
      hero_description: settings.hero_description ?? prev.hero_description,
      hero_image_url: settings.hero_image_url ?? prev.hero_image_url,
      contact_email: settings.contact_email ?? prev.contact_email,
      contact_phone: settings.contact_phone ?? prev.contact_phone,
      contact_address_lines: Array.isArray(settings.contact_address_lines)
        ? settings.contact_address_lines.join("\n")
        : prev.contact_address_lines,
      officials: Array.isArray((settings as any).officials)
        ? ((settings as any).officials as MarketingOfficial[])
        : prev.officials,
      social_links: Array.isArray((settings as any).social_links)
        ? ((settings as any).social_links as MarketingSocialLink[])
        : prev.social_links,
      app_android_url: (settings as any).app_android_url ?? prev.app_android_url,
      app_ios_url: (settings as any).app_ios_url ?? prev.app_ios_url,
      desktop_release_page_url: desktopField("release_page_url", prev.desktop_release_page_url),
      desktop_windows_setup_exe_url: desktopField(
        "windows_setup_exe_url",
        prev.desktop_windows_setup_exe_url,
      ),
      desktop_windows_msi_url: desktopField("windows_msi_url", prev.desktop_windows_msi_url),
      desktop_macos_dmg_url: desktopField("macos_dmg_url", prev.desktop_macos_dmg_url),
      desktop_linux_appimage_url: desktopField(
        "linux_appimage_url",
        prev.desktop_linux_appimage_url,
      ),
      desktop_linux_deb_url: desktopField("linux_deb_url", prev.desktop_linux_deb_url),
      desktop_linux_rpm_url: desktopField("linux_rpm_url", prev.desktop_linux_rpm_url),
      desktop_updater_latest_json_url: desktopField(
        "updater_latest_json_url",
        prev.desktop_updater_latest_json_url,
      ),
      map_location_label: (settings as any).map_location_label ?? prev.map_location_label,
      map_embed_url: (settings as any).map_embed_url ?? prev.map_embed_url,
    }));
  }, [settings]);

  const previewTitle = useMemo(() => {
    const t = form.hero_title.trim() || "Transforming Healthcare in Kenya";
    const a = form.hero_title_accent.trim() || "with Smart Digital Solutions";
    return { t, a };
  }, [form.hero_title, form.hero_title_accent]);

  const handleSave = async () => {
    if (!canEdit) return;
    setSaving(true);
    setMessage(null);
    try {
      const addressLines = form.contact_address_lines
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      const officials = (Array.isArray(form.officials) ? form.officials : [])
        .map((o) => ({
          id: (o.id || "").trim(),
          name: (o.name || "").trim(),
          position: (o.position || "").trim(),
          imageUrl: o.imageUrl?.trim() ? o.imageUrl.trim() : undefined,
          bio: o.bio?.trim() ? o.bio.trim() : undefined,
        }))
        .filter((o) => o.id && o.name && o.position);

      const socialLinks = (Array.isArray(form.social_links) ? form.social_links : [])
        .map((s) => ({
          id: (s.id || "").trim(),
          platform: (s.platform || "").trim(),
          label: (s.label || "").trim(),
          url: (s.url || "").trim(),
        }))
        .filter((s) => s.id && s.platform && s.label && s.url);

      const desktopDownloadsRaw = {
        release_page_url: form.desktop_release_page_url.trim(),
        windows_setup_exe_url: form.desktop_windows_setup_exe_url.trim(),
        windows_msi_url: form.desktop_windows_msi_url.trim(),
        macos_dmg_url: form.desktop_macos_dmg_url.trim(),
        linux_appimage_url: form.desktop_linux_appimage_url.trim(),
        linux_deb_url: form.desktop_linux_deb_url.trim(),
        linux_rpm_url: form.desktop_linux_rpm_url.trim(),
        updater_latest_json_url: form.desktop_updater_latest_json_url.trim(),
      };
      const desktop_downloads = Object.fromEntries(
        Object.entries(desktopDownloadsRaw).filter(([, v]) => Boolean(String(v || "").trim())),
      );

      await upsert({
        hero_badge_text: form.hero_badge_text.trim() || null,
        hero_title: form.hero_title.trim() || null,
        hero_title_accent: form.hero_title_accent.trim() || null,
        hero_subtitle: form.hero_subtitle.trim() || null,
        hero_description: form.hero_description.trim() || null,
        hero_image_url: form.hero_image_url.trim() || null,
        contact_email: form.contact_email.trim() || null,
        contact_phone: form.contact_phone.trim() || null,
        contact_address_lines: addressLines.length ? addressLines : null,
        officials,
        social_links: socialLinks,
        app_android_url: form.app_android_url.trim() || null,
        app_ios_url: form.app_ios_url.trim() || null,
        desktop_downloads: Object.keys(desktop_downloads).length ? desktop_downloads : null,
        map_location_label: form.map_location_label.trim() || null,
        map_embed_url: form.map_embed_url.trim() || null,
      });
      setMessage("Settings saved.");
    } catch {
      // error already set via context
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Website Settings"
      subtitle="Control hero content, contact info, map, download links, officials and social links."
      actions={
        <Button variant="cta" size="sm" onClick={handleSave} disabled={!canEdit || saving}>
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? "Saving..." : "Save"}
        </Button>
      }
    >
      <div className="grid lg:grid-cols-2 gap-8">
        <ScrollAnimate>
          <div className="bg-card rounded-2xl border border-border p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-primary mb-1">Hero Section</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Controls the homepage headline, supporting text, and image.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Badge Text</label>
                <input
                  value={form.hero_badge_text}
                  onChange={(e) => setForm({ ...form, hero_badge_text: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="MediLink Kenya: App + HMIS"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Title</label>
                  <input
                    value={form.hero_title}
                    onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="Transforming Healthcare in Kenya"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-card-foreground mb-1.5 block">Accent</label>
                  <input
                    value={form.hero_title_accent}
                    onChange={(e) => setForm({ ...form, hero_title_accent: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="with Smart Digital Solutions"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Subtitle</label>
                <input
                  value={form.hero_subtitle}
                  onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="One organization. Two products..."
                />
              </div>

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Description</label>
                <textarea
                  rows={4}
                  value={form.hero_description}
                  onChange={(e) => setForm({ ...form, hero_description: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-y"
                  placeholder="Short supporting paragraph..."
                />
              </div>

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Hero Image URL</label>
                <div className="relative">
                  <ImageIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={form.hero_image_url}
                    onChange={(e) => setForm({ ...form, hero_image_url: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="https://..."
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Tip: use a hosted image URL. Leave blank to use the default website image.
                </p>
              </div>
            </div>

            {error && <p className="text-destructive text-sm mt-5">{error}</p>}
            {message && <p className="text-accent text-sm mt-5">{message}</p>}
          </div>
        </ScrollAnimate>

        <ScrollAnimate delay={120}>
          <div className="bg-card rounded-2xl border border-border p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-primary mb-1">Contact Information</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Used in the footer, legal pages, and contact page.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={form.contact_email}
                    onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="info@medilink.co.ke"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Phone</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={form.contact_phone}
                    onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="+254 700 000 000"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Address Lines</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3 top-4 text-muted-foreground" />
                  <textarea
                    rows={4}
                    value={form.contact_address_lines}
                    onChange={(e) => setForm({ ...form, contact_address_lines: e.target.value })}
                    className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-y"
                    placeholder={"Line 1\nLine 2"}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">One line per row.</p>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-border bg-background p-5">
              <p className="text-sm font-bold text-foreground mb-1">Preview</p>
              <p className="text-xs text-muted-foreground mb-4">Homepage headline preview</p>
              <div className="rounded-xl bg-[hsl(215,67%,12%)] p-6 text-white border border-white/10">
                <p className="text-xs text-white/65 mb-3">{form.hero_badge_text || effective.heroBadgeText}</p>
                <p className="text-2xl font-extrabold leading-tight">
                  {previewTitle.t}{" "}
                  <span className="text-accent">{previewTitle.a}</span>.
                </p>
                <p className="text-white/65 mt-3 text-sm">
                  {form.hero_subtitle || effective.heroSubtitle}
                </p>
              </div>
            </div>
          </div>
        </ScrollAnimate>
      </div>

      <div className="mt-10">
        <ScrollAnimate>
          <div className="bg-card rounded-2xl border border-border p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-primary mb-1">App Download Links</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Used on the Products page download buttons.
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Android (Play Store)</label>
                <input
                  value={form.app_android_url}
                  onChange={(e) => setForm({ ...form, app_android_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://play.google.com/store/apps/details?id=..."
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">iOS (App Store)</label>
                <input
                  value={form.app_ios_url}
                  onChange={(e) => setForm({ ...form, app_ios_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://apps.apple.com/app/..."
                />
              </div>
            </div>

            <p className="text-xs text-muted-foreground mt-3">
              Leave blank to hide a button. Tip: always use a full URL starting with{" "}
              <span className="font-mono">https://</span>.
            </p>
          </div>
        </ScrollAnimate>
      </div>

      <div className="mt-10">
        <ScrollAnimate>
          <div className="bg-card rounded-2xl border border-border p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-primary mb-1">HMIS Desktop Downloads</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Used in the HMIS download section. Tip: GitHub supports stable links like{" "}
              <span className="font-mono">.../releases/latest/download/&lt;filename&gt;</span>.
            </p>

            <div className="grid lg:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Release page URL</label>
                <input
                  value={form.desktop_release_page_url}
                  onChange={(e) => setForm({ ...form, desktop_release_page_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://github.com/<owner>/<repo>/releases/latest"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Windows (setup.exe)</label>
                <input
                  value={form.desktop_windows_setup_exe_url}
                  onChange={(e) => setForm({ ...form, desktop_windows_setup_exe_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://github.com/<owner>/<repo>/releases/latest/download/Medilink.HMIS_x64-setup.exe"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Windows (msi)</label>
                <input
                  value={form.desktop_windows_msi_url}
                  onChange={(e) => setForm({ ...form, desktop_windows_msi_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://github.com/<owner>/<repo>/releases/latest/download/Medilink.HMIS_x64_en-US.msi"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">macOS (dmg)</label>
                <input
                  value={form.desktop_macos_dmg_url}
                  onChange={(e) => setForm({ ...form, desktop_macos_dmg_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://github.com/<owner>/<repo>/releases/latest/download/Medilink.HMIS_aarch64.dmg"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Linux (AppImage)</label>
                <input
                  value={form.desktop_linux_appimage_url}
                  onChange={(e) => setForm({ ...form, desktop_linux_appimage_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://github.com/<owner>/<repo>/releases/latest/download/Medilink.HMIS_amd64.AppImage"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Linux (deb)</label>
                <input
                  value={form.desktop_linux_deb_url}
                  onChange={(e) => setForm({ ...form, desktop_linux_deb_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://github.com/<owner>/<repo>/releases/latest/download/Medilink.HMIS_amd64.deb"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Linux (rpm)</label>
                <input
                  value={form.desktop_linux_rpm_url}
                  onChange={(e) => setForm({ ...form, desktop_linux_rpm_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://github.com/<owner>/<repo>/releases/latest/download/Medilink.HMIS-0.1.3-1.x86_64.rpm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Updater (latest.json)</label>
                <input
                  value={form.desktop_updater_latest_json_url}
                  onChange={(e) => setForm({ ...form, desktop_updater_latest_json_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://github.com/<owner>/<repo>/releases/latest/download/latest.json"
                />
              </div>
            </div>

            <p className="text-xs text-muted-foreground mt-3">
              Leave blank to hide a specific format. The website will fall back to the release page if needed.
            </p>
          </div>
        </ScrollAnimate>
      </div>

      <div className="mt-10">
        <ScrollAnimate>
          <div className="bg-card rounded-2xl border border-border p-8 shadow-xl">
            <h2 className="text-xl font-extrabold text-primary mb-1">Contact Page Map</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Update the map location shown on the Contact page.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Location Label</label>
                <input
                  value={form.map_location_label}
                  onChange={(e) => setForm({ ...form, map_location_label: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="Westlands, Nairobi"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Google Maps Embed URL</label>
                <textarea
                  rows={3}
                  value={form.map_embed_url}
                  onChange={(e) => setForm({ ...form, map_embed_url: e.target.value })}
                  disabled={!canEdit}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-y"
                  placeholder="https://www.google.com/maps/embed?pb=..."
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Use Google Maps: Share or Embed a map, then copy the iframe URL that starts with{" "}
                  <span className="font-mono">https://www.google.com/maps/embed</span>.
                </p>
              </div>
            </div>
          </div>
        </ScrollAnimate>
      </div>

      <div className="mt-10">
        <ScrollAnimate>
          <div className="bg-card rounded-2xl border border-border p-8 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-primary mb-1">Social Links</h2>
                <p className="text-sm text-muted-foreground">
                  Set the social links shown in the footer and contact sections.
                </p>
              </div>
              <Button
                variant="cta-outline"
                size="sm"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    social_links: [
                      ...p.social_links,
                      { id: newOfficialId(), platform: "linkedin", label: "LinkedIn", url: "" },
                    ],
                  }))
                }
                disabled={!canEdit}
              >
                <Plus size={16} /> Add Link
              </Button>
            </div>

            <div className="space-y-4">
              {form.social_links.map((s, idx) => {
                const Icon =
                  s.platform === "linkedin"
                    ? Linkedin
                    : s.platform === "twitter"
                      ? Twitter
                      : s.platform === "instagram"
                        ? Instagram
                        : s.platform === "facebook"
                          ? Facebook
                          : s.platform === "youtube"
                            ? Youtube
                            : Globe;
                return (
                  <div
                    key={s.id}
                    className="rounded-2xl border border-border bg-background p-5 flex flex-col lg:flex-row gap-4 lg:items-end"
                  >
                    <div className="flex-1 grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium text-card-foreground mb-1.5 block">Platform</label>
                        <div className="relative">
                          <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <select
                            value={s.platform}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                social_links: p.social_links.map((x) =>
                                  x.id === s.id
                                    ? {
                                        ...x,
                                        platform: e.target.value,
                                        label:
                                          e.target.value === "twitter"
                                            ? "X / Twitter"
                                            : e.target.value.charAt(0).toUpperCase() +
                                              e.target.value.slice(1),
                                      }
                                    : x
                                ),
                              }))
                            }
                            disabled={!canEdit}
                            className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                          >
                            <option value="linkedin">LinkedIn</option>
                            <option value="twitter">X / Twitter</option>
                            <option value="facebook">Facebook</option>
                            <option value="instagram">Instagram</option>
                            <option value="youtube">YouTube</option>
                            <option value="website">Website</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-card-foreground mb-1.5 block">Label</label>
                        <input
                          value={s.label}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              social_links: p.social_links.map((x) =>
                                x.id === s.id ? { ...x, label: e.target.value } : x
                              ),
                            }))
                          }
                          disabled={!canEdit}
                          className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                          placeholder="LinkedIn"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-card-foreground mb-1.5 block">URL</label>
                        <input
                          value={s.url}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              social_links: p.social_links.map((x) =>
                                x.id === s.id ? { ...x, url: e.target.value } : x
                              ),
                            }))
                          }
                          disabled={!canEdit}
                          className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                          placeholder="https://..."
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-3">
                      <div className="text-xs text-muted-foreground">
                        {idx === 0 ? "Shown in footer" : null}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setForm((p) => ({ ...p, social_links: p.social_links.filter((x) => x.id !== s.id) }))
                        }
                        disabled={!canEdit}
                        title="Remove"
                      >
                        <Trash2 size={16} className="text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-muted-foreground mt-5">
              Tip: use full URLs starting with <span className="font-mono">https://</span>.
            </p>
          </div>
        </ScrollAnimate>
      </div>

      <div className="mt-10">
        <ScrollAnimate>
          <div className="bg-card rounded-2xl border border-border p-8 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-primary mb-1">Organization Officials</h2>
                <p className="text-sm text-muted-foreground">
                  Manage public-facing officials shown on the About page (e.g., Founder, CEO).
                </p>
              </div>
              <Button
                variant="cta-outline"
                size="sm"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    officials: [
                      ...p.officials,
                      { id: newOfficialId(), name: "", position: "", imageUrl: "", bio: "" },
                    ],
                  }))
                }
                disabled={!canEdit}
              >
                <Plus size={16} /> Add Official
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {form.officials.map((o) => (
                <div key={o.id} className="rounded-2xl border border-border bg-background p-6">
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted border border-border shrink-0">
                        {o.imageUrl ? (
                          <img
                            src={o.imageUrl}
                            alt={o.name || "Official"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                            IMG
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground leading-tight">
                          {o.name?.trim() || "New official"}
                        </p>
                        <p className="text-xs text-muted-foreground">{o.position?.trim() || "Position"}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setForm((p) => ({ ...p, officials: p.officials.filter((x) => x.id !== o.id) }))
                      }
                      disabled={!canEdit || form.officials.length <= 1}
                      title={form.officials.length <= 1 ? "Keep at least one official" : "Remove"}
                    >
                      <Trash2 size={16} className="text-destructive" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-1.5 block">Name</label>
                      <input
                        value={o.name}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            officials: p.officials.map((x) => (x.id === o.id ? { ...x, name: e.target.value } : x)),
                          }))
                        }
                        className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="Full name"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-1.5 block">Position</label>
                      <input
                        value={o.position}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            officials: p.officials.map((x) =>
                              x.id === o.id ? { ...x, position: e.target.value } : x
                            ),
                          }))
                        }
                        className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        placeholder="Founder & CEO"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-1.5 block">Image URL</label>
                      <div className="relative">
                        <ImageIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          value={o.imageUrl || ""}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              officials: p.officials.map((x) =>
                                x.id === o.id ? { ...x, imageUrl: e.target.value } : x
                              ),
                            }))
                          }
                          className="w-full bg-background border border-input rounded-xl pl-10 pr-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                          placeholder="/Almalick.png or https://..."
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">Use a public URL or a file in `public/`.</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-card-foreground mb-1.5 block">Bio (optional)</label>
                      <textarea
                        rows={3}
                        value={o.bio || ""}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            officials: p.officials.map((x) => (x.id === o.id ? { ...x, bio: e.target.value } : x)),
                          }))
                        }
                        className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-y"
                        placeholder="Short public bio..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground mt-5">
              Tip: click the main Save button at the top to publish changes.
            </p>
          </div>
        </ScrollAnimate>
      </div>
    </AdminShell>
  );
};

export default AdminSettings;
