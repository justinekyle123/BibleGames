import { applyXpToProfile, saveDatabaseState } from '@/features/persistence/mockDatabase';
import {
  AchievementRow,
  CovenantDatabaseState,
  PlayerAchievementRow,
} from '@/features/persistence/schema';

export const ACHIEVEMENTS: AchievementRow[] = [
  // ---- Book Completion Milestones ----
  {
    id: 'ach_first_part',
    slug: 'first_part',
    title: 'First Scroll',
    description: 'Complete your first part of any Bible book.',
    category: 'books',
    icon_key: 'scroll',
    accent_hex: '#c48f36',
    target_value: 1,
    reward_coins: 30,
    reward_xp: 50,
    sort_order: 1,
  },
  {
    id: 'ach_genesis_complete',
    slug: 'genesis_complete',
    title: 'Keeper of Beginnings',
    description: 'Complete all 5 parts of the Book of Genesis.',
    category: 'books',
    icon_key: 'book',
    accent_hex: '#5e8c4a',
    target_value: 5,
    reward_coins: 100,
    reward_xp: 180,
    sort_order: 2,
  },
  {
    id: 'ach_exodus_complete',
    slug: 'exodus_complete',
    title: 'Red Sea Witness',
    description: 'Complete all 5 parts of the Book of Exodus.',
    category: 'books',
    icon_key: 'compass',
    accent_hex: '#2a7b88',
    target_value: 5,
    reward_coins: 120,
    reward_xp: 220,
    sort_order: 3,
  },
  {
    id: 'ach_pentateuch_pair',
    slug: 'scrolls_of_promise',
    title: 'Scrolls of Promise',
    description: 'Complete both Genesis and Exodus (2 books).',
    category: 'books',
    icon_key: 'crown',
    accent_hex: '#d4a24c',
    target_value: 2,
    reward_coins: 200,
    reward_xp: 350,
    sort_order: 4,
  },
  {
    id: 'ach_three_star_book',
    slug: 'shining_lamp',
    title: 'Shining Lamp',
    description: 'Earn a 3-star rating on any Bible book.',
    category: 'books',
    icon_key: 'star',
    accent_hex: '#d6a037',
    target_value: 1,
    reward_coins: 80,
    reward_xp: 120,
    sort_order: 5,
  },

  // ---- Daily Streak Milestones ----
  {
    id: 'ach_daily_day1',
    slug: 'daily_day_1',
    title: 'First Dawn',
    description: 'Claim your first daily pilgrim reward.',
    category: 'streaks',
    icon_key: 'sunrise',
    accent_hex: '#d9953f',
    target_value: 1,
    reward_coins: 20,
    reward_xp: 30,
    sort_order: 6,
  },
  {
    id: 'ach_daily_day3',
    slug: 'daily_day_3',
    title: 'Faithful Pilgrim',
    description: 'Maintain a 3-day daily reward streak.',
    category: 'streaks',
    icon_key: 'flame',
    accent_hex: '#cc6c31',
    target_value: 3,
    reward_coins: 75,
    reward_xp: 100,
    sort_order: 7,
  },
  {
    id: 'ach_daily_day5',
    slug: 'daily_day_5',
    title: 'Desert Provision',
    description: 'Maintain a 5-day daily reward streak.',
    category: 'streaks',
    icon_key: 'shield',
    accent_hex: '#a65332',
    target_value: 5,
    reward_coins: 125,
    reward_xp: 150,
    sort_order: 8,
  },
  {
    id: 'ach_daily_day7',
    slug: 'daily_day_7',
    title: 'Sabbath Devotion',
    description: 'Reach a full 7-day daily reward streak.',
    category: 'streaks',
    icon_key: 'crown',
    accent_hex: '#b88224',
    target_value: 7,
    reward_coins: 250,
    reward_xp: 300,
    sort_order: 9,
  },

  // ---- Mastery & Answer Streak Milestones ----
  {
    id: 'ach_streak_5',
    slug: 'answer_streak_5',
    title: 'Steady Heart',
    description: 'Answer 5 quiz questions correctly in a row.',
    category: 'mastery',
    icon_key: 'sparkles',
    accent_hex: '#4f7f8c',
    target_value: 5,
    reward_coins: 50,
    reward_xp: 75,
    sort_order: 10,
  },
  {
    id: 'ach_streak_10',
    slug: 'answer_streak_10',
    title: 'Unbroken Flame',
    description: 'Answer 10 quiz questions correctly in a row.',
    category: 'mastery',
    icon_key: 'flame',
    accent_hex: '#b8422f',
    target_value: 10,
    reward_coins: 120,
    reward_xp: 180,
    sort_order: 11,
  },
  {
    id: 'ach_answers_25',
    slug: 'correct_25',
    title: 'Scribe in Training',
    description: 'Answer 25 total Bible quiz questions correctly.',
    category: 'mastery',
    icon_key: 'award',
    accent_hex: '#6d7a47',
    target_value: 25,
    reward_coins: 60,
    reward_xp: 100,
    sort_order: 12,
  },
  {
    id: 'ach_answers_100',
    slug: 'correct_100',
    title: 'Scholar of the Word',
    description: 'Answer 100 total Bible quiz questions correctly.',
    category: 'mastery',
    icon_key: 'crown',
    accent_hex: '#8a5d29',
    target_value: 100,
    reward_coins: 200,
    reward_xp: 300,
    sort_order: 13,
  },
];

