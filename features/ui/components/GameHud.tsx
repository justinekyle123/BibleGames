'use client';

import { BookOpen, Flame, Heart, Pause, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '@/features/game/types';
import { HydratedLevel } from '@/features/persistence/schema';

interface GameHudProps {
  level: HydratedLevel;
  hud: HudSnapshot;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onInteract: () => void;
}

export function GameHud({
  level,
  hud,
  muted,
  onPause,
  onToggleMute,
  onInteract,
}: GameHudProps) {
  const isEndless = level.objective_type === 'endless_pilgrimage';

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 md:p-5">
      {/* Top perimeter cluster (NO backdrop-filter over WebGL!) */}
      <div className="flex items-start justify-between gap-4">
        {/* Left: Health lamps + Objective */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-md border border-[#d4a24c]/35 bg-[#1b140f]/86 px-3.5 py-2">
            <div className="flex items-center gap-1" aria-label={`Health ${hud.health} of ${hud.maxHealth}`}>
              {Array.from({ length: hud.maxHealth }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-4 w-4 ${
                    idx < hud.health
                      ? 'fill-[#c84b38] text-[#e37863]'
                      : 'text-[#5b4b38]'
                  }`}
                />
              ))}
            </div>
            <span aria-hidden="true" className="text-[#6e5638]">
              |
            </span>
            <span className="font-display text-xs tracking-wide text-[#f4e5c3] tabular-nums">
              {isEndless
                ? `${Math.floor(hud.distanceMeters)} m`
                : `${hud.objectiveCurrent} / ${hud.objectiveTarget} ${hud.objectiveLabel}`}
            </span>
          </div>

          {isEndless && (
            <div className="flex items-center gap-2 rounded-md border border-[#d4a24c]/30 bg-[#1b140f]/82 px-3 py-1.5">
              <Flame className="h-3.5 w-3.5 text-[#e5ae49]" />
              <div className="h-2 w-28 overflow-hidden rounded-full bg-[#3a2d21]">
                <div
                  className="h-full bg-[#d4a24c] transition-transform duration-150 origin-left"
                  style={{ transform: `scaleX(${Math.max(0, Math.min(1, hud.oilRatio))})` }}
                />
              </div>
              <span className="text-[11px] text-[#e2cda3] tabular-nums">Lamp</span>
            </div>
          )}
        </div>

        {/* Center Boss Bar (only during Goliath encounter) */}
        {hud.bossHp !== null && hud.bossMaxHp !== null && (
          <div className="hidden min-w-[240px] flex-col items-center gap-1 rounded-md border border-[#a63a2e]/60 bg-[#1b140f]/88 px-4 py-2 sm:flex">
            <div className="flex w-full justify-between text-xs font-display text-[#f2d7b4]">
              <span>Champion of Gath</span>
              <span className="tabular-nums">
                {hud.bossHp}/{hud.bossMaxHp}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#3d251e]">
              <div
                className="h-full origin-left bg-[#c24535] transition-transform duration-150"
                style={{ transform: `scaleX(${hud.bossHp / hud.bossMaxHp})` }}
              />
            </div>
          </div>
        )}

        {/* Right: Score, timer, audio & pause */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-3 rounded-md border border-[#d4a24c]/35 bg-[#1b140f]/86 px-3.5 py-2 text-xs md:flex">
            <span className="font-display text-[#f2dfb7]">{level.title}</span>
            <span aria-hidden="true" className="text-[#6e5638]">·</span>
            <span className="font-display font-semibold text-[#e6bc66] tabular-nums">
              {hud.score.toLocaleString()}
            </span>
            {hud.combo > 1 && (
              <>
                <span aria-hidden="true" className="text-[#6e5638]">·</span>
                <span className="text-[#f0c76e] tabular-nums">{hud.combo}x</span>
              </>
            )}
            {hud.timeRemaining !== null && (
              <>
                <span aria-hidden="true" className="text-[#6e5638]">·</span>
                <span className="text-[#f5ecd9] tabular-nums">
                  {Math.ceil(hud.timeRemaining)}s
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-md border border-[#d4a24c]/35 bg-[#1b140f]/86 text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e6bc66]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-md border border-[#d4a24c]/35 bg-[#1b140f]/86 text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e6bc66]"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom contextual shrine prompt or brief parchment narration banner */}
      <div className="mb-20 flex flex-col items-center gap-2.5 md:mb-2">
        {hud.nearInteractLabel && (
          <button
            type="button"
            onClick={onInteract}
            className="pointer-events-auto flex min-h-[42px] items-center gap-2 rounded-md border border-[#e3b963] bg-[#d4a24c] px-4 py-2 font-display text-xs font-semibold text-[#1a140f] shadow-lg transition-colors hover:bg-[#e5ba66]"
          >
            <BookOpen className="h-4 w-4" />
            <span>{hud.nearInteractLabel} (E)</span>
          </button>
        )}

        {hud.bannerText && (
          <div className="max-w-xl rounded-md border border-[#b68941]/55 bg-[#f7f0e0]/94 px-5 py-3 text-center text-[#241911] shadow-lg">
            <p className="font-body text-sm leading-snug">{hud.bannerText}</p>
            {hud.bannerRef && (
              <p className="mt-1 font-display text-[11px] font-semibold tracking-wider text-[#7a5422]">
                {hud.bannerRef}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
