'use client';

import { motion } from 'motion/react';
import { Compass, Play, RotateCcw } from 'lucide-react';

interface PauseModalProps {
  levelTitle: string;
  onResume: () => void;
  onRestart: () => void;
  onModes: () => void;
}

export function PauseModal({ levelTitle, onResume, onRestart, onModes }: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#120d09]/76 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18 }}
        className="parchment-scroll flex max-h-full w-full max-w-sm flex-col gap-5 overflow-y-auto rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0] p-6 text-center text-[#241911] shadow-2xl"
      >
        <div>
          <p className="font-display text-xs font-semibold tracking-widest text-[#7d5522]">
            Paused
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-[#22170f]">
            {levelTitle}
          </h2>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#8c6125] bg-[#d4a24c] px-4 py-2 font-display text-sm font-semibold text-[#1a140f] transition-colors hover:bg-[#e1b561]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Resume</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#b99357]/60 bg-[#ece0c6] px-4 py-2 font-display text-sm font-medium text-[#241911] transition-colors hover:bg-[#e3d2ae]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restart Level</span>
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
