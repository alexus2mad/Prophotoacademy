import type { PaymentMode } from '@/lib/commerce/types';
import type { Offering, Package } from '@/lib/content/types';
export type CheckoutPriceProps = { offering: Offering; pack: Package; mode: PaymentMode };
