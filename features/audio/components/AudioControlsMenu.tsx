'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Landmark,
  Music,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AmbientTheme } from '@/features/persistence/schema';

interface AudioControlsMenuProps {
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  ambientTheme: AmbientTheme;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onChangeTheme: (theme: AmbientTheme) => void;
}

export function AudioControlsMenu({
  muted,
  musicEnabled,
  sfxEnabled,
  ambientTheme,
  onToggleMute,
  onToggleMusic,
  onToggleSfx,
  onChangeTheme,
}: AudioControlsMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="pointer-events-auto relative flex items-center gap-1.5">
      {/* Ambient Music Theme & Mixer Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Audio & ambient music settings"
        aria-expanded={open}
        title="Ambient music & sound controls"
        className={`flex h-10 items-center gap-1.5 rounded-md border px-2.5 font-display text-xs font-medium transition-colors ${
          open
            ? 'border-[#e3b963] bg-[#2a1f16] text-[#f4cf7a]'
            : 'border-[#d4a24c]/40 bg-[#1a140f]/86 text-[#f5ecd9] hover:border-[#d4a24c] hover:text-[#e8c373]'
        }`}
      >
        <Music className="h-4 w-4" />
        <span className="hidden lg:inline capitalize">
          {musicEnabled && !muted ? ambientTheme : 'Audio'}
        </span>
      </button>

      {/* Quick Master Mute Button */}
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute all audio' : 'Mute all audio'}
        title={muted ? 'Unmute (M)' : 'Mute (M)'}
        className="flex h-10 w-10 items-center justify-center rounded-md border border-[#d4a24c]/40 bg-[#1a140f]/86 text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373] focus-visible:outline-2 focus-visible:outline-[#d4a24c]"
      >
        {muted ? <VolumeX className="h-4 w-4 text-[#d67a6e]" /> : <Volume2 className="h-4 w-4" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-12 z-50 w-64 rounded-lg border border-[#b98a38]/80 bg-[#1d150f] p-3.5 text-[#f5ecd9] shadow-2xl"
          >
            <div className="mb-2.5 flex items-center justify-between border-b border-[#d4a24c]/25 pb-2">
              <span className="font-display text-xs font-semibold tracking-wider text-[#ebd08e] uppercase">
                Soundscape
              </span>
              <span className="text-[10px] text-[#cbb692]">Press M to mute</span>
            </div>

            {/* Ambient Theme Switcher: Temple vs Desert */}
            <div className="mb-3">
              <div className="mb-1.5 text-[11px] font-medium text-[#d8c49f]">
                Ambient Music Theme
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeTheme('temple')}
                  className={`flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 font-display text-xs font-semibold transition-colors ${
                    ambientTheme === 'temple'
                      ? 'border-[#e5ba62] bg-[#d4a24c] text-[#1a140f]'
                      : 'border-[#d4a24c]/30 bg-[#2a1f16] text-[#eadbc0] hover:border-[#d4a24c]/65'
                  }`}
                >
                  <Landmark className="h-3.5 w-3.5" />
                  <span>Temple</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('desert')}
                  className={`flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 font-display text-xs font-semibold transition-colors ${
                    ambientTheme === 'desert'
                      ? 'border-[#e5ba62] bg-[#d4a24c] text-[#1a140f]'
                      : 'border-[#d4a24c]/30 bg-[#2a1f16] text-[#eadbc0] hover:border-[#d4a24c]/65'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>Desert</span>
                </button>
              </div>
              <p className="mt-1.5 text-[10px] leading-snug text-[#bca884]">
                {ambientTheme === 'temple'
                  ? 'Sanctuary harp, warm drone & distant bronze bell.'
                  : 'Sinai Hijaz reed flute, oud fifths & dune wind.'}
              </p>
            </div>

            {/* Independent Music & SFX Toggle Switches */}
            <div className="space-y-2 border-t border-[#d4a24c]/25 pt-2.5">
              <button
                type="button"
                onClick={onToggleMusic}
                aria-pressed={musicEnabled}
                className="flex w-full items-center justify-between rounded-md border border-[#d4a24c]/25 bg-[#251b13] px-2.5 py-2 text-xs transition-colors hover:border-[#d4a24c]/55"
              >
                <span className="flex items-center gap-2 font-medium text-[#f2e5cb]">
                  <Music className="h-3.5 w-3.5 text-[#d4a24c]" />
                  Background Music
                </span>
                <span
                  className={`font-display text-[10px] font-bold tracking-wider uppercase ${
                    musicEnabled ? 'text-[#89c470]' : 'text-[#a38b72]'
                  }`}
                >
                  {musicEnabled ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleSfx}
                aria-pressed={sfxEnabled}
                className="flex w-full items-center justify-between rounded-md border border-[#d4a24c]/25 bg-[#251b13] px-2.5 py-2 text-xs transition-colors hover:border-[#d4a24c]/55"
              >
                <span className="flex items-center gap-2 font-medium text-[#f2e5cb]">
                  <Sparkles className="h-3.5 w-3.5 text-[#d4a24c]" />
                  Sound Effects
                </span>
                <span
                  className={`font-display text-[10px] font-bold tracking-wider uppercase ${
                    sfxEnabled ? 'text-[#89c470]' : 'text-[#a38b72]'
                  }`}
                >
                  {sfxEnabled ? 'On' : 'Off'}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
