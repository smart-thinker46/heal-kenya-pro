import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { CONTACT, LINKS, SITE, SOCIALS } from "@/content/site";
import { getSession, onAuthChange } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";

export type MarketingOfficial = {
  id: string;
  name: string;
  position: string;
  imageUrl?: string;
  bio?: string;
};

export type MarketingSocialLink = {
  id: string;
  platform: string;
  label: string;
  url: string;
};

export type DesktopDownloadsConfig = {
  releasePageUrl: string;
  windowsSetupExeUrl: string;
  windowsMsiUrl: string;
  macosDmgUrl: string;
  linuxAppImageUrl: string;
  linuxDebUrl: string;
  linuxRpmUrl: string;
  updaterLatestJsonUrl: string;
};

export type MarketingSettings = {
  id: number;
  hero_badge_text: string | null;
  hero_title: string | null;
  hero_title_accent: string | null;
  hero_subtitle: string | null;
  hero_description: string | null;
  hero_image_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_address_lines: string[] | null;
  officials: any[] | null;
  social_links: any[] | null;
  app_android_url: string | null;
  app_ios_url: string | null;
  map_location_label: string | null;
  map_embed_url: string | null;
  desktop_downloads: any | null;
  updated_at: string | null;
};

type MarketingSettingsContextValue = {
  loading: boolean;
  error: string | null;
  settings: MarketingSettings | null;
  effective: {
    heroBadgeText: string;
    heroTitle: string;
    heroTitleAccent: string;
    heroSubtitle: string;
    heroDescription: string;
    heroImageUrl: string | null;
    contactEmail: string;
    contactPhone: string;
    contactAddressLines: string[];
    officials: MarketingOfficial[];
    socialLinks: MarketingSocialLink[];
    appAndroidUrl: string;
    appIosUrl: string;
    desktopDownloads: DesktopDownloadsConfig;
    mapLocationLabel: string;
    mapEmbedUrl: string;
  };
  admin: {
    isAuthenticated: boolean;
    email: string | null;
    isAdmin: boolean;
  };
  refresh: () => Promise<void>;
  upsert: (next: Partial<MarketingSettings>) => Promise<void>;
};

const MarketingSettingsContext = createContext<MarketingSettingsContextValue | null>(null);

