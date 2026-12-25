-- =============================================================================
-- COVENANT: Paths of Promise — MySQL 8.0 Relational Schema
-- Industry-standard normalized design driving game modes, chapters, levels,
-- branching scripture storytelling, characters, relics, and player progress.
-- =============================================================================

CREATE TABLE game_modes (
  id VARCHAR(40) PRIMARY KEY,
  slug VARCHAR(40) NOT NULL UNIQUE,
  title VARCHAR(100) NOT NULL,
  subtitle VARCHAR(140) NOT NULL,
  description TEXT NOT NULL,
  difficulty_label VARCHAR(30) NOT NULL,
  accent_hex CHAR(7) NOT NULL,
  art_key VARCHAR(64) NOT NULL,
  sort_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE characters (
  id VARCHAR(40) PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  title VARCHAR(80) NOT NULL,
  biome_affinity VARCHAR(40) NOT NULL,
  move_speed DECIMAL(4,2) NOT NULL DEFAULT 6.80,
  jump_velocity DECIMAL(4,2) NOT NULL DEFAULT 11.20,
  action_label VARCHAR(40) NOT NULL,
  action_cooldown_ms INT UNSIGNED NOT NULL DEFAULT 420,
  primary_color CHAR(7) NOT NULL,
  accent_color CHAR(7) NOT NULL,
  short_bio TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chapters (
  id VARCHAR(40) PRIMARY KEY,
  mode_id VARCHAR(40) NOT NULL,
  chapter_number TINYINT UNSIGNED NOT NULL,
  title VARCHAR(100) NOT NULL,
  scripture_ref VARCHAR(60) NOT NULL,
  summary TEXT NOT NULL,
  hero_character_id VARCHAR(40) NOT NULL,
  biome_type ENUM('elah_valley', 'parting_sea', 'bethlehem_fields', 'sanctuary_courtyard', 'sinai_canyon') NOT NULL,
  CONSTRAINT fk_chapters_mode FOREIGN KEY (mode_id) REFERENCES game_modes(id),
  CONSTRAINT fk_chapters_hero FOREIGN KEY (hero_character_id) REFERENCES characters(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE levels (
  id VARCHAR(40) PRIMARY KEY,
  chapter_id VARCHAR(40) NOT NULL,
  mode_id VARCHAR(40) NOT NULL,
  level_number TINYINT UNSIGNED NOT NULL,
  title VARCHAR(100) NOT NULL,
  subtitle VARCHAR(140) NOT NULL,
  scripture_ref VARCHAR(60) NOT NULL,
  scripture_verse TEXT NOT NULL,
  objective_type ENUM('collect_stones', 'light_beacons', 'glean_wheat', 'wisdom_scrolls', 'endless_pilgrimage') NOT NULL,
  objective_target INT UNSIGNED NOT NULL DEFAULT 5,
  world_length DECIMAL(6,2) NOT NULL DEFAULT 64.00,
  lane_half_depth DECIMAL(4,2) NOT NULL DEFAULT 3.60,
  hazard_intensity TINYINT UNSIGNED NOT NULL DEFAULT 1,
  time_limit_sec INT UNSIGNED NULL,
  par_time_sec INT UNSIGNED NOT NULL DEFAULT 75,
  unlock_after_level_id VARCHAR(40) NULL,
  reward_relic_id VARCHAR(40) NULL,
  boss_enabled TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_levels_chapter FOREIGN KEY (chapter_id) REFERENCES chapters(id),
  CONSTRAINT fk_levels_mode FOREIGN KEY (mode_id) REFERENCES game_modes(id),
  CONSTRAINT fk_levels_unlock FOREIGN KEY (unlock_after_level_id) REFERENCES levels(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE story_nodes (
  id VARCHAR(40) PRIMARY KEY,
  level_id VARCHAR(40) NOT NULL,
  trigger_phase ENUM('intro', 'mid_point', 'shrine', 'victory') NOT NULL,
  trigger_progress DECIMAL(4,2) NOT NULL DEFAULT 0.00,
  speaker_name VARCHAR(60) NOT NULL,
  speaker_role VARCHAR(60) NOT NULL,
  scripture_ref VARCHAR(60) NULL,
  narrative_text TEXT NOT NULL,
  sort_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
  CONSTRAINT fk_story_level FOREIGN KEY (level_id) REFERENCES levels(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE wisdom_questions (
  id VARCHAR(40) PRIMARY KEY,
  level_id VARCHAR(40) NOT NULL,
  shrine_index TINYINT UNSIGNED NOT NULL,
  title VARCHAR(100) NOT NULL,
  prompt_text TEXT NOT NULL,
  scripture_ref VARCHAR(60) NOT NULL,
  choices_json JSON NOT NULL,
  correct_choice_index TINYINT UNSIGNED NOT NULL,
  reflection_correct TEXT NOT NULL,
  reflection_wrong TEXT NOT NULL,
  score_reward INT UNSIGNED NOT NULL DEFAULT 250,
  CONSTRAINT fk_wisdom_level FOREIGN KEY (level_id) REFERENCES levels(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE relics (
  id VARCHAR(40) PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  category ENUM('covenant', 'courage', 'mercy', 'wisdom', 'journey') NOT NULL,
  scripture_ref VARCHAR(60) NOT NULL,
  description TEXT NOT NULL,
  icon_key VARCHAR(40) NOT NULL,
  accent_hex CHAR(7) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE player_profiles (
  id VARCHAR(40) PRIMARY KEY,
  display_name VARCHAR(60) NOT NULL,
  selected_character_id VARCHAR(40) NOT NULL,
  avatar_preset ENUM('shepherd', 'deliverer', 'gleaner', 'scribe') NOT NULL DEFAULT 'shepherd',
  skin_tone CHAR(7) NOT NULL DEFAULT '#d4a37a',
  robe_color CHAR(7) NOT NULL DEFAULT '#8f3427',
  cloak_color CHAR(7) NOT NULL DEFAULT '#d4a24c',
  hair_color CHAR(7) NOT NULL DEFAULT '#3d2817',
  headwear_style ENUM('none', 'headcloth', 'circlet', 'turban') NOT NULL DEFAULT 'headcloth',
  accessory_style ENUM('staff', 'scroll', 'sling', 'lamp') NOT NULL DEFAULT 'staff',
  player_level INT UNSIGNED NOT NULL DEFAULT 1,
  current_xp INT UNSIGNED NOT NULL DEFAULT 0,
  total_xp INT UNSIGNED NOT NULL DEFAULT 0,
  coins INT UNSIGNED NOT NULL DEFAULT 120,
  last_daily_claim_date DATE NULL,
  daily_streak_day TINYINT UNSIGNED NOT NULL DEFAULT 0,
  best_daily_streak TINYINT UNSIGNED NOT NULL DEFAULT 0,
  total_daily_claims INT UNSIGNED NOT NULL DEFAULT 0,
  current_streak INT UNSIGNED NOT NULL DEFAULT 0,
  best_streak INT UNSIGNED NOT NULL DEFAULT 0,
  correct_answers_total INT UNSIGNED NOT NULL DEFAULT 0,
  audio_muted TINYINT(1) NOT NULL DEFAULT 0,
  music_enabled TINYINT(1) NOT NULL DEFAULT 1,
  sfx_enabled TINYINT(1) NOT NULL DEFAULT 1,
  ambient_theme ENUM('temple', 'desert') NOT NULL DEFAULT 'temple',
  total_score INT UNSIGNED NOT NULL DEFAULT 0,
  total_relics_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profile_character FOREIGN KEY (selected_character_id) REFERENCES characters(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE bible_books (
  id VARCHAR(40) PRIMARY KEY,
  book_order TINYINT UNSIGNED NOT NULL UNIQUE,
  slug VARCHAR(40) NOT NULL UNIQUE,
  title VARCHAR(60) NOT NULL,
  testament ENUM('old', 'new') NOT NULL DEFAULT 'old',
  division VARCHAR(40) NOT NULL DEFAULT 'Law',
  subtitle VARCHAR(140) NOT NULL,
  theme_summary TEXT NOT NULL,
  total_questions TINYINT UNSIGNED NOT NULL DEFAULT 50,
  biome_type ENUM('eden_garden', 'exodus_sinai', 'elah_valley', 'parting_sea', 'bethlehem_fields', 'sanctuary_courtyard', 'sinai_canyon') NOT NULL,
  hero_character_id VARCHAR(40) NOT NULL,
  accent_hex CHAR(7) NOT NULL,
  unlock_after_book_id VARCHAR(40) NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  reward_relic_id VARCHAR(40) NULL,
  xp_completion_bonus INT UNSIGNED NOT NULL DEFAULT 250,
  CONSTRAINT fk_books_hero FOREIGN KEY (hero_character_id) REFERENCES characters(id),
  CONSTRAINT fk_books_unlock FOREIGN KEY (unlock_after_book_id) REFERENCES bible_books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quiz_questions (
  id VARCHAR(40) PRIMARY KEY,
  book_id VARCHAR(40) NOT NULL,
  part_number TINYINT UNSIGNED NOT NULL DEFAULT 1,
  question_number TINYINT UNSIGNED NOT NULL,
  difficulty ENUM('easy', 'medium', 'hard') NOT NULL DEFAULT 'easy',
  scripture_ref VARCHAR(60) NOT NULL,
  prompt_text TEXT NOT NULL,
  choices_json JSON NOT NULL,
  correct_choice_index TINYINT UNSIGNED NOT NULL,
  explanation TEXT NOT NULL,
  xp_reward INT UNSIGNED NOT NULL DEFAULT 35,
  UNIQUE KEY uq_book_question (book_id, question_number),
  CONSTRAINT fk_quiz_book FOREIGN KEY (book_id) REFERENCES bible_books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE book_progress (
  profile_id VARCHAR(40) NOT NULL,
  book_id VARCHAR(40) NOT NULL,
  is_unlocked TINYINT(1) NOT NULL DEFAULT 0,
  is_completed TINYINT(1) NOT NULL DEFAULT 0,
  completed_parts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  questions_answered TINYINT UNSIGNED NOT NULL DEFAULT 0,
  correct_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
  best_correct_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
  best_score INT UNSIGNED NOT NULL DEFAULT 0,
  stars TINYINT UNSIGNED NOT NULL DEFAULT 0,
  completed_at TIMESTAMP NULL,
  PRIMARY KEY (profile_id, book_id),
  CONSTRAINT fk_book_progress_profile FOREIGN KEY (profile_id) REFERENCES player_profiles(id),
  CONSTRAINT fk_book_progress_book FOREIGN KEY (book_id) REFERENCES bible_books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE level_progress (
  profile_id VARCHAR(40) NOT NULL,
  level_id VARCHAR(40) NOT NULL,
  is_unlocked TINYINT(1) NOT NULL DEFAULT 0,
  is_completed TINYINT(1) NOT NULL DEFAULT 0,
  stars TINYINT UNSIGNED NOT NULL DEFAULT 0,
  best_score INT UNSIGNED NOT NULL DEFAULT 0,
  best_time_sec DECIMAL(6,2) NULL,
  attempts INT UNSIGNED NOT NULL DEFAULT 0,
  completed_at TIMESTAMP NULL,
  PRIMARY KEY (profile_id, level_id),
  CONSTRAINT fk_progress_profile FOREIGN KEY (profile_id) REFERENCES player_profiles(id),
  CONSTRAINT fk_progress_level FOREIGN KEY (level_id) REFERENCES levels(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE player_relics (
  profile_id VARCHAR(40) NOT NULL,
  relic_id VARCHAR(40) NOT NULL,
  unlocked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (profile_id, relic_id),
  CONSTRAINT fk_player_relics_profile FOREIGN KEY (profile_id) REFERENCES player_profiles(id),
  CONSTRAINT fk_player_relics_relic FOREIGN KEY (relic_id) REFERENCES relics(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE session_scores (
  id VARCHAR(48) PRIMARY KEY,
  profile_id VARCHAR(40) NOT NULL,
  level_id VARCHAR(40) NOT NULL,
  mode_id VARCHAR(40) NOT NULL,
  score INT UNSIGNED NOT NULL,
  distance_meters DECIMAL(7,2) NOT NULL DEFAULT 0.00,
  outcome ENUM('victory', 'defeat', 'abandoned') NOT NULL,
  played_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_scores_profile FOREIGN KEY (profile_id) REFERENCES player_profiles(id),
  CONSTRAINT fk_scores_level FOREIGN KEY (level_id) REFERENCES levels(id),
  CONSTRAINT fk_scores_mode FOREIGN KEY (mode_id) REFERENCES game_modes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE achievements (
  id VARCHAR(48) PRIMARY KEY,
  slug VARCHAR(48) NOT NULL UNIQUE,
  title VARCHAR(80) NOT NULL,
  description VARCHAR(180) NOT NULL,
  category ENUM('books', 'streaks', 'mastery') NOT NULL,
  icon_key ENUM('award', 'book', 'flame', 'sunrise', 'star', 'scroll', 'crown', 'sparkles', 'shield', 'compass') NOT NULL,
  accent_hex CHAR(7) NOT NULL,
  target_value INT UNSIGNED NOT NULL DEFAULT 1,
  reward_coins INT UNSIGNED NOT NULL DEFAULT 50,
  reward_xp INT UNSIGNED NOT NULL DEFAULT 75,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE player_achievements (
  profile_id VARCHAR(40) NOT NULL,
  achievement_id VARCHAR(48) NOT NULL,
  unlocked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (profile_id, achievement_id),
  CONSTRAINT fk_player_ach_profile FOREIGN KEY (profile_id) REFERENCES player_profiles(id),
  CONSTRAINT fk_player_ach_achievement FOREIGN KEY (achievement_id) REFERENCES achievements(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE leaderboard_entries (
  profile_id VARCHAR(40) PRIMARY KEY,
  display_name VARCHAR(60) NOT NULL,
  region_label VARCHAR(40) NOT NULL DEFAULT 'Global',
  player_level INT UNSIGNED NOT NULL DEFAULT 1,
  quiz_score INT UNSIGNED NOT NULL DEFAULT 0,
  daily_streak INT UNSIGNED NOT NULL DEFAULT 0,
  best_daily_streak INT UNSIGNED NOT NULL DEFAULT 0,
  books_completed TINYINT UNSIGNED NOT NULL DEFAULT 0,
  badges_unlocked TINYINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_lb_profile FOREIGN KEY (profile_id) REFERENCES player_profiles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE player_friendships (
  profile_id VARCHAR(40) NOT NULL,
  friend_profile_id VARCHAR(40) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (profile_id, friend_profile_id),
  CONSTRAINT fk_friend_profile FOREIGN KEY (profile_id) REFERENCES player_profiles(id),
  CONSTRAINT fk_friend_target FOREIGN KEY (friend_profile_id) REFERENCES leaderboard_entries(profile_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE multiplayer_rooms (
  id VARCHAR(48) PRIMARY KEY,
  room_code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL,
  book_id VARCHAR(40) NOT NULL,
  part_number TINYINT UNSIGNED NOT NULL DEFAULT 1,
  host_profile_id VARCHAR(40) NOT NULL,
  host_name VARCHAR(60) NOT NULL,
  visibility ENUM('public', 'private') NOT NULL DEFAULT 'public',
  status ENUM('waiting', 'in_progress', 'finished') NOT NULL DEFAULT 'waiting',
  max_players TINYINT UNSIGNED NOT NULL DEFAULT 6,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mp_room_book FOREIGN KEY (book_id) REFERENCES bible_books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE multiplayer_room_players (
  room_id VARCHAR(48) NOT NULL,
  profile_id VARCHAR(40) NOT NULL,
  display_name VARCHAR(60) NOT NULL,
  player_level INT UNSIGNED NOT NULL DEFAULT 1,
  is_host TINYINT(1) NOT NULL DEFAULT 0,
  is_ready TINYINT(1) NOT NULL DEFAULT 0,
  match_score INT UNSIGNED NOT NULL DEFAULT 0,
  questions_done TINYINT UNSIGNED NOT NULL DEFAULT 0,
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (room_id, profile_id),
  CONSTRAINT fk_mp_player_room FOREIGN KEY (room_id) REFERENCES multiplayer_rooms(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE user_accounts (
  id VARCHAR(48) PRIMARY KEY,
  profile_id VARCHAR(40) NOT NULL UNIQUE,
  username VARCHAR(40) NOT NULL UNIQUE,
  email VARCHAR(120) NULL UNIQUE,
  display_name VARCHAR(60) NOT NULL,
  password_salt CHAR(32) NOT NULL,
  password_hash CHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP NULL,
  CONSTRAINT fk_account_profile FOREIGN KEY (profile_id) REFERENCES player_profiles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

