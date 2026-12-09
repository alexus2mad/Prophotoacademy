import { normalizeSectionOrder } from './section-order';
import type { PlacementDefinition, SitePage } from './types';

const names = {
  hero: 'Перший екран',
  exposure: 'Експозиція',
  directions: 'Напрями навчання',
  founder: 'Засновниця',
  proof: 'Партнери та досягнення',
  reviews: 'Відгуки',
  gallery: 'Галерея робіт',
  'shop-banner': 'ProPhoto Shop',
  'studio-banner': 'ProPhoto Studio',
  inquiry: 'Заявка на консультацію',
  courses: 'Головні курси',
  workshops: 'Воркшопи',
  formats: 'Інші формати навчання',
  audience: 'Для кого',
  trust: 'Чому нам довіряють',
  faculty: 'Лектори',
  announcement: 'Про інтенсив',
  curriculum: 'Програма навчання',
  spaces: 'Зали студії',
  booking: 'Бронювання студії',
  selection: 'Підбір обладнання',
  intro: 'Вступ',
  figures: 'Академія в цифрах',
  team: 'Команда',
  contacts: 'Контакти та консультація',
  benefits: 'Переваги курсу',
  steps: 'Як проходить навчання',
  packages: 'Пакети участі',
  outcomes: 'Результати навчання',
  practice: 'Практика',
  faq: 'Запитання та відповіді',
  end: 'Кінець сторінки',
};
function named(...ids: (keyof typeof names)[]): PlacementDefinition[] {
  return ids.map((id) => ({ id, label: names[id] }));
}
const routes = new Map<string, PlacementDefinition[]>([
  [
    '/',
    named(
      'hero',
      'exposure',
      'directions',
      'founder',
      'proof',
      'reviews',
      'gallery',
      'shop-banner',
      'studio-banner',
      'inquiry',
    ),
  ],
  [
    '/academy',
    named(
      'hero',
      'courses',
      'workshops',
      'formats',
      'audience',
      'trust',
      'faculty',
      'reviews',
      'inquiry',
    ),
  ],
  ['/ai-artwork', named('hero', 'announcement', 'curriculum', 'faculty', 'gallery', 'inquiry')],
  ['/photo-studio', named('hero', 'spaces', 'booking')],
  ['/shop', named('hero', 'selection')],
  ['/about-us', named('intro', 'figures', 'team', 'inquiry')],
  ['/student-work', named('intro', 'gallery', 'inquiry')],
  ['/reviews', named('intro', 'reviews', 'inquiry')],
  ['/contacts', named('intro', 'contacts')],
  [
    '/food-product-photography',
    named(
      'hero',
      'intro',
      'audience',
      'benefits',
      'gallery',
      'curriculum',
      'steps',
      'reviews',
      'packages',
      'inquiry',
      'studio-banner',
    ),
  ],
]);
const creator = named(
  'hero',
  'intro',
  'audience',
  'benefits',
  'curriculum',
  'steps',
  'gallery',
  'faculty',
  'reviews',
  'packages',
  'inquiry',
  'studio-banner',
);
const program = named(
  'hero',
  'outcomes',
  'audience',
  'packages',
  'curriculum',
  'practice',
  'faculty',
  'gallery',
  'reviews',
  'faq',
  'inquiry',
);
const last = named('end')[0];

/** The designed region order of a creator-template course at `path`. */
export function courseRegions(path: string) {
  return (routes.get(path) ?? creator).map(({ id }) => id);
}

function nativeIds(page: SitePage) {
  return new Set(page.sections.filter((s) => !s.blockType).map((s) => s.id));
}

/** Creator-template course pages are the only pages whose built-in sections can be reordered. */
function isCreatorCourse(page: SitePage) {
  const native = nativeIds(page);
  return native.has('overview') && native.has('benefits');
}

/**
 * The designed region ids of a page whose built-in sections can be reordered, in designed order.
 * Each region renders after the placement slot of the same id.
 */
export function reorderableRegions(page: SitePage): string[] | undefined {
  if (!isCreatorCourse(page)) return undefined;
  return designedPlacements(page)
    .map(({ id }) => id)
    .filter((id) => id !== last.id);
}

/** The regions of a reorderable page in display order. */
export function orderedRegions(page: SitePage) {
  const designed = reorderableRegions(page);
  return designed && normalizeSectionOrder(page.sectionOrder, designed);
}

const regionMembers: Record<string, (id: string) => boolean> = {
  hero: (id) => id === 'hero' || id === 'overview',
  intro: (id) => id === 'introduction',
  gallery: (id) => id === 'gallery' || id === 'gallery-heading' || id.startsWith('featured-'),
  faculty: (id) => id.startsWith('lecturer-'),
  reviews: (id) => id === 'reviews-heading' || id.startsWith('review-'),
  packages: (id) => id === 'package-copy',
};

/** Built-in editor sections shown inside a region, for selecting the region's fields. */
export function regionSections(page: SitePage, region: string) {
  const member = regionMembers[region] ?? ((id: string) => id === region);
  return page.sections.filter((s) => !s.blockType && member(s.id));
}

export function pagePlacements(page: SitePage): PlacementDefinition[] {
  const designed = designedPlacements(page);
  const order = orderedRegions(page);
  if (!order) return designed;
  const byId = new Map(designed.map((slot) => [slot.id, slot]));
  return [...order.map((id) => byId.get(id)!), last];
}

function designedPlacements(page: SitePage): PlacementDefinition[] {
  const fixed = routes.get(page.path);
  if (fixed) return [...fixed, last];
  const native = page.sections.filter((section) => !section.blockType);
  if (native.some((section) => section.id === 'landing-cover'))
    return [...native.map(({ id, label }) => ({ id, label })), last];
  if (page.path === '/terms-of-service' || page.path === '/privacy-policy') {
    return [
      ...named('intro'),
      ...native
        .filter((section) => section.label.startsWith('Розділ · '))
        .map((section) => ({
          id: section.id,
          label: section.fields.map((f) => f.value).join('') || section.label,
        })),
      last,
    ];
  }
  if (native.some((section) => section.id === 'overview'))
    return [...(native.some((section) => section.id === 'benefits') ? creator : program), last];
  return [last];
}

export function blocksAtPlacement(page: SitePage, id: string) {
  const available = new Set(pagePlacements(page).map((slot) => slot.id));
  return page.sections.filter(
    (section) =>
      section.blockType &&
      (section.placement && available.has(section.placement) ? section.placement : 'end') === id,
  );
}
