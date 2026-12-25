import { BibleBookRow, BibleDivision, BibleTestament, BiomeType } from './schema';

const TOTAL_QUESTIONS_PER_BOOK = 50;

interface CanonSeed {
  slug: string;
  title: string;
  testament: BibleTestament;
  division: BibleDivision;
  subtitle: string;
  theme: string;
  biome: BiomeType;
  hero: string;
  accent: string;
  relic: string | null;
  isAvailable?: boolean;
}

const DIVISION_STYLE: Record<
  BibleDivision,
  { biome: BiomeType; hero: string; accent: string; relic: string }
> = {
  Law: {
    biome: 'sanctuary_courtyard',
    hero: 'char_moses',
    accent: '#a87d32',
    relic: 'relic_sanctuary_scroll',
  },
  History: {
    biome: 'elah_valley',
    hero: 'char_david',
    accent: '#9a5b32',
    relic: 'relic_shepherd_crown',
  },
  'Poetry & Wisdom': {
    biome: 'bethlehem_fields',
    hero: 'char_ruth',
    accent: '#c9973b',
    relic: 'relic_golden_sheaf',
  },
  'Major Prophets': {
    biome: 'sinai_canyon',
    hero: 'char_moses',
    accent: '#a34c3a',
    relic: 'relic_pilgrim_lamp',
  },
  'Minor Prophets': {
    biome: 'sinai_canyon',
    hero: 'char_david',
    accent: '#b0643b',
    relic: 'relic_pilgrim_lamp',
  },
  Gospels: {
    biome: 'eden_garden',
    hero: 'char_ruth',
    accent: '#3e7b6a',
    relic: 'relic_five_stones',
  },
  Acts: {
    biome: 'parting_sea',
    hero: 'char_moses',
    accent: '#2a7b88',
    relic: 'relic_cedar_staff',
  },
  'Pauline Epistles': {
    biome: 'sanctuary_courtyard',
    hero: 'char_moses',
    accent: '#4a5f82',
    relic: 'relic_sanctuary_scroll',
  },
  'General Epistles': {
    biome: 'bethlehem_fields',
    hero: 'char_ruth',
    accent: '#7a5c88',
    relic: 'relic_golden_sheaf',
  },
  Prophecy: {
    biome: 'exodus_sinai',
    hero: 'char_moses',
    accent: '#b8862e',
    relic: 'relic_shepherd_crown',
  },
};

function makeSeed(
  slug: string,
  title: string,
  testament: BibleTestament,
  division: BibleDivision,
  subtitle: string,
  theme?: string,
  overrides?: Partial<Pick<CanonSeed, 'biome' | 'hero' | 'accent' | 'relic' | 'isAvailable'>>
): CanonSeed {
  const def = DIVISION_STYLE[division];
  return {
    slug,
    title,
    testament,
    division,
    subtitle,
    theme:
      theme ??
      `Upcoming journey through ${title} — ${subtitle.toLowerCase()}. Questions will be added in a future chapter update.`,
    biome: overrides?.biome ?? def.biome,
    hero: overrides?.hero ?? def.hero,
    accent: overrides?.accent ?? def.accent,
    relic: overrides?.relic ?? def.relic,
    isAvailable: overrides?.isAvailable ?? false,
  };
}

