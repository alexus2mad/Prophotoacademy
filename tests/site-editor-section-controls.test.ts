// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { afterEach, describe, expect, it, vi } from 'vitest';
import fixture from '../content/academy.json';
import type { AcademyContent } from '../src/lib/content/types';
import { SiteSectionOrder } from '@/components/molecules/SiteSectionOrder/SiteSectionOrder';
import { SiteMoveSectionDialog } from '@/components/molecules/SiteMoveSectionDialog/SiteMoveSectionDialog';
import { SitePreviewRegion } from '@/components/molecules/SitePreviewRegion/SitePreviewRegion';
import { addBlockAt } from '@/lib/site-editor/block-position';
import { createBlock } from '@/lib/site-editor/blocks';
import { orderedRegions } from '@/lib/site-editor/placements';
import { programPresentationContent } from '@/lib/site-editor/program';
import type { SitePage } from '@/lib/site-editor/types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const content = fixture as AcademyContent;
const program = content.programs.find((p) => p.id === 'program-food')!;
const page: SitePage = {
  path: '/' + program.slug,
  kind: 'course',
  title: program.title,
  sections: programPresentationContent(content, program).sections,
};
const order = orderedRegions(page)!;

let container: HTMLDivElement | undefined;
afterEach(() => container?.remove());
function mount(element: ReturnType<typeof createElement>) {
  container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  act(() => root.render(element));
  return container;
}

describe('section order outline', () => {
  it('lists regions in order, pins the hero and moves neighbours with ↑ and ↓', () => {
    const onMove = vi.fn();
    const onSelect = vi.fn();
    const block = createBlock('paragraph');
    const withBlock = addBlockAt(page, block, { slot: 'packages' });
    const root = mount(
      createElement(SiteSectionOrder, {
        page: withBlock,
        order,
        selectedSectionId: 'introduction',
        disabled: false,
        onMove,
        onSelect,
      }),
    );
    const rows = Array.from(root.querySelectorAll('ol > li'));
    expect(rows).toHaveLength(order.length);
    expect(rows[0].textContent).toContain('Завжди першим');
    expect(rows[0].querySelectorAll('[aria-label^="Перемістити"]')).toHaveLength(0);
    expect(rows[1].hasAttribute('data-selected')).toBe(true);
    const up = (i: number) =>
      rows[i].querySelector<HTMLButtonElement>('[aria-label^="Перемістити вище"]')!;
    const down = (i: number) =>
      rows[i].querySelector<HTMLButtonElement>('[aria-label^="Перемістити нижче"]')!;
    expect(up(1).disabled).toBe(true);
    expect(down(order.length - 1).disabled).toBe(true);
    expect(root.querySelector('[aria-label^="Видалити"]')).toBeNull();

    act(() => up(2).click());
    expect(onMove).toHaveBeenLastCalledWith(order[2], order[1]);
    act(() => down(1).click());
    expect(onMove).toHaveBeenLastCalledWith(order[1], order[3]);
    act(() => down(order.length - 2).click());
    expect(onMove).toHaveBeenLastCalledWith(order[order.length - 2], undefined);

    const packages = rows[order.indexOf('packages')];
    expect(packages.querySelector('ul')?.textContent).toContain('Абзац');
    act(() => packages.querySelector<HTMLButtonElement>('.name, button')!.click());
    expect(onSelect).toHaveBeenLastCalledWith('package-copy');
  });

  it('disables moves while saving or read-only', () => {
    const root = mount(
      createElement(SiteSectionOrder, {
        page,
        order,
        selectedSectionId: '',
        disabled: true,
        onMove: vi.fn(),
        onSelect: vi.fn(),
      }),
    );
    const moves = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[aria-label^="Перемістити"]'),
    );
    expect(moves.length).toBeGreaterThan(0);
    expect(moves.every((button) => button.disabled)).toBe(true);
  });
});

describe('section move dialog and preview bar', () => {
  it('offers every other region and the page end, never before the hero, and marks the current place', () => {
    const $ = load(
      renderToStaticMarkup(
        createElement(SiteMoveSectionDialog, {
          page,
          order,
          regionId: 'audience',
          onMove: vi.fn(),
          onClose: vi.fn(),
        }),
      ),
    );
    const options = $('#section-destination option')
      .map((_, el) => ({ value: $(el).attr('value'), disabled: $(el).is('[disabled]') }))
      .get()
      .slice(1);
    expect(options.map((o) => o.value)).toEqual([
      ...order.filter((id) => id !== 'hero' && id !== 'audience'),
      'end',
    ]);
    expect(options.filter((o) => o.disabled).map((o) => o.value)).toEqual(['benefits']);
  });

  it('renders a labelled grip for a region and a grip-less end target', () => {
    const $ = load(
      renderToStaticMarkup(
        createElement('div', null, [
          createElement(SitePreviewRegion, {
            key: 'a',
            regionId: 'packages',
            label: 'Пакети участі',
            selected: true,
            onChooseMove: vi.fn(),
          }),
          createElement(SitePreviewRegion, {
            key: 'b',
            label: 'Кінець сторінки',
            selected: false,
            onChooseMove: vi.fn(),
          }),
        ]),
      ),
    );
    const bars = $('[data-canvas-region-bar]');
    expect(bars.first().attr('data-canvas-region-target')).toBe('packages');
    expect(bars.first().find('[data-canvas-region-grip="packages"]').attr('aria-label')).toBe(
      'Перемістити розділ «Пакети участі»',
    );
    expect(bars.last().attr('data-canvas-region-target')).toBe('');
    expect(bars.last().find('button')).toHaveLength(0);
  });
});
