import {
  AccessoryStyle,
  AvatarCustomization,
  AvatarPreset,
  BookProgressRow,
  ChapterRow,
  CharacterRow,
  CovenantDatabaseState,
  DailyRewardTier,
  GameModeRow,
  HeadwearStyle,
  HydratedBibleBook,
  HydratedLevel,
  LevelProgressRow,
  LevelRow,
  PlayerProfileRow,
  RelicRow,
  StoryNodeRow,
  WisdomQuestionRow,
} from './schema';
import {
  BIBLE_BOOKS,
  COINS_PER_CORRECT_ANSWER,
  DAILY_REWARDS,
  getRankTitle,
  getXpForNextLevel,
  HINT_COST_COINS,
  MAX_QUIZ_LIVES,
  PARTS_PER_BOOK,
  QUESTIONS_PER_PART,
  QUIZ_QUESTIONS,
  TOTAL_QUESTIONS_PER_BOOK,
} from './bibleQuizData';

export {
  BIBLE_BOOKS,
  COINS_PER_CORRECT_ANSWER,
  DAILY_REWARDS,
  getRankTitle,
  getXpForNextLevel,
  HINT_COST_COINS,
  MAX_QUIZ_LIVES,
  PARTS_PER_BOOK,
  QUESTIONS_PER_PART,
  QUIZ_QUESTIONS,
  TOTAL_QUESTIONS_PER_BOOK,
};

export const DEFAULT_AVATAR: AvatarCustomization = {
  avatar_preset: 'shepherd',
  skin_tone: '#d4a37a',
  robe_color: '#8f3427',
  cloak_color: '#d4a24c',
  hair_color: '#3d2817',
  headwear_style: 'headcloth',
  accessory_style: 'staff',
};

export const AVATAR_PRESETS: {
  id: AvatarPreset;
  name: string;
  role: string;
  characterId: string;
  robe: string;
  cloak: string;
  headwear: HeadwearStyle;
  accessory: AccessoryStyle;
}[] = [
  {
    id: 'shepherd',
    name: 'Shepherd',
    role: 'Like David of Bethlehem',
    characterId: 'char_david',
    robe: '#8f3427',
    cloak: '#d4a24c',
    headwear: 'headcloth',
    accessory: 'sling',
  },
  {
    id: 'deliverer',
    name: 'Deliverer',
    role: 'Like Moses of Sinai',
    characterId: 'char_moses',
    robe: '#2d5c66',
    cloak: '#d9b56c',
    headwear: 'turban',
    accessory: 'staff',
  },
  {
    id: 'gleaner',
    name: 'Gleaner',
    role: 'Like Ruth of Moab',
    characterId: 'char_ruth',
    robe: '#344c6e',
    cloak: '#e0b865',
    headwear: 'headcloth',
    accessory: 'lamp',
  },
  {
    id: 'scribe',
    name: 'Scribe',
    role: 'Keeper of the Scrolls',
    characterId: 'char_moses',
    robe: '#5b3f2b',
    cloak: '#c9a359',
    headwear: 'circlet',
    accessory: 'scroll',
  },
];

export const SKIN_TONES: { hex: string; label: string }[] = [
  { hex: '#f0cbb0', label: 'Fair' },
  { hex: '#e2b591', label: 'Warm Sand' },
  { hex: '#d4a37a', label: 'Olive' },
  { hex: '#b67d54', label: 'Bronze' },
  { hex: '#8e5a38', label: 'Umber' },
  { hex: '#5f3a24', label: 'Deep Cedar' },
];

export const ROBE_COLORS: { hex: string; label: string }[] = [
  { hex: '#8f3427', label: 'Crimson' },
  { hex: '#2d5c66', label: 'Jordan Teal' },
  { hex: '#344c6e', label: 'Sapphire' },
  { hex: '#4f6c42', label: 'Olive Grove' },
  { hex: '#6e3f5b', label: 'Tyrian Plum' },
  { hex: '#5b3f2b', label: 'Cedar Brown' },
  { hex: '#e5dac3', label: 'Unbleached Linen' },
];

export const CLOAK_COLORS: { hex: string; label: string }[] = [
  { hex: '#d4a24c', label: 'Gilded Gold' },
  { hex: '#b05638', label: 'Terracotta' },
  { hex: '#3b6a78', label: 'Sea Azure' },
  { hex: '#6d5034', label: 'Desert Wool' },
  { hex: '#ede2cb', label: 'Ivory Trim' },
  { hex: '#4c6641', label: 'Sage Mantle' },
];

export const HAIR_COLORS: { hex: string; label: string }[] = [
  { hex: '#211811', label: 'Obsidian' },
  { hex: '#3d2817', label: 'Espresso' },
  { hex: '#694425', label: 'Chestnut' },
  { hex: '#9c6e3b', label: 'Honey Bronze' },
  { hex: '#b5afa2', label: 'Elder Silver' },
];

export const HEADWEAR_STYLES: { id: HeadwearStyle; label: string }[] = [
  { id: 'none', label: 'Bare' },
  { id: 'headcloth', label: 'Headcloth' },
  { id: 'circlet', label: 'Circlet' },
  { id: 'turban', label: 'Turban' },
];

export const ACCESSORY_STYLES: { id: AccessoryStyle; label: string }[] = [
  { id: 'staff', label: 'Staff' },
  { id: 'scroll', label: 'Scroll' },
  { id: 'sling', label: 'Sling' },
  { id: 'lamp', label: 'Oil Lamp' },
];

const STORAGE_KEY = 'covenant_paths_of_promise_v1';
const ACCOUNT_STORAGE_PREFIX = 'covenant_paths_of_promise_user_';
let activeAccountStorageId: string | null = null;

export function getStorageKeyForAccount(accountId: string | null): string {
  return accountId ? `${ACCOUNT_STORAGE_PREFIX}${accountId}` : STORAGE_KEY;
}

export function setActiveAccountStorageId(accountId: string | null): void {
  activeAccountStorageId = accountId;
}

export function getActiveAccountStorageId(): string | null {
  return activeAccountStorageId;
}
const DEFAULT_PROFILE_ID = 'profile_pilgrim_01';

