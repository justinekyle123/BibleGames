export type BiomeType =
  | 'eden_garden'
  | 'exodus_sinai'
  | 'elah_valley'
  | 'parting_sea'
  | 'bethlehem_fields'
  | 'sanctuary_courtyard'
  | 'sinai_canyon';

export type ObjectiveType =
  | 'collect_stones'
  | 'light_beacons'
  | 'glean_wheat'
  | 'wisdom_scrolls'
  | 'endless_pilgrimage';

export type TriggerPhase = 'intro' | 'mid_point' | 'shrine' | 'victory';

export type RelicCategory = 'covenant' | 'courage' | 'mercy' | 'wisdom' | 'journey';

export type GameModeSlug = 'story_chronicles' | 'trial_of_wisdom' | 'endless_pilgrimage';

export interface GameModeRow {
  id: string;
  slug: GameModeSlug;
  title: string;
  subtitle: string;
  description: string;
  difficulty_label: string;
  accent_hex: string;
  art_key: 'story_chronicles' | 'trial_of_wisdom' | 'endless_pilgrimage';
  sort_order: number;
  is_active: boolean;
}

export interface CharacterRow {
  id: string;
  name: string;
  title: string;
  biome_affinity: BiomeType;
  move_speed: number;
  jump_velocity: number;
  action_label: string;
  action_cooldown_ms: number;
  primary_color: string;
  accent_color: string;
  short_bio: string;
}

export interface ChapterRow {
  id: string;
  mode_id: string;
  chapter_number: number;
  title: string;
  scripture_ref: string;
  summary: string;
  hero_character_id: string;
  biome_type: BiomeType;
}

export interface LevelRow {
  id: string;
  chapter_id: string;
  mode_id: string;
  level_number: number;
  title: string;
  subtitle: string;
  scripture_ref: string;
  scripture_verse: string;
  objective_type: ObjectiveType;
  objective_target: number;
  world_length: number;
  lane_half_depth: number;
  hazard_intensity: number;
  time_limit_sec: number | null;
  par_time_sec: number;
  unlock_after_level_id: string | null;
  reward_relic_id: string | null;
  boss_enabled: boolean;
}

export interface StoryNodeRow {
  id: string;
  level_id: string;
  trigger_phase: TriggerPhase;
  trigger_progress: number;
  speaker_name: string;
  speaker_role: string;
  scripture_ref: string | null;
  narrative_text: string;
  sort_order: number;
}

export interface WisdomQuestionRow {
  id: string;
  level_id: string;
  shrine_index: number;
  title: string;
  prompt_text: string;
  scripture_ref: string;
  choices: [string, string, string];
  correct_choice_index: 0 | 1 | 2;
  reflection_correct: string;
  reflection_wrong: string;
  score_reward: number;
}

export interface RelicRow {
  id: string;
  name: string;
  category: RelicCategory;
  scripture_ref: string;
  description: string;
  icon_key: 'stone' | 'staff' | 'wheat' | 'scroll' | 'lamp' | 'crown';
  accent_hex: string;
}

export type AvatarPreset = 'shepherd' | 'deliverer' | 'gleaner' | 'scribe';
export type HeadwearStyle = 'none' | 'headcloth' | 'circlet' | 'turban';
export type AccessoryStyle = 'staff' | 'scroll' | 'sling' | 'lamp';

export interface AvatarCustomization {
  avatar_preset: AvatarPreset;
  skin_tone: string;
  robe_color: string;
  cloak_color: string;
  hair_color: string;
  headwear_style: HeadwearStyle;
  accessory_style: AccessoryStyle;
}

export type AmbientTheme = 'temple' | 'desert';

export interface PlayerProfileRow {
  id: string;
  display_name: string;
  selected_character_id: string;
  avatar: AvatarCustomization;
  player_level: number;
  current_xp: number;
  total_xp: number;
  coins: number;
  last_daily_claim_date: string | null;
  daily_streak_day: number;
  best_daily_streak?: number;
  total_daily_claims?: number;
  current_streak: number;
  best_streak: number;
  correct_answers_total: number;
  audio_muted: boolean;
  music_enabled?: boolean;
  sfx_enabled?: boolean;
  ambient_theme?: AmbientTheme;
  total_score: number;
  total_relics_count: number;
  updated_at: string;
}

export interface DailyRewardTier {
  day: number;
  coins: number;
  xp: number;
  label: string;
}

export type BibleTestament = 'old' | 'new';

export type BibleDivision =
  | 'Law'
  | 'History'
  | 'Poetry & Wisdom'
  | 'Major Prophets'
  | 'Minor Prophets'
  | 'Gospels'
  | 'Acts'
  | 'Pauline Epistles'
  | 'General Epistles'
  | 'Prophecy';

export interface BibleBookRow {
  id: string;
  book_order: number;
  slug: string;
  title: string;
  testament?: BibleTestament;
  division?: BibleDivision;
  subtitle: string;
  theme_summary: string;
  total_questions: number;
  biome_type: BiomeType;
  hero_character_id: string;
  accent_hex: string;
  unlock_after_book_id: string | null;
  is_available: boolean;
  reward_relic_id: string | null;
  xp_completion_bonus: number;
}

