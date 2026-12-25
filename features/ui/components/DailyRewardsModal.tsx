'use client';

import { motion } from 'motion/react';
import { Award, Check, Coins, Gift, Sparkles, X } from 'lucide-react';
import { DAILY_REWARDS } from '@/features/persistence/mockDatabase';
import { DailyRewardTier } from '@/features/persistence/schema';

interface DailyRewardsModalProps {
  canClaim: boolean;
  activeDay: number;
  currentStreakDay: number;
  coins: number;
  lastClaimedReward: DailyRewardTier | null;
  justLeveledUp: boolean;
  playerLevel: number;
  onClaim: () => void;
  onOpenAchievements?: () => void;
  onClose: () => void;
}

export function DailyRewardsModal({
  canClaim,
  activeDay,
  currentStreakDay,
  coins,
  lastClaimedReward,
  justLeveledUp,
  playerLevel,
  onClaim,
  onOpenAchievements,
  onClose,
}: DailyRewardsModalProps) {
  const claimedCount = canClaim ? activeDay - 1 : currentStreakDay;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#120d09]/76 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-rewards-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="parchment-scroll max-h-full w-full max-w-2xl overflow-y-auto rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0] p-5 text-[#241911] shadow-2xl md:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#b99357]/40 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#a87c39]/70 bg-[#ebd9b1] text-[#84561b]">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="daily-rewards-title"
                className="font-display text-xl font-bold text-[#22170f]"
              >
                Daily Pilgrim Rewards
              </h2>
              <p className="text-xs text-[#694f2d]">
                Return each day to collect coins for hints and steady bonus XP.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily rewards"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#b99357]/45 text-[#5c4324] transition-colors hover:bg-[#eadcc0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5f4627]">
          <span className="font-display font-semibold tabular-nums">
            Day {activeDay} of 7
          </span>
          <span className="flex items-center gap-1.5 font-display font-semibold text-[#7d5522] tabular-nums">
            <Coins className="h-4 w-4 text-[#b88228]" />
            {coins.toLocaleString()} Coins
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {DAILY_REWARDS.map((tier) => {
            const isClaimed =
              tier.day <= claimedCount && !(canClaim && tier.day === activeDay);
            const isToday = tier.day === activeDay;
            const isGrand = tier.day === 7;

            let cardStyle = 'border-[#cbb48c]/65 bg-[#efe4cc]/70 text-[#5c462a]';
            if (isClaimed) {
              cardStyle = 'border-[#5a844f]/60 bg-[#e2eddc] text-[#284720]';
            } else if (isToday && canClaim) {
              cardStyle =
                'border-2 border-[#c28a2e] bg-[#fff4d6] text-[#241911] shadow-md';
            }

            return (
              <div
                key={tier.day}
                className={`relative flex flex-col justify-between rounded-md border p-3 ${cardStyle} ${
                  isGrand ? 'col-span-2 sm:col-span-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[11px] font-bold tracking-wider">
                    DAY {tier.day}
                  </span>
                  {isClaimed ? (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4a7540] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : isToday && canClaim ? (
                    <span className="font-display text-[10px] font-semibold uppercase tracking-wider text-[#9c6918]">
                      Today
                    </span>
                  ) : null}
                </div>

                <div className="my-2">
                  <div className="flex items-center gap-1.5 font-display text-lg font-bold text-[#22170f] tabular-nums">
                    <Coins className="h-4 w-4 text-[#b88228]" />
                    <span>+{tier.coins}</span>
                  </div>
                  <div className="text-[11px] font-medium text-[#6f5530] tabular-nums">
                    +{tier.xp} XP · {tier.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {lastClaimedReward && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-md border border-[#5a844f]/50 bg-[#e2eddc] px-4 py-2.5 text-center text-xs font-medium text-[#23411c]">
            <Sparkles className="h-4 w-4 shrink-0 text-[#3e6b34]" />
            <span>
              Claimed Day {lastClaimedReward.day}:{' '}
              <strong className="tabular-nums">+{lastClaimedReward.coins} Coins</strong> and{' '}
              <strong className="tabular-nums">+{lastClaimedReward.xp} XP</strong>!
              {justLeveledUp ? ` Level Up to Lv.${playerLevel}!` : ''}
            </span>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#b99357]/40 pt-4">
          {onOpenAchievements ? (
            <button
              type="button"
              onClick={onOpenAchievements}
              className="flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#b99357]/55 bg-[#efe4cc] px-3.5 py-2 font-display text-xs font-semibold text-[#5a3f1e] transition-colors hover:bg-[#e5d4ae]"
            >
              <Award className="h-4 w-4 text-[#a87523]" />
              <span>Streak Badges</span>
            </button>
          ) : (
            <span />
          )}
          <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-md border border-[#b99357]/55 bg-[#ece0c6] px-4 py-2 font-display text-xs font-semibold text-[#3a2a1b] transition-colors hover:bg-[#e1d0ab]"
          >
            Close
          </button>
          <button
            type="button"
            disabled={!canClaim}
            onClick={onClaim}
            className={`flex min-h-[42px] items-center gap-2 rounded-md border px-5 py-2 font-display text-xs font-semibold tracking-wider transition-colors ${
              canClaim
                ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f] hover:bg-[#e1b561]'
                : 'cursor-not-allowed border-[#cbb48c] bg-[#dfd3ba] text-[#7a684e]'
            }`}
          >
            <Gift className="h-4 w-4" />
            <span>
              {canClaim
                ? `Claim Day ${activeDay} Reward`
                : 'Claimed Today — Come Back Tomorrow'}
            </span>
          </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
