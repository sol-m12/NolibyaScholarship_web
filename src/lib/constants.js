export const BRAND = {
  name: 'Noሊቢያ Scholarship',
  shortName: 'Noሊቢያ',
  motto: 'Turning dreams into degrees, not dangerous journeys.',
  telegramUrl: 'https://t.me/NoLibyaScholarship',
  logoPath: '/logo.jpg',
};

export const SUPABASE_TABLE = 'opportunities';
export const STORAGE_BUCKET = 'opportunity-images';

export const OPPORTUNITY_COLUMNS = [
  'id',
  'title',
  'image_url',
  'category',
  'level',
  'funding_type',
  'country',
  'deadline',
  'description',
  'apply_url',
  'created_at',
  'updated_at',
].join(',');

export const CATEGORIES = [
  'All',
  'Scholarship',
  'Internship',
  'Fellowship',
  'Competition',
];

export const EDUCATION_LEVELS = [
  'All',
  'Undergraduate',
  'Masters',
  'PhD',
  'Any Level',
];

export const FUNDING_TYPES = [
  'All',
  'Fully Funded',
  'Partially Funded',
  'Paid Internship',
];

export const FORM_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');
export const FORM_LEVELS = EDUCATION_LEVELS.filter((l) => l !== 'All');
export const FORM_FUNDING_TYPES = FUNDING_TYPES.filter((f) => f !== 'All');
