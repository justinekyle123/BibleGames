'use client';

import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Coins,
  Compass,
  Crown,
  Flame,
  ScrollText,
  Shield,
  Sparkles,
  Star,
  Sunrise,
  X,
} from 'lucide-react';
import { AchievementIconKey, AchievementRow } from '@/features/persistence/schema';

interface AchievementToastProps {
  achievement: AchievementRow | null;
  onOpenAchievements: () => void;
  onDismiss: () => void;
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

export function AchievementToast({
  achievement,
  onOpenAchievements,
  onDismiss,
}: AchievementToastProps) {
  const Icon = achievement ? ICON_MAP[achievement.icon_key] ?? Award : Award;

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          key={achievement.id}
          initial={{ opacity: 0, y: -24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -18, scale: 0.96 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"
        >
          <div className="flex items-center gap-3 rounded-lg border-2 border-[#e3b963] bg-[#211810] p-3 text-[#f7eed9] shadow-2xl">
            <button
              type="button"
              onClick={onOpenAchievements}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#f2cb73] text-[#fff8e6]"
                style={{ backgroundColor: achievement.accent_hex }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[10px] font-bold tracking-[0.16em] text-[#f0c76e] uppercase">
                  Badge Unlocked
                </div>
                <div className="truncate font-display text-sm font-bold text-[#fff5df]">
                  {achievement.title}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#dfd0b3] tabular-nums">
                  <span className="flex items-center gap-1">
                    <Coins className="h-3 w-3 text-[#e0ac48]" />
                    +{achievement.reward_coins}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>+{achievement.reward_xp} XP</span>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss badge notification"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-[#cbb692] transition-colors hover:bg-[#33261a] hover:text-[#f5ecd9]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
