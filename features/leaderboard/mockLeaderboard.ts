import { saveDatabaseState } from '@/features/persistence/mockDatabase';
import {
  CovenantDatabaseState,
  LeaderboardEntryRow,
  LeaderboardMetric,
  LeaderboardScope,
  RankedLeaderboardEntry,
} from '@/features/persistence/schema';

export const DEFAULT_FRIEND_IDS: string[] = [
  'pilgrim_miriam',
  'pilgrim_caleb',
  'pilgrim_hannah',
  'pilgrim_ezra',
];

export const MOCK_GLOBAL_LEADERBOARD: LeaderboardEntryRow[] = [
  {
    profile_id: 'pilgrim_miriam',
    display_name: 'Miriam',
    region_label: 'Jerusalem',
    player_level: 11,
    quiz_score: 4820,
    daily_streak: 14,
    best_daily_streak: 14,
    books_completed: 2,
    badges_unlocked: 11,
    avatar: {
      avatar_preset: 'gleaner',
      skin_tone: '#d4a37a',
      robe_color: '#2d5c66',
      cloak_color: '#d4a24c',
      hair_color: '#211811',
      headwear_style: 'headcloth',
      accessory_style: 'lamp',
    },
  },
  {
    profile_id: 'pilgrim_nehemiah',
    display_name: 'Nehemiah',
    region_label: 'Bethlehem',
    player_level: 10,
    quiz_score: 4460,
    daily_streak: 11,
    best_daily_streak: 12,
    books_completed: 2,
    badges_unlocked: 10,
    avatar: {
      avatar_preset: 'deliverer',
      skin_tone: '#8e5a38',
      robe_color: '#8f3427',
      cloak_color: '#ede2cb',
      hair_color: '#211811',
      headwear_style: 'turban',
      accessory_style: 'staff',
    },
  },
  {
    profile_id: 'pilgrim_deborah',
    display_name: 'Deborah',
    region_label: 'Galilee',
    player_level: 9,
    quiz_score: 4110,
    daily_streak: 9,
    best_daily_streak: 10,
    books_completed: 2,
    badges_unlocked: 9,
    avatar: {
      avatar_preset: 'scribe',
      skin_tone: '#e2b591',
      robe_color: '#6e3f5b',
      cloak_color: '#d4a24c',
      hair_color: '#3d2817',
      headwear_style: 'circlet',
      accessory_style: 'scroll',
    },
  },
  {
    profile_id: 'pilgrim_caleb',
    display_name: 'Caleb',
    region_label: 'Hebron',
    player_level: 8,
    quiz_score: 3690,
    daily_streak: 7,
    best_daily_streak: 9,
    books_completed: 1,
    badges_unlocked: 8,
    avatar: {
      avatar_preset: 'shepherd',
      skin_tone: '#b67d54',
      robe_color: '#4f6c42',
      cloak_color: '#6d5034',
      hair_color: '#3d2817',
      headwear_style: 'headcloth',
      accessory_style: 'sling',
    },
  },
  {
    profile_id: 'pilgrim_hannah',
    display_name: 'Hannah',
    region_label: 'Shiloh',
    player_level: 7,
    quiz_score: 3180,
    daily_streak: 6,
    best_daily_streak: 7,
    books_completed: 1,
    badges_unlocked: 7,
    avatar: {
      avatar_preset: 'gleaner',
      skin_tone: '#f0cbb0',
      robe_color: '#344c6e',
      cloak_color: '#d4a24c',
      hair_color: '#694425',
      headwear_style: 'headcloth',
      accessory_style: 'lamp',
    },
  },
  {
    profile_id: 'pilgrim_samuel',
    display_name: 'Samuel',
    region_label: 'Antioch',
    player_level: 6,
    quiz_score: 2840,
    daily_streak: 5,
    best_daily_streak: 6,
    books_completed: 1,
    badges_unlocked: 6,
    avatar: {
      avatar_preset: 'scribe',
      skin_tone: '#d4a37a',
      robe_color: '#5b3f2b',
      cloak_color: '#d4a24c',
      hair_color: '#b5afa2',
      headwear_style: 'none',
      accessory_style: 'scroll',
    },
  },
  {
    profile_id: 'pilgrim_ezra',
    display_name: 'Ezra',
    region_label: 'Corinth',
    player_level: 5,
    quiz_score: 2150,
    daily_streak: 4,
    best_daily_streak: 5,
    books_completed: 1,
    badges_unlocked: 5,
    avatar: {
      avatar_preset: 'scribe',
      skin_tone: '#e2b591',
      robe_color: '#2d5c66',
      cloak_color: '#ede2cb',
      hair_color: '#3d2817',
      headwear_style: 'turban',
      accessory_style: 'scroll',
    },
  },
  {
    profile_id: 'pilgrim_lydia',
    display_name: 'Lydia',
    region_label: 'Philippi',
    player_level: 4,
    quiz_score: 1640,
    daily_streak: 3,
    best_daily_streak: 4,
    books_completed: 0,
    badges_unlocked: 4,
    avatar: {
      avatar_preset: 'gleaner',
      skin_tone: '#f0cbb0',
      robe_color: '#6e3f5b',
      cloak_color: '#ede2cb',
      hair_color: '#9c6e3b',
      headwear_style: 'circlet',
      accessory_style: 'lamp',
    },
  },
  {
    profile_id: 'pilgrim_timothy',
    display_name: 'Timothy',
    region_label: 'Ephesus',
    player_level: 3,
    quiz_score: 980,
    daily_streak: 2,
    best_daily_streak: 3,
    books_completed: 0,
    badges_unlocked: 2,
    avatar: {
      avatar_preset: 'shepherd',
      skin_tone: '#d4a37a',
      robe_color: '#8f3427',
      cloak_color: '#d4a24c',
      hair_color: '#694425',
      headwear_style: 'none',
      accessory_style: 'staff',
    },
  },
  {
    profile_id: 'pilgrim_barnabas',
    display_name: 'Barnabas',
    region_label: 'Cyprus',
    player_level: 2,
    quiz_score: 540,
    daily_streak: 1,
    best_daily_streak: 2,
    books_completed: 0,
    badges_unlocked: 1,
    avatar: {
      avatar_preset: 'deliverer',
      skin_tone: '#b67d54',
      robe_color: '#e5dac3',
      cloak_color: '#4c6641',
      hair_color: '#3d2817',
      headwear_style: 'headcloth',
      accessory_style: 'staff',
    },
  },
];

