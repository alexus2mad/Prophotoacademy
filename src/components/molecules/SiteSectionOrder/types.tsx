import type { SitePage } from '@/lib/site-editor/types';
export type SiteSectionOrderProps = {
  page: SitePage;
  /** Region ids in display order. */
  order: string[];
  selectedSectionId: string;
  disabled: boolean;
  onMove: (regionId: string, beforeId?: string) => void;
  onSelect: (sectionId: string) => void;
};
