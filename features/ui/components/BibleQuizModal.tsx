'use client';

import { useEffect, useMemo } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Coins,
  Flame,
  Heart,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { AudioControlsMenu } from '@/features/audio/components/AudioControlsMenu';
import { CharacterAvatar } from '@/features/characters/components/CharacterAvatar';
import { LanguageToggle } from '@/features/i18n/components/LanguageToggle';
import { useI18n } from '@/features/i18n/LanguageContext';
import { getSceneForPart } from '@/features/ui/quizBackdrops';
import { QuizPlayStage } from '@/features/ui/components/QuizPlayStage';
import { localizeQuizQuestion } from '@/features/persistence/bibleQuizDataTl';
import {
  COINS_PER_CORRECT_ANSWER,
  getRankTitle,
  getXpForNextLevel,
  HINT_COST_COINS,
  PARTS_PER_BOOK,
  QUESTIONS_PER_PART,
} from '@/features/persistence/mockDatabase';
import {
  AmbientTheme,
  HydratedBibleBook,
  PlayerProfileRow,
  QuizQuestionRow,
  RelicRow,
} from '@/features/persistence/schema';

interface BibleQuizModalProps {
  book: HydratedBibleBook;
  partNumber: number;
  partQuestions: QuizQuestionRow[];
  profile: PlayerProfileRow;
  questionIndex: number;
  selectedChoice: number | null;
  lives: number;
  maxLives: number;
  outOfLives: boolean;
  sessionScore: number;
  sessionCorrect: number;
  lastXpEarned: number | null;
  lastCoinsEarned: number | null;
  justLeveledUp: boolean;
  hintUsed: boolean;
  eliminatedIndices: number[];
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  ambientTheme: AmbientTheme;
  completionSummary: {
    xpBonus: number;
    leveledUp: boolean;
    newLevel: number;
    completedBook: boolean;
    unlockedBookTitle: string | null;
    newRelic: RelicRow | null;
  } | null;
  onSelectChoice: (choiceIndex: number) => void;
  onUseHint: () => void;
  onNextQuestion: () => void;
  onStartNextPart: () => void;
  onUnlockNextBook: () => void;
  onReplayPart: () => void;
  onExitToJourney: () => void;
  onOpenCustomizer: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onChangeTheme: (theme: AmbientTheme) => void;
}

