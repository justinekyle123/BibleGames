'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Check,
  Coins,
  Compass,
  Crown,
  Flame,
  Lock,
  ScrollText,
  Shield,
  Sparkles,
  Star,
  Sunrise,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  getAchievementProgress,
} from '@/features/achievements/achievements';
import {
  AchievementCategory,
  AchievementIconKey,
  CovenantDatabaseState,
} from '@/features/persistence/schema';

interface AchievementsModalProps {
  db: CovenantDatabaseState;
  onClose: () => void;
}

const ICON_MAP: Record<AchievementIconKey, typeof Award> = {
  award: Award,
  book: BookOpen,
  flame: Flame,
  sunrise: Sunrise,
  star: Star,
  scroll: ScrollText,
  crown: Crown,
  sparkles: Sparkles,
  shield: Shield,
  compass: Compass,
};

const TABS: { id: 'all' | AchievementCategory; label: string }[] = [
  { id: 'all', label: 'All Badges' },
  { id: 'books', label: 'Books' },
  { id: 'streaks', label: 'Daily Streaks' },
  { id: 'mastery', label: 'Mastery' },
];

export function AchievementsModal({ db, onClose }: AchievementsModalProps) {
  const [activeTab, setActiveTab] = useState<'all' | AchievementCategory>('all');
  const unlockedMap = db.player_achievements || {};
  const unlockedCount = ACHIEVEMENTS.filter((a) => Boolean(unlockedMap[a.id])).length;
  const bestDailyStreak = Math.max(
    db.profile.best_daily_streak || 0,
    db.profile.daily_streak_day || 0
  );

  const visible = ACHIEVEMENTS.filter(
    (a) => activeTab === 'all' || a.category === activeTab
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#120d09]/78 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievements-title"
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
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="achievements-title"
                className="font-display text-xl font-bold text-[#22170f]"
              >
                Badges & Achievements
              </h2>
              <p className="text-xs text-[#694f2d] tabular-nums">
                {unlockedCount} of {ACHIEVEMENTS.length} unlocked · Best Daily Streak:{' '}
                {bestDailyStreak} {bestDailyStreak === 1 ? 'Day' : 'Days'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close badges and achievements"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#b99357]/45 text-[#5c4324] transition-colors hover:bg-[#eadcc0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#b99357]/30 px-5 py-3 md:px-6">
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md border px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f]'
                    : 'border-[#c6b08c]/70 bg-[#efe4cc] text-[#5c4324] hover:border-[#a87c39]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Badge Grid */}
        <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2 md:px-6">
          {visible.map((ach) => {
            const unlockedRow = unlockedMap[ach.id];
            const isUnlocked = Boolean(unlockedRow);
            const progress = getAchievementProgress(ach, db);
            const Icon = ICON_MAP[ach.icon_key] ?? Award;

            return (
              <div
                key={ach.id}
                className={`flex gap-3 rounded-lg border p-3.5 transition-colors ${
                  isUnlocked
                    ? 'border-[#b98a38] bg-[#fff6df] shadow-sm'
                    : 'border-[#cbb48c]/65 bg-[#efe4cc]/70 text-[#4a3925]'
                }`}
              >
                {/* Circular Badge Medallion */}
                <div
                  className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 ${
                    isUnlocked
                      ? 'border-[#d4a24c] text-[#fff8e6] shadow'
                      : 'border-[#9e8969]/60 bg-[#dfd3ba] text-[#7c694f]'
                  }`}
                  style={isUnlocked ? { backgroundColor: ach.accent_hex } : undefined}
                >
                  <Icon className="h-5 w-5" />
                  {isUnlocked ? (
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#f7f0e0] bg-[#4a7540] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#f7f0e0] bg-[#6e5c44] text-[#f5ead4]">
                      <Lock className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#22170f]">
                      {ach.title}
                    </h3>
                    <span
                      className={`shrink-0 font-display text-[10px] font-bold uppercase tracking-wider ${
                        isUnlocked ? 'text-[#3c6932]' : 'text-[#7c674a]'
                      }`}
                    >
                      {isUnlocked ? 'Unlocked' : `${progress.current}/${progress.target}`}
                    </span>
                  </div>

                  <p className="mt-0.5 text-[11px] leading-snug text-[#5a442a]">
                    {ach.description}
                  </p>

                  {/* Progress bar for locked badges */}
                  {!isUnlocked && (
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#d8c8a9]">
                      <div
                        className="h-full origin-left bg-[#c28d34] transition-transform duration-300"
                        style={{ transform: `scaleX(${progress.ratio})` }}
                      />
                    </div>
                  )}

                  {/* Reward strip */}
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-semibold text-[#7a521f] tabular-nums">
                    <span className="flex items-center gap-1">
                      <Coins className="h-3 w-3 text-[#b88228]" />
                      +{ach.reward_coins}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>+{ach.reward_xp} XP</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#b99357]/40 px-5 py-3.5 md:px-6">
          <span className="text-[11px] text-[#694f2d]">
            Badge coin and XP bonuses are awarded automatically upon unlock.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-md border border-[#8c6125] bg-[#d4a24c] px-5 py-1.5 font-display text-xs font-semibold tracking-wider text-[#1a140f] transition-colors hover:bg-[#e1b561]"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
