import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';
import { StudioCreatorTemplate } from '../src/components/templates/StudioCreatorTemplate/StudioCreatorTemplate';
import fixture from '../content/academy.json';
import type { AcademyContent } from '../src/lib/content/types';
import { addBlockAt, moveRegionTo } from '../src/lib/site-editor/block-position';
import { createBlock } from '../src/lib/site-editor/blocks';
import { newSitePage } from '../src/lib/site-editor/fields';
import {
  blocksAtPlacement,
  orderedRegions,
  pagePlacements,
  regionSections,
  reorderableRegions,
} from '../src/lib/site-editor/placements';
import { programPresentationContent } from '../src/lib/site-editor/program';
import { normalizeSectionOrder, reorderRegions } from '../src/lib/site-editor/section-order';
import type { SitePage } from '../src/lib/site-editor/types';
import { validateEdit } from '../src/lib/site-editor/validation';

const content = fixture as AcademyContent;
function coursePage(id: string): SitePage {
  const program = content.programs.find((p) => p.id === id)!;
  return {
    path: '/' + program.slug,
    kind: 'course',
    title: program.title,
    sections: structuredClone(programPresentationContent(content, program).sections),
  };
}
const food = () => coursePage('program-food');
const creator = () => coursePage('program-commercial');
const foodOrder = [
  'hero',
  'intro',
  'audience',
  'benefits',
  'gallery',
  'curriculum',
  'steps',
  'reviews',
  'packages',
  'inquiry',
  'studio-banner',
];

describe('section order', () => {
  it('lists the designed regions of creator-template courses only', () => {
    expect(reorderableRegions(food())).toEqual(foodOrder);
    expect(reorderableRegions(creator())).toEqual([
      'hero',
      'intro',
      'audience',
      'benefits',
      'curriculum',
      'steps',
      'gallery',
      'faculty',
      'reviews',
      'packages',
      'inquiry',
      'studio-banner',
    ]);
    expect(reorderableRegions(newSitePage('/svitlo', 'Світло', 'landing'))).toBeUndefined();
    expect(orderedRegions(food())).toEqual(foodOrder);
  });

  it('normalizes saved orders against the design', () => {
    const designed = ['hero', 'a', 'b', 'c'];
    expect(normalizeSectionOrder(['c', 'x', 'a', 'c', 'hero'], designed)).toEqual([
      'hero',
      'c',
      'a',
      'b',
    ]);
    expect(normalizeSectionOrder(['b', 'hero'], designed)).toEqual(['hero', 'b', 'c', 'a']);
    expect(normalizeSectionOrder(undefined, designed)).toEqual(designed);
  });

  it('moves regions, keeps the hero first and returns the same object for no-op moves', () => {
    const order = ['hero', 'a', 'b', 'c'];
    expect(reorderRegions(order, 'c', 'a')).toEqual(['hero', 'c', 'a', 'b']);
    expect(reorderRegions(order, 'a')).toEqual(['hero', 'b', 'c', 'a']);
    for (const [id, before] of [
      ['hero', 'c'],
      ['a', 'hero'],
      ['a', 'b'],
      ['c', undefined],
      ['a', 'a'],
      ['x', 'a'],
      ['a', 'x'],
    ] as const)
      expect(reorderRegions(order, id, before)).toBe(order);

    const page = food();
    const moved = moveRegionTo(page, 'packages', 'intro');
    expect(moved.sectionOrder?.slice(0, 3)).toEqual(['hero', 'packages', 'intro']);
    expect(pagePlacements(moved).map((p) => p.id)).toEqual([...moved.sectionOrder!, 'end']);
    expect(moved.sections).toBe(page.sections);
    expect(moveRegionTo(page, 'intro', 'audience')).toBe(page);
    const landing = newSitePage('/svitlo', 'Світло', 'landing');
    expect(moveRegionTo(landing, 'intro')).toBe(landing);
  });

  it('keeps added blocks in their slot when the region moves', () => {
    const page = food();
    const block = createBlock('paragraph');
    const withBlock = addBlockAt(page, block, { slot: 'packages' });
    const moved = moveRegionTo(withBlock, 'packages', 'audience');
    expect(blocksAtPlacement(moved, 'packages').map((s) => s.id)).toEqual([block.id]);
    const slots = pagePlacements(moved).map((p) => p.id);
    expect(slots.indexOf('packages')).toBeLessThan(slots.indexOf('audience'));
  });

  it('maps regions to their editor sections', () => {
    const page = creator();
    expect(regionSections(page, 'hero').map((s) => s.id)).toEqual(['overview', 'hero']);
    expect(regionSections(page, 'intro').map((s) => s.id)).toEqual(['introduction']);
    expect(regionSections(page, 'faculty').length).toBeGreaterThan(0);
    expect(regionSections(page, 'inquiry')).toEqual([]);
  });

  it('accepts complete orders and rejects invalid or unsupported ones', () => {
    const baseline = food();
    const moved = moveRegionTo(baseline, 'studio-banner', 'intro');
    expect(validateEdit(moved, baseline, true, false).sectionOrder).toEqual(moved.sectionOrder);
    for (const sectionOrder of [
      ['intro', 'hero', ...foodOrder.slice(2)],
      foodOrder.slice(1),
      [...foodOrder, 'faculty'],
      [...foodOrder.slice(0, -1), 'packages'],
    ])
      expect(() => validateEdit({ ...baseline, sectionOrder }, baseline, true, false)).toThrow(
        /Порядок розділів/,
      );
    const landing = newSitePage('/svitlo', 'Світло', 'landing');
    expect(() =>
      validateEdit({ ...landing, sectionOrder: ['hero'] }, landing, true, false),
    ).toThrow(/Порядок розділів/);
  });
});

describe('rendering a saved section order', () => {
  function render(page: SitePage) {
    const program = content.programs.find((p) => '/' + p.slug === page.path)!;
    const shown = programPresentationContent(content, program, page);
    return load(
      renderToStaticMarkup(
        createElement(StudioCreatorTemplate, {
          page,
          program: shown.program,
          content: shown.content,
          editorial: shown.editorial!,
        }),
      ),
    );
  }
  const regions = ($: ReturnType<typeof load>) =>
    $('[data-site-region]')
      .map((_, e) => $(e).attr('data-site-region'))
      .get();

  it('renders regions in the designed order without a saved order', () => {
    expect(regions(render(food()))).toEqual(foodOrder);
  });

  it('renders the saved order with slots before their region and anchors intact', () => {
    const block = createBlock('paragraph');
    const page = moveRegionTo(
      addBlockAt(food(), block, { slot: 'packages' }),
      'packages',
      'audience',
    );
    const $ = render(page);
    expect(regions($)).toEqual(page.sectionOrder);
    const packages = $('[data-site-region="packages"]');
    expect(packages.children().first().attr('data-site-placement')).toBe('packages');
    expect(packages.find('[data-block-type]').attr('data-site-section')).toBe(block.id);
    expect(packages.find('#packages')).toHaveLength(1);
    expect($('#program-curriculum')).toHaveLength(1);
    expect($('#program-audience')).toHaveLength(1);
    for (const id of foodOrder) expect($(`[data-site-region="${id}"]`)).toHaveLength(1);
  });
});
