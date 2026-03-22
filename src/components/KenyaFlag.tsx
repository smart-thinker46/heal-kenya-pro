const KenyaFlag = ({ className = "", size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) => {
  const sizes = { sm: "h-8", md: "h-12", lg: "h-16" };
  return (
    <div className={`${className}`}>
      <svg viewBox="0 0 120 80" className={`${sizes[size]} w-auto`} role="img" aria-label="Kenya Flag">
        {/* Black stripe */}
        <rect x="0" y="0" width="120" height="20" fill="hsl(0,0%,0%)" />
        {/* Red stripe */}
        <rect x="0" y="20" width="120" height="20" fill="hsl(0,100%,37%)" />
        {/* White thin lines */}
        <rect x="0" y="18" width="120" height="4" fill="white" />
        <rect x="0" y="38" width="120" height="4" fill="white" />
        <rect x="0" y="58" width="120" height="4" fill="white" />
        {/* Green stripe */}
        <rect x="0" y="40" width="120" height="20" fill="hsl(145,100%,25%)" />
        {/* Black bottom */}
        <rect x="0" y="60" width="120" height="20" fill="hsl(0,0%,0%)" />
        {/* Shield - simplified Maasai shield */}
        <ellipse cx="60" cy="40" rx="14" ry="22" fill="hsl(0,100%,37%)" stroke="hsl(0,0%,0%)" strokeWidth="2" />
        <ellipse cx="60" cy="40" rx="8" ry="16" fill="hsl(0,0%,0%)" />
        <line x1="60" y1="14" x2="60" y2="66" stroke="hsl(0,0%,0%)" strokeWidth="1.5" />
        {/* Spears */}
        <line x1="42" y1="12" x2="42" y2="68" stroke="hsl(0,0%,0%)" strokeWidth="1.5" />
        <polygon points="42,12 39,18 45,18" fill="hsl(0,0%,0%)" />
        <line x1="78" y1="12" x2="78" y2="68" stroke="hsl(0,0%,0%)" strokeWidth="1.5" />
        <polygon points="78,12 75,18 81,18" fill="hsl(0,0%,0%)" />
      </svg>
    </div>
  );
};

/** Horizontal Kenya flag stripe divider */
export const KenyaStripe = ({ className = "" }: { className?: string }) => (
  <div className={`w-full ${className}`}>
    <div className="flex h-1.5">
      <div className="flex-1 bg-[hsl(0,0%,0%)]" />
      <div className="flex-1 bg-[hsl(0,100%,37%)]" />
      <div className="flex-1 bg-[hsl(145,100%,25%)]" />
    </div>
  </div>
);

/** Small circular Kenya colors badge */
export const KenyaBadge = ({
  className = "",
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) => (
  <div className={`inline-flex items-center gap-1.5 ${className}`}>
    <div
      className={[
        "w-2.5 h-2.5 rounded-full bg-[hsl(0,0%,0%)]",
        animated ? "kenya-badge-dot kenya-badge-dot--1" : "",
      ].join(" ")}
    />
    <div
      className={[
        "w-2.5 h-2.5 rounded-full bg-[hsl(0,100%,37%)]",
        animated ? "kenya-badge-dot kenya-badge-dot--2" : "",
      ].join(" ")}
    />
    <div
      className={[
        "w-2.5 h-2.5 rounded-full bg-[hsl(145,100%,25%)]",
        animated ? "kenya-badge-dot kenya-badge-dot--3" : "",
      ].join(" ")}
    />
  </div>
);

export default KenyaFlag;
