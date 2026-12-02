import React from "react";
import { TDesignSystem, TTypographyLevel } from "../../../../../../../../models/DesignSystem";

interface Props {
  designSystem: TDesignSystem;
  activeElement: string | null;
  onSelectElement: (element: string | null) => void;
}

function ElementWrapper({
  id,
  isActive,
  onClick,
  children,
}: {
  id: string;
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`cursor-pointer transition-all relative ${
        isActive
          ? "ring-2 ring-blue-500 ring-offset-2 rounded-md"
          : "hover:ring-1 hover:ring-blue-300 hover:ring-offset-1 rounded-md"
      }`}
    >
      {children}
    </div>
  );
}

// sizePercent → actual px for the canvas (500px tall)
const sz = (pct: number | undefined, fallback: number) => `${(pct || fallback) * 3.2}px`;

/** Convert hex color + opacity (0-1) → rgba string. Keeps backgrounds opaque. */
const applyOpacity = (hex: string, opacity: number | undefined): string => {
  if (opacity === undefined || opacity >= 1) return hex;
  const r = parseInt(hex.slice(1, 3), 16) || 0;
  const g = parseInt(hex.slice(3, 5), 16) || 0;
  const b = parseInt(hex.slice(5, 7), 16) || 0;
  return `rgba(${r},${g},${b},${opacity})`;
};

/** Build extra CSS from advanced typography fields (stroke, textDecoration).
 *  Note: opacity is NOT applied here — use applyOpacity() on individual colors instead,
 *  so that backgrounds remain fully opaque. */
const advancedStyles = (level: TTypographyLevel | undefined): React.CSSProperties => {
  if (!level) return {};
  const styles: React.CSSProperties = {};
  const hasStroke = level.stroke?.width && level.stroke.width !== "0px";

  if (hasStroke) {
    (styles as Record<string, unknown>).WebkitTextStroke = `${level.stroke!.width} ${level.stroke!.color || "#000"}`;
    // Outlined text: stroke defines the visible contour, fill is always transparent
    styles.color = "transparent";
  }

  if (level.textDecoration && level.textDecoration !== "none") {
    styles.textDecoration = level.textDecoration;
  }

  return styles;
};

/** If textBackground is active, return wrapper span styles */
const textBgStyles = (level: TTypographyLevel | undefined): React.CSSProperties | null => {
  if (!level?.textBackground) return null;
  const { color, padding, borderRadius } = level.textBackground;
  if (!color || color === "transparent") return null;
  return {
    background: color,
    padding: padding || "0px",
    borderRadius: borderRadius || "0px",
    display: "inline",
  };
};

