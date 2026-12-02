import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fixture from '../content/academy.json';
import type { AcademyContent } from '../src/lib/content/types';
import { academyProgramsHref } from '../src/lib/navigation/academy';
import { getContent } from '../src/lib/content';
import { CheckoutRoute } from '../src/app/(academy)/checkout/CheckoutRoute';
import Thanks from '../src/app/(academy)/thanks/page';
import Detail from '../src/app/(academy)/[slug]/page';
import NotFound from '../src/app/not-found';
import { StudentOverview } from '../src/components/organisms/StudentOverview/StudentOverview';
import { OrderStatus } from '../src/components/organisms/OrderStatus/OrderStatus';
import { InquiryDialog } from '../src/components/organisms/InquiryDialog/InquiryDialog';
import { CheckoutForm } from '../src/components/organisms/CheckoutForm/CheckoutForm';
import { ReviewUnavailableTemplate } from '../src/components/templates/ReviewUnavailableTemplate/ReviewUnavailableTemplate';

const navigation = vi.hoisted(() => ({ path: '/missing' }));
vi.mock('next/server', () => ({ connection: vi.fn(async () => undefined) }));
vi.mock('next/font/local', () => ({ default: () => ({ variable: 'font-test' }) }));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => navigation.path,
  useRouter: () => ({ back: vi.fn(), replace: vi.fn() }),
}));
vi.mock('../src/lib/content', async () => ({
  getContent: vi.fn(),
  findImage: (await import('../src/lib/content/selectors')).findImage,
}));
vi.mock('../src/lib/auth/server', () => ({ currentMember: vi.fn(async () => undefined) }));
vi.mock('../src/lib/commerce/orders', () => ({ purchaseAccess: vi.fn() }));
vi.mock('../src/lib/commerce/catalog', () => ({
  enrollmentOptions: vi.fn(async () => ({ mode: 'mock', packageIds: [] })),
}));
vi.mock('../src/components/organisms/InquiryDialog/hooks', () => ({
  useInquiryDialog: () => ({
    dialog: { current: null },
    context: { practiceSessionId: 'synthetic-practice' },
    state: 'idle',
    fieldErrors: {},
    submit: vi.fn(),
  }),
}));

const content = fixture as AcademyContent;
beforeEach(() => {
  navigation.path = '/missing';
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://prophotoacademy.com.ua');
  vi.stubEnv('NEXT_PUBLIC_REVIEW_MODE', '');
  vi.stubEnv('PAYMENT_MODE', 'mock');
  vi.mocked(getContent).mockResolvedValue(content);
});
afterEach(() => vi.unstubAllEnvs());

it.each([
  ['mock', 'Перейти до оплати'],
  ['wayforpay', 'Перейти до оплати'],
  ['disabled', 'Отримати доступ без оплати'],
] as const)(
  'labels the %s checkout action and explains mock payment before submission',
  (mode, label) => {
    const $ = load(
      renderToStaticMarkup(
        createElement(CheckoutForm, {
          mode,
          offeringId: 'synthetic-offer',
          packageId: 'synthetic-package',
        }),
      ),
    );
    const submit = $('form button[type="submit"]');
    expect(submit.text()).toBe(label);
    if (mode === 'mock') {
      const notice = submit.prev();
      expect(notice.attr('id')).toBe(submit.attr('aria-describedby'));
      expect(notice.text()).toContain('Тестовий режим. Кошти не списуються.');
    } else {
      expect($('#checkout-mock-notice')).toHaveLength(0);
    }
  },
);

describe.each([
  ['studio', '/academy'],
  ['legacy', '/academy'],
] as const)('%s shared Academy destinations', (design, destination) => {
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_ACADEMY_DESIGN', design));

  it('resolves the approved index directly without a compatibility redirect', () => {
    expect(academyProgramsHref()).toBe(destination);
  });

  it('preserves repeated attribution and safely encoded queries with a Studio-only course anchor', () => {
    const query = new URLSearchParams([
      ['category', 'course'],
      ['utm_source', 'instagram'],
      ['utm_source', 'email'],
      ['next', '//other.test/#outside'],
    ]);
    const suffix = design === 'studio' ? '#courses' : '';
    expect(academyProgramsHref(query)).toBe(`${destination}?${query.toString()}${suffix}`);
    expect(query.getAll('utm_source')).toEqual(['instagram', 'email']);
  });

  it('uses that destination in student empty states, payment status, 404 and review fallback', () => {
    const surfaces = [
      createElement(StudentOverview, { name: '', courses: [] }),
      createElement(OrderStatus, { token: 'synthetic-token' }),
      createElement(NotFound),
      createElement(ReviewUnavailableTemplate, { title: 'Перевірка', description: 'Огляд' }),
    ];
    for (const surface of surfaces) {
      const $ = load(renderToStaticMarkup(surface));
      expect($(`a[href="${destination}"]`)).toHaveLength(1);
      expect($('a[href^="/courses"]')).toHaveLength(0);
    }
  });

  it('uses the shared dismissal on unavailable checkout and a catalog link on missing receipts', async () => {
    navigation.path = '/checkout';
    const checkout = load(
      renderToStaticMarkup(
        await CheckoutRoute({
          searchParams: Promise.resolve({ offering: 'missing', package: 'missing' }),
        }),
      ),
    );
    expect(checkout('dialog[aria-labelledby="checkout-title"]')).toHaveLength(1);
    expect(checkout('button[aria-label="Закрити оформлення"]')).toHaveLength(1);
    expect(checkout('a').text()).not.toContain('до програм');
    const receipt = load(renderToStaticMarkup(await Thanks({ searchParams: Promise.resolve({}) })));
    expect(receipt(`a[href="${destination}"]`)).toHaveLength(1);
    expect(receipt('a[href^="/courses"]')).toHaveLength(0);
  });

  it('uses the variant destination in the online alternative inside a practice inquiry', () => {
    const $ = load(renderToStaticMarkup(createElement(InquiryDialog)));
    const link = $('.practice-online-alternative a').attr('href')!;
    expect(new URL(link, 'https://prophotoacademy.com.ua').pathname).toBe(destination);
  });

  it('keeps course back-navigation consistent without changing its structured-data canonical URL', async () => {
    const program = content.programs.find((item) => item.slug === 'visual-content')!;
    const $ = load(
      renderToStaticMarkup(await Detail({ params: Promise.resolve({ slug: program.slug }) })),
    );
    const back = design === 'studio' ? '/academy#courses' : '/academy';
    expect($(`a[href="${back}"]`).length).toBeGreaterThan(0);
    expect($('a[href^="/courses"]')).toHaveLength(0);
    const markup = $('script[type="application/ld+json"]')
      .map((_, element) => JSON.parse($(element).text()))
      .get();
    const schema = markup.find((node) => node['@type'] === 'Course');
    expect(schema['@type']).toBe('Course');
    expect(schema.url).toBe('https://prophotoacademy.com.ua/visual-content');
    expect(schema.provider.url).toBe('https://prophotoacademy.com.ua/');
    const breadcrumbs = markup.find((node) => node['@type'] === 'BreadcrumbList');
    expect(breadcrumbs).toMatchObject({
      itemListElement: [
        { item: 'https://prophotoacademy.com.ua/' },
        { item: 'https://prophotoacademy.com.ua/academy' },
        { item: schema.url },
      ],
    });
  });
});
