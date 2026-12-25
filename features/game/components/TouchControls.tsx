'use client';

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Sparkles } from 'lucide-react';
import { VirtualInput } from '../types';

interface TouchControlsProps {
  visible: boolean;
  actionLabel: string;
  nearInteractLabel: string | null;
  onInput: (patch: Partial<VirtualInput>) => void;
}

export function TouchControls({
  visible,
  actionLabel,
  nearInteractLabel,
  onInput,
}: TouchControlsProps) {
  if (!visible) return null;

  const btnBase =
    'flex select-none items-center justify-center rounded-full border border-[#d4a24c]/45 bg-[#1c1510]/80 text-[#f5ecd9] active:scale-95 active:bg-[#d4a24c] active:text-[#1c1510] touch-none transition-transform';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between p-4 pb-6 md:hidden">
      {/* Virtual Thumb D-Pad */}
      <div className="pointer-events-auto grid grid-cols-3 grid-rows-3 gap-1.5">
        <div />
        <button
          type="button"
          aria-label="Move up"
          className={`${btnBase} h-12 w-12`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            onInput({ up: true });
          }}
          onPointerUp={() => onInput({ up: false })}
          onPointerCancel={() => onInput({ up: false })}
        >
          <ArrowUp className="h-5 w-5" />
        </button>
        <div />
        <button
          type="button"
          aria-label="Move left"
          className={`${btnBase} h-12 w-12`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            onInput({ left: true });
          }}
          onPointerUp={() => onInput({ left: false })}
          onPointerCancel={() => onInput({ left: false })}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div />
        <button
          type="button"
          aria-label="Move right"
          className={`${btnBase} h-12 w-12`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            onInput({ right: true });
          }}
          onPointerUp={() => onInput({ right: false })}
          onPointerCancel={() => onInput({ right: false })}
        >
          <ArrowRight className="h-5 w-5" />
        </button>
        <div />
        <button
          type="button"
          aria-label="Move down"
          className={`${btnBase} h-12 w-12`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            onInput({ down: true });
          }}
          onPointerUp={() => onInput({ down: false })}
          onPointerCancel={() => onInput({ down: false })}
        >
          <ArrowDown className="h-5 w-5" />
        </button>
        <div />
      </div>

      {/* Action Buttons */}
      <div className="pointer-events-auto flex items-end gap-3">
        {nearInteractLabel && (
          <button
            type="button"
            aria-label={nearInteractLabel}
            className="flex h-14 items-center gap-1.5 rounded-full border border-[#e3b963] bg-[#d4a24c] px-4 font-display text-xs font-semibold text-[#1a140f] shadow-lg touch-none active:scale-95"
            onPointerDown={() => onInput({ interactPressed: true })}
          >
            <BookOpen className="h-4 w-4" />
            <span>Read</span>
          </button>
        )}
        <button
          type="button"
          aria-label={actionLabel}
          className={`${btnBase} h-14 w-14 flex-col gap-0.5 text-[10px] font-display`}
          onPointerDown={() => onInput({ actionPressed: true })}
        >
          <Sparkles className="h-4 w-4" />
          <span>Act</span>
        </button>
        <button
          type="button"
          aria-label="Jump"
          className="flex h-16 w-16 touch-none select-none items-center justify-center rounded-full border border-[#e6c273] bg-[#a63a2e]/90 font-display text-xs font-semibold text-[#fff5e2] shadow-lg transition-transform active:scale-95"
          onPointerDown={() => onInput({ jumpPressed: true })}
        >
          Jump
        </button>
      </div>
    </div>
  );
}
