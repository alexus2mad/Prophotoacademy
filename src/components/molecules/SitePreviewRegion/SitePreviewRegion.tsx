import { GripVertical } from 'lucide-react';
import type { SitePreviewRegionProps } from './types';

/** Rendered inside the script-free preview frame; styles come from the editor's frame sheet. */
export function SitePreviewRegion({
  regionId,
  label,
  selected,
  onChooseMove,
}: SitePreviewRegionProps) {
  return (
    <div
      data-canvas-region-bar=""
      data-canvas-region-target={regionId ?? ''}
      data-canvas-selected={selected || undefined}
    >
      <span>{regionId ? 'Розділ · ' + label : label}</span>
      {regionId && (
        <button
          type="button"
          data-canvas-region-grip={regionId}
          aria-label={'Перемістити розділ «' + label + '»'}
          aria-haspopup="dialog"
          title="Перетягніть розділ або натисніть, щоб обрати місце"
          onClick={() => onChooseMove(regionId)}
        >
          <GripVertical size={18} aria-hidden="true" /> Перемістити розділ
        </button>
      )}
    </div>
  );
}
