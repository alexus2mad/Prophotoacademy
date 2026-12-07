import { monthlyInstallment } from '@/lib/commerce/installments';
import { hryvnias, money } from '@/lib/format';
import type { CheckoutPriceProps } from './types';
import styles from './CheckoutPrice.module.css';

export function CheckoutPrice({ offering, pack, mode }: CheckoutPriceProps) {
  const monthly = mode === 'disabled' ? undefined : monthlyInstallment(offering, pack.price);
  if (!monthly)
    return (
      <>
        <div className="price">{money(mode === 'disabled' ? 0 : pack.price)}</div>
        <p className="muted">
          {mode === 'disabled'
            ? `Звичайна вартість пакета — ${money(pack.price)}`
            : mode === 'mock'
              ? 'Вартість пакета · у тестовому режимі не списується'
              : 'Разова оплата'}
        </p>
      </>
    );
  return (
    <>
      <div className="price">
        від {hryvnias(monthly.amount)}
        <span className={styles.month}>/місяць</span>
      </div>
      <p className="muted">{monthly.condition}</p>
      <p className={styles.full}>
        <strong>{hryvnias(pack.price)}</strong> при оплаті одним платежем
      </p>
      {mode === 'mock' && <p className="muted">У тестовому режимі кошти не списуються</p>}
    </>
  );
}