export const GAME_MODES: GameModeRow[] = [
  {
    id: 'mode_chronicles',
    slug: 'story_chronicles',
    title: 'Story Chronicles',
    subtitle: 'Three Biblical Chapters · Six Levels',
    description:
      'Walk through the sunlit Valley of Elah, cross the roaring walls of the Sea, and glean the golden fields of Bethlehem.',
    difficulty_label: 'Progressive',
    accent_hex: '#d4a24c',
    art_key: 'story_chronicles',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'mode_wisdom',
    slug: 'trial_of_wisdom',
    title: 'Trial of Wisdom',
    subtitle: 'Sanctuary Courtyard · Scripture Choices',
    description:
      'Explore the twilight sanctuary, approach ancient scroll altars, and answer timeless scripture challenges to kindle the gate.',
    difficulty_label: 'Reflective',
    accent_hex: '#2a6f7b',
    art_key: 'trial_of_wisdom',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'mode_endless',
    slug: 'endless_pilgrimage',
    title: 'Endless Pilgrimage',
    subtitle: 'Sinai Canyon · Endless Journey',
    description:
      'Traverse an ever-unfolding desert road toward the distant oasis. Gather manna and oil flasks, leap chasms, and extend your streak.',
    difficulty_label: 'Endurance',
    accent_hex: '#a63a2e',
    art_key: 'endless_pilgrimage',
    sort_order: 3,
    is_active: true,
  },
];

export const CHARACTERS: CharacterRow[] = [
  {
    id: 'char_david',
    name: 'David',
    title: 'Shepherd of Bethlehem',
    biome_affinity: 'elah_valley',
    move_speed: 7.4,
    jump_velocity: 11.4,
    action_label: 'Cast Sling',
    action_cooldown_ms: 380,
    primary_color: '#8f3427',
    accent_color: '#d4a24c',
    short_bio: 'Swift and steady, David carries a braided leather sling and quiet courage into the valley.',
  },
  {
    id: 'char_moses',
    name: 'Moses',
    title: 'Deliverer of Sinai',
    biome_affinity: 'parting_sea',
    move_speed: 6.7,
    jump_velocity: 10.8,
    action_label: 'Raise Staff',
    action_cooldown_ms: 520,
    primary_color: '#2d5c66',
    accent_color: '#d9b56c',
    short_bio: 'Guided by a weathered cedar staff, Moses sends forth a wave of wind to steady the path ahead.',
  },
  {
    id: 'char_ruth',
    name: 'Ruth',
    title: 'Gleaner of Mercy',
    biome_affinity: 'bethlehem_fields',
    move_speed: 7.2,
    jump_velocity: 11.1,
    action_label: 'Swift Dash',
    action_cooldown_ms: 420,
    primary_color: '#344c6e',
    accent_color: '#e0b865',
    short_bio: 'Faithful in every step, Ruth moves gracefully across the terraced harvest fields at dusk.',
  },
];

export const CHAPTERS: ChapterRow[] = [
  {
    id: 'chap_elah',
    mode_id: 'mode_chronicles',
    chapter_number: 1,
    title: 'Valley of Elah',
    scripture_ref: '1 Samuel 17',
    summary: 'Gather five smooth stones from the brook and stand firm before the towering bronze champion.',
    hero_character_id: 'char_david',
    biome_type: 'elah_valley',
  },
  {
    id: 'chap_sea',
    mode_id: 'mode_chronicles',
    chapter_number: 2,
    title: 'The Parting Sea',
    scripture_ref: 'Exodus 14',
    summary: 'Cross the windswept seabed between shimmering walls of water and kindle the covenant beacons.',
    hero_character_id: 'char_moses',
    biome_type: 'parting_sea',
  },
  {
    id: 'chap_bethlehem',
    mode_id: 'mode_chronicles',
    chapter_number: 3,
    title: 'Fields of Bethlehem',
    scripture_ref: 'Ruth 2',
    summary: 'Gather the golden barley harvest before twilight settles over the quiet olive terraces.',
    hero_character_id: 'char_ruth',
    biome_type: 'bethlehem_fields',
  },
  {
    id: 'chap_sanctuary',
    mode_id: 'mode_wisdom',
    chapter_number: 1,
    title: 'Courtyard of Scrolls',
    scripture_ref: 'Proverbs 3',
    summary: 'Unseal ancient parchment altars by answering questions of scripture, courage, and mercy.',
    hero_character_id: 'char_moses',
    biome_type: 'sanctuary_courtyard',
  },
  {
    id: 'chap_sinai',
    mode_id: 'mode_endless',
    chapter_number: 1,
    title: 'Road to the Oasis',
    scripture_ref: 'Exodus 16',
    summary: 'Endure the shifting desert canyons while gathering daily manna and glowing olive oil.',
    hero_character_id: 'char_david',
    biome_type: 'sinai_canyon',
  },
];

export const RELICS: RelicRow[] = [
  {
    id: 'relic_five_stones',
    name: 'Five Smooth Stones',
    category: 'courage',
    scripture_ref: '1 Samuel 17:40',
    description: 'River-polished limestone chosen from the clear brook of Elah with unwavering resolve.',
    icon_key: 'stone',
    accent_hex: '#d4a24c',
  },
  {
    id: 'relic_shepherd_crown',
    name: 'Bronze Shield Seal',
    category: 'courage',
    scripture_ref: '1 Samuel 17:45',
    description: 'Testimony to the victory won not by spear or sword, but by steadfast faith.',
    icon_key: 'crown',
    accent_hex: '#a63a2e',
  },
  {
    id: 'relic_cedar_staff',
    name: 'Staff of the Crossing',
    category: 'covenant',
    scripture_ref: 'Exodus 14:16',
    description: 'Weathered desert wood raised high against the wind as the waters divided.',
    icon_key: 'staff',
    accent_hex: '#2a6f7b',
  },
  {
    id: 'relic_golden_sheaf',
    name: 'Firstfruits Sheaf',
    category: 'mercy',
    scripture_ref: 'Ruth 2:17',
    description: 'Bound barley stalks gathered carefully from the terraced fields of Boaz.',
    icon_key: 'wheat',
    accent_hex: '#c9973b',
  },
  {
    id: 'relic_sanctuary_scroll',
    name: 'Scroll of Understanding',
    category: 'wisdom',
    scripture_ref: 'Proverbs 4:7',
    description: 'Inscribed parchment illuminated by the sanctuary oil lamps at twilight.',
    icon_key: 'scroll',
    accent_hex: '#3b7b86',
  },
  {
    id: 'relic_pilgrim_lamp',
    name: 'Traveler’s Oil Lamp',
    category: 'journey',
    scripture_ref: 'Psalm 119:105',
    description: 'Fired clay lamp filled with pressed olive oil to guide every step through the canyon.',
    icon_key: 'lamp',
    accent_hex: '#e0aa4e',
  },
];

