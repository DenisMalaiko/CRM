import React from "react";
import { useTranslation } from "react-i18next";
import { Copy, Lock, CircleCheck, Trash2, Image } from "lucide-react";
import { TDesignSystem } from "../../../../../../../../models/DesignSystem";

type Props = {
  designSystem: TDesignSystem;
  isSelected: boolean;
  onClick: () => void;
  onDuplicate?: () => void;
  onSetActive?: () => void;
  onDelete?: () => void;
};

function DesignSystemCard({ designSystem, isSelected, onClick, onDuplicate, onSetActive, onDelete }: Props) {
  const { t } = useTranslation();
  const { colors, name, isPreset, typography, referenceImages } = designSystem;

  const colorSwatches = [
    colors.primary,
    colors.secondary,
    colors.accent,
    colors.muted,
  ];

  return (
    <div
      onClick={onClick}
      className={`relative cursor-pointer rounded-xl border-2 p-4 transition-all hover:shadow-md ${
        isSelected
          ? "border-blue-500 shadow-md bg-blue-50/50"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      {/* Top row: photo (left) + palette (right) */}
      <div className="flex gap-3 mb-3">
        {/* Reference photo */}
        {referenceImages?.length > 0 ? (
          <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 border border-slate-200">
            <img src={referenceImages[0].url} alt={referenceImages[0].description} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-24 h-24 rounded-lg flex-shrink-0 bg-slate-100 flex items-center justify-center">
            <Image size={32} className="text-slate-300" />
          </div>
        )}

        {/* Color preview */}
        <div
          className="flex-1 h-24 rounded-lg flex flex-col items-center justify-center relative overflow-hidden"
          style={{ backgroundColor: colors.background }}
        >
          {/* Diagonal accent stripe */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              background: `linear-gradient(135deg, ${colors.primary} 0%, transparent 50%, ${colors.secondary} 100%)`,
            }}
          />

          {/* Active badge */}
          {designSystem.isActive && (
            <span className="absolute top-1.5 left-1.5 z-10 bg-green-500 text-white text-[10px] px-1.5 py-0.5 rounded-md font-medium">
              {t('DesignSystem.active')}
            </span>
          )}

          {/* Color dots */}
          <div className="flex gap-1.5 z-10">
            {colorSwatches.map((color, i) => (
              <div
                key={i}
                className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>

          {/* Sample text preview */}
          <div
            className="absolute bottom-1.5 left-2 text-[9px] font-bold tracking-wide opacity-70"
            style={{ color: colors.foreground }}
          >
            {typography?.headline?.fontFamily || "Sans-serif"} · {typography?.headline?.weight || 700}
          </div>
        </div>
      </div>

      {/* Name */}
      <h3 className="text-sm text-left font-semibold text-slate-800">{name}</h3>

      {/* Meta & actions */}
      <div className="flex items-center justify-between mt-1">
        <p className="text-xs text-left text-slate-500">
          {designSystem.radius} radius · {typography?.headline?.fontFamily || "—"}
        </p>

        <div className="flex items-center gap-1">
          {isPreset && (
            <span className="text-xs text-slate-400" title="Preset template">
              <Lock size={14} />
            </span>
          )}
          {onSetActive && !designSystem.isActive && (
            <button
              onClick={(e) => { e.stopPropagation(); onSetActive(); }}
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-green-600 transition-colors cursor-pointer"
              title={t('DesignSystem.setActive')}
            >
              <CircleCheck size={14} />
            </button>
          )}
          {onDuplicate && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate();
              }}
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
              title={t('DesignSystem.duplicate')}
            >
              <Copy size={14} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
              title={t('DesignSystem.delete')}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default DesignSystemCard;
