import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import { expect, it, vi } from 'vitest';
import fixture from '../content/academy.json';
import type { AcademyContent } from '@/lib/content/types';
import { CheckoutPrice } from '@/components/molecules/CheckoutPrice/CheckoutPrice';
import { PromoCodeField } from '@/components/molecules/PromoCodeField/PromoCodeField';
import { workshopOffers } from '@/lib/commerce/workshop-offers';

const content = fixture as AcademyContent;
const food = content.offerings.find((offering) => offering.programId === 'program-food')!;
const text = (element: React.ReactElement) =>
  load(renderToStaticMarkup(element)).text().replace(/\s/g, ' ');

it.each([
  ['food-base', '1 580', '7 900'],
  ['food-gold-pro', '3 920', '19 600'],
  ['food-vip-pro', '12 000', '59 999'],
])('shows %s with its monthly amount and the full price for one payment', (id, month, full) => {
  const pack = food.packages.find((item) => item.id === id)!;
  expect(text(createElement(CheckoutPrice, { offering: food, pack, mode: 'wayforpay' }))).toBe(
    `від ${month} грн/місяцьПри оформленні розтермінування на 5 місяців${full} грн при оплаті одним платежем`,
  );
});

it('keeps the single price for workshop tickets and for zero-charge enrollment', () => {
  const { offering } = workshopOffers[0];
  const ticket = { offering, pack: offering.packages[0], mode: 'wayforpay' as const };
  expect(text(createElement(CheckoutPrice, ticket))).toBe('3 700 ₴Разова оплата');
  const free = { offering: food, pack: food.packages[0], mode: 'disabled' as const };
  expect(text(createElement(CheckoutPrice, free))).toBe('0 ₴Звичайна вартість пакета — 7 900 ₴');
});

it('restates both amounts after a promo code and only the total without monthly terms', () => {
  const props = {
    value: 'TEST10',
    quote: { code: 'TEST10', percent: 10, amount: 7110 },
    checking: false,
    onChange: vi.fn(),
    onApply: vi.fn(),
  };
  expect(text(createElement(PromoCodeField, { ...props, installmentMonths: 5 }))).toContain(
    'Знижка 10% · до оплати 7 110 грн одним платежем або від 1 422 грн/місяць',
  );
  expect(text(createElement(PromoCodeField, props))).toMatch(/до оплати 7 110 ₴$/);
});