export const LEVELS: LevelRow[] = [
  {
    id: 'lvl_elah_1',
    chapter_id: 'chap_elah',
    mode_id: 'mode_chronicles',
    level_number: 1,
    title: 'The Sunlit Brook',
    subtitle: 'Gather five smooth stones along the terrace',
    scripture_ref: '1 Samuel 17:40',
    scripture_verse:
      'Then he took his staff in his hand, chose five smooth stones from the stream, and put them in the pouch of his shepherd’s bag.',
    objective_type: 'collect_stones',
    objective_target: 5,
    world_length: 56,
    lane_half_depth: 3.4,
    hazard_intensity: 1,
    time_limit_sec: null,
    par_time_sec: 55,
    unlock_after_level_id: null,
    reward_relic_id: 'relic_five_stones',
    boss_enabled: false,
  },
  {
    id: 'lvl_elah_2',
    chapter_id: 'chap_elah',
    mode_id: 'mode_chronicles',
    level_number: 2,
    title: 'Stand Before the Champion',
    subtitle: 'Avoid the shockwaves and cast true with your sling',
    scripture_ref: '1 Samuel 17:45',
    scripture_verse:
      'You come against me with sword and spear and javelin, but I come against you in the name of the Lord Almighty.',
    objective_type: 'collect_stones',
    objective_target: 6,
    world_length: 62,
    lane_half_depth: 3.6,
    hazard_intensity: 2,
    time_limit_sec: null,
    par_time_sec: 68,
    unlock_after_level_id: 'lvl_elah_1',
    reward_relic_id: 'relic_shepherd_crown',
    boss_enabled: true,
  },
  {
    id: 'lvl_sea_1',
    chapter_id: 'chap_sea',
    mode_id: 'mode_chronicles',
    level_number: 3,
    title: 'Shore of Reeds',
    subtitle: 'Kindle three covenant beacons along the crossing',
    scripture_ref: 'Exodus 14:16',
    scripture_verse:
      'Raise your staff and stretch out your hand over the sea to divide the water so the people can go through on dry ground.',
    objective_type: 'light_beacons',
    objective_target: 3,
    world_length: 60,
    lane_half_depth: 3.4,
    hazard_intensity: 2,
    time_limit_sec: 95,
    par_time_sec: 64,
    unlock_after_level_id: 'lvl_elah_2',
    reward_relic_id: 'relic_cedar_staff',
    boss_enabled: false,
  },
  {
    id: 'lvl_bethlehem_1',
    chapter_id: 'chap_bethlehem',
    mode_id: 'mode_chronicles',
    level_number: 4,
    title: 'Golden Harvest Dusk',
    subtitle: 'Glean seven sheaves of barley before twilight',
    scripture_ref: 'Ruth 2:12',
    scripture_verse:
      'May the Lord repay you for what you have done. May you be richly rewarded under whose wings you have come to take refuge.',
    objective_type: 'glean_wheat',
    objective_target: 7,
    world_length: 62,
    lane_half_depth: 3.5,
    hazard_intensity: 2,
    time_limit_sec: 100,
    par_time_sec: 62,
    unlock_after_level_id: 'lvl_sea_1',
    reward_relic_id: 'relic_golden_sheaf',
    boss_enabled: false,
  },
  {
    id: 'lvl_wisdom_1',
    chapter_id: 'chap_sanctuary',
    mode_id: 'mode_wisdom',
    level_number: 1,
    title: 'Lanterns of the Courtyard',
    subtitle: 'Open all four scroll altars with wise answers',
    scripture_ref: 'Proverbs 3:5-6',
    scripture_verse:
      'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him.',
    objective_type: 'wisdom_scrolls',
    objective_target: 4,
    world_length: 52,
    lane_half_depth: 3.5,
    hazard_intensity: 1,
    time_limit_sec: null,
    par_time_sec: 90,
    unlock_after_level_id: null,
    reward_relic_id: 'relic_sanctuary_scroll',
    boss_enabled: false,
  },
  {
    id: 'lvl_endless_1',
    chapter_id: 'chap_sinai',
    mode_id: 'mode_endless',
    level_number: 1,
    title: 'Sinai Caravan Run',
    subtitle: 'Travel as far as your oil lamp endures',
    scripture_ref: 'Psalm 119:105',
    scripture_verse:
      'Your word is a lamp for my feet, a light on my path.',
    objective_type: 'endless_pilgrimage',
    objective_target: 100,
    world_length: 999,
    lane_half_depth: 3.5,
    hazard_intensity: 2,
    time_limit_sec: null,
    par_time_sec: 120,
    unlock_after_level_id: null,
    reward_relic_id: 'relic_pilgrim_lamp',
    boss_enabled: false,
  },
];