export function getFriendIds(db: CovenantDatabaseState): string[] {
  return Array.isArray(db.friend_ids) ? db.friend_ids : DEFAULT_FRIEND_IDS;
}

export function toggleFriend(
  db: CovenantDatabaseState,
  friendId: string
): CovenantDatabaseState {
  const current = new Set(getFriendIds(db));
  if (current.has(friendId)) {
    current.delete(friendId);
  } else {
    current.add(friendId);
  }
  const nextState: CovenantDatabaseState = {
    ...db,
    friend_ids: Array.from(current),
  };
  saveDatabaseState(nextState);
  return nextState;
}

export function getCurrentPlayerEntry(
  db: CovenantDatabaseState
): LeaderboardEntryRow {
  const quizScore = Object.values(db.book_progress).reduce(
    (sum, b) => sum + (b.best_score || 0),
    0
  );
  const totalScore = Math.max(quizScore, db.profile.total_score || 0);
  const booksCompleted = Object.values(db.book_progress).filter(
    (b) => b.is_completed
  ).length;
  const badgesUnlocked = Object.keys(db.player_achievements || {}).length;
  const dailyStreak = Math.max(
    db.profile.daily_streak_day || 0,
    db.profile.best_daily_streak || 0
  );

  return {
    profile_id: db.profile.id,
    display_name: db.profile.display_name || 'Pilgrim',
    region_label: 'You',
    avatar: db.profile.avatar,
    player_level: db.profile.player_level || 1,
    quiz_score: totalScore,
    daily_streak: db.profile.daily_streak_day || 0,
    best_daily_streak: dailyStreak,
    books_completed: booksCompleted,
    badges_unlocked: badgesUnlocked,
    is_current_player: true,
    is_friend: true,
  };
}

export function getRankedLeaderboard(
  db: CovenantDatabaseState,
  scope: LeaderboardScope,
  metric: LeaderboardMetric
): RankedLeaderboardEntry[] {
  const friendSet = new Set(getFriendIds(db));
  const playerEntry = getCurrentPlayerEntry(db);

  const others: LeaderboardEntryRow[] = MOCK_GLOBAL_LEADERBOARD.map((entry) => ({
    ...entry,
    is_current_player: false,
    is_friend: friendSet.has(entry.profile_id),
  }));

  const pool =
    scope === 'friends'
      ? [playerEntry, ...others.filter((e) => e.is_friend)]
      : [playerEntry, ...others];

  const sorted = [...pool].sort((a, b) => {
    if (metric === 'streak') {
      if (b.best_daily_streak !== a.best_daily_streak) {
        return b.best_daily_streak - a.best_daily_streak;
      }
      return b.quiz_score - a.quiz_score;
    }
    if (b.quiz_score !== a.quiz_score) {
      return b.quiz_score - a.quiz_score;
    }
    return b.best_daily_streak - a.best_daily_streak;
  });

  return sorted.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}