export function BibleQuizModal({
  book,
  partNumber,
  partQuestions,
  profile,
  questionIndex,
  selectedChoice,
  lives,
  maxLives,
  outOfLives,
  sessionScore,
  sessionCorrect,
  lastXpEarned,
  lastCoinsEarned,
  justLeveledUp,
  hintUsed,
  eliminatedIndices,
  muted,
  musicEnabled,
  sfxEnabled,
  ambientTheme,
  completionSummary,
  onSelectChoice,
  onUseHint,
  onNextQuestion,
  onStartNextPart,
  onUnlockNextBook,
  onReplayPart,
  onExitToJourney,
  onOpenCustomizer,
  onToggleMute,
  onToggleMusic,
  onToggleSfx,
  onChangeTheme,
}: BibleQuizModalProps) {
  const { t, language } = useI18n();
  const rawQuestion: QuizQuestionRow | undefined = partQuestions[questionIndex];
  const question = useMemo(
    () => (rawQuestion ? localizeQuizQuestion(language, rawQuestion) : undefined),
    [rawQuestion, language]
  );
  const level = profile.player_level || 1;
  const xpNeeded = getXpForNextLevel(level);
  const xpRatio = Math.min(1, Math.max(0, (profile.current_xp || 0) / xpNeeded));
  const rank = t(getRankTitle(level));
  const coins = profile.coins ?? 0;
  const canAffordHint = coins >= HINT_COST_COINS;
  const isCorrect =
    question !== undefined && selectedChoice === question.correct_choice_index;

  const activeScene = getSceneForPart(book.id, partNumber);
  const partCount = partQuestions.length || QUESTIONS_PER_PART;

  // Keyboard shortcuts: 1-4 answer (skipping eliminated options), H hint, Enter/Space next or repeat
  useEffect(() => {
    if (outOfLives) {
      const onRetryKey = (e: KeyboardEvent) => {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          onReplayPart();
        }
      };
      window.addEventListener('keydown', onRetryKey);
      return () => window.removeEventListener('keydown', onRetryKey);
    }
    if (completionSummary || !question) return;
    const onKey = (e: KeyboardEvent) => {
      if (selectedChoice === null) {
        if (
          (e.key === '1' || e.key === 'a' || e.key === 'A') &&
          !eliminatedIndices.includes(0)
        ) {
          onSelectChoice(0);
        }
        if (
          (e.key === '2' || e.key === 'b' || e.key === 'B') &&
          !eliminatedIndices.includes(1)
        ) {
          onSelectChoice(1);
        }
        if (
          (e.key === '3' || e.key === 'c' || e.key === 'C') &&
          !eliminatedIndices.includes(2)
        ) {
          onSelectChoice(2);
        }
        if (
          (e.key === '4' || e.key === 'd' || e.key === 'D') &&
          !eliminatedIndices.includes(3)
        ) {
          onSelectChoice(3);
        }
        if ((e.key === 'h' || e.key === 'H') && !hintUsed && canAffordHint) {
          onUseHint();
        }
      } else if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onNextQuestion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    outOfLives,
    completionSummary,
    question,
    selectedChoice,
    eliminatedIndices,
    hintUsed,
    canAffordHint,
    onSelectChoice,
    onUseHint,
    onNextQuestion,
    onReplayPart,
  ]);

  const difficultyLabel =
    question !== undefined
      ? t(question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1))
      : '';

  const nextLabel =
    !isCorrect && lives === 0
      ? t('Out of Lives')
      : questionIndex + 1 >= partCount
        ? partNumber >= PARTS_PER_BOOK
          ? t('Complete Book')
          : t('Complete Part {part}', { part: partNumber })
        : t('Next Question');

  return (
    <div className="fixed inset-0 z-20 flex flex-col overflow-hidden bg-[#18120c] px-2.5 py-2.5 sm:px-4 sm:py-4 md:p-6">
      {/* Full-viewport Realistic 3D Book Backdrop (5 scenes, 1 per part of 10 questions) */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#16100b]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeScene.id}
            initial={{ opacity: 0.2, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1.0 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={activeScene.src}
              alt={`${book.title} — ${activeScene.title}`}
              fill
              sizes="100vw"
              priority
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        {/* Atmospheric top/bottom gradient scrim keeping the center vista luminous */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,11,7,0.52) 0%, rgba(16,11,7,0.06) 36%, rgba(16,11,7,0.18) 68%, rgba(16,11,7,0.68) 100%)',
          }}
        />
      </div>

      {/* Minimal Top HUD with Customized Avatar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="pointer-events-auto hidden items-center gap-2.5 rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/86 px-2.5 py-1.5 md:flex">
          <button
            type="button"
            onClick={onExitToJourney}
            aria-label={t('Back to Bible Journey')}
            className="flex h-8 w-8 items-center justify-center rounded text-[#e8d9bc] transition-colors hover:bg-[#2c2117] hover:text-[#d4a24c]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenCustomizer}
            title={t('Customize character')}
            className="flex items-center gap-2.5 rounded pr-1 text-left transition-colors hover:bg-[#2c2117]/70"
          >
            <div className="overflow-hidden rounded-full border border-[#d4a24c]/70">
              <CharacterAvatar avatar={profile.avatar} variant="portrait" size={34} />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xs font-semibold text-[#f5ecd9]">
                {profile.display_name || t('Pilgrim')} · {book.title}
              </span>
              <div className="mt-0.5 flex items-center gap-2">
                <div className="h-1.5 w-14 overflow-hidden rounded-full bg-[#3a2d21] sm:w-20">
                  <div
                    className="h-full origin-left bg-[#d4a24c] transition-transform duration-300"
                    style={{ transform: `scaleX(${xpRatio})` }}
                  />
                </div>
                <span className="text-[10px] text-[#d6c29d] tabular-nums">
                  Lv.{level} {rank} ({profile.current_xp || 0}/{xpNeeded})
                </span>
              </div>
            </div>
          </button>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {/* Back to Journey (mobile: shown beside lives) */}
          <button
            type="button"
            onClick={onExitToJourney}
            aria-label={t('Back to Bible Journey')}
            title={t('Back to Bible Journey')}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/86 text-[#e8d9bc] transition-colors hover:bg-[#2c2117] hover:text-[#d4a24c] md:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          {/* Lives Hearts Display */}
          <div
            className="flex h-10 items-center gap-1 rounded-md border border-[#d4a24c]/40 bg-[#1a140f]/86 px-3"
            aria-label={t('{lives} of {maxLives} lives remaining', { lives, maxLives })}
          >
            {Array.from({ length: maxLives }).map((_, idx) => {
              const alive = idx < lives;
              return (
                <Heart
                  key={idx}
                  className={`h-4 w-4 transition-transform duration-200 ${
                    alive
                      ? 'scale-100 fill-[#d94d3f] text-[#f07668]'
                      : 'scale-90 text-[#6e5245]'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-3 rounded-md border border-[#d4a24c]/40 bg-[#1a140f]/86 px-3.5 py-2 text-xs">
            <span className="font-display text-[#e6bc66]">
              {t('Part')} {partNumber}/{PARTS_PER_BOOK}
            </span>
            <span aria-hidden="true" className="text-[#6e5638]">·</span>
            <span className="font-display text-[#f5ecd9] tabular-nums">
              {t('Q')} {Math.min(questionIndex + 1, partCount)} / {partCount}
            </span>
            <span aria-hidden="true" className="text-[#6e5638]">·</span>
            <span className="font-display font-semibold text-[#e6bc66] tabular-nums">
              {sessionScore.toLocaleString()}
            </span>
            <span aria-hidden="true" className="text-[#6e5638]">·</span>
            <span className="flex items-center gap-1 font-display font-semibold text-[#f3ca70] tabular-nums">
              <Coins className="h-3.5 w-3.5 text-[#dfaa44]" />
              {coins.toLocaleString()}
            </span>
            {(profile.current_streak || 0) > 1 && (
              <>
                <span aria-hidden="true" className="text-[#6e5638]">·</span>
                <span className="flex items-center gap-1 text-[#f0c76e] tabular-nums">
                  <Flame className="h-3.5 w-3.5" />
                  {profile.current_streak}
                </span>
              </>
            )}
          </div>

          <LanguageToggle />

          <div className="hidden md:block">
            <AudioControlsMenu
              muted={muted}
              musicEnabled={musicEnabled}
              sfxEnabled={sfxEnabled}
              ambientTheme={ambientTheme}
              onToggleMute={onToggleMute}
              onToggleMusic={onToggleMusic}
              onToggleSfx={onToggleSfx}
              onChangeTheme={onChangeTheme}
            />
          </div>
        </div>
      </div>

      {/* Centered Quiz Stage matching requested layout in Covenant warm parchment/cedar/gold theme */}
      <div className="parchment-scroll relative mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col items-center justify-start overflow-y-auto py-2">
        {outOfLives ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="pointer-events-auto my-auto w-full max-w-xl rounded-2xl border-[3px] border-[#6e231a] bg-[#f7f0e0]/96 p-4 text-center text-[#241911] shadow-[0_7px_0_0_#a64438,0_10px_0_0_#3a2614,0_20px_38px_rgba(0,0,0,0.45)] sm:p-6"
          >
            <div className="mb-2 flex items-center justify-center gap-2">
              {Array.from({ length: maxLives }).map((_, idx) => (
                <Heart key={idx} className="h-7 w-7 text-[#a63a2e]/45" />
              ))}
            </div>
            <p className="font-display text-xs font-semibold tracking-widest text-[#943428] uppercase">
              {t('Out of Lives')}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#22170f]">
              {t('Repeat {book} · Part {part}', { book: book.title, part: partNumber })}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#4f3b26]">
              {t('You lost all {maxLives} lives in', { maxLives })}{' '}
              <strong>{activeScene.title}</strong>
              {t('. Take heart and repeat the 10 questions of Part {part} to continue your journey.', {
                part: partNumber,
              })}
            </p>

            <div className="my-4 grid grid-cols-3 gap-2 border-y border-[#b99357]/40 py-3">
              <div>
                <div className="text-[11px] text-[#6f5530]">{t('Reached')}</div>
                <div className="font-display text-lg font-bold tabular-nums">
                  {t('Q')} {Math.min(questionIndex + 1, partCount)} / {partCount}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6f5530]">{t('Correct')}</div>
                <div className="font-display text-lg font-bold tabular-nums">
                  {sessionCorrect}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6f5530]">{t('Score')}</div>
                <div className="font-display text-lg font-bold tabular-nums">
                  {sessionScore.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={onReplayPart}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#3a2614] bg-[#d4a24c] px-5 py-2 font-display text-xs font-bold tracking-wider text-[#1a140f] shadow-[0_3px_0_0_#7a531e] transition-transform hover:bg-[#e1b561] active:translate-y-[1px]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t('Repeat Part {part}', { part: partNumber })}</span>
              </button>
              <button
                type="button"
                onClick={onExitToJourney}
                className="min-h-[44px] rounded-xl border-2 border-[#b99357]/60 bg-[#efe4cc] px-4 py-2 font-display text-xs font-medium text-[#5c4324] transition-colors hover:bg-[#e4d3af]"
              >
                {t('Journey Map')}
              </button>
            </div>
          </motion.div>
        ) : completionSummary ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="pointer-events-auto my-auto w-full max-w-xl rounded-2xl border-[3px] border-[#3a2614] bg-[#f7f0e0]/96 p-4 text-center text-[#241911] shadow-[0_7px_0_0_#a87c39,0_10px_0_0_#3a2614,0_20px_38px_rgba(0,0,0,0.45)] sm:p-6"
          >
            <p className="font-display text-xs font-semibold tracking-widest text-[#7d5522]">
              {completionSummary.completedBook
                ? t('All 5 Parts Completed')
                : t('Part {part} of {total} Completed', {
                    part: partNumber,
                    total: PARTS_PER_BOOK,
                  })}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#22170f]">
              {completionSummary.completedBook
                ? t('{book} Journey Fulfilled', { book: book.title })
                : activeScene.title}
            </h2>

            <div className="mt-3 flex items-center justify-center gap-1.5">
              {[1, 2, 3].map((s) => {
                const acc = sessionCorrect / Math.max(1, partCount);
                const earned = acc >= 0.8 ? 3 : acc >= 0.6 ? 2 : 1;
                return (
                  <Star
                    key={s}
                    className={`h-6 w-6 ${
                      s <= earned ? 'fill-[#d4a24c] text-[#9b6e24]' : 'text-[#cbb896]'
                    }`}
                  />
                );
              })}
            </div>

            <div className="my-4 grid grid-cols-3 gap-2 border-y border-[#b99357]/40 py-3">
              <div>
                <div className="text-[11px] text-[#6f5530]">{t('Correct')}</div>
                <div className="font-display text-lg font-bold tabular-nums">
                  {sessionCorrect} / {partCount}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6f5530]">{t('Score')}</div>
                <div className="font-display text-lg font-bold tabular-nums">
                  {sessionScore.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#6f5530]">
                  {completionSummary.completedBook ? t('Book Bonus') : t('Part Bonus')}
                </div>
                <div className="font-display text-lg font-bold text-[#6e521e] tabular-nums">
                  +{completionSummary.xpBonus} XP
                </div>
              </div>
            </div>

            {completionSummary.leveledUp && (
              <div className="mb-3 flex items-center justify-center gap-2 rounded-md border border-[#c99b44] bg-[#efe1bd] px-4 py-2 font-display text-xs font-semibold text-[#6e4b16]">
                <Sparkles className="h-4 w-4" />
                <span>
                  {t('Level Up! You reached Level {level} · {rank}', {
                    level: completionSummary.newLevel,
                    rank: t(getRankTitle(completionSummary.newLevel)),
                  })}
                </span>
              </div>
            )}

            {completionSummary.newRelic && (
              <div className="mb-3 flex items-center justify-center gap-2 text-xs text-[#4a3723]">
                <Award className="h-4 w-4 text-[#a07024]" />
                <span>
                  {t('Relic Recovered:')}{' '}
                  <strong>{completionSummary.newRelic.name}</strong>
                </span>
              </div>
            )}

            {completionSummary.unlockedBookTitle && (
              <p className="mb-4 text-sm font-medium text-[#3c6131]">
                {t('Next book unlocked:')}{' '}
                <strong>{completionSummary.unlockedBookTitle}</strong>
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-2.5">
              {partNumber < PARTS_PER_BOOK ? (
                <button
                  type="button"
                  onClick={onStartNextPart}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#3a2614] bg-[#d4a24c] px-5 py-2 font-display text-xs font-bold tracking-wider text-[#1a140f] shadow-[0_3px_0_0_#7a531e] transition-transform hover:bg-[#e1b561] active:translate-y-[1px]"
                >
                  <span>{t('Start Part {part}', { part: partNumber + 1 })}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : completionSummary.unlockedBookTitle ? (
                <button
                  type="button"
                  onClick={onUnlockNextBook}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#3a2614] bg-[#d4a24c] px-5 py-2 font-display text-xs font-bold tracking-wider text-[#1a140f] shadow-[0_3px_0_0_#7a531e] transition-transform hover:bg-[#e1b561] active:translate-y-[1px]"
                >
                  <span>
                    {t('Begin {title}', {
                      title: completionSummary.unlockedBookTitle,
                    })}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={onReplayPart}
                className="min-h-[44px] rounded-xl border-2 border-[#8c6125] bg-[#ece0c6] px-4 py-2 font-display text-xs font-semibold text-[#241911] transition-colors hover:bg-[#e0cea7]"
              >
                {t('Replay Part {part}', { part: partNumber })}
              </button>
              <button
                type="button"
                onClick={onExitToJourney}
                className="min-h-[44px] rounded-xl border-2 border-[#b99357]/55 bg-[#f7f0e0] px-4 py-2 font-display text-xs font-medium text-[#5c4324] transition-colors hover:bg-[#ece0c6]"
              >
                {t('Journey Map')}
              </button>
            </div>
          </motion.div>
        ) : (
          question && (
            <QuizPlayStage
              question={question}
              questionIndex={questionIndex}
              partCount={partCount}
              metaLeft={
                <>
                  {t('Part')} {partNumber}: {activeScene.title} · {question.scripture_ref} ·{' '}
                  {difficultyLabel}
                </>
              }
              metaRight={
                <>
                  <span className="hidden text-[#6f5530] tabular-nums sm:inline">
                    +{question.xp_reward} XP · +{COINS_PER_CORRECT_ANSWER} {t('Coins')}
                  </span>
                  <button
                    type="button"
                    disabled={selectedChoice !== null || hintUsed || !canAffordHint}
                    onClick={onUseHint}
                    className={`flex min-h-[28px] items-center gap-1 rounded-md border px-2.5 py-0.5 font-display text-[11px] font-semibold transition-colors ${
                      selectedChoice === null && !hintUsed && canAffordHint
                        ? 'border-[#8c6125] bg-[#f7e5b4] text-[#4f340f] hover:bg-[#f0d58e]'
                        : 'cursor-not-allowed border-[#cbb48c]/60 bg-[#ebe0c8] text-[#857256]'
                    }`}
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>
                      {hintUsed
                        ? t('Hint Used')
                        : t('Hint ({cost})', { cost: HINT_COST_COINS })}
                    </span>
                  </button>
                </>
              }
              hintNote={
                hintUsed && selectedChoice === null ? (
                  <div className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-[#cfa044]/65 bg-[#fbf1d4] px-3 py-1.5 text-center text-xs text-[#573d14]">
                    <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[#b07c1f]" />
                    <span>
                      {t('Two incorrect choices have been crossed out. Reflect on')}{' '}
                      <strong>{question.scripture_ref}</strong>.
                    </span>
                  </div>
                ) : undefined
              }
              selectedChoice={selectedChoice}
              eliminatedIndices={eliminatedIndices}
              onSelectChoice={onSelectChoice}
              nextLabel={nextLabel}
              onNext={onNextQuestion}
              nextDanger={!isCorrect && lives === 0}
              explanation={
                <>
                  <span className="font-display font-bold text-[#7a521f]">
                    {isCorrect ? t('Correct') : t('Learn')}
                    {lastXpEarned !== null && lastXpEarned > 0
                      ? ` (+${lastXpEarned} XP`
                      : ''}
                    {lastXpEarned !== null && lastXpEarned > 0 && lastCoinsEarned && lastCoinsEarned > 0
                      ? ` · +${lastCoinsEarned} ${t('Coins')})`
                      : lastXpEarned !== null && lastXpEarned > 0
                        ? ')'
                        : ''}
                    :{' '}
                  </span>
                  {question.explanation}
                  {!isCorrect && lives === 0 && (
                    <span className="ml-1.5 font-display font-semibold text-[#a63a2e]">
                      {t('No lives left — repeat Part {part}.', { part: partNumber })}
                    </span>
                  )}
                  {!isCorrect && lives > 0 && (
                    <span className="ml-1.5 font-display font-semibold text-[#a63a2e]">
                      {t('-1 life ({lives} left)', { lives })}
                    </span>
                  )}
                  {justLeveledUp && (
                    <span className="ml-1.5 font-display font-semibold text-[#3f6833]">
                      {t('Level Up to Lv.{level}!', { level })}
                    </span>
                  )}
                  {lives > 0 && (
                    <span className="ml-1.5 text-[10px] text-[#7a684e]">
                      · {t('Auto next')}
                    </span>
                  )}
                </>
              }
            />
          )
        )}

        {/* Bottom-Left Circular Character Avatar Medallion (matching the sketch!) */}
        <button
          type="button"
          onClick={onOpenCustomizer}
          title={t('Customize character')}
          aria-label={t('Customize character avatar')}
          className="pointer-events-auto fixed bottom-2 left-2 z-30 hidden flex-col items-center gap-1 transition-transform hover:scale-105 md:bottom-5 md:left-6 md:flex"
        >
          <div className="h-14 w-14 overflow-hidden rounded-full border-[3px] border-[#d4a24c] bg-[#241911] shadow-[0_4px_0_0_#6b4a1b,0_10px_22px_rgba(0,0,0,0.45)] sm:h-16 sm:w-16 md:h-24 md:w-24">
            <CharacterAvatar
              avatar={profile.avatar}
              variant="portrait"
              size={96}
              className="!h-full !w-full"
            />
          </div>
          <span className="hidden rounded border border-[#d4a24c]/55 bg-[#1a140f]/88 px-2 py-0.5 font-display text-[10px] font-semibold text-[#f5ecd9] sm:inline-block">
            {profile.display_name || t('Pilgrim')} · Lv.{level}
          </span>
        </button>
      </div>
    </div>
  );
}
