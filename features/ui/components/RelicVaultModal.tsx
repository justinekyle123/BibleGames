'use client';

import { motion } from 'motion/react';
import { Award, Flame, Gem, Lock, ScrollText, Wheat, X } from 'lucide-react';
import { PlayerRelicRow, RelicRow } from '@/features/persistence/schema';

interface RelicVaultModalProps {
  relics: RelicRow[];
  unlockedMap: Record<string, PlayerRelicRow>;
  totalScore: number;
  onClose: () => void;
}

function RelicIcon({ iconKey }: { iconKey: RelicRow['icon_key'] }) {
  switch (iconKey) {
    case 'wheat':
      return <Wheat className="h-5 w-5" />;
    case 'scroll':
      return <ScrollText className="h-5 w-5" />;
    case 'lamp':
      return <Flame className="h-5 w-5" />;
    case 'crown':
      return <Award className="h-5 w-5" />;
    default:
      return <Gem className="h-5 w-5" />;
  }
}

export function RelicVaultModal({
  relics,
  unlockedMap,
  totalScore,
  onClose,
}: RelicVaultModalProps) {
  const unlockedCount = Object.keys(unlockedMap).length;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#120d09]/80 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="flex max-h-[min(88vh,100%)] w-full max-w-2xl flex-col overflow-hidden rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0] text-[#241911] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#b99357]/45 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#22170f]">
              Relic Treasury
            </h2>
            <p className="text-xs text-[#6f5530] tabular-nums">
              {unlockedCount} of {relics.length} recovered · Total score {totalScore.toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close relic treasury"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#b99357]/40 text-[#4a3723] transition-colors hover:bg-[#eadcc0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 overflow-y-auto p-6 sm:grid-cols-2 parchment-scroll">
          {relics.map((relic) => {
            const owned = Boolean(unlockedMap[relic.id]);
            return (
              <div
                key={relic.id}
                className={`flex flex-col gap-2 rounded-md border p-4 ${
                  owned
                    ? 'border-[#b68a42] bg-[#efe3c8]'
                    : 'border-[#cbb48c]/50 bg-[#f2ead8]/70 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-md ${
                      owned ? 'bg-[#d4a24c]/25 text-[#7a521f]' : 'bg-[#dcd0b6] text-[#7a6b52]'
                    }`}
                  >
                    {owned ? <RelicIcon iconKey={relic.icon_key} /> : <Lock className="h-4 w-4" />}
                  </span>
                  <span className="text-[11px] font-body italic text-[#6f5530]">
                    {relic.scripture_ref}
                  </span>
                </div>
                <h3 className="font-display text-sm font-semibold text-[#241911]">
                  {relic.name}
                </h3>
                <p className="text-xs leading-relaxed text-[#4f3b26]">
                  {owned ? relic.description : 'Complete its corresponding chapter to recover this relic.'}
                </p>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
