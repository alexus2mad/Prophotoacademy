import type { Offering } from '../content/types';

/** Monthly amount in whole hryvnias, rounded up so the payments cover the price. */
export function monthlyInstallment(
  offering: Pick<Offering, 'installmentMonths'> | undefined,
  price: number,
) {
  const months = offering?.installmentMonths;
  if (!months) return undefined;
  return {
    amount: Math.ceil(price / months),
    condition: `При оформленні розтермінування на ${months} місяців`,
  };
}
