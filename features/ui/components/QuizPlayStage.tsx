'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, X } from 'lucide-react';
import { useI18n } from '@/features/i18n/LanguageContext';
import { QuizQuestionRow } from '@/features/persistence/schema';

export interface QuizPlayStageProps {
  question: QuizQuestionRow;
  questionIndex: number;
  partCount: number;
  metaLeft: ReactNode;
  metaRight?: ReactNode;
  hintNote?: ReactNode;
  selectedChoice: number | null;
  eliminatedIndices?: number[];
  onSelectChoice: (choiceIndex: number) => void;
  explanation?: ReactNode;
  nextLabel: string;
  onNext: () => void;
  nextDanger?: boolean;
  dotsLabel?: string;
}

const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Shared quiz stage used by both the single Bible quiz and the room quiz.
 * It renders the raised progress-dot tab, the layered question card and the
 * 2x2 tactile choice buttons. Parents supply the metadata, hint and
 * explanation content.
 */
export function QuizPlayStage({
  question,
  questionIndex,
  partCount,
  metaLeft,
  metaRight,
  hintNote,
  selectedChoice,
  eliminatedIndices = [],
  onSelectChoice,
  explanation,
  nextLabel,
  onNext,
  nextDanger = false,
  dotsLabel,
}: QuizPlayStageProps) {
  const { t } = useI18n();

  return (
    <div className="my-auto flex w-full max-w-3xl flex-col items-center">
      {/* Top Raised Progress Dots Tab overlapping the question card */}
      <div
        className="relative z-10 -mb-3 flex items-center gap-1 rounded-xl border-[3px] border-[#3a2614] bg-[#8f6127] px-2.5 py-1.5 shadow-[0_3px_0_0_#3a2614] lg:-mb-4 lg:gap-2 lg:px-5 lg:py-2"
        aria-label={
          dotsLabel ??
          t('Question {n} of {m}', {
            n: Math.min(questionIndex + 1, partCount),
            m: partCount,
          })
        }
      >
        {Array.from({ length: partCount }).map((_, idx) => {
          const isDone = idx < questionIndex;
          const isCurrent = idx === questionIndex;
          return (
            <span
              key={idx}
              className={`block rounded-full border transition-all duration-200 ${
                isCurrent
                  ? 'h-3.5 w-3.5 scale-110 border-[#3a2614] bg-[#f7e1a0] ring-2 ring-[#f9f1df]/85 lg:h-4 lg:w-4'
                  : isDone
                    ? 'h-3 w-3 border-[#d4a24c] bg-[#f9f1df] lg:h-3.5 lg:w-3.5'
                    : 'h-3 w-3 border-[#3a2614]/60 bg-[#3a2614]/45 lg:h-3.5 lg:w-3.5'
              }`}
            />
          );
        })}
      </div>

      {/* Main Thick-Bordered Layered Question Card */}
      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="pointer-events-auto relative w-full rounded-2xl border-[3px] border-[#3a2614] bg-[#f7f0e0]/96 px-3.5 pb-3.5 pt-6 text-[#241911] shadow-[0_6px_0_0_#a87c39,0_9px_0_0_#3a2614,0_18px_36px_rgba(0,0,0,0.45)] lg:px-8 lg:pb-6 lg:pt-8"
      >
        {/* Compact top metadata row */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-display font-semibold tracking-wide text-[#7a521f]">
            {metaLeft}
          </span>
          <div className="flex items-center gap-2">{metaRight}</div>
        </div>

        {/* Centered Prompt Text */}
        <div className="flex min-h-[48px] flex-col items-center justify-center lg:min-h-[92px]">
          <h2 className="max-w-2xl text-center font-body text-sm font-bold leading-snug text-[#22170f] lg:text-xl xl:text-[22px]">
            {question.prompt_text}
          </h2>
        </div>

        {hintNote}
      </motion.div>

      {/* 2×2 Chunky Tactile Rounded Choice Buttons below the Question Card */}
      <div className="pointer-events-auto mt-4 grid w-full max-w-2xl grid-cols-2 gap-2 lg:mt-6 lg:gap-3.5">
        {question.choices.map((choice, idx) => {
          const picked = selectedChoice === idx;
          const correct = idx === question.correct_choice_index;
          const eliminated = eliminatedIndices.includes(idx);

          const basePalette = [
            'border-[#7c531e] bg-[#f4e5bf] text-[#241911] shadow-[0_4px_0_0_#7c531e] hover:bg-[#f9edce]',
            'border-[#6b4d2a] bg-[#ece0c3] text-[#241911] shadow-[0_4px_0_0_#6b4d2a] hover:bg-[#f4ebd4]',
            'border-[#8a6128] bg-[#ead8ae] text-[#241911] shadow-[0_4px_0_0_#6b4a1f] hover:bg-[#f2e4c1]',
            'border-[#5f4324] bg-[#e4cea0] text-[#241911] shadow-[0_4px_0_0_#4d361c] hover:bg-[#eddab4]',
          ][idx % 4];

          let style = basePalette;
          if (selectedChoice !== null) {
            if (correct) {
              style = 'border-[#355e2d] bg-[#dcebd5] text-[#1a3416] shadow-[0_4px_0_0_#284721]';
            } else if (picked) {
              style = 'border-[#8f2e24] bg-[#f2d6d2] text-[#591a12] shadow-[0_4px_0_0_#6a2119]';
            } else {
              style =
                'border-[#a8926e] bg-[#efe7d4] text-[#7a684e] shadow-[0_3px_0_0_#948060] opacity-70';
            }
          } else if (eliminated) {
            style =
              'cursor-not-allowed border-[#b49f7d] bg-[#e8dfcb] text-[#8d7c64] shadow-[0_2px_0_0_#9d8a6c] line-through opacity-60';
          }

          return (
            <button
              key={choice}
              type="button"
              disabled={selectedChoice !== null || eliminated}
              onClick={() => onSelectChoice(idx)}
              className={`flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border-[2.5px] px-3 py-2 text-left font-body text-[13px] font-semibold transition-all duration-150 lg:min-h-[60px] lg:px-5 lg:text-[15px] ${
                selectedChoice === null && !eliminated
                  ? 'active:translate-y-[2px] active:shadow-[0_2px_0_0_#5c3e18]'
                  : ''
              } ${style}`}
            >
              <span className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                <span className="shrink-0 font-display text-sm font-bold text-[#6e4818] lg:text-base">
                  {LETTERS[idx]}.
                </span>
                <span>{choice}</span>
              </span>
              {selectedChoice !== null && correct && (
                <Check className="h-5 w-5 shrink-0 text-[#2e5d26]" />
              )}
              {selectedChoice !== null && picked && !correct && (
                <X className="h-5 w-5 shrink-0 text-[#9b2f24]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Post-Answer Explanation + Next CTA bar */}
      {selectedChoice !== null && explanation && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-auto mt-3 flex w-full max-w-2xl flex-col justify-between gap-2 rounded-xl border-2 border-[#3a2614] bg-[#f7f0e0]/95 px-3 py-2 text-[#241911] shadow-[0_4px_0_0_#8c6125,0_10px_22px_rgba(0,0,0,0.35)] lg:mt-4 lg:flex-row lg:items-center lg:gap-2.5 lg:px-4 lg:py-2.5"
        >
          <div className="flex-1 text-xs leading-relaxed text-[#3a2a1b]">{explanation}</div>

          <button
            type="button"
            onClick={onNext}
            className={`flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border-2 px-4 py-1.5 font-display text-xs font-bold tracking-wider text-[#f7f0e0] transition-colors ${
              nextDanger
                ? 'border-[#5c1c14] bg-[#a63a2e] hover:bg-[#b84437]'
                : 'border-[#3a2614] bg-[#261b12] hover:bg-[#3a2a1c]'
            }`}
          >
            <span>{nextLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
