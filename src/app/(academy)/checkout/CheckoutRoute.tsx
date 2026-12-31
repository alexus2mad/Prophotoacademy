import type { CheckoutRouteProps } from '@/app/types';
import { getContent, findImage } from '@/lib/content';
import { resolveCheckoutPurchase } from '@/lib/checkout';
import { closedStatusLabel, closedWithRecordings, isEnrollmentClosed } from '@/lib/format';
import { CheckoutForm } from '@/components/organisms/CheckoutForm/CheckoutForm';
import { CheckoutDialog } from '@/components/molecules/CheckoutDialog/CheckoutDialog';
import { CheckoutPrice } from '@/components/molecules/CheckoutPrice/CheckoutPrice';
import { Photo } from '@/components/atoms/Photo/Photo';
import { InquiryButton } from '@/components/molecules/InquiryButton/InquiryButton';
import { paymentMode } from '@/lib/commerce/payment-mode';
import { isProduct } from '@/lib/commerce/selectors';
import { purchaseAccess } from '@/lib/commerce/orders';
import { currentMember } from '@/lib/auth/server';
import { enrollmentOptions } from '@/lib/commerce/catalog';
import { EnrollmentScope } from '@/components/molecules/EnrollmentScope/EnrollmentScope';
import { OfferingSummary } from '@/components/molecules/OfferingSummary/OfferingSummary';
import { academyProgramsHref } from '@/lib/navigation/academy';
import { workshopTicketsId } from '@/lib/site-editor/intensive';
import { findWorkshopOfferById } from '@/lib/commerce/workshop-offers';

export async function CheckoutRoute({ searchParams, intercepted }: CheckoutRouteProps) {
  const query = await searchParams;
  const content = await getContent();
  const mode = paymentMode();
  const member = await currentMember();
  let purchase;
  let automaticAccess = false;
  try {
    purchase = await resolveCheckoutPurchase(
      content,
      query.demo === '1' ? 'demo-offering' : query.offering || '',
      query.demo === '1' ? 'demo-base' : query.package || '',
    );
    if (mode !== 'mock' && !isProduct(purchase.pack))
      automaticAccess = Boolean(
        await purchaseAccess(purchase.offering.id, purchase.pack.id, purchase.program.id, {
          optional: mode === 'wayforpay',
        }),
      );
  } catch {
    const offering = content.offerings.find((item) => item.id === query.offering);
    const pack = offering?.packages.find((item) => item.id === query.package);
    const program = content.programs.find((item) => item.id === offering?.programId);
    const closed = isEnrollmentClosed(offering, pack);
    const workshop = findWorkshopOfferById(query.offering ?? '');
    // A finished event, whether a catalog program or an editor workshop.
    const ended = (offering ?? workshop?.offering)?.availability === 'archived';
    const closeHref = program
      ? '/' + encodeURIComponent(program.slug)
      : (workshop?.path ?? academyProgramsHref());
    return (
      <CheckoutDialog closeHref={closeHref} intercepted={intercepted}>
        <div className="container status-panel">
          <h1 id="checkout-title">
            {ended
              ? 'Продаж завершено'
              : closed
                ? closedStatusLabel(program, offering)
                : 'Уточнімо ваш набір'}
          </h1>
          <p>
            {ended
              ? 'Ця подія вже відбулася. Залиште заявку, щоб дізнатися про наступну.'
              : closed && closedWithRecordings(program, offering)
                ? 'Продаж курсу закрито, матеріали доступні в записі. Залиште заявку, щоб дізнатися про доступ і наступний набір.'
                : closed
                  ? 'Продаж цього пакета тимчасово закрито. Залиште заявку, щоб дізнатися про наступний набір.'
                  : 'Цей пакет ще готується до запису. Команда підтвердить доступність навчальних матеріалів і деталі набору.'}
          </p>
          <InquiryButton className="button">Зв’язатися з академією</InquiryButton>
        </div>
      </CheckoutDialog>
    );
  }
  const { program, offering, pack } = purchase;
  const product = isProduct(pack);
  const scope =
    mode === 'disabled' ? (await enrollmentOptions(offering)).lessonTitles?.[pack.id] : undefined;
  const closeHref = purchase.workshop
    ? purchase.path + (offering.packages.length > 1 ? '#' + workshopTicketsId : '')
    : purchase.program.slug
      ? '/' + encodeURIComponent(purchase.program.slug)
      : academyProgramsHref();
  return (
    <CheckoutDialog closeHref={closeHref} intercepted={intercepted}>
      <div className="container checkout-page">
        <div className="page-heading">
          <h1 id="checkout-title">
            {mode === 'mock' || query.demo === '1'
              ? 'Перевірка оформлення'
              : product
                ? 'Оформлення замовлення'
                : 'Оформлення навчання'}
          </h1>
          <p className="muted">
            {mode === 'mock'
              ? 'Перевірте оформлення замовлення. Це тест: без списання коштів і без доступу до навчання.'
              : product
                ? 'Залиште контакти — підтвердження надійде на email, а команда академії зв’яжеться з вами щодо деталей.'
                : automaticAccess || mode === 'disabled'
                  ? 'Вкажіть email, з яким навчатиметеся. Доступ з’явиться у вашому кабінеті.'
                  : 'Вкажіть email, з яким навчатиметеся. Після оплати команда академії відкриє вам доступ і зв’яжеться з вами.'}
          </p>
        </div>
        <div className="checkout-grid">
          <CheckoutForm
            offeringId={offering.id}
            packageId={pack.id}
            mode={mode}
            kind={pack.kind}
            installmentMonths={offering.installmentMonths}
            email={member?.email}
            name={member?.name}
          />
          <aside className="checkout-summary">
            <div className="checkout-summary-heading">
              <Photo
                image={
                  purchase.workshop
                    ? purchase.program.image
                    : findImage(content, purchase.program.imageId)
                }
              />
              <div>
                <p className="eyebrow">{pack.name}</p>
                <h2>{program.shortTitle}</h2>
              </div>
            </div>
            <CheckoutPrice offering={offering} pack={pack} mode={mode} />
            {mode === 'disabled' && (
              <p className="checkout-notice">
                Оплату тимчасово вимкнено. Доступ надається одразу після запису. Дані картки не
                потрібні, майбутнього списання не буде.
              </p>
            )}
            {pack.description && <p className="muted">{pack.description}</p>}
            {!purchase.workshop && (
              <OfferingSummary
                program={purchase.program}
                offering={offering}
                packageId={pack.id}
                packageName={pack.name}
              />
            )}
            {!!pack.includes.length && (
              <details className="checkout-includes" open={purchase.workshop || undefined}>
                <summary>{purchase.workshop ? 'Деталі участі' : 'Що входить у пакет'}</summary>
                <ul className="check-list">
                  {pack.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            )}
            {scope && <EnrollmentScope lessons={scope} />}
          </aside>
        </div>
      </div>
    </CheckoutDialog>
  );
}
