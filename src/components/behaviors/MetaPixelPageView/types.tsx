declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}
export type MetaPixelTracker = ((...args: unknown[]) => void) | undefined;