export interface QuizQuestionRow {
  id: string;
  book_id: string;
  part_number?: number;
  question_number: number;
  difficulty: 'easy' | 'medium' | 'hard';
  scripture_ref: string;
  prompt_text: string;
  choices: [string, string, string, string];
  correct_choice_index: 0 | 1 | 2 | 3;
  explanation: string;
  xp_reward: number;
}

export interface BookProgressRow {
  profile_id: string;
  book_id: string;
  is_unlocked: boolean;
  is_completed: boolean;
  completed_parts: number;
  questions_answered: number;
  correct_count: number;
  best_correct_count: number;
  best_score: number;
  stars: number;
  completed_at: string | null;
}

export interface HydratedBibleBook extends BibleBookRow {
  hero: CharacterRow;
  progress: BookProgressRow;
  questions: QuizQuestionRow[];
  reward_relic: RelicRow | null;
}

export interface LevelProgressRow {
  profile_id: string;
  level_id: string;
  is_unlocked: boolean;
  is_completed: boolean;
  stars: number;
  best_score: number;
  best_time_sec: number | null;
  attempts: number;
  completed_at: string | null;
}

export interface PlayerRelicRow {
  profile_id: string;
  relic_id: string;
  unlocked_at: string;
}

export interface SessionScoreRow {
  id: string;
  profile_id: string;
  level_id: string;
  mode_id: string;
  score: number;
  distance_meters: number;
  outcome: 'victory' | 'defeat' | 'abandoned';
  played_at: string;
}

export type AchievementCategory = 'books' | 'streaks' | 'mastery';

export type AchievementIconKey =
  | 'award'
  | 'book'
  | 'flame'
  | 'sunrise'
  | 'star'
  | 'scroll'
  | 'crown'
  | 'sparkles'
  | 'shield'
  | 'compass';

export interface AchievementRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon_key: AchievementIconKey;
  accent_hex: string;
  target_value: number;
  reward_coins: number;
  reward_xp: number;
  sort_order: number;
}

export interface PlayerAchievementRow {
  profile_id: string;
  achievement_id: string;
  unlocked_at: string;
}

export type LeaderboardScope = 'global' | 'friends';
export type LeaderboardMetric = 'score' | 'streak';

export interface LeaderboardEntryRow {
  profile_id: string;
  display_name: string;
  region_label: string;
  avatar: AvatarCustomization;
  player_level: number;
  quiz_score: number;
  daily_streak: number;
  best_daily_streak: number;
  books_completed: number;
  badges_unlocked: number;
  is_current_player?: boolean;
  is_friend?: boolean;
}

export interface RankedLeaderboardEntry extends LeaderboardEntryRow {
  rank: number;
}

export type RoomVisibility = 'public' | 'private';
export type RoomStatus = 'waiting' | 'in_progress' | 'finished';
export type RoomTopic = 'current' | 'book' | 'old' | 'new' | 'shuffle';

export interface MultiplayerPlayerRow {
  profile_id: string;
  display_name: string;
  avatar: AvatarCustomization;
  player_level: number;
  is_host: boolean;
  is_ready: boolean;
  is_current_player?: boolean;
  is_bot?: boolean;
  match_score: number;
  questions_done: number;
}

export interface MultiplayerRoomRow {
  id: string;
  room_code: string;
  name: string;
  book_id: string;
  part_number: number;
  host_profile_id: string;
  host_name: string;
  visibility: RoomVisibility;
  status: RoomStatus;
  max_players: number;
  players: MultiplayerPlayerRow[];
  created_at: string;
  /** Seconds per question. 0 means no timer. */
  timer_seconds?: number;
  /** Question pool for the match. Defaults to 'current'. */
  topic?: RoomTopic;
  /** Fixed question order picked when the room was created. */
  question_ids?: string[];
}

export interface CovenantDatabaseState {
  profile: PlayerProfileRow;
  book_progress: Record<string, BookProgressRow>;
  level_progress: Record<string, LevelProgressRow>;
  player_relics: Record<string, PlayerRelicRow>;
  player_achievements?: Record<string, PlayerAchievementRow>;
  friend_ids?: string[];
  recent_scores: SessionScoreRow[];
}

export interface UserAccountRow {
  id: string;
  profile_id: string;
  username: string;
  email: string | null;
  display_name: string;
  password_salt: string;
  password_hash: string;
  created_at: string;
  last_login_at: string | null;
}

export interface PublicUserAccount {
  id: string;
  profile_id: string;
  username: string;
  email: string | null;
  display_name: string;
  created_at: string;
  last_login_at: string | null;
}

export interface HydratedLevel extends LevelRow {
  chapter: ChapterRow;
  hero: CharacterRow;
  mode: GameModeRow;
  progress: LevelProgressRow;
  stories: StoryNodeRow[];
  wisdom_questions: WisdomQuestionRow[];
  reward_relic: RelicRow | null;
}
