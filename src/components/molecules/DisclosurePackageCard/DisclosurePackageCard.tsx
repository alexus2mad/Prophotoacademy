'use client';

import type { DisclosurePackageCardProps } from './types';
import { usePackageDisclosure } from './hooks';
import styles from './DisclosurePackageCard.module.css';

export function DisclosurePackageCard({
  pack,
  summary,
  price,
  priceNote,
  action,
  benefits,
  installments,
}: DisclosurePackageCardProps) {
  const { details, toggleFromCard } = usePackageDisclosure();
  return (
    <article
      className={'package-card ' + styles.card}
      data-layout="disclosure"
      data-featured={pack.featured || undefined}
      data-unavailable={pack.availability === 'soldOut'}
      onClick={toggleFromCard}
    >
      {pack.featured && (
        <span className={styles.sticker} role="img" aria-label="Найпопулярніший пакет">
          ТОП
        </span>
      )}
      <header className={styles.header} data-site-section="package-copy">
        <h3 data-site-locked="">{pack.name}</h3>
        <div className={styles.aside}>
          {pack.duration && (
            <p className={styles.duration} data-site-locked="">
              {pack.duration}
            </p>
          )}
          <p data-site-field={pack.id}>{summary}</p>
        </div>
      </header>
      {price}
      {priceNote && (
        <small className={styles.priceNote} data-site-locked="">
          {priceNote}
        </small>
      )}
      {/* Desktop shows the contents; phones open them. CSS displays one of the two. */}
      <div className={`${styles.contents} ${styles.open}`} data-site-locked="">
        {installments}
        {benefits}
      </div>
      <details className={`${styles.contents} ${styles.details}`} ref={details} data-site-locked="">
        <summary>Що входить у пакет</summary>
        {installments}
        {benefits}
      </details>
      {action}
    </article>
  );
}