export function MarketingSettingsProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<MarketingSettings | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const normalizeOutboundUrl = useCallback((value: any) => {
    const raw = String(value ?? "").trim();
    if (!raw) return "";
    if (raw === "#") return "#";
    if (raw.startsWith("/")) return raw;
    if (/^(mailto:|tel:)/i.test(raw)) return raw;
    if (/^https?:\/\//i.test(raw)) return raw;
    if (/^\/\//.test(raw)) return `https:${raw}`;
    return `https://${raw}`;
  }, []);

  const fetchSettings = useCallback(async () => {
    setError(null);
    try {
      const data = await api.get<MarketingSettings | null>("/marketing-settings");
      setSettings(data ?? null);
    } catch (e: any) {
      setError("Unable to load site settings right now.");
      // Keep existing settings if already loaded.
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    await fetchSettings();
    setLoading(false);
  }, [fetchSettings]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      await fetchSettings();
      if (!mounted) return;
      const session = getSession();
      const email = session?.user?.email || null;
      setAdminEmail(email);
      setIsAuthenticated(Boolean(session));
      setLoading(false);
    })();

    const unsubscribe = onAuthChange(() => {
      const session = getSession();
      const email = session?.user?.email || null;
      setAdminEmail(email);
      setIsAuthenticated(Boolean(session));
    });

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [fetchSettings]);

  const upsert = useCallback(async (next: Partial<MarketingSettings>) => {
    setError(null);
    const payload: any = {
      id: 1,
      ...next,
      updated_at: new Date().toISOString(),
    };
    try {
      const data = await api.put<MarketingSettings>("/admin/marketing-settings", payload);
      setSettings(data ?? null);
    } catch (err: any) {
      setError(err?.message || "Unable to save settings.");
      throw err;
    }
  }, []);

  const defaultOfficials: MarketingOfficial[] = useMemo(() => {
    return [
      {
        id: "founder",
        name: "Almalick",
        position: "Founder & CEO",
        imageUrl: "/Almalick.png",
        bio: "Building secure, Kenya-ready healthcare software across MediLink App and MediLink HMIS.",
      },
    ];
  }, []);

  const defaultSocialLinks: MarketingSocialLink[] = useMemo(() => {
    const links: MarketingSocialLink[] = [];
    if (SOCIALS.linkedin && SOCIALS.linkedin !== "#") {
      links.push({ id: "linkedin", platform: "linkedin", label: "LinkedIn", url: SOCIALS.linkedin });
    }
    if (SOCIALS.twitter && SOCIALS.twitter !== "#") {
      links.push({ id: "twitter", platform: "twitter", label: "X / Twitter", url: SOCIALS.twitter });
    }
    return links;
  }, []);

  const normalizeDesktopDownloads = useCallback((raw: any): DesktopDownloadsConfig => {
    const obj = raw && typeof raw === "object" ? raw : {};
    const toUrl = (value: any) => normalizeOutboundUrl(value);
    return {
      releasePageUrl: toUrl(obj.release_page_url) || LINKS.desktopRelease,
      windowsSetupExeUrl: toUrl(obj.windows_setup_exe_url),
      windowsMsiUrl: toUrl(obj.windows_msi_url),
      macosDmgUrl: toUrl(obj.macos_dmg_url),
      linuxAppImageUrl: toUrl(obj.linux_appimage_url),
      linuxDebUrl: toUrl(obj.linux_deb_url),
      linuxRpmUrl: toUrl(obj.linux_rpm_url),
      updaterLatestJsonUrl: toUrl(obj.updater_latest_json_url),
    };
  }, [normalizeOutboundUrl]);

  const effective = useMemo(() => {
    const officialsRaw = (Array.isArray(settings?.officials) ? settings?.officials : []) as any[];
    const officials: MarketingOfficial[] = officialsRaw
      .map((o) => {
        if (!o || typeof o !== "object") return null;
        const id = typeof (o as any).id === "string" ? (o as any).id.trim() : "";
        const name = typeof (o as any).name === "string" ? (o as any).name.trim() : "";
        const position = typeof (o as any).position === "string" ? (o as any).position.trim() : "";
        if (!id || !name || !position) return null;
        const imageUrl = typeof (o as any).imageUrl === "string" ? (o as any).imageUrl.trim() : undefined;
        const bio = typeof (o as any).bio === "string" ? (o as any).bio.trim() : undefined;
        return { id, name, position, imageUrl, bio } satisfies MarketingOfficial;
      })
      .filter(Boolean) as MarketingOfficial[];

    const socialsRaw = (Array.isArray(settings?.social_links) ? settings?.social_links : []) as any[];
    const socialLinks: MarketingSocialLink[] = socialsRaw
      .map((s) => {
        if (!s || typeof s !== "object") return null;
        const id = typeof (s as any).id === "string" ? (s as any).id.trim() : "";
        const platform = typeof (s as any).platform === "string" ? (s as any).platform.trim() : "";
        const label = typeof (s as any).label === "string" ? (s as any).label.trim() : "";
        const url = typeof (s as any).url === "string" ? (s as any).url.trim() : "";
        if (!id || !platform || !label || !url) return null;
        if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url) && !/^tel:/i.test(url) && url !== "#") {
          // Keep it, but still require non-empty. Admin UI will guide.
        }
        return { id, platform, label, url } satisfies MarketingSocialLink;
      })
      .filter(Boolean) as MarketingSocialLink[];

    const desktopDownloads = normalizeDesktopDownloads((settings as any)?.desktop_downloads);

    return {
      heroBadgeText: settings?.hero_badge_text?.trim() || `${SITE.shortName} Kenya: App + HMIS`,
      heroTitle: settings?.hero_title?.trim() || "Transforming Healthcare in Kenya",
      heroTitleAccent: settings?.hero_title_accent?.trim() || "with Smart Digital Solutions",
      heroSubtitle:
        settings?.hero_subtitle?.trim() ||
        "One organization. Two products: the MediLink App and MediLink HMIS.",
      heroDescription:
        settings?.hero_description?.trim() ||
        "Discover providers, manage appointments and prescriptions, and run facility operations end-to-end with security built in.",
      heroImageUrl: settings?.hero_image_url?.trim() || null,
      contactEmail: settings?.contact_email?.trim() || CONTACT.email,
      contactPhone: settings?.contact_phone?.trim() || CONTACT.phone,
      contactAddressLines:
        (Array.isArray(settings?.contact_address_lines) && settings?.contact_address_lines.length > 0
          ? settings?.contact_address_lines
          : CONTACT.addressLines) as string[],
      officials: officials.length ? officials : defaultOfficials,
      socialLinks: socialLinks.length ? socialLinks : defaultSocialLinks,
      appAndroidUrl: normalizeOutboundUrl(settings?.app_android_url) || LINKS.appAndroid,
      appIosUrl: normalizeOutboundUrl(settings?.app_ios_url) || LINKS.appIos,
      desktopDownloads,
      mapLocationLabel: settings?.map_location_label?.trim() || "Westlands, Nairobi",
      mapEmbedUrl:
        settings?.map_embed_url?.trim() ||
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.819039735636!2d36.8058!3d-1.2635!2m3!1f0!2f0!3f0!2m3!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f17391a19f7fd%3A0x12345!2sWestlands%2C+Nairobi!5e0!3m2!1sen!2ske!4v1",
    };
  }, [defaultOfficials, defaultSocialLinks, normalizeDesktopDownloads, normalizeOutboundUrl, settings]);

  const admin = useMemo(() => {
    return {
      isAuthenticated,
      email: adminEmail,
      isAdmin: isAdminUser(getSession()?.user),
    };
  }, [adminEmail, isAuthenticated]);

  const value: MarketingSettingsContextValue = {
    loading,
    error,
    settings,
    effective,
    admin,
    refresh,
    upsert,
  };

  return (
    <MarketingSettingsContext.Provider value={value}>
      {children}
    </MarketingSettingsContext.Provider>
  );
}

export function useMarketingSettings() {
  const ctx = useContext(MarketingSettingsContext);
  if (!ctx) {
    throw new Error("useMarketingSettings must be used within MarketingSettingsProvider");
  }
  return ctx;
}
