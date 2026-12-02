import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Save, Trash2, Type, AlignLeft, List, RectangleHorizontal, Palette, Plus, X, Loader2, Expand } from "lucide-react";
import { TDesignSystem, TReferenceImage } from "../../../../../../../../models/DesignSystem";
import { Fonts } from "../../../../../../../../const/Fonts";

type Props = {
  draft: TDesignSystem;
  original: TDesignSystem;
  activeElement: string | null;
  onActiveElementChange: (el: string | null) => void;
  onDraftChange: (draft: TDesignSystem) => void;
  onSave: (data: Partial<TDesignSystem>) => void;
  onDelete?: () => void;
  onAddReferenceImage?: (file: File) => Promise<void>;
  onRemoveReferenceImage?: (index: number) => Promise<void>;
  referenceImageLoading?: boolean;
};

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs text-left text-slate-600 flex-1">{label}</label>
      <div className="flex items-center gap-1.5">
        <input type="color" value={value || "#000000"} onChange={(e) => onChange(e.target.value)} className="w-5 h-5 rounded cursor-pointer border border-slate-200 p-0" />
        <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)} className="w-[72px] text-[11px] px-1.5 py-0.5 border border-slate-200 rounded font-mono" />
      </div>
    </div>
  );
}

function TextInput({ label, value, onChange }: { label: string; value: string | number; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs text-left text-slate-600 flex-1">{label}</label>
      <input type="text" value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="w-[100px] text-[11px] px-1.5 py-0.5 border border-slate-200 rounded" />
    </div>
  );
}

function FontFamilySelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const options = Fonts.includes(value) ? Fonts : [value, ...Fonts];
  return (
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs text-left text-slate-600 flex-1">{label}</label>
      <select
        value={value || Fonts[0]}
        onChange={(e) => onChange(e.target.value)}
        className="w-[160px] text-[11px] px-1.5 py-0.5 border border-slate-200 rounded bg-white"
      >
        {options.map((font) => (
          <option key={font} value={font} style={{ fontFamily: font }}>
            {font}{!Fonts.includes(font) ? " (custom)" : ""}
          </option>
        ))}
      </select>
    </div>
  );
}

