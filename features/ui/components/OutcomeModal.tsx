'use client';

import { motion } from 'motion/react';
import { Award, Compass, Play, RotateCcw, Star } from 'lucide-react';
import { HydratedLevel, RelicRow } from '@/features/persistence/schema';

interface OutcomeModalProps {
  outcome: 'victory' | 'gameover';
  level: HydratedLevel;
  score: number;
  elapsedSec: number;
  distanceMeters: number;
  stars: number;
  newRelic: RelicRow | null;
  unlockedNextTitle: string | null;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRetry: () => void;
  onModes: () => void;
}

export function OutcomeModal({
  outcome,
  level,
  score,
  elapsedSec,
  distanceMeters,
  stars,
  newRelic,
  unlockedNextTitle,
  hasNextLevel,
  onNextLevel,
  onRetry,
  onModes,
}: OutcomeModalProps) {
  const won = outcome === 'victory';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#120d09]/78 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="parchment-scroll max-h-full w-full max-w-md overflow-y-auto rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0] p-6 text-center text-[#241911] shadow-2xl md:p-7"
      >
        <p className="font-display text-xs font-semibold tracking-widest text-[#7d5522]">
          {won ? 'Chapter Fulfilled' : 'Journey Interrupted'}
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#22170f]">
          {won ? level.title : 'Try Again'}
        </h2>

        {won && (
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-6 w-6 ${
                  s <= stars ? 'fill-[#d4a24c] text-[#9b6e24]' : 'text-[#c9b796]'
                }`}
              />
            ))}
          </div>
        )}

        <div className="my-5 grid grid-cols-3 gap-2 border-y border-[#b99357]/40 py-3.5 text-center">
          <div>
            <div className="text-[11px] text-[#6f5530]">Score</div>
            <div className="font-display text-lg font-semibold text-[#22170f] tabular-nums">
              {score.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#6f5530]">Time</div>
            <div className="font-display text-lg font-semibold text-[#22170f] tabular-nums">
              {Math.floor(elapsedSec)}s
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#6f5530]">Distance</div>
            <div className="font-display text-lg font-semibold text-[#22170f] tabular-nums">
              {Math.floor(distanceMeters)}m
            </div>
          </div>
        </div>

        {newRelic && (
          <div className="mb-4 flex items-center gap-3 rounded-md border border-[#b99357]/55 bg-[#efe3c8] p-3 text-left">
            <Award className="h-6 w-6 shrink-0 text-[#a07024]" />
            <div>
              <div className="font-display text-xs font-semibold text-[#7a521f]">
                Relic Recovered · {newRelic.name}
              </div>
              <div className="text-xs text-[#4a3723]">{newRelic.scripture_ref}</div>
            </div>
          </div>
        )}

        {unlockedNextTitle && (
          <p className="mb-4 text-xs text-[#4a6638]">
            Unlocked next level: <strong>{unlockedNextTitle}</strong>
          </p>
        )}

        <p className="mb-5 font-body text-xs italic leading-relaxed text-[#5c4324]">
          “{level.scripture_verse}”
        </p>

        <div className="flex flex-col gap-2.5">
          {won && hasNextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#8c6125] bg-[#d4a24c] px-4 py-2 font-display text-sm font-semibold text-[#1a140f] transition-colors hover:bg-[#e1b561]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Next Level</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRetry}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#b99357]/60 bg-[#ece0c6] px-4 py-2 font-display text-sm font-medium text-[#241911] transition-colors hover:bg-[#e1cfa8]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{won ? 'Play Again' : 'Retry Level'}</span>
          </button>
          <button
            type="button"
            onClick={onModes}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#b99357]/40 bg-transparent px-4 py-2 font-display text-sm font-medium text-[#5c4324] transition-colors hover:bg-[#ece0c6]"
          >
            <Compass className="h-4 w-4" />
            <span>Game Modes</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
