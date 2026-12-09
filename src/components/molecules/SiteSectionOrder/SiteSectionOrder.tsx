import { SiteBlockActions } from '@/components/molecules/SiteBlockActions/SiteBlockActions';
import { blockOutlineLabel } from '@/lib/site-editor/block-label';
import { blocksAtPlacement, pagePlacements, regionSections } from '@/lib/site-editor/placements';
import { pinnedRegion } from '@/lib/site-editor/section-order';
import type { SiteSectionOrderProps } from './types';
import styles from './SiteSectionOrder.module.css';

export function SiteSectionOrder({
  page,
  order,
  selectedSectionId,
  disabled,
  onMove,
  onSelect,
}: SiteSectionOrderProps) {
  const labels = new Map(pagePlacements(page).map((slot) => [slot.id, slot.label]));
  return (
    <details className={styles.outline} open>
      <summary>Порядок розділів</summary>
      <ol>
        {order.map((id, index) => {
          const label = labels.get(id) ?? id;
          const sections = regionSections(page, id);
          const blocks = blocksAtPlacement(page, id);
          const selected =
            sections.some((s) => s.id === selectedSectionId) ||
            blocks.some((s) => s.id === selectedSectionId);
          return (
            <li key={id} data-selected={selected || undefined}>
              <div className={styles.row}>
                {sections.length ? (
                  <button
                    type="button"
                    className={styles.name}
                    onClick={() => onSelect(sections[0].id)}
                  >
                    {label}
                  </button>
                ) : (
                  <span className={styles.name}>{label}</span>
                )}
                {id === pinnedRegion ? (
                  <span className={styles.pinned}>Завжди першим</span>
                ) : (
                  <SiteBlockActions
                    label={label}
                    disabled={disabled}
                    first={index <= 1}
                    last={index === order.length - 1}
                    onMove={(direction) =>
                      onMove(id, direction === -1 ? order[index - 1] : order[index + 2])
                    }
                  />
                )}
              </div>
              {blocks.length > 0 && (
                <ul aria-label={'Додані блоки перед розділом «' + label + '»'}>
                  {blocks.map((block) => (
                    <li key={block.id}>
                      <button type="button" onClick={() => onSelect(block.id)}>
                        {blockOutlineLabel(block)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </details>
  );
}
