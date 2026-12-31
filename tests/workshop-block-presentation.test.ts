import { load } from 'cheerio';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarketingBlock } from '@/components/molecules/MarketingBlock/MarketingBlock';
import { MarketingSlot } from '@/components/molecules/MarketingSlot/MarketingSlot';
import { WorkshopTicketPrices } from '@/components/molecules/WorkshopTicketPrices/WorkshopTicketPrices';
import { WorkshopIntensiveTemplate } from '@/components/templates/WorkshopIntensiveTemplate/WorkshopIntensiveTemplate';
import type { MarketingBlockProps } from '@/components/molecules/MarketingBlock/types';
import { addBlockItem, createBlock, itemFieldId } from '@/lib/site-editor/blocks';
import { newSitePage } from '@/lib/site-editor/fields';
import type { SiteSection } from '@/lib/site-editor/types';
import { workshopTicket } from '@/lib/site-editor/workshop-ticket/presentation';

const single = {
  id: 'two',
  label: 'Квиток',
  includes: [],
  href: '/checkout?offering=one&package=two',
  amount: 4200,
  price: '4 200',
};
const checkout = { ...single, currency: 'грн', options: [single] };
const offline = {
  ...single,
  label: 'Офлайн',
  price: '3 700',
  amount: 3700,
  previousPrice: '4 200',
  includes: ['13 грудня, 11:00–17:00'],
};
const online = {
  ...single,
  id: 'online',
  label: 'Онлайн',
  description: 'Онлайн-участь у прямому ефірі',
  href: '/checkout?offering=one&package=online',
  amount: 2500,
  price: '2 500',
  previousPrice: '3 000',
};
const formats = { ...offline, href: offline.href, currency: 'грн', options: [offline, online] };
function set(section: SiteSection, id: string, value: string) {
  const field = section.fields.find((f) => id === f.id);
  if (!field) throw new Error('Unexpected workshop field ' + id);
  field.value = value;
}
function render(section: SiteSection, props: Omit<MarketingBlockProps, 'section'> = {}) {
  return load(renderToStaticMarkup(createElement(MarketingBlock, { section, ...props })));
}

