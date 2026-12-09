'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { connectPreviewFrame } from './frame';
import { connectPlacementDrag, focusGrip } from './placement-drag';
import { orderedRegions } from '@/lib/site-editor/placements';
import { pinnedRegion } from '@/lib/site-editor/section-order';
import type { SiteEditorPreviewProps } from './types';
import type { PreviewHost, PreviewRegionHost, RegionFrame } from './types';

export function useSiteEditorPreview(props: SiteEditorPreviewProps) {
  const [hosts, setHosts] = useState<PreviewHost[]>([]);
  const [regions, setRegions] = useState<PreviewRegionHost[]>([]);
  const [moving, setMoving] = useState('');
  const [movingRegion, setMovingRegion] = useState('');
  const regionFrame = useRef<RegionFrame | null>(null);
  const order = orderedRegions(props.page);
  const orderKey = order?.join(' ') ?? '';
  const [width, setWidth] = useState(1280);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(props);
  const canvas = useRef<ReturnType<typeof connectPreviewFrame> | null>(null);
  const canvasSection = useRef('');
  const scrollPosition = useRef({ path: '', top: 0 });
  const detach = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    latest.current = props;
    canvas.current?.sync();
  }, [props]);
  useEffect(() => {
    if (window.matchMedia('(max-width: 850px)').matches) setWidth(390);
  }, []);
  // The frame shows the saved server HTML. Move its region wrappers to show the unsaved order.
  useLayoutEffect(() => {
    const frameRegions = regionFrame.current;
    if (!frameRegions || !orderKey) return;
    for (const id of orderKey.split(' ')) {
      const wrapper = frameRegions.wrappers.get(id);
      if (wrapper) frameRegions.anchor.before(wrapper);
    }
  }, [orderKey, regions]);
  useEffect(() => {
    if (canvasSection.current !== props.sectionId) canvas.current?.scrollToSection(props.sectionId);
    canvasSection.current = '';
  }, [props.sectionId]);
  useEffect(() => {
    if (!props.focusNewBlock || !frame.current?.contentDocument) return;
    const doc = frame.current.contentDocument;
    const id = requestAnimationFrame(() => {
      const node = Array.from(doc.querySelectorAll<HTMLElement>('[data-block-type]')).find(
        (el) => el.dataset.siteSection === props.focusNewBlock,
      );
      node?.querySelector<HTMLElement>('[data-canvas-field]')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [props.focusNewBlock]);
  useLayoutEffect(() => () => detach.current(), [props.savedPage.path, props.version]);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setBox({ width: node.clientWidth, height: node.clientHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => observer.disconnect();
  }, []);
  const scale = Math.min(1, (box.width || width) / width);
  useLayoutEffect(() => {
    const style = frame.current?.contentDocument?.documentElement.style;
    style?.setProperty('--canvas-control-size', Math.ceil(44 / scale) + 'px');
    style?.setProperty('--canvas-control-text', 14 / scale + 'px');
  }, [scale, hosts]);
  function guardFrame(event: SyntheticEvent<HTMLIFrameElement>) {
    const doc = event.currentTarget.contentDocument;
    const view = doc?.defaultView;
    if (!doc || !view) return;
    detach.current();
    const seen = new Set<string>();
    const available = Array.from(
      doc.querySelectorAll<HTMLElement>('[data-site-composition][data-site-placement]'),
    ).filter(
      (el) => el.dataset.siteComposition === latest.current.page.path && el.dataset.sitePlacement,
    );
    const next: PreviewHost[] = [];
    for (const element of available) {
      const slot = element.dataset.sitePlacement!;
      if (seen.has(slot)) continue;
      seen.add(slot);
      element.replaceChildren();
      element.hidden = false;
      next.push({ slot, label: element.dataset.sitePlacementLabel || slot, element });
    }
    const wrappers = Array.from(doc.querySelectorAll<HTMLElement>('[data-site-region]'));
    const nextRegions: PreviewRegionHost[] = [];
    regionFrame.current = null;
    if (wrappers.length && orderedRegions(latest.current.page)) {
      for (const wrapper of wrappers) {
        const id = wrapper.dataset.siteRegion!;
        if (id === pinnedRegion) continue;
        const host = doc.createElement('div');
        host.dataset.canvasRegionHost = '';
        wrapper.prepend(host);
        nextRegions.push({ id, element: host });
      }
      const anchor = doc.createElement('div');
      anchor.dataset.canvasRegionHost = '';
      wrappers.at(-1)!.after(anchor);
      nextRegions.push({ id: '', element: anchor });
      regionFrame.current = {
        wrappers: new Map(wrappers.map((w) => [w.dataset.siteRegion!, w])),
        anchor,
      };
    }
    // The frame cannot run scripts. Mount the same block components from the parent editor.
    setHosts(next);
    setRegions(nextRegions);
    setMoving('');
    setMovingRegion('');
    const instance = connectPreviewFrame(
      doc,
      () => latest.current,
      (field) => {
        canvasSection.current = field.sectionId;
        latest.current.onSelect(field);
      },
    );
    canvas.current = instance;
    const disconnectDrag = connectPlacementDrag(doc, () => latest.current);
    const path = latest.current.savedPage.path;
    if (scrollPosition.current.path === path)
      view.scrollTo({ top: scrollPosition.current.top, behavior: 'instant' });
    const storePosition = () => {
      scrollPosition.current = { path, top: view.scrollY };
    };
    storePosition();
    view.addEventListener('scroll', storePosition, { passive: true });
    detach.current = () => {
      view.removeEventListener('scroll', storePosition);
      disconnectDrag();
      instance.disconnect();
      canvas.current = null;
      detach.current = () => {};
    };
  }
  return {
    hosts,
    moving,
    setMoving,
    finishMove() {
      const doc = frame.current?.contentDocument;
      if (doc && moving) focusGrip(doc, moving);
      setMoving('');
    },
    regions,
    order,
    movingRegion,
    setMovingRegion,
    finishRegionMove() {
      const doc = frame.current?.contentDocument;
      if (doc && movingRegion) focusGrip(doc, movingRegion, true);
      setMovingRegion('');
    },
    width,
    setWidth,
    stage,
    frame,
    scale,
    frameHeight: Math.ceil((box.height || 640) / scale),
    guardFrame,
  };
}
