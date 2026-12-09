import { Dialog } from '@/components/molecules/Dialog/Dialog';
import { Button } from '@/components/atoms/Button/Button';
import { pagePlacements } from '@/lib/site-editor/placements';
import { pinnedRegion } from '@/lib/site-editor/section-order';
import { useMoveSectionDialog } from './hooks';
import type { SiteMoveSectionDialogProps } from './types';
import styles from './SiteMoveSectionDialog.module.css';

const end = 'end';

export function SiteMoveSectionDialog({
  page,
  order,
  regionId,
  onMove,
  onClose,
}: SiteMoveSectionDialogProps) {
  const { dialog, choice, choose } = useMoveSectionDialog();
  const labels = new Map(pagePlacements(page).map((slot) => [slot.id, slot.label]));
  const at = order.indexOf(regionId);
  const current = order[at + 1] ?? end;
  const options = [
    ...order
      .filter((id) => id !== pinnedRegion && id !== regionId)
      .map((id) => ({ value: id, label: 'Перед розділом «' + (labels.get(id) ?? id) + '»' })),
    { value: end, label: 'У кінці сторінки' },
  ];
  const label = labels.get(regionId) ?? regionId;
  return (
    <Dialog
      dialogRef={dialog}
      className={styles.dialog}
      closeOnBackdrop
      onClose={onClose}
      aria-labelledby="move-section-title"
      closeLabel="Закрити вибір позиції"
    >
      <h2 id="move-section-title">Перемістити розділ</h2>
      <p>{label}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (choice && choice !== current) onMove(choice === end ? undefined : choice);
        }}
      >
        <label htmlFor="section-destination">Нове місце на сторінці</label>
        <select id="section-destination" value={choice} onChange={(e) => choose(e.target.value)}>
          <option value="">Оберіть позицію</option>
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.value === current}>
              {o.label}
              {o.value === current ? ' (поточне місце)' : ''}
            </option>
          ))}
        </select>
        <div>
          <Button type="submit" disabled={!choice || choice === current}>
            Перемістити
          </Button>
          <Button className="button button-secondary" onClick={() => dialog.current?.close()}>
            Скасувати
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