describe('workshop design sections in public pages and the working editor', () => {
  it('shows «Продаж завершено» on the finished Flash ticket cards without checkout links', async () => {
    const page = {
      ...newSitePage('/flash-without-fear', 'Flash without fear', 'workshop'),
      template: 'workshop-intensive' as const,
      offerId: 'offering-flash-without-fear',
    };
    const ticket = (await workshopTicket(page))!;
    expect(
      ticket.options.map(({ label, price, href, status }) => [label, price, href, status]),
    ).toEqual([
      ['Офлайн', '3\u00a0700', '', 'Продаж завершено'],
      ['Онлайн', '2\u00a0500', '', 'Продаж завершено'],
    ]);
    const $ = render(createBlock('intensive-offer'), { ticket });
    const cards = $('article');
    expect(cards).toHaveLength(2);
    cards.each((_, card) => {
      expect($(card).find('[data-ticket-status]').text()).toBe('Продаж завершено');
      expect($(card).find('a')).toHaveLength(0);
    });
    expect(
      $('strong')
        .map((_, n) => $(n).text())
        .get(),
    ).toEqual(['3\u00a0700', '2\u00a0500']);
  });
  it('renders scalar copy using stable IDs and inherits approved typography without inline editing controls on the site', () => {
    const intro = createBlock('intensive-intro');
    set(intro, 'heading', 'Досі боїшся\nстудійних');
    set(intro, 'accent', '*спалахів?');
    set(intro, 'facts', '6 годин\nдо 7 учасників');
    const $ = render(intro);
    expect($('section').attr('aria-labelledby')).toBe($('h2').attr('id'));
    expect($('h2').text()).toBe('Досі боїшся\nстудійних *спалахів?');
    expect(
      $('[data-site-field="facts"] span')
        .map((_, node) => $(node).text())
        .get(),
    ).toEqual(['6 годин', 'до 7 учасників']);
    expect($('[data-canvas-field]')).toHaveLength(0);
    const preview = render(intro, { editing: true });
    expect(preview('[data-site-field="heading"]').attr('data-canvas-field')).toBe('multiline');
    expect(preview('[data-site-field="invitation"]').attr('tabindex')).toBe('0');
  });
  it.each(['intensive-intro', 'intensive-offer'] as const)(
    'uses the server ticket price and destination, with no editable commerce field on %s',
    (type) => {
      const block = createBlock(type);
      set(block, 'price', '1 999');
      set(block, 'currency', 'USD');
      const bound = render(block, { ticket: checkout });
      expect(bound('a').text()).toContain('Записатися');
      expect(bound('a').attr('href')).toBe(single.href);
      expect(bound('strong').text()).toBe('4 200');
      expect(bound('[data-site-field="price"], [data-site-field="currency"],form')).toHaveLength(0);
      const unbound = render(block);
      expect(unbound('[data-site-field="price"]').text()).toBe('1 999');
      expect(unbound('a,form,button')).toHaveLength(0);
      const editing = render(block, { editing: true, ticket: checkout });
      expect(editing('[aria-disabled="true"]').text()).toContain('Записатися');
      expect(editing('a,button')).toHaveLength(0);
      const savedPreview = render(block, { preview: true, ticket: checkout });
      expect(savedPreview('a,button,[data-canvas-field]')).toHaveLength(0);
      expect(savedPreview('[aria-disabled="true"]')).toHaveLength(1);
    },
  );
  it('offers one purchase card per format with previous prices struck through', () => {
    const offer = createBlock('intensive-offer');
    set(offer, 'note', 'Кількість місць обмежена.');
    const $ = render(offer, { ticket: formats });
    const cards = $('article');
    expect(cards).toHaveLength(2);
    expect(
      cards
        .find('h3')
        .map((_, n) => $(n).text())
        .get(),
    ).toEqual(['Офлайн', 'Онлайн']);
    expect(
      cards
        .find('s')
        .map((_, n) => $(n).text())
        .get(),
    ).toEqual(['4 200', '3 000']);
    expect(
      cards
        .find('strong')
        .map((_, n) => $(n).text())
        .get(),
    ).toEqual(['3 700', '2 500']);
    expect(cards.eq(0).text()).toContain('13 грудня, 11:00–17:00');
    expect(cards.eq(1).text()).toContain('Онлайн-участь у прямому ефірі');
    expect(
      cards
        .find('a')
        .map((_, n) => $(n).attr('href'))
        .get(),
    ).toEqual([offline.href, online.href]);
    expect($('[data-site-field="note"]').text()).toBe('Кількість місць обмежена.');
    const preview = render(offer, { ticket: formats, preview: true });
    expect(preview('button,a')).toHaveLength(0);
    expect(preview('[aria-disabled="true"]')).toHaveLength(2);
    const intro = render(createBlock('intensive-intro'), { ticket: formats });
    expect(
      intro('li')
        .map((_, n) => intro(n).text())
        .get(),
    ).toEqual(['Офлайн4 2003 700грн', 'Онлайн3 0002 500грн']);
    expect(intro('a[href="#workshop-tickets"]').text()).toContain('Обрати формат');
    expect(intro('button')).toHaveLength(0);
  });
  it('renders the cover price cards in the owner design with their own checkouts', () => {
    const $ = load(
      renderToStaticMarkup(
        createElement(WorkshopTicketPrices, { ticket: formats, id: 'workshop-tickets' }),
      ),
    );
    const cards = $('#workshop-tickets a');
    expect(cards.map((_, n) => $(n).attr('href')).get()).toEqual([offline.href, online.href]);
    expect(cards.map((_, n) => $(n).attr('aria-label')).get()).toEqual([
      'Офлайн, 3 700 грн замість 4 200 — записатися',
      'Онлайн, 2 500 грн замість 3 000 — записатися',
    ]);
    // The design's lowercase format comes from CSS; the accessible text keeps the package name.
    expect(cards.eq(0).text()).toBe('Офлайн4200' + '3 700грн');
    const editing = load(
      renderToStaticMarkup(createElement(WorkshopTicketPrices, { ticket: formats, editing: true })),
    );
    expect(editing('a,button')).toHaveLength(0);
    expect(editing('[aria-disabled="true"]')).toHaveLength(2);
    const closed = load(
      renderToStaticMarkup(
        createElement(WorkshopTicketPrices, {
          ticket: {
            ...formats,
            options: [
              { ...offline, href: '' },
              { ...online, href: '' },
            ],
          },
        }),
      ),
    );
    expect(closed('a,button')).toHaveLength(0);
    expect(
      closed('strong')
        .map((_, n) => closed(n).text())
        .get(),
    ).toEqual(['3 700', '2 500']);
  });
  it('announces the prices after the cover in the AI Artwork layout', () => {
    const block = createBlock('intensive-announcement');
    set(block, 'eyebrow', 'Анонс');
    set(block, 'heading', 'Практичний інтенсив');
    set(block, 'description', 'Студійні спалахи без страху');
    set(
      block,
      'when',
      ['13 грудня', '11:00 – 17:00', 'Київ, вул. Саксаганського, 24/25'].join('\n'),
    );
    set(block, 'practice', '6 годин практики');
    const $ = render(block, { ticket: formats });
    expect($('section').attr('data-block-type')).toBe('intensive-announcement');
    expect($('h2').attr('id')).toBe($('section').attr('aria-labelledby'));
    expect(
      $('[data-site-field="when"] span')
        .map((_, n) => $(n).text())
        .get(),
    ).toEqual(['13 грудня', '11:00 – 17:00', 'Київ, вул. Саксаганського, 24/25']);
    expect(
      $('#workshop-tickets a')
        .map((_, n) => $(n).attr('href'))
        .get(),
    ).toEqual([offline.href, online.href]);
    expect(
      $('#workshop-tickets s')
        .map((_, n) => $(n).text())
        .get(),
    ).toEqual(['4200', '3000']);
    expect($('[data-site-field="price"], [data-site-field="currency"]')).toHaveLength(0);
    const preview = render(block, { ticket: formats, preview: true });
    expect(preview('a,button')).toHaveLength(0);
    expect(preview('[aria-disabled="true"]')).toHaveLength(2);
    const unbound = render(block, { editing: true });
    expect(unbound('#workshop-tickets')).toHaveLength(0);
    expect(unbound.text()).toContain('Ціни з’являться після вибору квитка');
  });
  it('shows announced prices once before the introduction and keeps the introduction copy and action', () => {
    const page = newSitePage('/flash-without-fear', 'Flash without fear', 'workshop');
    const announcement = createBlock('intensive-announcement');
    set(announcement, 'when', '13 грудня\nКиїв, вул. Саксаганського, 24/25');
    const intro = createBlock('intensive-intro');
    set(intro, 'heading', 'Досі боїшся студійних спалахів?');
    set(intro, 'invitation', 'Запрошуємо на інтенсив.');
    page.sections.push(announcement, intro);
    const $ = load(
      renderToStaticMarkup(createElement(MarketingSlot, { page, id: 'end', ticket: formats })),
    );
    const introduction = $('[data-block-type="intensive-intro"]');
    expect(introduction.find('h2').text().trim()).toBe('Досі боїшся студійних спалахів?');
    expect(introduction.find('[data-site-field="invitation"]').text()).toBe(
      'Запрошуємо на інтенсив.',
    );
    expect(introduction.find('[data-site-field="facts"], strong')).toHaveLength(0);
    expect(introduction.find('a').attr('href')).toBe('#workshop-tickets');
    expect($('#workshop-tickets a')).toHaveLength(2);
    expect($('[data-site-field="when"]').text()).toContain('Київ, вул. Саксаганського, 24/25');
    const preview = render(intro, { ticket: formats, ticketAnnounced: true, editing: true });
    expect(preview('strong')).toHaveLength(0);
    expect(preview('[data-site-field="facts"]').attr('data-canvas-field')).toBe('multiline');
  });
  it('routes each announced price and package chooser to unique lower cards before checkout', () => {
    const page = newSitePage('/flash-without-fear', 'Flash without fear', 'workshop');
    page.sections.push(
      createBlock('intensive-announcement'),
      createBlock('intensive-intro'),
      createBlock('intensive-offer'),
      createBlock('intensive-offer'),
    );
    const $ = load(
      renderToStaticMarkup(createElement(WorkshopIntensiveTemplate, { page, ticket: formats })),
    );
    const announcement = $('[data-block-type="intensive-announcement"]');
    expect(
      announcement
        .find('a')
        .map((_, link) => $(link).attr('href'))
        .get(),
    ).toEqual(['#workshop-ticket-two', '#workshop-ticket-online']);
    const selectors = $('a').filter((_, link) => $(link).text().includes('Обрати пакет'));
    expect(selectors).toHaveLength(3);
    expect(selectors.map((_, link) => $(link).attr('href')).get()).toEqual([
      '#workshop-tickets',
      '#workshop-tickets',
      '#workshop-tickets',
    ]);
    for (const [option, target] of [
      [offline, '#workshop-ticket-two'],
      [online, '#workshop-ticket-online'],
    ] as const) {
      expect($(target)).toHaveLength(1);
      expect($(target).closest('#workshop-tickets')).toHaveLength(1);
      expect($(target).find('a').attr('href')).toBe(option.href);
    }
    expect($('#workshop-tickets')).toHaveLength(1);
  });
  it('uses native independent accordion disclosures, a single indicator per summary and escaped semantic bullet emphasis', () => {
    const section = addBlockItem(createBlock('intensive-program'));
    const [first, second] = section.itemIds!;
    set(section, itemFieldId(first, 'title'), 'Студійне світло');
    set(section, itemFieldId(first, 'text'), 'Перша **підказка**\n<img> та **практика**');
    set(section, itemFieldId(second, 'title'), 'Обробка');
    const $ = render(section);
    expect($('details')).toHaveLength(2);
    expect($('details[open]')).toHaveLength(1);
    expect($('details[open] summary [data-site-field]').text()).toBe('Студійне світло');
    expect($('summary > span:last-child[aria-hidden="true"]')).toHaveLength(2);
    expect(
      $('details li strong')
        .map((_, el) => $(el).text())
        .get(),
    ).toEqual(['підказка', 'практика']);
    expect($('details li img')).toHaveLength(0);
    expect($('details li').last().text()).toBe('<img> та практика');
  });
  it('creates a keyboard-accessible ordered format with stable labels that match the editor field identities', () => {
    const format = addBlockItem(createBlock('intensive-format'));
    format.itemIds!.forEach((id, i) => set(format, itemFieldId(id, 'title'), 'Формат ' + i));
    const $ = render(format, { editing: true });
    expect($('ol').attr('tabindex')).toBe('0');
    expect(
      $('ol li h3')
        .map((_, node) => $(node).attr('data-site-field'))
        .get(),
    ).toEqual(format.itemIds!.map((id) => itemFieldId(id, 'title')));
  });
  it('gives public gallery photos a dialog/controls and editable gallery photos library targets, retaining focal points', () => {
    const gallery = addBlockItem(createBlock('intensive-gallery'));
    for (const [i, id] of gallery.itemIds!.entries()) {
      set(gallery, itemFieldId(id, 'image'), '/images/work-' + i + '.webp');
      set(gallery, itemFieldId(id, 'alt'), 'Робота ' + i);
    }
    set(gallery, itemFieldId(gallery.itemIds![1], 'position'), '62% 40%');
    const $ = render(gallery);
    expect($('button[aria-haspopup="dialog"]')).toHaveLength(2);
    expect($('button[aria-haspopup="dialog"] img').first().attr('style')).toContain('50% 30%');
    expect($('button[aria-haspopup="dialog"] img').last().attr('style')).toContain('62% 40%');
    expect($('dialog')).toHaveLength(1);
    expect($('[aria-controls="' + gallery.id + '-gallery"]')).toHaveLength(2);
    const preview = render(gallery, { editing: true });
    expect(preview('dialog')).toHaveLength(0);
    expect(
      preview('[data-canvas-field="image"]')
        .map((_, el) => preview(el).attr('data-site-field'))
        .get(),
    ).toEqual(gallery.itemIds!.map((id) => itemFieldId(id, 'image')));
  });
});
