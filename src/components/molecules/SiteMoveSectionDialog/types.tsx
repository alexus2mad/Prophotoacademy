import type { SitePage } from '@/lib/site-editor/types';
export type SiteMoveSectionDialogProps = {
  page: SitePage;
  /** Region ids in display order. */
  order: string[];
  regionId: string;
  /** Moves the region before `beforeId`, or to the end of the page when it is undefined. */
  onMove: (beforeId?: string) => void;
  onClose: () => void;
};