export const STORY_NODES: StoryNodeRow[] = [
  {
    id: 'sn_elah_1_intro',
    level_id: 'lvl_elah_1',
    trigger_phase: 'intro',
    trigger_progress: 0,
    speaker_name: 'Jesse’s Son, David',
    speaker_role: 'Shepherd of Bethlehem',
    scripture_ref: '1 Samuel 17:40',
    narrative_text:
      'The valley grows quiet at midday. Beneath the olive shade, clear water runs over limestone pebbles. Gather five smooth stones before reaching the arch.',
    sort_order: 1,
  },
  {
    id: 'sn_elah_1_mid',
    level_id: 'lvl_elah_1',
    trigger_phase: 'mid_point',
    trigger_progress: 0.5,
    speaker_name: 'Narrator',
    speaker_role: 'Valley Chronicle',
    scripture_ref: '1 Samuel 17:37',
    narrative_text:
      'Watch the ground for rolling stone shadows. Step across the depth lanes or leap cleanly as you pass the patrol camp.',
    sort_order: 2,
  },
  {
    id: 'sn_elah_2_intro',
    level_id: 'lvl_elah_2',
    trigger_phase: 'intro',
    trigger_progress: 0,
    speaker_name: 'David',
    speaker_role: 'Shepherd of Bethlehem',
    scripture_ref: '1 Samuel 17:45',
    narrative_text:
      'Across the dry floor stands a bronze-armored giant. Strike with your sling when his shockwave ring fades, and gather stones to seal the valley’s peace.',
    sort_order: 1,
  },
  {
    id: 'sn_sea_1_intro',
    level_id: 'lvl_sea_1',
    trigger_phase: 'intro',
    trigger_progress: 0,
    speaker_name: 'Moses',
    speaker_role: 'Deliverer of Sinai',
    scripture_ref: 'Exodus 14:13',
    narrative_text:
      'Do not be afraid. Stand firm and witness the way opening before you. Walk between the surging walls and kindle the three bronze beacons along the crossing.',
    sort_order: 1,
  },
  {
    id: 'sn_beth_1_intro',
    level_id: 'lvl_bethlehem_1',
    trigger_phase: 'intro',
    trigger_progress: 0,
    speaker_name: 'Ruth',
    speaker_role: 'Gleaner of Mercy',
    scripture_ref: 'Ruth 2:7',
    narrative_text:
      'Long shadows stretch across the terraces of Bethlehem. Gather seven golden sheaves of barley before twilight closes over the threshing floor.',
    sort_order: 1,
  },
  {
    id: 'sn_wisdom_1_intro',
    level_id: 'lvl_wisdom_1',
    trigger_phase: 'intro',
    trigger_progress: 0,
    speaker_name: 'Keeper of Scrolls',
    speaker_role: 'Sanctuary Elder',
    scripture_ref: 'Proverbs 2:6',
    narrative_text:
      'Four parchment altars await your reflection beneath the twilight stars. Approach each glowing lectern and press Enter or Interact to read its trial.',
    sort_order: 1,
  },
  {
    id: 'sn_endless_1_intro',
    level_id: 'lvl_endless_1',
    trigger_phase: 'intro',
    trigger_progress: 0,
    speaker_name: 'Caravan Guide',
    speaker_role: 'Sinai Road',
    scripture_ref: 'Exodus 16:4',
    narrative_text:
      'Golden light falls over the canyon path. Gather manna and oil flasks, leap the cracked stones, and see how far faith carries your journey.',
    sort_order: 1,
  },
];

export const WISDOM_QUESTIONS: WisdomQuestionRow[] = [
  {
    id: 'wq_1',
    level_id: 'lvl_wisdom_1',
    shrine_index: 0,
    title: 'First Altar: The Shepherd’s Choice',
    prompt_text:
      'When David declined King Saul’s heavy bronze armor before facing Goliath, what did he carry into the Valley of Elah?',
    scripture_ref: '1 Samuel 17:40',
    choices: [
      'A wooden shield and short spear',
      'His staff, a sling, and five smooth stones',
      'A silver horn and linen banner',
    ],
    correct_choice_index: 1,
    reflection_correct:
      'True courage relies on faithful preparation rather than borrowed strength.',
    reflection_wrong:
      'David set aside Saul’s armor and trusted what he had practiced in the fields: his staff, sling, and five smooth stones.',
    score_reward: 250,
  },
  {
    id: 'wq_2',
    level_id: 'lvl_wisdom_1',
    shrine_index: 1,
    title: 'Second Altar: Bread in the Wilderness',
    prompt_text:
      'What morning provision appeared on the desert ground to sustain Israel on the road from Egypt?',
    scripture_ref: 'Exodus 16:15',
    choices: [
      'Manna, fine like frost upon the earth',
      'Wild figs from the acacia trees',
      'Roasted barley loaves left by caravans',
    ],
    correct_choice_index: 0,
    reflection_correct:
      'Gathered fresh each dawn, manna taught the travelers to rely on daily grace.',
    reflection_wrong:
      'Each morning the desert floor was covered with fine, honey-like manna — daily bread given for the journey.',
    score_reward: 250,
  },
  {
    id: 'wq_3',
    level_id: 'lvl_wisdom_1',
    shrine_index: 2,
    title: 'Third Altar: Promise of Loyalty',
    prompt_text:
      'Who spoke the enduring words, “Where you go I will go, and where you stay I will stay”?',
    scripture_ref: 'Ruth 1:16',
    choices: ['Miriam to Moses', 'Esther to Mordecai', 'Ruth to Naomi'],
    correct_choice_index: 2,
    reflection_correct:
      'Ruth’s selfless kindness turned a season of sorrow into a legacy of hope in Bethlehem.',
    reflection_wrong:
      'It was Ruth speaking to her mother-in-law Naomi, choosing devotion over comfort.',
    score_reward: 250,
  },
  {
    id: 'wq_4',
    level_id: 'lvl_wisdom_1',
    shrine_index: 3,
    title: 'Fourth Altar: Light for the Path',
    prompt_text:
      'In Psalm 119, what does the psalmist compare to a lamp for one’s feet and a light on the path?',
    scripture_ref: 'Psalm 119:105',
    choices: ['The temple pillars', 'God’s enduring word', 'A beacon on Mount Sinai'],
    correct_choice_index: 1,
    reflection_correct:
      'A small clay oil lamp reveals just the next step — enough to walk forward in trust.',
    reflection_wrong:
      'The psalmist declares: “Your word is a lamp for my feet, a light on my path.”',
    score_reward: 300,
  },
];

function createDefaultState(): CovenantDatabaseState {
  const level_progress: Record<string, LevelProgressRow> = {};
  for (const lvl of LEVELS) {
    level_progress[lvl.id] = {
      profile_id: DEFAULT_PROFILE_ID,
      level_id: lvl.id,
      is_unlocked: lvl.unlock_after_level_id === null,
      is_completed: false,
      stars: 0,
      best_score: 0,
      best_time_sec: null,
      attempts: 0,
      completed_at: null,
    };
  }

  const book_progress: Record<string, BookProgressRow> = {};
  for (const book of BIBLE_BOOKS) {
    book_progress[book.id] = {
      profile_id: DEFAULT_PROFILE_ID,
      book_id: book.id,
      is_unlocked: book.unlock_after_book_id === null && book.is_available,
      is_completed: false,
      completed_parts: 0,
      questions_answered: 0,
      correct_count: 0,
      best_correct_count: 0,
      best_score: 0,
      stars: 0,
      completed_at: null,
    };
  }

  return {
    profile: {
      id: DEFAULT_PROFILE_ID,
      display_name: 'Pilgrim',
      selected_character_id: 'char_david',
      avatar: { ...DEFAULT_AVATAR },
      player_level: 1,
      current_xp: 0,
      total_xp: 0,
      coins: 120,
      last_daily_claim_date: null,
      daily_streak_day: 0,
      best_daily_streak: 0,
      total_daily_claims: 0,
      current_streak: 0,
      best_streak: 0,
      correct_answers_total: 0,
      audio_muted: false,
      music_enabled: true,
      sfx_enabled: true,
      ambient_theme: 'temple',
      total_score: 0,
      total_relics_count: 0,
      updated_at: new Date().toISOString(),
    },
    book_progress,
    level_progress,
    player_relics: {},
    player_achievements: {},
    friend_ids: ['pilgrim_miriam', 'pilgrim_caleb', 'pilgrim_hannah', 'pilgrim_ezra'],
    recent_scores: [],
  };
}

