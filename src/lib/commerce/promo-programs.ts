import type { AcademyContent } from '../content/types';
import { workshopOffers } from './workshop-offers';

/** Programs a promo code can be limited to: anything with priced packages, editor workshops included. */
export function promoPrograms({
  programs,
  offerings,
}: Pick<AcademyContent, 'programs' | 'offerings'>) {
  return [
    ...programs.filter(({ id }) =>
      offerings.some((offering) => offering.programId === id && offering.packages.length),
    ),
    ...workshopOffers.map(({ program }) => program),
  ].map(({ id, title }) => ({ id, title }));
}
