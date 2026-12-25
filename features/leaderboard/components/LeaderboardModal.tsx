'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Crown,
  Flame,
  Globe,
  Medal,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CharacterAvatar } from '@/features/characters/components/CharacterAvatar';
import {
  getRankedLeaderboard,
} from '@/features/leaderboard/mockLeaderboard';
import {
  CovenantDatabaseState,
  LeaderboardMetric,
  LeaderboardScope,
  RankedLeaderboardEntry,
} from '@/features/persistence/schema';

interface LeaderboardModalProps {
  db: CovenantDatabaseState;
  onToggleFriend: (friendId: string) => void;
  onClose: () => void;
}

function getRankStyle(rank: number): {
  ring: string;
  badgeBg: string;
  badgeText: string;
} {
  if (rank === 1) {
    return {
      ring: 'border-[#d4a24c]',
      badgeBg: 'bg-[#d4a24c]',
      badgeText: 'text-[#1a140f]',
    };
  }
  if (rank === 2) {
    return {
      ring: 'border-[#a7a49c]',
      badgeBg: 'bg-[#b5b2aa]',
      badgeText: 'text-[#1f1c18]',
    };
  }
  if (rank === 3) {
    return {
      ring: 'border-[#b07443]',
      badgeBg: 'bg-[#b87b4a]',
      badgeText: 'text-[#fff7ea]',
    };
  }
  return {
    ring: 'border-[#cbb48c]',
    badgeBg: 'bg-[#e6d7b9]',
    badgeText: 'text-[#5b4322]',
  };
}

function formatMetricValue(entry: RankedLeaderboardEntry, metric: LeaderboardMetric): string {
  if (metric === 'streak') {
    const days = entry.best_daily_streak;
    return `${days} ${days === 1 ? 'Day' : 'Days'}`;
  }
  return entry.quiz_score.toLocaleString();
}