export function getAchievementProgress(
  achievement: AchievementRow,
  db: CovenantDatabaseState
): { current: number; target: number; ratio: number } {
  const gen = db.book_progress.book_genesis;
  const exo = db.book_progress.book_exodus;
  const completedBooksCount = Object.values(db.book_progress).filter((b) => b.is_completed).length;
  const totalPartsCompleted = Object.values(db.book_progress).reduce(
    (sum, b) => sum + (b.completed_parts || 0),
    0
  );
  const hasThreeStarBook = Object.values(db.book_progress).some((b) => b.stars >= 3);
  const bestDailyStreak = Math.max(
    db.profile.best_daily_streak || 0,
    db.profile.daily_streak_day || 0
  );
  const totalClaims = Math.max(
    db.profile.total_daily_claims || 0,
    db.profile.daily_streak_day > 0 ? db.profile.daily_streak_day : 0
  );

  let current = 0;
  switch (achievement.id) {
    case 'ach_first_part':
      current = totalPartsCompleted;
      break;
    case 'ach_genesis_complete':
      current = gen?.is_completed ? 5 : Math.min(5, gen?.completed_parts || 0);
      break;
    case 'ach_exodus_complete':
      current = exo?.is_completed ? 5 : Math.min(5, exo?.completed_parts || 0);
      break;
    case 'ach_pentateuch_pair':
      current = completedBooksCount;
      break;
    case 'ach_three_star_book':
      current = hasThreeStarBook ? 1 : 0;
      break;
    case 'ach_daily_day1':
      current = totalClaims;
      break;
    case 'ach_daily_day3':
    case 'ach_daily_day5':
    case 'ach_daily_day7':
      current = bestDailyStreak;
      break;
    case 'ach_streak_5':
    case 'ach_streak_10':
      current = db.profile.best_streak || 0;
      break;
    case 'ach_answers_25':
    case 'ach_answers_100':
      current = db.profile.correct_answers_total || 0;
      break;
    default:
      current = 0;
  }

  const clamped = Math.min(achievement.target_value, Math.max(0, current));
  return {
    current: clamped,
    target: achievement.target_value,
    ratio: achievement.target_value > 0 ? clamped / achievement.target_value : 0,
  };
}

export function evaluateAndUnlockAchievements(
  db: CovenantDatabaseState
): {
  nextState: CovenantDatabaseState;
  newlyUnlocked: AchievementRow[];
  leveledUp: boolean;
} {
  const existing: Record<string, PlayerAchievementRow> = {
    ...(db.player_achievements || {}),
  };
  const newlyUnlocked: AchievementRow[] = [];
  let bonusCoins = 0;
  let bonusXp = 0;
  const nowIso = new Date().toISOString();

  for (const ach of ACHIEVEMENTS) {
    if (existing[ach.id]) continue;
    const { current, target } = getAchievementProgress(ach, db);
    if (current >= target) {
      existing[ach.id] = {
        profile_id: db.profile.id,
        achievement_id: ach.id,
        unlocked_at: nowIso,
      };
      newlyUnlocked.push(ach);
      bonusCoins += ach.reward_coins;
      bonusXp += ach.reward_xp;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { nextState: db, newlyUnlocked: [], leveledUp: false };
  }

  const { nextProfile, leveledUp } = applyXpToProfile(
    {
      ...db.profile,
      coins: (db.profile.coins ?? 0) + bonusCoins,
    },
    bonusXp
  );

  const nextState: CovenantDatabaseState = {
    ...db,
    profile: nextProfile,
    player_achievements: existing,
  };
  saveDatabaseState(nextState);
  return { nextState, newlyUnlocked, leveledUp };
}
