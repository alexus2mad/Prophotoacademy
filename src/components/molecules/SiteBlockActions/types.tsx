export type SiteBlockActionsProps = {
  label: string;
  disabled: boolean;
  first: boolean;
  last: boolean;
  onMove: (direction: -1 | 1) => void;
  onDuplicate?: () => void;
  /** Omitted for items that cannot be deleted, such as built-in page sections. */
  onRemove?: () => void;
};