export function LeaderboardModal({
  db,
  onToggleFriend,
  onClose,
}: LeaderboardModalProps) {
  const [scope, setScope] = useState<LeaderboardScope>('global');
  const [metric, setMetric] = useState<LeaderboardMetric>('score');

  const ranked = useMemo(
    () => getRankedLeaderboard(db, scope, metric),
    [db, scope, metric]
  );

  const playerRow = ranked.find((r) => r.is_current_player) ?? null;
  const podium = ranked.length >= 3 ? [ranked[1], ranked[0], ranked[2]] : [];
  const listEntries = ranked.length >= 3 ? ranked.slice(3) : ranked;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#120d09]/78 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="flex max-h-[min(88vh,100%)] w-full max-w-3xl flex-col rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0] text-[#241911] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#b99357]/40 p-5 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#a87c39]/70 bg-[#ebd9b1] text-[#84561b]">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="leaderboard-title"
                className="font-display text-xl font-bold text-[#22170f]"
              >
                Pilgrim Leaderboard
              </h2>
              <p className="text-xs text-[#694f2d]">
                Compare Bible quiz scores and daily streak milestones with pilgrims and friends.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close leaderboard"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#b99357]/45 text-[#5c4324] transition-colors hover:bg-[#eadcc0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scope & Metric Switchers */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#b99357]/30 px-5 py-3 md:px-6">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setScope('global')}
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                scope === 'global'
                  ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f]'
                  : 'border-[#c6b08c]/70 bg-[#efe4cc] text-[#5c4324] hover:border-[#a87c39]'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Global</span>
            </button>
            <button
              type="button"
              onClick={() => setScope('friends')}
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                scope === 'friends'
                  ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f]'
                  : 'border-[#c6b08c]/70 bg-[#efe4cc] text-[#5c4324] hover:border-[#a87c39]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Friends</span>
            </button>
          </div>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setMetric('score')}
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                metric === 'score'
                  ? 'border-[#261b12] bg-[#261b12] text-[#f5ecd9]'
                  : 'border-[#c6b08c]/70 bg-[#efe4cc] text-[#5c4324] hover:border-[#a87c39]'
              }`}
            >
              <Trophy className="h-3.5 w-3.5 text-[#d4a24c]" />
              <span>Quiz Scores</span>
            </button>
            <button
              type="button"
              onClick={() => setMetric('streak')}
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                metric === 'streak'
                  ? 'border-[#261b12] bg-[#261b12] text-[#f5ecd9]'
                  : 'border-[#c6b08c]/70 bg-[#efe4cc] text-[#5c4324] hover:border-[#a87c39]'
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-[#d9743f]" />
              <span>Daily Streaks</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content: Top 3 Podium + Rankings List */}
        <div className="flex-1 overflow-y-auto p-5 md:px-6">
          {podium.length === 3 && (
            <div className="mb-5 grid grid-cols-3 items-end gap-2.5 sm:gap-3.5">
              {podium.map((entry) => {
                const st = getRankStyle(entry.rank);
                const isFirst = entry.rank === 1;
                return (
                  <div
                    key={entry.profile_id}
                    className={`flex flex-col items-center rounded-lg border-2 p-3 text-center ${
                      entry.is_current_player
                        ? 'border-[#5a844f] bg-[#e5f0df]'
                        : isFirst
                          ? 'border-[#d4a24c] bg-[#fff5d8] pb-4 pt-4 shadow-md'
                          : 'border-[#cbb48c]/75 bg-[#efe4cc]'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-1 font-display text-[11px] font-bold text-[#7a521f]">
                      {isFirst ? (
                        <Crown className="h-4 w-4 text-[#c28a24]" />
                      ) : (
                        <Medal className="h-3.5 w-3.5 text-[#8a7152]" />
                      )}
                      <span>#{entry.rank}</span>
                    </div>

                    <div
                      className={`overflow-hidden rounded-full border-2 ${st.ring} shadow`}
                    >
                      <CharacterAvatar
                        avatar={entry.avatar}
                        variant="portrait"
                        size={isFirst ? 54 : 44}
                      />
                    </div>

                    <div className="mt-2 w-full truncate font-display text-xs font-bold text-[#22170f] sm:text-sm">
                      {entry.display_name}
                      {entry.is_current_player ? ' (You)' : ''}
                    </div>
                    <div className="text-[10px] text-[#6d5330]">
                      Lv.{entry.player_level} · {entry.region_label}
                    </div>

                    <div className="mt-1.5 flex items-center gap-1 font-display text-sm font-bold text-[#7a5017] tabular-nums">
                      {metric === 'streak' && (
                        <Flame className="h-3.5 w-3.5 text-[#c7642e]" />
                      )}
                      <span>{formatMetricValue(entry, metric)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ranked List Rows */}
          <div className="space-y-2">
            {listEntries.map((entry) => {
              const st = getRankStyle(entry.rank);
              return (
                <div
                  key={entry.profile_id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 transition-colors ${
                    entry.is_current_player
                      ? 'border-[#5a844f] bg-[#e5f0df]'
                      : 'border-[#cbb48c]/65 bg-[#efe4cc]/75'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold tabular-nums ${st.badgeBg} ${st.badgeText}`}
                    >
                      {entry.rank}
                    </span>
                    <div className={`overflow-hidden rounded-full border ${st.ring}`}>
                      <CharacterAvatar
                        avatar={entry.avatar}
                        variant="portrait"
                        size={36}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-display text-sm font-bold text-[#22170f]">
                          {entry.display_name}
                        </span>
                        {entry.is_current_player && (
                          <span className="font-display text-[10px] font-bold text-[#3a6330]">
                            (You)
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#6a5130] tabular-nums">
                        <span>Lv.{entry.player_level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-0.5">
                          <BookOpen className="h-3 w-3" />
                          {entry.books_completed} {entry.books_completed === 1 ? 'Book' : 'Books'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-0.5">
                          <Award className="h-3 w-3" />
                          {entry.badges_unlocked} Badges
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1 font-display text-sm font-bold text-[#22170f] tabular-nums">
                        {metric === 'streak' && (
                          <Flame className="h-3.5 w-3.5 text-[#c7642e]" />
                        )}
                        <span>{formatMetricValue(entry, metric)}</span>
                      </div>
                      <div className="text-[10px] text-[#735935] tabular-nums">
                        {metric === 'streak'
                          ? `${entry.quiz_score.toLocaleString()} pts`
                          : `${entry.best_daily_streak}d best streak`}
                      </div>
                    </div>

                    {!entry.is_current_player && (
                      <button
                        type="button"
                        onClick={() => onToggleFriend(entry.profile_id)}
                        aria-label={
                          entry.is_friend
                            ? `Remove ${entry.display_name} from friends`
                            : `Add ${entry.display_name} as friend`
                        }
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          entry.is_friend
                            ? 'border-[#5a844f]/70 bg-[#dcebd5] text-[#2f5726] hover:bg-[#cfe3c6]'
                            : 'border-[#b99357]/60 bg-[#f7f0e0] text-[#7a521f] hover:border-[#8c6125] hover:bg-[#ebd9b1]'
                        }`}
                      >
                        {entry.is_friend ? (
                          <UserCheck className="h-4 w-4" />
                        ) : (
                          <UserPlus className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {scope === 'friends' && ranked.length <= 1 && (
            <div className="mt-4 rounded-lg border border-dashed border-[#b99357]/60 bg-[#efe4cc]/60 p-4 text-center text-xs text-[#5c4324]">
              No friends added yet. Switch to the <strong>Global</strong> tab and tap the add-friend icon next to any pilgrim to compare scores and streaks.
            </div>
          )}
        </div>

        {/* Sticky Your Standing Footer */}
        {playerRow && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#b99357]/45 bg-[#ebe0c6] px-5 py-3 md:px-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#261b12] font-display text-xs font-bold text-[#f4cf7a] tabular-nums">
                #{playerRow.rank}
              </span>
              <div>
                <div className="font-display text-xs font-bold text-[#22170f]">
                  Your {scope === 'friends' ? 'Friends' : 'Global'} Rank ·{' '}
                  {playerRow.display_name}
                </div>
                <div className="text-[10px] text-[#694f2d] tabular-nums">
                  {playerRow.quiz_score.toLocaleString()} pts ·{' '}
                  {playerRow.best_daily_streak}-day best streak · Sample peers alongside live progress
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-md border border-[#8c6125] bg-[#d4a24c] px-4 py-1.5 font-display text-xs font-semibold tracking-wider text-[#1a140f] transition-colors hover:bg-[#e1b561]"
            >
              Done
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
