import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { HttpError } from './http';
import type { Order } from './ledger/types';
import type { OrderStatus } from './ledger/types';
export const sign = (parts: (string | number)[], secret: string) =>
  createHmac('md5', secret).update(parts.join(';')).digest('hex');
export const safeEqual = (a: string, b: string) => {
  const left = Buffer.from(a),
    right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};
export const paymentConfig = () => {
  const merchant = process.env.WAYFORPAY_MERCHANT_ACCOUNT;
  const secret = process.env.WAYFORPAY_MERCHANT_SECRET;
  const domain = process.env.WAYFORPAY_MERCHANT_DOMAIN;
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!merchant || !secret || !domain || !site || !site.startsWith('https://'))
    throw new HttpError(503, 'Платіжну систему ще не підключено.');
  return { merchant, secret, domain, site };
};
export function purchasePayload(order: Order, token: string) {
  if (order.mode !== 'wayforpay') throw new HttpError(409, 'Це замовлення не потребує оплати');
  const { merchant, secret, domain, site } = paymentConfig();
  const productName = `${order.programTitle} — ${order.packageName}`;
  const [firstName, ...lastNames] = order.customer.name.trim().split(/\s+/);
  return {
    merchantAccount: merchant,
    merchantDomainName: domain,
    merchantAuthType: 'SimpleSignature',
    // The on-page widget reads this name; the hosted form reads merchantAuthType.
    authorizationType: 'SimpleSignature',
    merchantSignature: sign(
      [
        merchant,
        domain,
        order.id,
        order.createdAt,
        order.amount,
        order.currency,
        productName,
        1,
        order.amount,
      ],
      secret,
    ),
    orderReference: order.id,
    orderDate: order.createdAt,
    amount: order.amount,
    currency: order.currency,
    productName: [productName],
    productCount: [1],
    productPrice: [order.amount],
    clientFirstName: firstName,
    clientLastName: lastNames.join(' ') || firstName,
    clientEmail: order.customer.email,
    clientPhone: order.customer.phone,
    language: 'UA',
    serviceUrl: `${site}/api/payments/wayforpay/callback`,
    returnUrl: `${site}/thanks?token=${token}`,
  };
}
// WayForPay posts its JSON without an application/json content type, and some
// integrations receive it as a form body whose only key is the JSON. The signature,
// not the header, authenticates the callback, so accept any of these encodings.
export async function callbackBody(request: Request, maxBytes = 16_384) {
  const text = await request.text();
  if (text.length > maxBytes) throw new HttpError(413, 'Callback too large');
  try {
    return JSON.parse(text);
  } catch {}
  const form = new URLSearchParams(text);
  const keys = [...form.keys()];
  if (keys.length === 1 && !form.get(keys[0]))
    try {
      return JSON.parse(keys[0]);
    } catch {}
  if (keys.length) return Object.fromEntries(form);
  throw new HttpError(400, 'Invalid callback');
}
const callbackFields = z.object({
  merchantAccount: z.string().max(100),
  orderReference: z.string().max(100),
  amount: z.union([z.number(), z.string()]),
  currency: z.string().max(8),
  authCode: z.union([z.string(), z.number()]).optional().default(''),
  cardPan: z.string().optional().default(''),
  transactionStatus: z.string().max(40),
  reasonCode: z.union([z.string(), z.number()]),
  merchantSignature: z.string().regex(/^[a-fA-F0-9]{32}$/),
  refundAmount: z.union([z.number(), z.string()]).optional(),
  cardType: z.string().max(40).optional(),
  paymentSystem: z.string().max(40).optional(),
  fee: z.union([z.number(), z.string()]).optional(),
  email: z.unknown().optional(),
  phone: z.unknown().optional(),
});
// Payments without a card, such as bank installments, send null card details.
export const callbackInput = z.preprocess(
  (raw) =>
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? Object.fromEntries(Object.entries(raw).filter(([, value]) => value !== null))
      : raw,
  callbackFields,
);
// Provider details forwarded with server payment events, as the original site did.
export function callbackDetails(data: z.infer<typeof callbackInput>) {
  return {
    transactionStatus: data.transactionStatus,
    reasonCode: data.reasonCode,
    authCode: data.authCode,
    cardPan: data.cardPan,
    cardType: data.cardType || '',
    paymentSystem: data.paymentSystem || '',
    fee: data.fee ?? '',
  };
}
export function verifyCallback(
  raw: unknown,
  order: Order,
  merchant: string,
  secret: string,
): OrderStatus {
  const parsed = callbackInput.safeParse(raw);
  if (!parsed.success) throw new HttpError(400, 'Invalid callback');
  const data = parsed.data;
  const signature = sign(
    [
      data.merchantAccount,
      data.orderReference,
      data.amount,
      data.currency,
      data.authCode,
      data.cardPan,
      data.transactionStatus,
      data.reasonCode,
    ],
    secret,
  );
  if (!safeEqual(signature, data.merchantSignature.toLowerCase()))
    throw new HttpError(401, 'Invalid signature');
  if (
    order.mode !== 'wayforpay' ||
    data.merchantAccount !== merchant ||
    data.orderReference !== order.id ||
    Number(data.amount) !== order.amount ||
    data.currency !== order.currency
  )
    throw new HttpError(400, 'Order mismatch');
  const statuses: Record<string, OrderStatus> = {
    Approved: 'approved',
    Pending: 'pending',
    InProcessing: 'pending',
    WaitingAuthComplete: 'pending',
    Declined: 'declined',
    Expired: 'canceled',
    Voided: 'canceled',
    Refunded: 'refunded',
    RefundInProcessing: 'approved',
  };
  if (!statuses[data.transactionStatus]) throw new HttpError(400, 'Unknown transaction status');
  return statuses[data.transactionStatus];
}
// A refund, or an approval after a failed attempt, is confirmed with the provider first.
// Only check the Academy order being fulfilled. Merchant-wide imports, financial
// reports and refund submission are owned by ps-booking.
export async function confirmedOrderStatus(
  raw: unknown,
  order: Order,
  merchant: string,
  secret: string,
): Promise<OrderStatus> {
  const status = verifyCallback(raw, order, merchant, secret);
  const retried = status === 'approved' && ['declined', 'canceled'].includes(order.status);
  if (status !== 'refunded' && !retried) return status;
  const response = await fetch('https://api.wayforpay.com/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      transactionType: 'CHECK_STATUS',
      merchantAccount: merchant,
      orderReference: order.id,
      merchantSignature: sign([merchant, order.id], secret),
      apiVersion: 1,
    }),
  });
  if (!response.ok) throw new HttpError(502, 'Payment confirmation unavailable');
  const checked = callbackInput.parse(await response.json());
  const confirmed = verifyCallback(checked, order, merchant, secret);
  if (confirmed !== 'refunded') return confirmed;
  // Ambiguous provider responses are retried, never interpreted as a full refund.
  const refunded = Number(checked.refundAmount);
  if (
    checked.refundAmount === undefined ||
    !Number.isFinite(refunded) ||
    refunded < 0 ||
    refunded > order.amount
  )
    throw new HttpError(502, 'Refund amount confirmation unavailable');
  return Math.round(refunded * 100) === Math.round(order.amount * 100) ? 'refunded' : 'approved';
}
export function callbackAck(orderReference: string, secret: string) {
  const time = Math.floor(Date.now() / 1000);
  return {
    orderReference,
    status: 'accept',
    time,
    signature: sign([orderReference, 'accept', time], secret),
  };
}
