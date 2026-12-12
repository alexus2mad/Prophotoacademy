export type Availability = 'open' | 'limited' | 'closed' | 'soldOut' | 'waitlist' | 'archived';
export type ImageAsset = {
  id: string;
  src: string;
  alt: string;
  credit: string;
  driveId: string;
  sourceUrl?: string;
  width: number;
  height: number;
  position?: string;
  fit?: 'cover' | 'contain';
};
// A course package grants learning access; a product (event ticket, test payment) records the purchase only.
export type PackageKind = 'course' | 'product';
export type PackageComparisonDimension =
  | 'learning'
  | 'support'
  | 'homework'
  | 'practice'
  | 'access'
  | 'limits';
export type PackageComparisonFact = {
  state: 'included' | 'excluded' | 'unknown';
  text?: string;
};
export type Package = {
  id: string;
  name: string;
  kind?: PackageKind;
  price: number;
  previousPrice?: number;
  duration?: string;
  featured?: boolean;
  inquiryOnly?: boolean;
  availability: Availability;
  description: string;
  includes: string[];
  comparison?: Partial<Record<PackageComparisonDimension, PackageComparisonFact>>;
};
export type Offering = {
  id: string;
  programId: string;
  startDate?: string;
  startTime?: string;
  endTime?: string;
  timeZone?: string;
  duration: string;
  // Advertises package prices as monthly amounts over this many installments.
  installmentMonths?: number;
  format: 'online' | 'offline' | 'hybrid';
  location?: string;
  availability: Availability;
  verificationRequired: boolean;
  // Sales eligibility after the start date; this alone does not establish delivery format.
  openAfterStart?: boolean;
  learningState?: 'recorded' | 'selfPaced' | 'ongoing';
  // false: a closed course has no recordings to offer and reads «Набір закрито».
  recordingsAvailable?: boolean;
  joiningOpen?: boolean;
  packages: Package[];
  sourceNotes?: string[];
};
export type Program = {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: 'course' | 'class' | 'individual' | 'corporate';
  level: 'beginner' | 'intermediate' | 'all';
  eyebrow: string;
  audienceLabel?: string;
  homepageDescription?: string;
  equipmentDescription?: string;
  deliveryDescription?: string;
  description: string;
  audience: string[];
  outcomes: string[];
  imageId: string;
  instructorIds: string[];
  workIds: string[];
  modules: { title: string; topics: string[] }[];
  faqs: { question: string; answer: string }[];
  sourceUrl: string;
  featured: boolean;
  // Delisted from the public site and redirected; kept for students, admin and later recovery.
  archived?: boolean;
  seo?: { title?: string; description?: string };
};
export type Instructor = { id: string; name: string; role: string; bio: string; imageId: string };
export type Work = {
  id: string;
  title: string;
  imageId: string;
  device: 'phone' | 'camera';
  author?: string;
};
export type PortableBlock = {
  _type: 'block';
  _key: string;
  style: string;
  children: { _type: 'span'; _key: string; text: string; marks: string[] }[];
  markDefs: Record<string, unknown>[];
  listItem?: string;
};
export type EditorialPage = {
  id: string;
  slug: string;
  title: string;
  body: PortableBlock[];
  sourceUrl: string;
};
export type Testimonial = {
  id: string;
  name: string;
  kind?: 'quote' | 'story';
  quote?: string;
  image?: string;
  programId?: string;
  sourceUrl: string;
};
export type SiteSettings = {
  name: string;
  email: string;
  phone: string;
  address: string;
  instagram: string;
  telegram: string;
  youtube: string;
  shop: string;
  primaryProgramId?: string;
  heroImageId: string;
  heroTitle: string;
  heroDescription: string;
};
export type SiteBrand = 'academy' | 'hub';
export type StudioRoom = {
  id: string;
  slug: string;
  bookingKey: string;
  title: string;
  description: string;
  imageId: string;
  galleryImageIds: string[];
  pricePerHour: number;
  minimumMinutes: number;
  area?: number;
  features: string[];
  equipmentNote?: string;
  sourceUrl: string;
};
export type PracticeSession = {
  id: string;
  slug: string;
  title: string;
  description: string;
  programIds: string[];
  roomId: string;
  imageId: string;
  status: 'planning' | 'open' | 'paused';
  verified: boolean;
  duration?: string;
  capacity?: number;
  price?: number;
  date?: string;
  equipment?: string[];
  preparation?: string[];
  deliverables?: string[];
  enrollmentOfferingId?: string;
};
export type HubSettings = {
  name: string;
  phone: string;
  email: string;
  address: string;
  arrival: string;
  mapsUrl: string;
  instagram: string;
  hours: string;
  heroTitle: string;
  heroDescription: string;
  heroImageId: string;
  bookingUrl: string;
  privacyUrl: string;
  termsUrl?: string;
};
export type AcademyContent = {
  programs: Program[];
  offerings: Offering[];
  images: ImageAsset[];
  instructors: Instructor[];
  works: Work[];
  pages: EditorialPage[];
  testimonials: Testimonial[];
  settings: SiteSettings;
  rooms: StudioRoom[];
  practiceSessions: PracticeSession[];
  hub: HubSettings;
};

export type SanityImage = ImageAsset & {
  image: {
    asset: { _ref: string };
    crop?: { left: number; right: number; top: number; bottom: number };
    hotspot?: { x: number; y: number };
  };
};

export type SanityContent = Omit<AcademyContent, 'images'> & { images: SanityImage[] };
