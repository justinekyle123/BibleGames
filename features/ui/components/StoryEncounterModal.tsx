'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ScrollText, X } from 'lucide-react';
import { WisdomQuestionRow } from '@/features/persistence/schema';

interface StoryEncounterModalProps {
  question: WisdomQuestionRow;
  onResolve: (shrineIndex: number, isCorrect: boolean, reward: number) => void;
}

export function StoryEncounterModal({ question, onResolve }: StoryEncounterModalProps) {
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selected !== null) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          onResolve(
            question.shrine_index,
            selected === question.correct_choice_index,
            question.score_reward
          );
        }
        return;
      }
      if (e.key === '1') setSelected(0);
      if (e.key === '2') setSelected(1);
      if (e.key === '3') setSelected(2);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, selected, onResolve]);

  const isCorrect = selected === question.correct_choice_index;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#120d09]/76 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="parchment-scroll max-h-full w-full max-w-xl overflow-y-auto rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0] p-6 text-[#241911] shadow-2xl md:p-7"
      >
        <div className="mb-3 flex items-center justify-between border-b border-[#b99357]/40 pb-3">
          <div className="flex items-center gap-2 text-xs font-display font-semibold tracking-wider text-[#7d5522]">
            <ScrollText className="h-4 w-4" />
            <span>{question.title}</span>
          </div>
          <span className="text-xs font-body italic text-[#6e522d]">
            {question.scripture_ref}
          </span>
        </div>

        <p className="mb-5 font-body text-base leading-relaxed text-[#2a1d13]">
          {question.prompt_text}
        </p>

        <div className="flex flex-col gap-2.5">
          {question.choices.map((choice, idx) => {
            const picked = selected === idx;
            const correct = idx === question.correct_choice_index;
            let stateStyle =
              'border-[#b99357]/55 bg-[#efe4cc] text-[#261a11] hover:border-[#8c6125] hover:bg-[#e8d7b3]';
            if (selected !== null) {
              if (correct) {
                stateStyle = 'border-[#4a7540] bg-[#dfecd9] text-[#1f3b19]';
              } else if (picked) {
                stateStyle = 'border-[#a63a2e] bg-[#f2dad6] text-[#5e1d15]';
              } else {
                stateStyle = 'border-[#cbb48c]/50 bg-[#f2ead8] text-[#73624a]';
              }
            }
            return (
              <button
                key={choice}
                type="button"
                disabled={selected !== null}
                onClick={() => setSelected(idx)}
                className={`flex min-h-[46px] items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-left text-sm font-body transition-colors ${stateStyle}`}
              >
                <span>
                  <span className="mr-2 font-display text-xs font-semibold text-[#7d5522]">
                    {idx + 1}.
                  </span>
                  {choice}
                </span>
                {selected !== null && correct && <Check className="h-4 w-4 shrink-0 text-[#3c6932]" />}
                {selected !== null && picked && !correct && <X className="h-4 w-4 shrink-0 text-[#a63a2e]" />}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="mt-5 flex flex-col gap-4 border-t border-[#b99357]/40 pt-4">
            <p className="text-sm leading-relaxed text-[#352618]">
              <strong className="font-display text-xs tracking-wide text-[#7a521f]">
                {isCorrect ? 'Wisdom Revealed: ' : 'Reflection: '}
              </strong>
              {isCorrect ? question.reflection_correct : question.reflection_wrong}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onResolve(question.shrine_index, isCorrect, question.score_reward)
                }
                className="min-h-[42px] rounded-md border border-[#8c6125] bg-[#2a1e15] px-5 py-2 font-display text-xs font-semibold tracking-wider text-[#f7f0e0] transition-colors hover:bg-[#3c2b1e]"
              >
                Continue Journey
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
