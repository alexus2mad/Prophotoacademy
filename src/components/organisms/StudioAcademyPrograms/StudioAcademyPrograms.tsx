import { MarketingSlot } from '@/components/molecules/MarketingSlot/MarketingSlot';
import { NewSitePageLinks } from '@/components/molecules/NewSitePageLinks/NewSitePageLinks';
import { academyPrograms, workshops } from '@/lib/site-editor/brand/academy/programs';
import { bindSection } from '@/lib/site-editor/bind-section';
import Link from 'next/link';
import { InquiryButton } from '@/components/molecules/InquiryButton/InquiryButton';
import { StudioAcademyProgramRow } from '@/components/molecules/StudioAcademyProgramRow/StudioAcademyProgramRow';
import { findOffering } from '@/lib/content/selectors';
import { findWorkshopOffer } from '@/lib/commerce/workshop-offers';
import { academyCatalogContent } from '@/lib/site-editor/brand/academy/catalog';
import { readField } from '@/lib/site-editor/fields';
import type { StudioAcademyProgramsProps } from './types';
import styles from './StudioAcademyPrograms.module.css';

export function StudioAcademyPrograms({
  page,
  additionalPages = [],
  programs,
  offerings,
  images,
}: StudioAcademyProgramsProps) {
  const { text } = bindSection(page, academyPrograms);
  const { courses, intensive } = academyCatalogContent(programs, images, page);
  const linkedWorkshops = additionalPages
    .filter((entry) => entry.kind === 'workshop')
    .map((entry) => ({
      path: entry.path,
      title: readField(entry, 'landing-cover', 'title') || entry.title,
      featured: false,
      past: findWorkshopOffer(entry.path)?.offering.availability === 'archived',
    }))
    // Finished editor workshops follow the active ones; the sort keeps each group's order.
    .sort((a, b) => Number(a.past) - Number(b.past));
  if (intensive) {
    const past = findOffering({ offerings }, intensive.id)?.availability === 'archived';
    // A finished event follows the active workshops.
    linkedWorkshops[past ? 'push' : 'unshift']({
      path: `/${intensive.slug}`,
      title: intensive.shortTitle,
      featured: true,
      past,
    });
  }
  const individual = programs.find((program) => program.category === 'individual');
  const corporate = programs.find((program) => program.category === 'corporate');

  return (
    <>
      <MarketingSlot page={page} id="courses" />
      <section data-site-section="programs" id="courses" className="studio-band studio-dark">
        <div className="studio-wrap">
          <header className={styles.head}>
            <p data-site-field="courses-eyebrow" className="studio-label studio-eyebrow">
              {text('courses-eyebrow')}
            </p>
            <h2 data-site-field="courses-title" className="studio-title">
              {text('courses-title')}
            </h2>
          </header>
          <div className={styles.rows}>
            {courses.map(({ program, asset }) => (
              <StudioAcademyProgramRow
                key={program.id}
                program={program}
                offering={findOffering({ offerings }, program.id)}
                asset={asset}
              />
            ))}
            <NewSitePageLinks pages={additionalPages} kind="course" />
          </div>
        </div>
      </section>
      <MarketingSlot page={page} id="workshops" />
      <section data-site-section="programs" id="workshops" className="studio-band studio-light">
        <div className="studio-wrap">
          <header className={styles.head}>
            <p data-site-field="workshops-eyebrow" className="studio-label studio-eyebrow">
              {text('workshops-eyebrow')}
            </p>
            <h2 data-site-field="workshops-title" className="studio-title">
              {text('workshops-title')}
            </h2>
          </header>
          <div className={styles.rows}>
            {linkedWorkshops.map(({ path, title, featured, past }) => (
              <article key={path} className={styles.workshop}>
                <h3
                  data-site-section={featured ? 'featured-workshop' : undefined}
                  data-site-field={featured ? 'title' : undefined}
                  data-site-locked={featured ? undefined : ''}
                >
                  {title}
                </h3>
                <Link
                  href={path}
                  data-site-field={past ? 'archive-action' : 'workshop-action'}
                  className={`${styles.archiveLink} ${styles.cardAction}`}
                  aria-label={`${title}: ${past ? 'як це було' : 'детальніше'}`}
                >
                  {text(past ? 'archive-action' : 'workshop-action')}
                </Link>
              </article>
            ))}
            {workshops.map((_, i) => {
              const title = text('workshop-' + i);
              return (
                <article className={styles.workshop} key={title}>
                  <h3 data-site-field={'workshop-' + i}>{title}</h3>
                  <InquiryButton
                    title={`Дізнатися про воркшоп «${title}»`}
                    subject="workshops"
                    source="consultation"
                    className={`${styles.archiveLink} ${styles.cardAction}`}
                    aria-label={`${title}: як це було`}
                  >
                    {text('archive-action')}
                  </InquiryButton>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <MarketingSlot page={page} id="formats" />
      <section
        data-site-section="programs"
        className={styles.formats}
        aria-label="Інші формати навчання"
      >
        <article id="individual">
          <span data-site-field="individual-eyebrow" className={styles.badge}>
            {text('individual-eyebrow')}
          </span>
          <h2>
            {individual ? (
              <Link
                data-site-field="individual-title"
                href={`/${individual.slug}`}
                className={styles.formatLink}
              >
                {text('individual-title')}
              </Link>
            ) : (
              text('individual-title')
            )}
          </h2>
          <p data-site-field="individual-description">{text('individual-description')}</p>
          <InquiryButton
            programId={individual?.id}
            title={text('individual-title')}
            subject="individual-training"
            className={`studio-button ${styles.cardAction}`}
            aria-label="Індивідуальне навчання: залишити заявку"
          >
            {text('individual-action')}
          </InquiryButton>
        </article>
        <article id="corporate">
          <span data-site-field="corporate-eyebrow" className={styles.badge}>
            {text('corporate-eyebrow')}
          </span>
          <h2>
            {corporate ? (
              <Link
                data-site-field="corporate-title"
                href={`/${corporate.slug}`}
                className={styles.formatLink}
              >
                {text('corporate-title')}
              </Link>
            ) : (
              text('corporate-title')
            )}
          </h2>
          <p data-site-field="corporate-description">{text('corporate-description')}</p>
          <InquiryButton
            programId={corporate?.id}
            title={text('corporate-title')}
            subject="corporate-training"
            className={`studio-button ${styles.cardAction}`}
            aria-label="Корпоративне навчання: обговорити формат"
          >
            {text('corporate-action')}
          </InquiryButton>
        </article>
        <article id="camp" className={styles.camp}>
          <span data-site-field="camp-eyebrow" className={styles.badge}>
            {text('camp-eyebrow')}
          </span>
          <h2 data-site-field="camp-title">{text('camp-title')}</h2>
          <p data-site-field="camp-description">{text('camp-description')}</p>
          <InquiryButton
            subject="camp"
            title={text('camp-form-title')}
            className={`studio-button-outline ${styles.cardAction}`}
            aria-label="ProPhoto Кемп: дізнатись дати"
          >
            {text('camp-action')}
          </InquiryButton>
        </article>
      </section>
    </>
  );
}
