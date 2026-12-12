import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fixture from '../content/academy.json';
import type { AcademyContent } from '../src/lib/content/types';
import { getContent } from '../src/lib/content';
import { enrollmentOptions } from '../src/lib/commerce/catalog';
import { resolvePurchase } from '../src/lib/checkout';
import { closedStatusLabel, programStatusLabel } from '../src/lib/format';
import { programSchedule } from '../src/lib/program-schedule';
import { programPresentation } from '../src/lib/programs/selectors';
import Detail from '../src/app/(academy)/[slug]/page';
import { StudioAcademyTemplate } from '../src/components/templates/StudioAcademyTemplate/StudioAcademyTemplate';

vi.mock('../src/lib/content', () => ({ getContent: vi.fn() }));
vi.mock('next/server', () => ({ connection: vi.fn() }));
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/academy',
}));

const content = fixture as AcademyContent;
const program = content.programs.find((item) => item.id === 'program-food')!;
const offering = content.offerings.find((item) => item.programId === program.id)!;
const now = new Date('2026-12-12T10:00:00Z');

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('NEXT_PUBLIC_ACADEMY_DESIGN', 'studio');
  vi.mocked(getContent).mockResolvedValue(content);
});
afterEach(() => vi.unstubAllEnvs());

describe('Food enrollment closed', () => {
  it('closes the offering without recordings and keeps package prices', () => {
    expect(offering).toMatchObject({ availability: 'closed', recordingsAvailable: false });
    expect(offering.packages.map((pack) => pack.price)).toEqual([7900, 19600, 59999]);
    expect(closedStatusLabel(program, offering)).toBe('Набір закрито');
    expect(programStatusLabel(program, offering)).toBe('Набір закрито');
    expect(programSchedule(program, offering, now)).toMatchObject({
      status: 'Набір закрито',
      inquirySuggested: true,
    });
    expect(programPresentation(program, offering, now)).toMatchObject({
      open: false,
      status: 'closed',
      buttonLabel: 'Наступний набір',
      inquiryTitle: 'Повідомити про наступний набір',
    });
  });

  it.each(['mock', 'disabled', 'wayforpay'])('refuses Food purchases in %s mode', async (mode) => {
    vi.stubEnv('PAYMENT_MODE', mode);
    expect((await enrollmentOptions(offering)).packageIds).toEqual([]);
    for (const pack of offering.packages)
      expect(() => resolvePurchase(content, offering.id, pack.id, now)).toThrow(
        'Набір закрито. Залиште заявку',
      );
  });

  it('shows «Набір закрито» instead of buy buttons on the course page', async () => {
    vi.stubEnv('PAYMENT_MODE', 'mock');
    const $ = load(
      renderToStaticMarkup(
        await Detail({ params: Promise.resolve({ slug: 'food-product-photography' }) }),
      ),
    );
    const cards = $('#packages article.package-card');
    expect(cards).toHaveLength(3);
    cards.each((_, card) => {
      expect($(card).find('.package-action .package-status').text()).toBe('Набір закрито');
      expect($(card).find('.package-action a, .package-action button')).toHaveLength(0);
    });
    expect($('a[href*="/checkout"]')).toHaveLength(0);
    expect($.text()).not.toContain('Доступно в записі');
    expect($.text()).not.toMatch(/Обрати (BASE|GOLD PRO|VIP PRO)/);
    expect($('[data-site-region="hero"]').text()).toContain('Набір закрито');
    expect($('#packages').text()).toContain('7 900');
    expect($.text().replace(/\s+/g, ' ')).not.toMatch(/грн ?\/ ?місяць|від 1 580/);
    expect($('.price-from')).toHaveLength(0);
    expect(
      $('[data-site-region="inquiry"] form, [data-site-region="inquiry"] button').length,
    ).toBeGreaterThan(0);
  });

  it('shows «Набір закрито» for Food in the Academy course list', () => {
    const $ = load(renderToStaticMarkup(createElement(StudioAcademyTemplate, { content })));
    const row = $('a[href="/food-product-photography"]').first().parent().parent();
    expect(row.text()).toContain('Набір закрито');
    expect(row.text()).not.toContain('Набір відкрито');
  });

  it('keeps «Доступно в записі» for other closed courses', () => {
    const visual = content.programs.find((item) => item.id === 'program-visual')!;
    const closed = content.offerings.find((item) => item.programId === visual.id)!;
    expect(closed.recordingsAvailable).toBeUndefined();
    expect(closedStatusLabel(visual, closed)).toBe('Доступно в записі');
    expect(programSchedule(visual, closed, now).status).toBe('Доступно в записі');
  });
});
