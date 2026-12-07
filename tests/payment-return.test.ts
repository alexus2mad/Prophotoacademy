import { NextRequest } from 'next/server';
import { expect, it } from 'vitest';
import { proxy } from '../src/proxy';

const address = 'https://academy.example/thanks?token=' + 'a'.repeat(64);
const multipart = new FormData();
multipart.set('transactionStatus', 'Approved');

it.each([
  ['multipart', multipart],
  ['URL-encoded', new URLSearchParams({ transactionStatus: 'Approved' })],
])('opens the order status with GET after a %s return from WayForPay', async (_, body) => {
  const response = await proxy(new NextRequest(address, { method: 'POST', body }));
  expect(response.status).toBe(303);
  expect(response.headers.get('location')).toBe(address);
});

it('serves the status page itself without a redirect', async () => {
  const response = await proxy(new NextRequest(address));
  expect(response.headers.get('location')).toBeNull();
});
