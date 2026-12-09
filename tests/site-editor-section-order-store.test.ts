import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AcademyContent } from '../src/lib/content/types';
import { moveRegionTo } from '../src/lib/site-editor/block-position';
import { getEditorPage, getPublishedPage, writeSitePage } from '../src/lib/site-editor/store';

vi.mock('../src/lib/site-editor/seeds', async () => {
  const { newSitePage } = await import('../src/lib/site-editor/fields');
  const { programPresentationContent } = await import('../src/lib/site-editor/program');
  const content = (await import('../content/academy.json')).default as AcademyContent;
  const program = content.programs.find((p) => p.id === 'program-food')!;
  const food = {
    path: '/' + program.slug,
    kind: 'course' as const,
    title: program.title,
    sections: programPresentationContent(content, program).sections,
  };
  return { newSitePage, getSiteSeeds: async () => [food] };
});

let directory: string;
beforeEach(() => {
  directory = mkdtempSync(path.join(os.tmpdir(), 'prophoto-section-order-'));
  vi.stubEnv('SITE_EDITOR_MODE', 'local');
  vi.stubEnv('SITE_EDITOR_LOCAL_DIR', directory);
  vi.stubEnv('DATABASE_URL', '');
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(directory, { recursive: true, force: true });
});

it('saves, reopens and publishes a section order while visitors keep the previous one', async () => {
  const opened = await getEditorPage('/food-product-photography');
  expect(opened.page.sectionOrder).toBeUndefined();
  const moved = moveRegionTo(opened.page, 'packages', 'intro');
  const saved = await writeSitePage(moved, opened.revision, false);
  expect(saved.page.sectionOrder).toEqual(moved.sectionOrder);
  expect((await getPublishedPage('/food-product-photography'))?.sectionOrder).toBeUndefined();

  const reopened = await getEditorPage('/food-product-photography');
  expect(reopened.page.sectionOrder).toEqual(moved.sectionOrder);
  const published = await writeSitePage(reopened.page, reopened.revision, true);
  expect(published.hasDraft).toBe(false);
  expect((await getPublishedPage('/food-product-photography'))?.sectionOrder).toEqual(
    moved.sectionOrder,
  );

  const forged = { ...reopened.page, sectionOrder: ['intro', ...moved.sectionOrder!] };
  await expect(writeSitePage(forged, published.revision, false)).rejects.toMatchObject({
    status: 400,
  });
});