function DesignSystemPreview({ designSystem, activeElement, onSelectElement }: Props) {
  const { colors, typography, radius, shadow, spacing } = designSystem;

  const headline = typography?.headline;
  const subheadline = typography?.subheadline;
  const body = typography?.body;
  const cta = typography?.cta;

  const shadowStyle = shadow?.blur
    ? `${shadow.offsetX || "0px"} ${shadow.offsetY || "4px"} ${shadow.blur} ${shadow.spread || "0px"} ${shadow.color || "rgba(0,0,0,0.1)"}`
    : "none";

  return (
    <div
      className="w-[420px] relative overflow-hidden flex flex-col"
      style={{
        backgroundColor: colors.background,
        borderRadius: radius || "12px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
        padding: spacing?.contentPadding || "32px",
        minHeight: "540px",
      }}
      onClick={() => onSelectElement(null)}
    >
      {/* Decorative top accent */}
      <div
        className="absolute top-0 left-0 right-0 h-1.5"
        style={{ backgroundColor: colors.accent }}
      />

      <div className="flex flex-col justify-between h-full pt-4">
        {/* Top section */}
        <div>
          {/* Headline */}
          <ElementWrapper id="headline" isActive={activeElement === "headline"} onClick={() => onSelectElement("headline")}>
            <h1 style={{
              fontFamily: headline?.fontFamily || "sans-serif",
              fontWeight: headline?.weight || 700,
              textTransform: (headline?.case === "uppercase" ? "uppercase" : headline?.case === "title" ? "capitalize" : "none") as any,
              letterSpacing: headline?.letterSpacing || "0em",
              lineHeight: headline?.lineHeight || 1.1,
              fontSize: sz(headline?.sizePercent, 10),
              margin: 0,
              ...advancedStyles(headline),
            }}>
              <span style={{ color: advancedStyles(headline).color || applyOpacity(colors.primary, headline?.opacity), ...(textBgStyles(headline) || {}) }}>Summer </span>
              <span style={{ color: advancedStyles(headline).color || applyOpacity(colors.foreground, headline?.opacity), ...(textBgStyles(headline) || {}) }}>Collection</span>
            </h1>
          </ElementWrapper>

          {/* Subheadline */}
          <div className="mt-4">
            <ElementWrapper id="subheadline" isActive={activeElement === "subheadline"} onClick={() => onSelectElement("subheadline")}>
              <h2 style={{
                fontFamily: subheadline?.fontFamily || "sans-serif",
                fontWeight: subheadline?.weight || 400,
                textTransform: (subheadline?.case === "uppercase" ? "uppercase" : subheadline?.case === "title" ? "capitalize" : "none") as any,
                letterSpacing: subheadline?.letterSpacing || "0em",
                lineHeight: subheadline?.lineHeight || 1.3,
                fontSize: sz(subheadline?.sizePercent, 5),
                margin: 0,
                ...advancedStyles(subheadline),
              }}>
                <span style={{ color: advancedStyles(subheadline).color || applyOpacity(colors.accentForeground, subheadline?.opacity), ...(textBgStyles(subheadline) || {}) }}>New Arrivals </span>
                <span style={{ color: advancedStyles(subheadline).color || applyOpacity(colors.mutedForeground, subheadline?.opacity), ...(textBgStyles(subheadline) || {}) }}>This Season</span>
              </h2>
            </ElementWrapper>
          </div>

          {/* Description */}
          <div className="mt-5">
            <ElementWrapper id="description" isActive={activeElement === "description"} onClick={() => onSelectElement("description")}>
              <p style={{
                color: advancedStyles(body).color || applyOpacity(colors.secondary, body?.opacity),
                fontFamily: body?.fontFamily || "sans-serif",
                fontWeight: body?.weight || 400,
                lineHeight: body?.lineHeight || 1.6,
                letterSpacing: body?.letterSpacing || "0em",
                fontSize: sz(body?.sizePercent, 3.5),
                margin: 0,
                ...advancedStyles(body),
              }}>
                {textBgStyles(body) ? (
                  <span style={textBgStyles(body)!}>
                    Discover our latest pieces crafted with premium materials. Each item is designed for comfort and style that lasts beyond the season.
                  </span>
                ) : (
                  "Discover our latest pieces crafted with premium materials. Each item is designed for comfort and style that lasts beyond the season."
                )}
              </p>
            </ElementWrapper>
          </div>
        </div>

        {/* Middle: List */}
        <div className="my-6">
          <ElementWrapper id="list" isActive={activeElement === "list"} onClick={() => onSelectElement("list")}>
            <div className="flex flex-col gap-2.5">
              {["Premium quality materials", "Free shipping over $50", "30-day easy returns"].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3"
                  style={{
                    backgroundColor: colors.muted,
                    borderRadius: `calc(${radius || "12px"} / 2)`,
                    padding: "12px 16px",
                  }}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: colors.destructive }}
                  />
                  <span style={{
                    color: colors.secondaryForeground,
                    fontFamily: body?.fontFamily || "sans-serif",
                    fontWeight: body?.weight || 400,
                    fontSize: sz(body?.sizePercent, 3.5),
                  }}>
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </ElementWrapper>
        </div>

        {/* Bottom: Button */}
        <div>
          <ElementWrapper id="button" isActive={activeElement === "button"} onClick={() => onSelectElement("button")}>
            <button style={{
              width: "100%",
              backgroundColor: colors.border,
              color: advancedStyles(cta).color || applyOpacity(colors.primaryForeground, cta?.opacity),
              fontFamily: cta?.fontFamily || "sans-serif",
              fontWeight: cta?.weight || 600,
              textTransform: (cta?.case === "uppercase" ? "uppercase" : "none") as any,
              letterSpacing: cta?.letterSpacing || "0.05em",
              fontSize: sz(cta?.sizePercent, 4),
              lineHeight: cta?.lineHeight || 1.2,
              padding: "16px 28px",
              borderRadius: radius || "12px",
              border: "none",
              cursor: "pointer",
              boxShadow: shadowStyle,
              ...advancedStyles(cta),
            }}>
              {textBgStyles(cta) ? (
                <span style={textBgStyles(cta)!}>Shop Now</span>
              ) : (
                "Shop Now"
              )}
            </button>
          </ElementWrapper>
        </div>
      </div>
    </div>
  );
}

export default DesignSystemPreview;