const CANON_SEEDS: CanonSeed[] = [
  // Old Testament — The Law (5)
  makeSeed(
    'genesis',
    'Genesis',
    'old',
    'Law',
    'Beginnings, Creation & Covenant',
    '50 questions across 5 scenic chapters—from the Garden of Eden and Noah’s Ark to Bethel and the Land of Goshen.',
    {
      biome: 'eden_garden',
      hero: 'char_david',
      accent: '#5e8c4a',
      relic: 'relic_five_stones',
      isAvailable: true,
    }
  ),
  makeSeed(
    'exodus',
    'Exodus',
    'old',
    'Law',
    'Deliverance, Sea & Mount Sinai',
    '50 questions across 5 scenic chapters—from the Reeds of the Nile and Burning Bush to the Red Sea and the Tabernacle at Sinai.',
    {
      biome: 'exodus_sinai',
      hero: 'char_moses',
      accent: '#2a7b88',
      relic: 'relic_cedar_staff',
      isAvailable: true,
    }
  ),
  makeSeed('leviticus', 'Leviticus', 'old', 'Law', 'Holiness & The Sanctuary'),
  makeSeed('numbers', 'Numbers', 'old', 'Law', 'Wilderness Pilgrimage', undefined, {
    biome: 'sinai_canyon',
    accent: '#b0643b',
  }),
  makeSeed('deuteronomy', 'Deuteronomy', 'old', 'Law', 'Words on the Plains of Moab', undefined, {
    biome: 'elah_valley',
    accent: '#8c6632',
  }),

  // Old Testament — History (12)
  makeSeed('joshua', 'Joshua', 'old', 'History', 'Entering the Promised Land'),
  makeSeed('judges', 'Judges', 'old', 'History', 'Cycles of Mercy & Deliverance'),
  makeSeed('ruth', 'Ruth', 'old', 'History', 'Fields of Kindness in Bethlehem', undefined, {
    biome: 'bethlehem_fields',
    hero: 'char_ruth',
    accent: '#c9973b',
    relic: 'relic_golden_sheaf',
  }),
  makeSeed('1_samuel', '1 Samuel', 'old', 'History', 'Prophet, King & Shepherd'),
  makeSeed('2_samuel', '2 Samuel', 'old', 'History', 'The Reign of David'),
  makeSeed('1_kings', '1 Kings', 'old', 'History', 'The Temple & Divided Kingdom'),
  makeSeed('2_kings', '2 Kings', 'old', 'History', 'Prophets, Kings & Exile'),
  makeSeed('1_chronicles', '1 Chronicles', 'old', 'History', 'Lineage & Worship of David'),
  makeSeed('2_chronicles', '2 Chronicles', 'old', 'History', 'House of the Lord in Zion'),
  makeSeed('ezra', 'Ezra', 'old', 'History', 'Rebuilding the Altar & Temple'),
  makeSeed('nehemiah', 'Nehemiah', 'old', 'History', 'Restoring the Walls of Jerusalem'),
  makeSeed('esther', 'Esther', 'old', 'History', 'Courage for Such a Time'),

  // Old Testament — Poetry & Wisdom (5)
  makeSeed('job', 'Job', 'old', 'Poetry & Wisdom', 'Steadfast Faith in Suffering'),
  makeSeed('psalms', 'Psalms', 'old', 'Poetry & Wisdom', 'Songs of Praise & Lament'),
  makeSeed('proverbs', 'Proverbs', 'old', 'Poetry & Wisdom', 'Wisdom for Everyday Steps'),
  makeSeed('ecclesiastes', 'Ecclesiastes', 'old', 'Poetry & Wisdom', 'A Time for Every Season'),
  makeSeed('song_of_solomon', 'Song of Solomon', 'old', 'Poetry & Wisdom', 'Song of Devotion'),

  // Old Testament — Major Prophets (5)
  makeSeed('isaiah', 'Isaiah', 'old', 'Major Prophets', 'Hope of the Coming Light'),
  makeSeed('jeremiah', 'Jeremiah', 'old', 'Major Prophets', 'The New Covenant Promised'),
  makeSeed('lamentations', 'Lamentations', 'old', 'Major Prophets', 'Mercies New Every Morning'),
  makeSeed('ezekiel', 'Ezekiel', 'old', 'Major Prophets', 'Visions by the River Kebar'),
  makeSeed('daniel', 'Daniel', 'old', 'Major Prophets', 'Faithfulness in Babylon'),

  // Old Testament — Minor Prophets (12)
  makeSeed('hosea', 'Hosea', 'old', 'Minor Prophets', 'Enduring Love & Return'),
  makeSeed('joel', 'Joel', 'old', 'Minor Prophets', 'Promise of the Spirit'),
  makeSeed('amos', 'Amos', 'old', 'Minor Prophets', 'Justice Rolling Like Waters'),
  makeSeed('obadiah', 'Obadiah', 'old', 'Minor Prophets', 'The Day of Reckoning'),
  makeSeed('jonah', 'Jonah', 'old', 'Minor Prophets', 'Mercy Beyond the Horizon'),
  makeSeed('micah', 'Micah', 'old', 'Minor Prophets', 'Walk Humbly with Your God'),
  makeSeed('nahum', 'Nahum', 'old', 'Minor Prophets', 'Stronghold in Troubled Times'),
  makeSeed('habakkuk', 'Habakkuk', 'old', 'Minor Prophets', 'Living by Steadfast Faith'),
  makeSeed('zephaniah', 'Zephaniah', 'old', 'Minor Prophets', 'Rejoicing in the Remnant'),
  makeSeed('haggai', 'Haggai', 'old', 'Minor Prophets', 'Consider Your Ways & Build'),
  makeSeed('zechariah', 'Zechariah', 'old', 'Minor Prophets', 'Visions of the Branch'),
  makeSeed('malachi', 'Malachi', 'old', 'Minor Prophets', 'Sun of Righteousness Rising'),

  // New Testament — Gospels (4)
  makeSeed('matthew', 'Matthew', 'new', 'Gospels', 'The King & His Kingdom'),
  makeSeed('mark', 'Mark', 'new', 'Gospels', 'The Servant in Motion'),
  makeSeed('luke', 'Luke', 'new', 'Gospels', 'Compassion for Every Soul'),
  makeSeed('john', 'John', 'new', 'Gospels', 'The Word Made Flesh'),

  // New Testament — Acts (1)
  makeSeed('acts', 'Acts', 'new', 'Acts', 'To the Ends of the Earth'),

  // New Testament — Pauline Epistles (13)
  makeSeed('romans', 'Romans', 'new', 'Pauline Epistles', 'The Power of the Gospel'),
  makeSeed('1_corinthians', '1 Corinthians', 'new', 'Pauline Epistles', 'Unity, Love & Renewal'),
  makeSeed('2_corinthians', '2 Corinthians', 'new', 'Pauline Epistles', 'Strength Made Perfect'),
  makeSeed('galatians', 'Galatians', 'new', 'Pauline Epistles', 'Freedom in Grace'),
  makeSeed('ephesians', 'Ephesians', 'new', 'Pauline Epistles', 'Walk in the Light'),
  makeSeed('philippians', 'Philippians', 'new', 'Pauline Epistles', 'Joy in Every Circumstance'),
  makeSeed('colossians', 'Colossians', 'new', 'Pauline Epistles', 'Rooted in Christ'),
  makeSeed('1_thessalonians', '1 Thessalonians', 'new', 'Pauline Epistles', 'Standing Firm in Hope'),
  makeSeed('2_thessalonians', '2 Thessalonians', 'new', 'Pauline Epistles', 'Steadfast Until the Day'),
  makeSeed('1_timothy', '1 Timothy', 'new', 'Pauline Epistles', 'Guard the Good Deposit'),
  makeSeed('2_timothy', '2 Timothy', 'new', 'Pauline Epistles', 'Finish the Faithful Race'),
  makeSeed('titus', 'Titus', 'new', 'Pauline Epistles', 'Devoted to Good Works'),
  makeSeed('philemon', 'Philemon', 'new', 'Pauline Epistles', 'Grace & Reconciliation'),

  // New Testament — General Epistles (8)
  makeSeed('hebrews', 'Hebrews', 'new', 'General Epistles', 'Cloud of Faithful Witnesses'),
  makeSeed('james', 'James', 'new', 'General Epistles', 'Faith Shown by Action'),
  makeSeed('1_peter', '1 Peter', 'new', 'General Epistles', 'Living Hope Through Trials'),
  makeSeed('2_peter', '2 Peter', 'new', 'General Epistles', 'Growing in Grace & Knowledge'),
  makeSeed('1_john', '1 John', 'new', 'General Epistles', 'Abiding in Light & Love'),
  makeSeed('2_john', '2 John', 'new', 'General Epistles', 'Walking in Truth'),
  makeSeed('3_john', '3 John', 'new', 'General Epistles', 'Fellow Workers for Truth'),
  makeSeed('jude', 'Jude', 'new', 'General Epistles', 'Keep Yourselves in God’s Love'),

  // New Testament — Prophecy (1)
  makeSeed(
    'revelation',
    'Revelation',
    'new',
    'Prophecy',
    'New Heaven & New Earth',
    'Upcoming final vision of the canon—letters to the seven churches, the throne room, and the New Jerusalem.',
    {
      biome: 'exodus_sinai',
      hero: 'char_moses',
      accent: '#d4a24c',
      relic: 'relic_shepherd_crown',
    }
  ),
];

export const BIBLE_BOOKS: BibleBookRow[] = CANON_SEEDS.map((seed, idx) => ({
  id: `book_${seed.slug}`,
  book_order: idx + 1,
  slug: seed.slug,
  title: seed.title,
  testament: seed.testament,
  division: seed.division,
  subtitle: seed.subtitle,
  theme_summary: seed.theme,
  total_questions: TOTAL_QUESTIONS_PER_BOOK,
  biome_type: seed.biome,
  hero_character_id: seed.hero,
  accent_hex: seed.accent,
  unlock_after_book_id: idx === 0 ? null : `book_${CANON_SEEDS[idx - 1].slug}`,
  is_available: Boolean(seed.isAvailable),
  reward_relic_id: seed.relic,
  xp_completion_bonus: 250 + Math.min(500, idx * 15),
}));
