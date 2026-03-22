import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { SITE } from "@/content/site";

type SEOProps = {
  title?: string;
  description?: string;
  canonical?: string;
  image?: string;
  keywords?: string;
  noindex?: boolean;
  type?: "website" | "article";
};

const defaultDescription =
  "MediLink Kenya builds the MediLink App and MediLink HMIS: discover care, manage appointments, run facility operations, and keep records secure.";

const baseUrl = (import.meta.env.VITE_SITE_URL || "https://medilink.co.ke").replace(/\/+$/, "");

export default function SEO({
  title,
  description,
  canonical,
  image,
  keywords,
  noindex,
  type = "website",
}: SEOProps) {
  const { pathname } = useLocation();

  const fullTitle = title ? `${title} | ${SITE.name}` : `${SITE.name} – App + HMIS for Connected Care`;
  const desc = description || defaultDescription;
  const url = canonical || `${baseUrl}${pathname === "/" ? "" : pathname}`;
  const img = image || `${baseUrl}/medilink-logo.png`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <link rel="canonical" href={url} />
      <meta name="description" content={desc} />
      {keywords ? <meta name="keywords" content={keywords} /> : null}
      {noindex ? <meta name="robots" content="noindex,nofollow" /> : null}

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:site_name" content={SITE.name} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={img} />
    </Helmet>
  );
}