function SelectInput({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs text-left text-slate-600 flex-1">{label}</label>
      <select value={value || options[0]} onChange={(e) => onChange(e.target.value)} className="w-[100px] text-[11px] px-1.5 py-0.5 border border-slate-200 rounded bg-white">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-2 mb-1">{children}</p>;
}

const TABS = [
  { id: null, label: "canvas", icon: Palette },
  { id: "headline", label: "headline", icon: Type },
  { id: "subheadline", label: "subtitle_tab", icon: Type },
  { id: "description", label: "text", icon: AlignLeft },
  { id: "list", label: "list", icon: List },
  { id: "button", label: "button", icon: RectangleHorizontal },
] as const;

function DesignSystemPanel({ draft, original, activeElement, onActiveElementChange, onDraftChange, onSave, onDelete, onAddReferenceImage, onRemoveReferenceImage, referenceImageLoading }: Props) {
  const { t } = useTranslation();
  const isPreset = original.isPreset;
  const { name: _dn, ...draftFields } = draft;
  const { name: _on, ...originalFields } = original;
  const hasChanges = JSON.stringify(draftFields) !== JSON.stringify(originalFields);

  const updateColor = (key: string, value: string) => {
    onDraftChange({ ...draft, colors: { ...draft.colors, [key]: value } });
  };

  const updateTypography = (level: string, key: string, value: string | number | Record<string, string>) => {
    onDraftChange({
      ...draft,
      typography: { ...draft.typography, [level]: { ...(draft.typography as any)[level], [key]: value } },
    });
  };

  const updateDraft = (partial: Partial<TDesignSystem>) => {
    onDraftChange({ ...draft, ...partial });
  };

  const renderTypoFields = (level: string) => {
    const typo = (draft.typography as any)?.[level];
    if (!typo) return null;
    return (
      <>
        <SectionLabel>{t('DesignSystem.font')}</SectionLabel>
        <FontFamilySelect label={t('DesignSystem.family')} value={typo.fontFamily} onChange={(v) => updateTypography(level, "fontFamily", v)} />
        <TextInput label={t('DesignSystem.weight')} value={typo.weight} onChange={(v) => updateTypography(level, "weight", Number(v) || v)} />
        <SelectInput label={t('DesignSystem.case')} value={typo.case} options={["uppercase", "lowercase", "title", "sentence"]} onChange={(v) => updateTypography(level, "case", v)} />
        <TextInput label={t('DesignSystem.sizePercent')} value={typo.sizePercent} onChange={(v) => updateTypography(level, "sizePercent", Number(v) || 0)} />
        <SectionLabel>{t('DesignSystem.spacing')}</SectionLabel>
        <TextInput label={t('DesignSystem.letterSpacing')} value={typo.letterSpacing} onChange={(v) => updateTypography(level, "letterSpacing", v)} />
        <TextInput label={t('DesignSystem.lineHeight')} value={typo.lineHeight} onChange={(v) => updateTypography(level, "lineHeight", Number(v) || 0)} />

        <SectionLabel>{t('DesignSystem.effects')}</SectionLabel>
        <TextInput label={t('DesignSystem.opacity')} value={typo.opacity ?? 1} onChange={(v) => updateTypography(level, "opacity", parseFloat(v) || 0)} />
        <SelectInput label={t('DesignSystem.textDecoration')} value={typo.textDecoration || "none"} options={["none", "underline", "line-through"]} onChange={(v) => updateTypography(level, "textDecoration", v)} />

        <SectionLabel>{t('DesignSystem.stroke')}</SectionLabel>
        <TextInput label={t('DesignSystem.strokeWidth')} value={typo.stroke?.width || "0px"} onChange={(v) => updateTypography(level, "stroke", { ...typo.stroke, width: v, color: typo.stroke?.color || "#000000" })} />
        <ColorInput label={t('DesignSystem.strokeColor')} value={typo.stroke?.color || "#000000"} onChange={(v) => updateTypography(level, "stroke", { ...typo.stroke, width: typo.stroke?.width || "0px", color: v })} />

        <SectionLabel>{t('DesignSystem.textBg')}</SectionLabel>
        <ColorInput label={t('DesignSystem.textBgColor')} value={typo.textBackground?.color || "transparent"} onChange={(v) => updateTypography(level, "textBackground", { ...typo.textBackground, color: v, padding: typo.textBackground?.padding || "0px", borderRadius: typo.textBackground?.borderRadius || "0px" })} />
        <TextInput label={t('DesignSystem.textBgPadding')} value={typo.textBackground?.padding || "0px"} onChange={(v) => updateTypography(level, "textBackground", { ...typo.textBackground, color: typo.textBackground?.color || "transparent", padding: v, borderRadius: typo.textBackground?.borderRadius || "0px" })} />
        <TextInput label={t('DesignSystem.textBgRadius')} value={typo.textBackground?.borderRadius || "0px"} onChange={(v) => updateTypography(level, "textBackground", { ...typo.textBackground, color: typo.textBackground?.color || "transparent", padding: typo.textBackground?.padding || "0px", borderRadius: v })} />
      </>
    );
  };

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onAddReferenceImage) return;
    await onAddReferenceImage(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const renderReferenceImages = () => {
    const images: TReferenceImage[] = draft.referenceImages ?? [];
    return (
      <>
        <SectionLabel>{t('DesignSystem.referencePhotos')}</SectionLabel>
        <p className="text-[11px] text-slate-400 mb-2">{t('DesignSystem.referencePhotosHint')}</p>

        <div className="space-y-2">
          {images.map((img, index) => (
            <div key={`${img.url}-${index}`} className="relative group rounded-lg overflow-hidden border border-slate-200">
              <img
                src={img.url}
                alt={img.description}
                className="w-full h-32 object-cover"
              />
              <div
                className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors cursor-pointer flex items-center justify-center"
                onClick={() => setPreviewUrl(img.url)}
              >
                <Expand size={20} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
              </div>
              {!isPreset && onRemoveReferenceImage && (
                <button
                  onClick={(e) => { e.stopPropagation(); onRemoveReferenceImage(index); }}
                  disabled={referenceImageLoading}
                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 cursor-pointer z-10"
                >
                  <X size={12} />
                </button>
              )}
              <p className="absolute bottom-0 left-0 right-0 px-2 py-1 bg-black/50 text-white text-[10px] truncate opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {img.description}
              </p>
            </div>
          ))}
        </div>

        {!isPreset && onAddReferenceImage && images.length < 10 && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={referenceImageLoading}
              className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border-2 border-dashed border-slate-300 text-slate-500 text-xs hover:border-blue-400 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
            >
              {referenceImageLoading ? (
                <><Loader2 size={14} className="animate-spin" /> {t('DesignSystem.uploading')}</>
              ) : (
                <><Plus size={14} /> {t('DesignSystem.addPhoto')}</>
              )}
            </button>
          </>
        )}

        {images.length >= 10 && (
          <p className="text-[10px] text-slate-400 mt-1">{t('DesignSystem.maxPhotosReached')}</p>
        )}
      </>
    );
  };

  const renderFields = () => {
    switch (activeElement) {
      case "headline":
        return (
          <>
            <SectionLabel>{t('DesignSystem.colors')}</SectionLabel>
            <ColorInput label={t('DesignSystem.word1')} value={draft.colors.primary} onChange={(v) => updateColor("primary", v)} />
            <ColorInput label={t('DesignSystem.word2')} value={draft.colors.foreground} onChange={(v) => updateColor("foreground", v)} />
            {renderTypoFields("headline")}
          </>
        );
      case "subheadline":
        return (
          <>
            <SectionLabel>{t('DesignSystem.colors')}</SectionLabel>
            <ColorInput label={t('DesignSystem.word1')} value={draft.colors.accentForeground} onChange={(v) => updateColor("accentForeground", v)} />
            <ColorInput label={t('DesignSystem.word2')} value={draft.colors.mutedForeground} onChange={(v) => updateColor("mutedForeground", v)} />
            {renderTypoFields("subheadline")}
          </>
        );
      case "description":
        return (
          <>
            <SectionLabel>{t('DesignSystem.color')}</SectionLabel>
            <ColorInput label={t('DesignSystem.textColor')} value={draft.colors.secondary} onChange={(v) => updateColor("secondary", v)} />
            {renderTypoFields("body")}
          </>
        );
      case "button":
        return (
          <>
            <SectionLabel>{t('DesignSystem.colors')}</SectionLabel>
            <ColorInput label={t('DesignSystem.background')} value={draft.colors.border} onChange={(v) => updateColor("border", v)} />
            <ColorInput label={t('DesignSystem.textColor')} value={draft.colors.primaryForeground} onChange={(v) => updateColor("primaryForeground", v)} />
            {renderTypoFields("cta")}
            <SectionLabel>{t('DesignSystem.shape')}</SectionLabel>
            <TextInput label={t('DesignSystem.radius')} value={draft.radius} onChange={(v) => updateDraft({ radius: v })} />
            <TextInput label={t('DesignSystem.shadowBlur')} value={draft.shadow?.blur || ""} onChange={(v) => updateDraft({ shadow: { ...draft.shadow, blur: v } })} />
            <ColorInput label={t('DesignSystem.shadowColor')} value={draft.shadow?.color?.startsWith("rgba") ? "#000000" : (draft.shadow?.color || "#000000")} onChange={(v) => updateDraft({ shadow: { ...draft.shadow, color: v } })} />
          </>
        );
      case "list":
        return (
          <>
            <SectionLabel>{t('DesignSystem.colors')}</SectionLabel>
            <ColorInput label={t('DesignSystem.background')} value={draft.colors.muted} onChange={(v) => updateColor("muted", v)} />
            <ColorInput label={t('DesignSystem.textColor')} value={draft.colors.secondaryForeground} onChange={(v) => updateColor("secondaryForeground", v)} />
            <ColorInput label={t('DesignSystem.bullet')} value={draft.colors.destructive} onChange={(v) => updateColor("destructive", v)} />
            <SectionLabel>{t('DesignSystem.shape')}</SectionLabel>
            <TextInput label={t('DesignSystem.radius')} value={draft.radius} onChange={(v) => updateDraft({ radius: v })} />
          </>
        );
      default:
        return (
          <>
            <SectionLabel>{t('DesignSystem.background')}</SectionLabel>
            <ColorInput label={t('DesignSystem.color')} value={draft.colors.background} onChange={(v) => updateColor("background", v)} />
            <ColorInput label={t('DesignSystem.accentLine')} value={draft.colors.accent} onChange={(v) => updateColor("accent", v)} />
            <SectionLabel>{t('DesignSystem.layout')}</SectionLabel>
            <TextInput label={t('DesignSystem.padding')} value={draft.spacing?.contentPadding || "32px"} onChange={(v) => updateDraft({ spacing: { ...draft.spacing, contentPadding: v } })} />
            <TextInput label={t('DesignSystem.radius')} value={draft.radius} onChange={(v) => updateDraft({ radius: v })} />
            <div className="mt-3 pt-3 border-t border-slate-100">
              {renderReferenceImages()}
            </div>
          </>
        );
    }
  };

  return (
    <>
    <div className="w-80 bg-white border-l border-slate-200 flex flex-col flex-shrink-0 overflow-hidden">
      {/* Tabs */}
      <div className="flex flex-wrap gap-1 px-3 py-2 border-b border-slate-100">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeElement === tab.id;
          return (
            <button
              key={tab.label}
              onClick={() => onActiveElementChange(tab.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-600 ring-1 ring-blue-200"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
              }`}
            >
              <Icon size={12} />
              {t(`DesignSystem.${tab.label}`)}
            </button>
          );
        })}
      </div>

      {/* Fields */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
        {renderFields()}
      </div>

      {/* Footer */}
      {!isPreset && (
        <div className="px-3 py-2.5 border-t border-slate-200 flex items-center justify-between">
          {onDelete ? (
            <button onClick={onDelete} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700">
              <Trash2 size={12} /> {t('DesignSystem.delete')}
            </button>
          ) : <div />}
          <button
            onClick={() => hasChanges && onSave(draft)}
            disabled={!hasChanges}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              hasChanges ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
          >
            <Save size={12} /> {t('DesignSystem.save')}
          </button>
        </div>
      )}
    </div>

    {/* Image lightbox */}
    {previewUrl && (
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 cursor-pointer"
        onClick={() => setPreviewUrl(null)}
      >
        <button
          onClick={() => setPreviewUrl(null)}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>
        <img
          src={previewUrl}
          alt="Preview"
          className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    )}
    </>
  );
}

export default DesignSystemPanel;
