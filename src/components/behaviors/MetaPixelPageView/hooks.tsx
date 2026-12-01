'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { MetaPixelTracker } from './types';

/** The head snippet records the first page; this records each later client-side path change. */
export function useMetaPixelPageView() {
  const path = usePathname();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    const first = previous.current === null;
    const changed = previous.current !== path;
    previous.current = path;
    if (first || !changed) return;
    const fbq: MetaPixelTracker = window.fbq;
    try {
      fbq?.('track', 'PageView');
    } catch {}
  }, [path]);
}
