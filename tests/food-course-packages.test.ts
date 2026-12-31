import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';
import fixture from '../content/academy.json';
import type { AcademyContent } from '@/lib/content/types';
import type { SitePage } from '@/lib/site-editor/types';
import { buildSiteSeeds } from '@/lib/site-editor/seed-model';
import { StudioCreatorPackages } from '@/components/organisms/StudioCreatorPackages/StudioCreatorPackages';
import { StudioCreatorStory } from '@/components/organisms/StudioCreatorStory/StudioCreatorStory';
import { foodEditorial } from '@/lib/studio-food/content';

// Food enrollment is closed; these checks cover the layout for when it reopens,
// independent of today's date.
const content = {
  ...(fixture as AcademyContent),
  offerings: (fixture as AcademyContent).offerings.map((item) =>
    item.programId === 'program-food'
      ? { ...item, availability: 'open' as const, openAfterStart: true }
      : item,
  ),
};
const program = content.programs.find((p) => p.id === 'program-food')!;
const offering = content.offerings.find((o) => o.programId === program.id)!;
function renderPackages(ids = offering.packages.map((pack) => pack.id), page?: SitePage) {
  return load(
    renderToStaticMarkup(
      createElement(StudioCreatorPackages, {
        program,
        offering,
        enrollment: { mode: 'mock', packageIds: ids },
        page,
      }),
    ),
  );
}

describe('Food package and curriculum presentation', () => {
  it('shows summaries, sale prices and independent checkout actions while each native disclosure starts closed', () => {
    const $ = renderPackages();
    expect(
      $('#packages .package-card header [data-site-field]')
        .map((_, n) => $(n).text())
        .get(),
    ).toEqual(['Група з куратором', 'Вихід на перше замовлення', 'Індивідуальний супровід']);
    const cards = $('#packages article.package-card');
    expect(cards).toHaveLength(3);
    cards.each((i, el) => {
      const card = $(el),
        pack = offering.packages[i];
      const disclosure = card.children('details');
      expect(disclosure.is('[open]')).toBe(false);
      expect(disclosure.find('summary').text()).toBe('Що входить у пакет');
      expect(disclosure.find('[data-installment-methods]')).toHaveLength(1);
      expect(
        disclosure
          .find('li')
          .filter((_, n) => $(n).closest('.check-list').length > 0)
          .map((_, n) => $(n).text())
          .get(),
      ).toEqual(pack.includes);
      expect(card.find('.package-action a').attr('href')).toBe(
        '/checkout?offering=' + offering.id + '&package=' + pack.id,
      );
      expect(disclosure.find('a')).toHaveLength(0);
      const open = disclosure.prev('div');
      expect(open.find('[data-installment-methods]')).toHaveLength(1);
      expect(open.find('summary, button, a')).toHaveLength(0);
      expect(
        open
          .find('.check-list li')
          .map((_, n) => $(n).text())
          .get(),
      ).toEqual(pack.includes);
    });
    expect(cards.find('[aria-label="Найпопулярніший пакет"]').text()).toBe('ТОП');
    expect(cards.eq(1).find('[aria-label="Найпопулярніший пакет"]')).toHaveLength(1);
  });
  it('leads with duration and the monthly amount and states the condition and full price', () => {
    const $ = renderPackages();
    const cards = $('#packages article.package-card')
      .map((_, card) => ({
        duration: $(card).find('header p').first().text(),
        price: $(card).find('.price').text().trim(),
        note: $(card).find('.price').next().text(),
      }))
      .get();
    const condition = 'При оформленні розтермінування на 5 місяців. Вартість пакету ';
    expect(cards).toEqual([
      {
        duration: '2 місяці навчання',
        price: 'від 1 580 грн/місяць',
        note: condition + '7 900 грн',
      },
      {
        duration: '3 місяці',
        price: 'від 3 920 грн/місяць',
        note: condition + '19 600 грн',
      },
      {
        duration: '4 місяці',
        price: 'від 12 000 грн/місяць',
        note: condition + '59 999 грн',
      },
    ]);
  });
  it('lists the contents the owner confirmed on 7 December 2026', () => {
    const [base, gold, vip] = offering.packages.map((pack) => pack.includes);
    expect(base).toEqual([
      '17 лекцій наживо: 2 на тиждень',
      '8 тижнів',
      'Доступ до запису лекцій назавжди',
      'Проходження курсу у групі з куратором',
    ]);
    expect(gold.slice(0, 2)).toEqual([
      '41 лекція наживо: 3 на тиждень, 12 тижнів разом із дипломним',
      '3 воркшопи',
    ]);
    expect(vip.slice(0, -1)).toEqual(gold);
    expect(vip.at(-1)).toContain('Місяць індивідуального навчання та супроводу після курсу');
  });
  it('gates checkout and installment information for each package independently', () => {
    const $ = renderPackages([offering.packages[0].id]);
    const cards = $('#packages article.package-card');
    expect(cards.find('.package-action a')).toHaveLength(1);
    expect(cards.find('details [data-installment-methods]')).toHaveLength(1);
    expect(cards.eq(1).find('[data-installment-methods]')).toHaveLength(0);
    expect(cards.eq(1).find('.price').text().trim()).toBe('19 600 грн');
    expect(cards.eq(1).text()).not.toContain('розтермінування');
    expect(cards.eq(1).find('details .check-list li')).not.toHaveLength(0);
    expect(cards.eq(1).find('.package-action button').text()).toBe('Уточнити пакет');
  });
  it('binds each Food summary to its own marketing field and does not expose commerce controls to the editor', () => {
    const page = structuredClone(
      buildSiteSeeds(content).find((seed) => seed.path === '/' + program.slug)!,
    );
    const field = page.sections
      .find((section) => section.id === 'package-copy')!
      .fields.find((f) => f.id === 'food-gold-pro')!;
    field.value = 'Для практики';
    const $ = renderPackages(undefined, page);
    const summary = $('[data-site-section="package-copy"] [data-site-field="food-gold-pro"]');
    expect(summary.text()).toBe('Для практики');
    expect(summary.closest('[data-site-locked]')).toHaveLength(0);
    expect($('.package-card .price[data-site-locked]')).toHaveLength(3);
  });
  it('highlights one phrase in each topic without changing the curriculum text', () => {
    const $ = load(
      renderToStaticMarkup(
        createElement(StudioCreatorStory, {
          program,
          editorial: foodEditorial,
          duration: offering.duration,
          part: 'curriculum',
        }),
      ),
    );
    const topics = $('#program-curriculum li');
    expect(topics.map((_, n) => $(n).text()).get()).toEqual(
      program.modules.flatMap((m) => m.topics),
    );
    expect(topics.find('strong')).toHaveLength(topics.length);
    expect(topics.first().find('strong').text()).toBe('камери телефону');
    expect(topics.last().find('strong').text()).toBe('Випуск');
  });
});
