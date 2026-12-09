import type { Program } from '@/lib/content/types';
import type { StudioCourseEditorial } from '@/lib/studio-creator/types';
export type StudioCreatorStoryProps = {
  /** One course section; the template orders the sections independently. */
  part: 'audience' | 'benefits' | 'curriculum' | 'steps';
  program: Program;
  duration: string;
  editorial: Pick<StudioCourseEditorial, 'audience' | 'benefits' | 'learningSteps'>;
};
