// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CheckoutForm } from '@/components/organisms/CheckoutForm/CheckoutForm';
import { usesFullPaymentPage } from '@/lib/commerce/payment-page';

const iphone =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/24B156 Instagram 440.0';
const android =
  'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36';
const action = 'https://secure.wayforpay.com/pay';
const run = vi.fn();
const submitted: HTMLFormElement[] = [];
const tokens: string[] = [];
let root: Root;

async function pay() {
  await act(async () => {
    document
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}
const button = () => document.querySelector<HTMLButtonElement>('form button[type="submit"]')!;

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  run.mockClear();
  submitted.length = tokens.length = 0;
  vi.stubGlobal(
    'Wayforpay',
    class {
      run = run;
      closeit() {}
    },
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) => {
      tokens.push(JSON.parse(String(init.body)).token);
      return Response.json({
        mode: 'wayforpay',
        action,
        fields: {
          amount: 7900,
          productName: ['BASE'],
          returnUrl: 'https://academy.example/thanks',
        },
      });
    }),
  );
  vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(function (
    this: HTMLFormElement,
  ) {
    submitted.push(this);
  });
  document.body.innerHTML = '<div id="app"></div>';
  root = createRoot(document.getElementById('app')!);
  await act(async () =>
    root.render(
      createElement(CheckoutForm, { offeringId: 'o', packageId: 'p', mode: 'wayforpay' }),
    ),
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('opens the full payment page on an iPhone and restores the form after browser Back', async () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(iphone);
  await pay();
  expect(run).not.toHaveBeenCalled();
  expect(submitted).toHaveLength(1);
  expect(submitted[0].action).toBe(action);
  expect(Object.fromEntries(new FormData(submitted[0]))).toMatchObject({
    amount: '7900',
    'productName[]': 'BASE',
  });
  expect(button().disabled).toBe(true);
  await act(async () => {
    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
  });
  expect(button().disabled).toBe(false);
  await pay();
  expect(tokens).toHaveLength(2);
  expect(tokens[1]).not.toBe(tokens[0]);
});

it('keeps the on-page window on Android', async () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(android);
  await pay();
  expect(run).toHaveBeenCalledTimes(1);
  expect(submitted).toHaveLength(0);
});

it('recognizes Apple Pay in Safari on iPad and Mac, which do not identify as phones', () => {
  expect(usesFullPaymentPage(window)).toBe(false);
  vi.stubGlobal('ApplePaySession', class {});
  expect(usesFullPaymentPage(window)).toBe(true);
});
