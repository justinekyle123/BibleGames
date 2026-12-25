'use client';

import Image, { StaticImageData } from 'next/image';
import { motion } from 'motion/react';
import { ArrowLeft, Lock, Play, Star } from 'lucide-react';
import { GameModeRow, HydratedLevel } from '@/features/persistence/schema';

import storyArt from '@/src/assets/images/mode_story_chronicles_1798183594227.jpg';
import wisdomArt from '@/src/assets/images/mode_trial_wisdom_1798183595357.jpg';
import endlessArt from '@/src/assets/images/mode_endless_pilgrimage_1798183593681.jpg';

const MODE_ART: Record<GameModeRow['art_key'], StaticImageData> = {
  story_chronicles: storyArt,
  trial_of_wisdom: wisdomArt,
  endless_pilgrimage: endlessArt,
};

interface ModeSelectScreenProps {
  modes: GameModeRow[];
  selectedModeId: string;
  levels: HydratedLevel[];
  onSelectMode: (modeId: string) => void;
  onLaunchLevel: (level: HydratedLevel) => void;
  onBack: () => void;
}

export function ModeSelectScreen({
  modes,
  selectedModeId,
  levels,
  onSelectMode,
  onLaunchLevel,
  onBack,
}: ModeSelectScreenProps) {
  const modeLevels = levels.filter((l) => l.mode_id === selectedModeId);
  const activeMode = modes.find((m) => m.id === selectedModeId) ?? modes[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-20 flex flex-col overflow-y-auto bg-[#17120d]/92 px-6 py-6 text-[#f5ecd9] parchment-scroll md:px-10 md:py-8"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#d4a24c]/25 pb-4">
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[40px] items-center gap-2 whitespace-nowrap font-display text-sm text-[#e8d9bc] transition-colors hover:text-[#d4a24c]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Title</span>
          </button>

          <h1 className="font-display text-xl font-semibold tracking-wide text-[#f7f0e0] md:text-2xl">
            Choose Your Path
          </h1>

          <div className="w-24 text-right text-xs text-[#cbb894] tabular-nums">
            {levels.filter((l) => l.progress.is_completed).length}/{levels.length} Done
          </div>
        </div>

        {/* 3 Game Mode Cards with Generated Key Art */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {modes.map((mode) => {
            const isSelected = mode.id === selectedModeId;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onSelectMode(mode.id)}
                className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#d4a24c] ${
                  isSelected
                    ? 'border-[#d4a24c] bg-[#241b13]'
                    : 'border-[#8c6632]/35 bg-[#1b140f] hover:border-[#d4a24c]/60'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#2b2016]">
                  <Image
                    src={MODE_ART[mode.art_key]}
                    alt={mode.title}
                    fill
                    referrerPolicy="no-referrer"
                    className={`object-cover transition-transform duration-300 ${
                      mode.art_key === 'story_chronicles'
                        ? 'scale-[1.18] group-hover:scale-[1.22]'
                        : 'group-hover:scale-[1.04]'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17120d]/90 via-[#17120d]/25 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="text-xs text-[#e5be73]">
                      {mode.difficulty_label} · {mode.subtitle.split('·')[0].trim()}
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#f9f1df]">
                      {mode.title}
                    </h2>
                  </div>
                </div>
                <div className="p-4 text-sm leading-relaxed text-[#dfd0b3]">
                  {mode.description}
                </div>
              </button>
            );
          })}
        </div>

        {/* Schema-driven Levels List for Selected Mode */}
        <section className="flex flex-col gap-4 pb-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#d4a24c]/20 pb-2">
            <h3 className="font-display text-lg font-semibold text-[#f2dfb7]">
              {activeMode.title} Levels
            </h3>
            <span className="text-xs text-[#cbb894]">
              {activeMode.subtitle}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {modeLevels.map((lvl) => {
              const unlocked = lvl.progress.is_unlocked;
              return (
                <div
                  key={lvl.id}
                  className={`flex flex-col justify-between gap-4 rounded-lg border p-5 ${
                    unlocked
                      ? 'border-[#8c6632]/45 bg-[#221912]'
                      : 'border-[#5c4830]/30 bg-[#19130e]/75 opacity-75'
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#d4a24c]">
                      <span>
                        Chapter {lvl.chapter.chapter_number} · {lvl.scripture_ref} · {lvl.hero.name}
                      </span>
                      {lvl.progress.is_completed && (
                        <span className="flex items-center gap-0.5" aria-label={`${lvl.progress.stars} stars`}>
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= lvl.progress.stars
                                  ? 'fill-[#d4a24c] text-[#d4a24c]'
                                  : 'text-[#6c5840]'
                              }`}
                            />
                          ))}
                        </span>
                      )}
                    </div>
                    <h4 className="font-display text-lg font-semibold text-[#f7f0e0]">
                      {lvl.title}
                    </h4>
                    <p className="text-sm text-[#d9c8a8]">{lvl.subtitle}</p>
                    <p className="mt-1 font-body text-xs italic leading-relaxed text-[#bba887]">
                      “{lvl.scripture_verse}”
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#8c6632]/25 pt-3">
                    <div className="text-xs text-[#cbb894] tabular-nums">
                      {lvl.progress.best_score > 0
                        ? `Best ${lvl.progress.best_score.toLocaleString()}`
                        : `Par ${lvl.par_time_sec}s`}
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onLaunchLevel(lvl)}
                        className="flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-md border border-[#e3b963] bg-[#d4a24c] px-4 py-1.5 font-display text-xs font-semibold text-[#1a140f] transition-colors hover:bg-[#e3b863]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{lvl.progress.is_completed ? 'Play Again' : 'Start Level'}</span>
                      </button>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs text-[#9c896a]">
                        <Lock className="h-3.5 w-3.5" />
                        <span>Complete previous level</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
