import type { ReactNode } from 'react';
import { StudioRentalBanner } from '@/components/organisms/StudioRentalBanner/StudioRentalBanner';
import { MarketingSlot } from '@/components/molecules/MarketingSlot/MarketingSlot';
import { StudioCreatorAction } from '@/components/molecules/StudioCreatorAction/StudioCreatorAction';
import { StudioMobileAction } from '@/components/molecules/StudioMobileAction/StudioMobileAction';
import { StudioCreatorHero } from '@/components/organisms/StudioCreatorHero/StudioCreatorHero';
import { StudioCreatorStory } from '@/components/organisms/StudioCreatorStory/StudioCreatorStory';
import { StudioCreatorWorks } from '@/components/organisms/StudioCreatorWorks/StudioCreatorWorks';
import { StudioCreatorFaculty } from '@/components/organisms/StudioCreatorFaculty/StudioCreatorFaculty';
import { StudioCreatorPackages } from '@/components/organisms/StudioCreatorPackages/StudioCreatorPackages';
import { StudioAcademyReviews } from '@/components/organisms/StudioAcademyReviews/StudioAcademyReviews';
import { StudioInquirySection } from '@/components/organisms/StudioInquirySection/StudioInquirySection';
import { courseRegions, orderedRegions } from '@/lib/site-editor/placements';
import { studioProgramPage } from '@/lib/studio-program/selectors';
import { showsInstallmentMethods } from '@/lib/commerce/selectors';
import type { StudioCreatorTemplateProps } from './types';
import styles from './StudioCreatorTemplate.module.css';

export function StudioCreatorTemplate({
  program,
  content,
  enrollment,
  editorial,
  page,
}: StudioCreatorTemplateProps) {
  const { offering, presentation, works } = studioProgramPage(program, content, enrollment);
  const food = program.id === 'program-food';
  const hero = {
    program,
    offering,
    presentation,
    showInstallments: showsInstallmentMethods(offering, enrollment),
    editorial,
  };
  const story = {
    program,
    duration: offering?.duration ?? 'За програмою курсу',
    editorial,
  };
  const regions: Record<string, ReactNode> = {
    hero: <StudioCreatorHero {...hero} part="hero" />,
    intro: <StudioCreatorHero {...hero} part="intro" />,
    audience: <StudioCreatorStory {...story} part="audience" />,
    benefits: <StudioCreatorStory {...story} part="benefits" />,
    curriculum: <StudioCreatorStory {...story} part="curriculum" />,
    steps: <StudioCreatorStory {...story} part="steps" />,
    gallery: (
      <StudioCreatorWorks
        works={works}
        images={content.images}
        opening={editorial.worksOpening}
        devices={editorial.worksDevices}
        layout={food ? 'two-rows' : undefined}
        page={food ? page : undefined}
        action={
          food && (
            <StudioCreatorAction
              program={program}
              offering={offering}
              presentation={presentation}
            />
          )
        }
      />
    ),
    faculty: editorial.faculty && <StudioCreatorFaculty instructors={editorial.faculty} />,
    reviews: <StudioAcademyReviews variant={food ? 'food' : 'creator'} page={page} />,
    packages: offering?.packages.length ? (
      <StudioCreatorPackages
        program={program}
        offering={offering}
        enrollment={enrollment}
        page={page}
      />
    ) : null,
    inquiry: (
      <StudioInquirySection
        title="Залиште"
        hand="заявку"
        description={
          presentation.open
            ? 'Розкажемо про програму, пакети й допоможемо обрати свій формат навчання.'
            : 'Розкажемо про наступний набір, пакети й допоможемо обрати свій формат навчання.'
        }
        context={{
          programId: program.id,
          offeringId: offering?.id,
          title: program.title,
          source: 'consultation',
        }}
      />
    ),
    'studio-banner': <StudioRentalBanner />,
  };
  // Without an editor document the page keeps its designed sequence.
  const order = (page && orderedRegions(page)) ?? courseRegions('/' + program.slug);
  return (
    <div className={styles.page} data-course-design="creator" data-food-course={food || undefined}>
      {order.map((id) => (
        <div key={id} className={styles.region} data-site-region={id}>
          <MarketingSlot page={page} id={id} />
          {regions[id]}
        </div>
      ))}
      <StudioMobileAction>
        <StudioCreatorAction program={program} offering={offering} presentation={presentation} />
      </StudioMobileAction>
    </div>
  );
}
