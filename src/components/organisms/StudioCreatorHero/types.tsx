import type { StudioCreatorActionProps } from '@/components/molecules/StudioCreatorAction/types';
import type { StudioCourseEditorial } from '@/lib/studio-creator/types';
export type StudioCreatorHeroProps = StudioCreatorActionProps & {
  /** The cover or the introduction that follows it; the template orders them independently. */
  part: 'hero' | 'intro';
  showInstallments: boolean;
  editorial: Pick<StudioCourseEditorial, 'hero' | 'intro' | 'welcomeVideo'>;
};
