export type SitePreviewRegionProps = {
  /** The region this bar heads; omitted for the drop target at the end of the page. */
  regionId?: string;
  label: string;
  selected: boolean;
  onChooseMove: (regionId: string) => void;
};