export function loadDatabaseState(accountId?: string | null): CovenantDatabaseState {
  if (typeof window === 'undefined') return createDefaultState();
  const targetId = accountId !== undefined ? accountId : activeAccountStorageId;
  const key = getStorageKeyForAccount(targetId);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<CovenantDatabaseState>;
    const base = createDefaultState();
    const mergedBookProgress: Record<string, BookProgressRow> = { ...base.book_progress };
    if (parsed.book_progress) {
      for (const [bookId, row] of Object.entries(parsed.book_progress)) {
        const baseRow = base.book_progress[bookId];
        mergedBookProgress[bookId] = {
          ...(baseRow ?? {
            profile_id: DEFAULT_PROFILE_ID,
            book_id: bookId,
            is_unlocked: false,
            is_completed: false,
            completed_parts: 0,
            questions_answered: 0,
            correct_count: 0,
            best_correct_count: 0,
            best_score: 0,
            stars: 0,
            completed_at: null,
          }),
          ...row,
          completed_parts:
            typeof row?.completed_parts === 'number'
              ? row.completed_parts
              : row?.is_completed
                ? PARTS_PER_BOOK
                : Math.floor((row?.questions_answered || 0) / QUESTIONS_PER_PART),
        };
      }
    }
    return {
      profile: {
        ...base.profile,
        ...(parsed.profile || {}),
        best_daily_streak: Math.max(
          parsed.profile?.best_daily_streak ?? 0,
          parsed.profile?.daily_streak_day ?? 0
        ),
        total_daily_claims: Math.max(
          parsed.profile?.total_daily_claims ?? 0,
          parsed.profile?.daily_streak_day ?? 0
        ),
        music_enabled: parsed.profile?.music_enabled ?? true,
        sfx_enabled: parsed.profile?.sfx_enabled ?? true,
        ambient_theme: parsed.profile?.ambient_theme === 'desert' ? 'desert' : 'temple',
        avatar: {
          ...base.profile.avatar,
          ...(parsed.profile?.avatar || {}),
        },
      },
      book_progress: mergedBookProgress,
      level_progress: { ...base.level_progress, ...(parsed.level_progress || {}) },
      player_relics: parsed.player_relics || {},
      player_achievements: parsed.player_achievements || {},
      friend_ids: Array.isArray(parsed.friend_ids)
        ? parsed.friend_ids
        : ['pilgrim_miriam', 'pilgrim_caleb', 'pilgrim_hannah', 'pilgrim_ezra'],
      recent_scores: Array.isArray(parsed.recent_scores) ? parsed.recent_scores.slice(0, 12) : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function updatePlayerCustomization(
  db: CovenantDatabaseState,
  displayName: string,
  avatar: AvatarCustomization
): CovenantDatabaseState {
  const cleanName = displayName.trim().slice(0, 24) || 'Pilgrim';
  const preset = AVATAR_PRESETS.find((p) => p.id === avatar.avatar_preset);
  const nextState: CovenantDatabaseState = {
    ...db,
    profile: {
      ...db.profile,
      display_name: cleanName,
      selected_character_id: preset?.characterId ?? db.profile.selected_character_id,
      avatar: { ...avatar },
      updated_at: new Date().toISOString(),
    },
  };
  saveDatabaseState(nextState);
  return nextState;
}

export function createFreshDatabaseState(
  profileId: string,
  displayName: string
): CovenantDatabaseState {
  const base = createDefaultState();
  const cleanName = displayName.trim().slice(0, 24) || 'Pilgrim';
  const bookProgress: Record<string, BookProgressRow> = {};
  for (const [bookId, row] of Object.entries(base.book_progress)) {
    bookProgress[bookId] = { ...row, profile_id: profileId };
  }
  const levelProgress: Record<string, LevelProgressRow> = {};
  for (const [levelId, row] of Object.entries(base.level_progress)) {
    levelProgress[levelId] = { ...row, profile_id: profileId };
  }
  return {
    ...base,
    profile: {
      ...base.profile,
      id: profileId,
      display_name: cleanName,
      updated_at: new Date().toISOString(),
    },
    book_progress: bookProgress,
    level_progress: levelProgress,
  };
}

export function saveDatabaseState(
  state: CovenantDatabaseState,
  accountId?: string | null
): void {
  if (typeof window === 'undefined') return;
  const targetId = accountId !== undefined ? accountId : activeAccountStorageId;
  const key = getStorageKeyForAccount(targetId);
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function getHydratedLevels(
  db: CovenantDatabaseState,
  modeId?: string
): HydratedLevel[] {
  const filtered = modeId ? LEVELS.filter((l) => l.mode_id === modeId) : LEVELS;
  return filtered
    .map((lvl) => {
      const chapter = CHAPTERS.find((c) => c.id === lvl.chapter_id)!;
      const hero = CHARACTERS.find((c) => c.id === chapter.hero_character_id)!;
      const mode = GAME_MODES.find((m) => m.id === lvl.mode_id)!;
      const progress: LevelProgressRow = db.level_progress[lvl.id] ?? {
        profile_id: db.profile.id,
        level_id: lvl.id,
        is_unlocked: lvl.unlock_after_level_id === null,
        is_completed: false,
        stars: 0,
        best_score: 0,
        best_time_sec: null,
        attempts: 0,
        completed_at: null,
      };
      const stories = STORY_NODES.filter((s) => s.level_id === lvl.id).sort(
        (a, b) => a.sort_order - b.sort_order
      );
      const wisdom_questions = WISDOM_QUESTIONS.filter((w) => w.level_id === lvl.id).sort(
        (a, b) => a.shrine_index - b.shrine_index
      );
      const reward_relic = lvl.reward_relic_id
        ? RELICS.find((r) => r.id === lvl.reward_relic_id) ?? null
        : null;

      return {
        ...lvl,
        chapter,
        hero,
        mode,
        progress,
        stories,
        wisdom_questions,
        reward_relic,
      };
    })
    .sort((a, b) => a.level_number - b.level_number);
}

export function recordLevelOutcome(
  db: CovenantDatabaseState,
  level: HydratedLevel,
  outcome: 'victory' | 'defeat',
  score: number,
  elapsedSec: number,
  distanceMeters: number,
  starsEarned: number
): { nextState: CovenantDatabaseState; newRelic: RelicRow | null; unlockedNextTitle: string | null } {
  const prev = db.level_progress[level.id] ?? {
    profile_id: db.profile.id,
    level_id: level.id,
    is_unlocked: true,
    is_completed: false,
    stars: 0,
    best_score: 0,
    best_time_sec: null,
    attempts: 0,
    completed_at: null,
  };

  const nextProgress: Record<string, LevelProgressRow> = { ...db.level_progress };
  nextProgress[level.id] = {
    ...prev,
    is_unlocked: true,
    is_completed: prev.is_completed || outcome === 'victory',
    stars: outcome === 'victory' ? Math.max(prev.stars, starsEarned) : prev.stars,
    best_score: Math.max(prev.best_score, score),
    best_time_sec:
      outcome === 'victory'
        ? prev.best_time_sec === null
          ? elapsedSec
          : Math.min(prev.best_time_sec, elapsedSec)
        : prev.best_time_sec,
    attempts: prev.attempts + 1,
    completed_at: outcome === 'victory' ? new Date().toISOString() : prev.completed_at,
  };

  let unlockedNextTitle: string | null = null;
  if (outcome === 'victory') {
    const dependent = LEVELS.filter((l) => l.unlock_after_level_id === level.id);
    for (const dep of dependent) {
      const depPrev = nextProgress[dep.id];
      if (!depPrev || !depPrev.is_unlocked) {
        nextProgress[dep.id] = {
          profile_id: db.profile.id,
          level_id: dep.id,
          is_unlocked: true,
          is_completed: false,
          stars: 0,
          best_score: 0,
          best_time_sec: null,
          attempts: 0,
          completed_at: null,
        };
        unlockedNextTitle = dep.title;
      }
    }
  }

  const nextRelics = { ...db.player_relics };
  let newRelic: RelicRow | null = null;
  if (outcome === 'victory' && level.reward_relic_id && !nextRelics[level.reward_relic_id]) {
    nextRelics[level.reward_relic_id] = {
      profile_id: db.profile.id,
      relic_id: level.reward_relic_id,
      unlocked_at: new Date().toISOString(),
    };
    newRelic = RELICS.find((r) => r.id === level.reward_relic_id) ?? null;
  }

  const totalScore = Object.values(nextProgress).reduce((sum, p) => sum + p.best_score, 0) +
    Object.values(db.book_progress).reduce((sum, b) => sum + b.best_score, 0);
  const xpGrant = outcome === 'victory' ? 110 : 20;
  const { nextProfile } = applyXpToProfile(db.profile, xpGrant);
  const nextState: CovenantDatabaseState = {
    profile: {
      ...nextProfile,
      total_score: totalScore,
      total_relics_count: Object.keys(nextRelics).length,
      updated_at: new Date().toISOString(),
    },
    book_progress: db.book_progress,
    level_progress: nextProgress,
    player_relics: nextRelics,
    recent_scores: [
      {
        id: `score_${Date.now()}`,
        profile_id: db.profile.id,
        level_id: level.id,
        mode_id: level.mode_id,
        score,
        distance_meters: Math.round(distanceMeters * 10) / 10,
        outcome,
        played_at: new Date().toISOString(),
      },
      ...db.recent_scores,
    ].slice(0, 12),
  };

  saveDatabaseState(nextState);
  return { nextState, newRelic, unlockedNextTitle };
}

export function applyXpToProfile(
  profile: PlayerProfileRow,
  xpGain: number
): { nextProfile: PlayerProfileRow; leveledUp: boolean; levelsGained: number } {
  let level = profile.player_level || 1;
  let currentXp = (profile.current_xp || 0) + Math.max(0, xpGain);
  let levelsGained = 0;

  while (currentXp >= getXpForNextLevel(level)) {
    currentXp -= getXpForNextLevel(level);
    level += 1;
    levelsGained += 1;
  }

  return {
    nextProfile: {
      ...profile,
      player_level: level,
      current_xp: currentXp,
      total_xp: (profile.total_xp || 0) + Math.max(0, xpGain),
      updated_at: new Date().toISOString(),
    },
    leveledUp: levelsGained > 0,
    levelsGained,
  };
}

export function getHydratedBibleBooks(db: CovenantDatabaseState): HydratedBibleBook[] {
  return BIBLE_BOOKS.map((book) => {
    const hero = CHARACTERS.find((c) => c.id === book.hero_character_id) ?? CHARACTERS[0];
    const progress: BookProgressRow = db.book_progress[book.id] ?? {
      profile_id: db.profile.id,
      book_id: book.id,
      is_unlocked: book.unlock_after_book_id === null && book.is_available,
      is_completed: false,
      completed_parts: 0,
      questions_answered: 0,
      correct_count: 0,
      best_correct_count: 0,
      best_score: 0,
      stars: 0,
      completed_at: null,
    };
    const questions = QUIZ_QUESTIONS.filter((q) => q.book_id === book.id).sort(
      (a, b) => a.question_number - b.question_number
    );
    const reward_relic = book.reward_relic_id
      ? RELICS.find((r) => r.id === book.reward_relic_id) ?? null
      : null;

    return {
      ...book,
      hero,
      progress,
      questions,
      reward_relic,
    };
  }).sort((a, b) => a.book_order - b.book_order);
}

export function recordQuizAnswer(
  db: CovenantDatabaseState,
  bookId: string,
  baseXp: number,
  isCorrect: boolean,
  answeredSoFar: number,
  correctSoFar: number
): {
  nextState: CovenantDatabaseState;
  xpAwarded: number;
  coinsAwarded: number;
  leveledUp: boolean;
} {
  const prevStreak = db.profile.current_streak || 0;
  const nextStreak = isCorrect ? prevStreak + 1 : 0;
  const streakBonus = isCorrect ? Math.min(30, (nextStreak - 1) * 5) : 0;
  const xpAwarded = isCorrect ? baseXp + streakBonus : 10;
  const coinsAwarded = isCorrect ? COINS_PER_CORRECT_ANSWER : 0;

  const { nextProfile, leveledUp } = applyXpToProfile(
    {
      ...db.profile,
      coins: (db.profile.coins ?? 120) + coinsAwarded,
      current_streak: nextStreak,
      best_streak: Math.max(db.profile.best_streak || 0, nextStreak),
      correct_answers_total:
        (db.profile.correct_answers_total || 0) + (isCorrect ? 1 : 0),
    },
    xpAwarded
  );

  const prevBook = db.book_progress[bookId] ?? {
    profile_id: db.profile.id,
    book_id: bookId,
    is_unlocked: true,
    is_completed: false,
    completed_parts: 0,
    questions_answered: 0,
    correct_count: 0,
    best_correct_count: 0,
    best_score: 0,
    stars: 0,
    completed_at: null,
  };

  const nextBookProgress: Record<string, BookProgressRow> = {
    ...db.book_progress,
    [bookId]: {
      ...prevBook,
      is_unlocked: true,
      questions_answered: Math.max(prevBook.questions_answered, answeredSoFar),
      correct_count: correctSoFar,
      best_correct_count: Math.max(prevBook.best_correct_count, correctSoFar),
    },
  };

  const nextState: CovenantDatabaseState = {
    ...db,
    profile: nextProfile,
    book_progress: nextBookProgress,
  };
  saveDatabaseState(nextState);
  return { nextState, xpAwarded, coinsAwarded, leveledUp };
}

export function spendCoinsForHint(
  db: CovenantDatabaseState
): { nextState: CovenantDatabaseState; success: boolean } {
  const currentCoins = db.profile.coins ?? 0;
  if (currentCoins < HINT_COST_COINS) {
    return { nextState: db, success: false };
  }
  const nextState: CovenantDatabaseState = {
    ...db,
    profile: {
      ...db.profile,
      coins: currentCoins - HINT_COST_COINS,
      updated_at: new Date().toISOString(),
    },
  };
  saveDatabaseState(nextState);
  return { nextState, success: true };
}

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateKey(now: Date = new Date()): string {
  const prev = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  return getTodayDateKey(prev);
}

export function canClaimDailyReward(profile: PlayerProfileRow): boolean {
  return profile.last_daily_claim_date !== getTodayDateKey();
}

export function getNextDailyRewardDay(profile: PlayerProfileRow): number {
  const today = getTodayDateKey();
  if (profile.last_daily_claim_date === today) {
    return Math.min(7, Math.max(1, profile.daily_streak_day || 1));
  }
  const yesterday = getYesterdayDateKey();
  if (profile.last_daily_claim_date === yesterday) {
    const prevDay = profile.daily_streak_day || 0;
    return prevDay >= 7 ? 1 : prevDay + 1;
  }
  return 1;
}

export function claimDailyReward(
  db: CovenantDatabaseState
): {
  nextState: CovenantDatabaseState;
  reward: DailyRewardTier | null;
  leveledUp: boolean;
} {
  if (!canClaimDailyReward(db.profile)) {
    return { nextState: db, reward: null, leveledUp: false };
  }
  const day = getNextDailyRewardDay(db.profile);
  const reward = DAILY_REWARDS.find((r) => r.day === day) ?? DAILY_REWARDS[0];
  const prevBestDaily = db.profile.best_daily_streak ?? db.profile.daily_streak_day ?? 0;
  const prevClaims = db.profile.total_daily_claims ?? 0;
  const { nextProfile, leveledUp } = applyXpToProfile(
    {
      ...db.profile,
      coins: (db.profile.coins ?? 0) + reward.coins,
      last_daily_claim_date: getTodayDateKey(),
      daily_streak_day: day,
      best_daily_streak: Math.max(prevBestDaily, day),
      total_daily_claims: prevClaims + 1,
    },
    reward.xp
  );
  const nextState: CovenantDatabaseState = {
    ...db,
    profile: nextProfile,
  };
  saveDatabaseState(nextState);
  return { nextState, reward, leveledUp };
}

export function completeBookPart(
  db: CovenantDatabaseState,
  book: HydratedBibleBook,
  partNumber: number,
  partCorrectCount: number,
  partScore: number
): {
  nextState: CovenantDatabaseState;
  xpBonus: number;
  leveledUp: boolean;
  newLevel: number;
  unlockedNextPart: boolean;
  completedBook: boolean;
  unlockedBookTitle: string | null;
  newRelic: RelicRow | null;
} {
  const accuracy = partCorrectCount / QUESTIONS_PER_PART;
  const stars = accuracy >= 0.8 ? 3 : accuracy >= 0.6 ? 2 : 1;
  const prevBook: BookProgressRow = db.book_progress[book.id] ?? {
    profile_id: db.profile.id,
    book_id: book.id,
    is_unlocked: true,
    is_completed: false,
    completed_parts: 0,
    questions_answered: 0,
    correct_count: 0,
    best_correct_count: 0,
    best_score: 0,
    stars: 0,
    completed_at: null,
  };

  const isFirstClear = partNumber > (prevBook.completed_parts || 0);
  const completedBook = partNumber >= PARTS_PER_BOOK;
  const xpBonus = (completedBook ? book.xp_completion_bonus : 120) + Math.round(accuracy * 60);

  // Target milestone level: Genesis Part 1 -> Lv.2, Part 2 -> Lv.3 ... Part 5 -> Lv.6; Exodus Part 1 -> Lv.7 ...
  const targetLevel = (book.book_order - 1) * PARTS_PER_BOOK + partNumber + 1;
  let { nextProfile, leveledUp } = applyXpToProfile(db.profile, xpBonus);

  if (isFirstClear && nextProfile.player_level < targetLevel) {
    nextProfile = {
      ...nextProfile,
      player_level: targetLevel,
      current_xp: 0,
      updated_at: new Date().toISOString(),
    };
    leveledUp = true;
  }

  const nextCompletedParts = Math.max(prevBook.completed_parts || 0, partNumber);
  const nextBooks: Record<string, BookProgressRow> = {
    ...db.book_progress,
    [book.id]: {
      ...prevBook,
      is_unlocked: true,
      is_completed: prevBook.is_completed || completedBook,
      completed_parts: nextCompletedParts,
      questions_answered: Math.max(
        prevBook.questions_answered,
        partNumber * QUESTIONS_PER_PART
      ),
      correct_count: Math.max(prevBook.correct_count, partCorrectCount),
      best_correct_count: Math.max(
        prevBook.best_correct_count,
        Math.min(
          book.questions.length,
          (prevBook.best_correct_count || 0) + (isFirstClear ? partCorrectCount : 0)
        )
      ),
      best_score: Math.max(prevBook.best_score, partScore),
      stars: Math.max(prevBook.stars, stars),
      completed_at:
        completedBook || prevBook.is_completed
          ? prevBook.completed_at ?? new Date().toISOString()
          : null,
    },
  };

  let unlockedBookTitle: string | null = null;
  let newRelic: RelicRow | null = null;
  const nextRelics = { ...db.player_relics };

  if (completedBook) {
    const dependents = BIBLE_BOOKS.filter(
      (b) => b.unlock_after_book_id === book.id && b.is_available
    );
    for (const dep of dependents) {
      const dp = nextBooks[dep.id];
      if (!dp || !dp.is_unlocked) {
        nextBooks[dep.id] = {
          profile_id: db.profile.id,
          book_id: dep.id,
          is_unlocked: true,
          is_completed: false,
          completed_parts: 0,
          questions_answered: 0,
          correct_count: 0,
          best_correct_count: 0,
          best_score: 0,
          stars: 0,
          completed_at: null,
        };
        unlockedBookTitle = dep.title;
      }
    }

    if (book.reward_relic_id && !nextRelics[book.reward_relic_id]) {
      nextRelics[book.reward_relic_id] = {
        profile_id: db.profile.id,
        relic_id: book.reward_relic_id,
        unlocked_at: new Date().toISOString(),
      };
      newRelic = RELICS.find((r) => r.id === book.reward_relic_id) ?? null;
    }
  }

  const totalScore =
    Object.values(db.level_progress).reduce((sum, p) => sum + p.best_score, 0) +
    Object.values(nextBooks).reduce((sum, b) => sum + b.best_score, 0);

  const nextState: CovenantDatabaseState = {
    ...db,
    profile: {
      ...nextProfile,
      total_score: totalScore,
      total_relics_count: Object.keys(nextRelics).length,
      updated_at: new Date().toISOString(),
    },
    book_progress: nextBooks,
    player_relics: nextRelics,
  };
  saveDatabaseState(nextState);
  return {
    nextState,
    xpBonus,
    leveledUp,
    newLevel: nextProfile.player_level,
    unlockedNextPart: isFirstClear && partNumber < PARTS_PER_BOOK,
    completedBook,
    unlockedBookTitle,
    newRelic,
  };
}

export function completeBibleBook(
  db: CovenantDatabaseState,
  book: HydratedBibleBook,
  correctCount: number,
  sessionScore: number
): {
  nextState: CovenantDatabaseState;
  xpBonus: number;
  leveledUp: boolean;
  unlockedBookTitle: string | null;
  newRelic: RelicRow | null;
} {
  const accuracy = correctCount / Math.max(1, book.questions.length);
  const stars = accuracy >= 0.85 ? 3 : accuracy >= 0.65 ? 2 : 1;
  const xpBonus = book.xp_completion_bonus + Math.round(accuracy * 100);
  const { nextProfile, leveledUp } = applyXpToProfile(db.profile, xpBonus);

  const prevBook = db.book_progress[book.id] ?? {
    profile_id: db.profile.id,
    book_id: book.id,
    is_unlocked: true,
    is_completed: false,
    completed_parts: PARTS_PER_BOOK,
    questions_answered: book.questions.length,
    correct_count: correctCount,
    best_correct_count: correctCount,
    best_score: sessionScore,
    stars,
    completed_at: new Date().toISOString(),
  };

  const nextBooks: Record<string, BookProgressRow> = {
    ...db.book_progress,
    [book.id]: {
      ...prevBook,
      is_unlocked: true,
      is_completed: true,
      completed_parts: PARTS_PER_BOOK,
      questions_answered: book.questions.length,
      correct_count: correctCount,
      best_correct_count: Math.max(prevBook.best_correct_count, correctCount),
      best_score: Math.max(prevBook.best_score, sessionScore),
      stars: Math.max(prevBook.stars, stars),
      completed_at: new Date().toISOString(),
    },
  };

  // Unlock the next book in sequence (Genesis -> Exodus, etc.)
  let unlockedBookTitle: string | null = null;
  const dependents = BIBLE_BOOKS.filter(
    (b) => b.unlock_after_book_id === book.id && b.is_available
  );
  for (const dep of dependents) {
    const dp = nextBooks[dep.id];
    if (!dp || !dp.is_unlocked) {
      nextBooks[dep.id] = {
        profile_id: db.profile.id,
        book_id: dep.id,
        is_unlocked: true,
        is_completed: false,
        completed_parts: 0,
        questions_answered: 0,
        correct_count: 0,
        best_correct_count: 0,
        best_score: 0,
        stars: 0,
        completed_at: null,
      };
      unlockedBookTitle = dep.title;
    }
  }

  const nextRelics = { ...db.player_relics };
  let newRelic: RelicRow | null = null;
  if (book.reward_relic_id && !nextRelics[book.reward_relic_id]) {
    nextRelics[book.reward_relic_id] = {
      profile_id: db.profile.id,
      relic_id: book.reward_relic_id,
      unlocked_at: new Date().toISOString(),
    };
    newRelic = RELICS.find((r) => r.id === book.reward_relic_id) ?? null;
  }

  const totalScore =
    Object.values(db.level_progress).reduce((sum, p) => sum + p.best_score, 0) +
    Object.values(nextBooks).reduce((sum, b) => sum + b.best_score, 0);

  const nextState: CovenantDatabaseState = {
    ...db,
    profile: {
      ...nextProfile,
      total_score: totalScore,
      total_relics_count: Object.keys(nextRelics).length,
      updated_at: new Date().toISOString(),
    },
    book_progress: nextBooks,
    player_relics: nextRelics,
  };
  saveDatabaseState(nextState);
  return { nextState, xpBonus, leveledUp, unlockedBookTitle, newRelic };
}

