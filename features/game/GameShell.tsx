'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SoundEngine } from '@/features/audio/soundEngine';
import {
  canClaimDailyReward,
  claimDailyReward,
  completeBookPart,
  createFreshDatabaseState,
  DEFAULT_AVATAR,
  GAME_MODES,
  getHydratedBibleBooks,
  getHydratedLevels,
  getNextDailyRewardDay,
  getRankTitle,
  loadDatabaseState,
  MAX_QUIZ_LIVES,
  PARTS_PER_BOOK,
  QUESTIONS_PER_PART,
  recordLevelOutcome,
  recordQuizAnswer,
  RELICS,
  saveDatabaseState,
  setActiveAccountStorageId,
  spendCoinsForHint,
  updatePlayerCustomization,
} from '@/features/persistence/mockDatabase';
import {
  AchievementRow,
  AmbientTheme,
  AvatarCustomization,
  CovenantDatabaseState,
  DailyRewardTier,
  HydratedBibleBook,
  HydratedLevel,
  PublicUserAccount,
  RelicRow,
  WisdomQuestionRow,
} from '@/features/persistence/schema';
import {
  getActiveLocalAccount,
  signOutLocalAccount,
  syncAccountDisplayName,
} from '@/features/auth/localAuth';
import { AccountAuthModal } from '@/features/auth/components/AccountAuthModal';
import {
  ACHIEVEMENTS,
  evaluateAndUnlockAchievements,
} from '@/features/achievements/achievements';
import { AchievementsModal } from '@/features/achievements/components/AchievementsModal';
import { AchievementToast } from '@/features/achievements/components/AchievementToast';
import { LeaderboardModal } from '@/features/leaderboard/components/LeaderboardModal';
import { toggleFriend } from '@/features/leaderboard/mockLeaderboard';
import { LanguageProvider } from '@/features/i18n/LanguageContext';
import { MultiplayerScreen } from '@/features/multiplayer/components/MultiplayerScreen';
import { GameCanvas } from './components/GameCanvas';
import { TouchControls } from './components/TouchControls';
import { CovenantGameEngine } from './engine';
import { EngineCallbacks, GameScreen, HudSnapshot, VirtualInput } from './types';
import { TitleScreen } from '@/features/ui/components/TitleScreen';
import { BookJourneyScreen } from '@/features/ui/components/BookJourneyScreen';
import { BibleQuizModal } from '@/features/ui/components/BibleQuizModal';
import { DailyRewardsModal } from '@/features/ui/components/DailyRewardsModal';
import { CharacterCustomizerModal } from '@/features/characters/components/CharacterCustomizerModal';
import { ModeSelectScreen } from '@/features/ui/components/ModeSelectScreen';
import { GameHud } from '@/features/ui/components/GameHud';
import { StoryEncounterModal } from '@/features/ui/components/StoryEncounterModal';
import { PauseModal } from '@/features/ui/components/PauseModal';
import { OutcomeModal } from '@/features/ui/components/OutcomeModal';
import { RelicVaultModal } from '@/features/ui/components/RelicVaultModal';

const INITIAL_HUD: HudSnapshot = {
  health: 5,
  maxHealth: 5,
  score: 0,
  combo: 1,
  objectiveCurrent: 0,
  objectiveTarget: 5,
  objectiveLabel: 'Stones',
  timeRemaining: null,
  elapsedSec: 0,
  distanceMeters: 0,
  nearInteractLabel: null,
  bossHp: null,
  bossMaxHp: null,
  bannerText: null,
  bannerRef: null,
  actionCooldownRatio: 0,
  oilRatio: 1,
};

const EMPTY_DB: CovenantDatabaseState = {
  profile: {
    id: 'profile_pilgrim_01',
    display_name: 'Pilgrim',
    selected_character_id: 'char_david',
    avatar: { ...DEFAULT_AVATAR },
    player_level: 1,
    current_xp: 0,
    total_xp: 0,
    coins: 120,
    last_daily_claim_date: null,
    daily_streak_day: 0,
    best_daily_streak: 0,
    total_daily_claims: 0,
    current_streak: 0,
    best_streak: 0,
    correct_answers_total: 0,
    audio_muted: false,
    music_enabled: true,
    sfx_enabled: true,
    ambient_theme: 'temple',
    total_score: 0,
    total_relics_count: 0,
    updated_at: '',
  },
  book_progress: {},
  level_progress: {},
  player_relics: {},
  player_achievements: {},
  recent_scores: [],
};

export function GameShell() {
  const [sound] = useState<SoundEngine>(() => new SoundEngine());
  const engineRef = useRef<CovenantGameEngine | null>(null);

  const [db, setDb] = useState<CovenantDatabaseState>(EMPTY_DB);
  const [activeAccount, setActiveAccount] = useState<PublicUserAccount | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [screen, setScreen] = useState<GameScreen>('title');
  const [selectedModeId, setSelectedModeId] = useState<string>(GAME_MODES[0].id);
  const [activeLevel, setActiveLevel] = useState<HydratedLevel | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [activeWisdom, setActiveWisdom] = useState<WisdomQuestionRow | null>(null);

  // Bible Quiz Journey state
  const [activeBook, setActiveBook] = useState<HydratedBibleBook | null>(null);
  const [activePartNumber, setActivePartNumber] = useState(1);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [quizLives, setQuizLives] = useState(MAX_QUIZ_LIVES);
  const [quizOutOfLives, setQuizOutOfLives] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [lastXpEarned, setLastXpEarned] = useState<number | null>(null);
  const [lastCoinsEarned, setLastCoinsEarned] = useState<number | null>(null);
  const [justLeveledUp, setJustLeveledUp] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [dailyModalOpen, setDailyModalOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [toastQueue, setToastQueue] = useState<AchievementRow[]>([]);
  const [lastDailyClaimed, setLastDailyClaimed] = useState<DailyRewardTier | null>(null);
  const [dailyJustLeveledUp, setDailyJustLeveledUp] = useState(false);
  const [quizCompletion, setQuizCompletion] = useState<{
    xpBonus: number;
    leveledUp: boolean;
    newLevel: number;
    completedBook: boolean;
    unlockedBookTitle: string | null;
    newRelic: RelicRow | null;
  } | null>(null);

  const [outcomeData, setOutcomeData] = useState<{
    outcome: 'victory' | 'gameover';
    score: number;
    elapsedSec: number;
    distanceMeters: number;
    stars: number;
    newRelic: RelicRow | null;
    unlockedNextTitle: string | null;
  } | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const existingAccount = getActiveLocalAccount();
      setActiveAccountStorageId(existingAccount ? existingAccount.id : null);
      setActiveAccount(existingAccount);
      const loaded = loadDatabaseState(existingAccount ? existingAccount.id : null);
      if (existingAccount && loaded.profile.display_name !== existingAccount.display_name) {
        loaded.profile.display_name = existingAccount.display_name;
      }
      const checked = evaluateAndUnlockAchievements(loaded);
      setDb(checked.nextState);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const activeToast = toastQueue[0] ?? null;
  useEffect(() => {
    if (!activeToast) return;
    const id = window.setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 4500);
    return () => window.clearTimeout(id);
  }, [activeToast]);

  const applyAchievements = useCallback(
    (candidate: CovenantDatabaseState): { nextState: CovenantDatabaseState; leveledUp: boolean } => {
      const checked = evaluateAndUnlockAchievements(candidate);
      if (checked.newlyUnlocked.length > 0) {
        setToastQueue((prev) => [...prev, ...checked.newlyUnlocked]);
        window.setTimeout(() => sound.achievementUnlock(), 180);
      }
      return { nextState: checked.nextState, leveledUp: checked.leveledUp };
    },
    [sound]
  );

  const allLevels = useMemo(() => getHydratedLevels(db), [db]);
  const allBooks = useMemo(() => getHydratedBibleBooks(db), [db]);

  const musicEnabled = db.profile.music_enabled ?? true;
  const sfxEnabled = db.profile.sfx_enabled ?? true;
  const ambientTheme: AmbientTheme =
    db.profile.ambient_theme === 'desert' ? 'desert' : 'temple';

  useEffect(() => {
    sound.setMuted(db.profile.audio_muted);
  }, [sound, db.profile.audio_muted]);

  useEffect(() => {
    sound.setMusicEnabled(musicEnabled);
  }, [sound, musicEnabled]);

  useEffect(() => {
    sound.setSfxEnabled(sfxEnabled);
  }, [sound, sfxEnabled]);

  useEffect(() => {
    sound.setAmbientTheme(ambientTheme);
  }, [sound, ambientTheme]);

  // Gently unlock ambient music (and attempt landscape lock on mobile) on first gesture
  useEffect(() => {
    const unlockOnce = () => {
      sound.unlock();
      if (typeof window !== 'undefined' && window.innerWidth <= 900) {
        const orientation = window.screen.orientation as
          | (ScreenOrientation & { lock?: (o: string) => Promise<void> })
          | undefined;
        orientation?.lock?.('landscape')?.catch?.(() => {
          // CSS .landscape-stage handles portrait phones where lock is unavailable
        });
      }
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, [sound]);

  useEffect(() => {
    return () => {
      sound.dispose();
    };
  }, [sound]);

  const toggleMute = useCallback(() => {
    sound.unlock();
    setDb((prev) => {
      const next = {
        ...prev,
        profile: { ...prev.profile, audio_muted: !prev.profile.audio_muted },
      };
      sound.setMuted(next.profile.audio_muted);
      saveDatabaseState(next);
      return next;
    });
  }, [sound]);

  const toggleMusic = useCallback(() => {
    sound.unlock();
    setDb((prev) => {
      const nextVal = !(prev.profile.music_enabled ?? true);
      const next = {
        ...prev,
        profile: { ...prev.profile, music_enabled: nextVal },
      };
      sound.setMusicEnabled(nextVal);
      saveDatabaseState(next);
      return next;
    });
  }, [sound]);

  const toggleSfx = useCallback(() => {
    sound.unlock();
    setDb((prev) => {
      const nextVal = !(prev.profile.sfx_enabled ?? true);
      const next = {
        ...prev,
        profile: { ...prev.profile, sfx_enabled: nextVal },
      };
      sound.setSfxEnabled(nextVal);
      if (nextVal) {
        sound.uiConfirm();
      }
      saveDatabaseState(next);
      return next;
    });
  }, [sound]);

  const changeAmbientTheme = useCallback(
    (theme: AmbientTheme) => {
      sound.unlock();
      setDb((prev) => {
        const next = {
          ...prev,
          profile: {
            ...prev.profile,
            ambient_theme: theme,
            music_enabled: true,
          },
        };
        sound.setMusicEnabled(true);
        sound.setAmbientTheme(theme);
        saveDatabaseState(next);
        return next;
      });
    },
    [sound]
  );

  const goToScreen = useCallback((next: GameScreen) => {
    setScreen(next);
    engineRef.current?.setScreen(next);
  }, []);

  const activePartQuestions = useMemo(() => {
    if (!activeBook) return [];
    const start = (activePartNumber - 1) * QUESTIONS_PER_PART;
    return activeBook.questions.slice(start, start + QUESTIONS_PER_PART);
  }, [activeBook, activePartNumber]);

  const startBibleBookPart = useCallback(
    (book: HydratedBibleBook, partNumber: number) => {
      const clampedPart = Math.max(1, Math.min(PARTS_PER_BOOK, partNumber));
      sound.unlock();
      sound.uiConfirm();
      setActiveBook(book);
      setActivePartNumber(clampedPart);
      setQuizIndex(0);
      setSelectedChoice(null);
      setQuizLives(MAX_QUIZ_LIVES);
      setQuizOutOfLives(false);
      setQuizScore(0);
      setQuizCorrect(0);
      setLastXpEarned(null);
      setLastCoinsEarned(null);
      setJustLeveledUp(false);
      setHintUsed(false);
      setEliminatedIndices([]);
      setQuizCompletion(null);
      setScreen('quiz');
    },
    [sound]
  );

  const handleUseHint = useCallback(() => {
    if (!activeBook || selectedChoice !== null || hintUsed) return;
    const q = activePartQuestions[quizIndex];
    if (!q) return;
    const spend = spendCoinsForHint(db);
    if (!spend.success) return;
    sound.unlock();
    sound.hintReveal();
    setDb(spend.nextState);
    setHintUsed(true);

    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== q.correct_choice_index);
    const seed = q.question_number % wrongIndices.length;
    const pickA = wrongIndices[seed];
    const pickB = wrongIndices[(seed + 1) % wrongIndices.length];
    setEliminatedIndices([pickA, pickB]);
  }, [activeBook, activePartQuestions, selectedChoice, hintUsed, quizIndex, db, sound]);

  const handleOpenDailyRewards = useCallback(() => {
    sound.unlock();
    sound.uiClick();
    setLastDailyClaimed(null);
    setDailyJustLeveledUp(false);
    setDailyModalOpen(true);
  }, [sound]);

  const handleOpenAchievements = useCallback(() => {
    sound.unlock();
    sound.uiClick();
    setAchievementsOpen(true);
  }, [sound]);

  const handleOpenLeaderboard = useCallback(() => {
    sound.unlock();
    sound.uiClick();
    setLeaderboardOpen(true);
  }, [sound]);

  const handleToggleFriend = useCallback(
    (friendId: string) => {
      sound.unlock();
      sound.uiClick();
      setDb((prev) => toggleFriend(prev, friendId));
    },
    [sound]
  );

  const handleClaimDailyReward = useCallback(() => {
    sound.unlock();
    const res = claimDailyReward(db);
    if (!res.reward) return;
    const ach = applyAchievements(res.nextState);
    const anyLevelUp = res.leveledUp || ach.leveledUp;
    setDb(ach.nextState);
    setLastDailyClaimed(res.reward);
    setDailyJustLeveledUp(anyLevelUp);
    if (anyLevelUp) {
      sound.levelUp();
    } else {
      sound.victory();
    }
  }, [db, applyAchievements, sound]);

  const handleOpenAccount = useCallback(() => {
    sound.unlock();
    sound.uiClick();
    setAccountModalOpen(true);
  }, [sound]);

  const handleAuthSuccess = useCallback(
    (account: PublicUserAccount, mode: 'signin' | 'signup', keepGuestProgress: boolean) => {
      sound.unlock();
      sound.uiConfirm();
      setActiveAccountStorageId(account.id);
      setActiveAccount(account);

      let nextState: CovenantDatabaseState;
      if (mode === 'signup') {
        if (keepGuestProgress && !activeAccount) {
          nextState = {
            ...db,
            profile: {
              ...db.profile,
              id: account.profile_id,
              display_name: account.display_name,
              updated_at: new Date().toISOString(),
            },
          };
        } else {
          nextState = createFreshDatabaseState(account.profile_id, account.display_name);
        }
        saveDatabaseState(nextState, account.id);
      } else {
        nextState = loadDatabaseState(account.id);
        if (!nextState.profile.id || nextState.profile.id === 'profile_pilgrim_01') {
          nextState = createFreshDatabaseState(account.profile_id, account.display_name);
          saveDatabaseState(nextState, account.id);
        }
      }

      const checked = evaluateAndUnlockAchievements(nextState);
      setDb(checked.nextState);
      setAccountModalOpen(false);
    },
    [activeAccount, db, sound]
  );

  const handleSignOut = useCallback(() => {
    sound.unlock();
    sound.uiClick();
    signOutLocalAccount();
    setActiveAccountStorageId(null);
    setActiveAccount(null);
    const guestState = loadDatabaseState(null);
    const checked = evaluateAndUnlockAchievements(guestState);
    setDb(checked.nextState);
  }, [sound]);

  const handleOpenCustomizer = useCallback(() => {
    sound.unlock();
    sound.uiClick();
    setCustomizerOpen(true);
  }, [sound]);

  const handleSaveCustomization = useCallback(
    (displayName: string, avatar: AvatarCustomization) => {
      sound.unlock();
      sound.uiConfirm();
      const next = updatePlayerCustomization(db, displayName, avatar);
      if (activeAccount) {
        const synced = syncAccountDisplayName(activeAccount.id, next.profile.display_name);
        if (synced) setActiveAccount(synced);
      }
      setDb(next);
      setCustomizerOpen(false);
    },
    [activeAccount, db, sound]
  );

  const handleQuizChoice = useCallback(
    (choiceIndex: number) => {
      if (!activeBook || selectedChoice !== null) return;
      if (eliminatedIndices.includes(choiceIndex)) return;
      const q = activePartQuestions[quizIndex];
      if (!q) return;

      sound.unlock();
      const isCorrect = choiceIndex === q.correct_choice_index;
      setSelectedChoice(choiceIndex);

      const nextCorrect = quizCorrect + (isCorrect ? 1 : 0);
      if (isCorrect) {
        setQuizCorrect(nextCorrect);
        setQuizScore((prev) => prev + 100 + Math.min(80, (db.profile.current_streak || 0) * 15));
        sound.quizCorrect((db.profile.current_streak || 0) + 1);
      } else {
        const remainingLives = Math.max(0, quizLives - 1);
        setQuizLives(remainingLives);
        sound.quizIncorrect(remainingLives);
      }

      const globalAnswered = (activePartNumber - 1) * QUESTIONS_PER_PART + quizIndex + 1;
      const result = recordQuizAnswer(
        db,
        activeBook.id,
        q.xp_reward,
        isCorrect,
        globalAnswered,
        nextCorrect
      );
      const ach = applyAchievements(result.nextState);
      const anyLevelUp = result.leveledUp || ach.leveledUp;
      setDb(ach.nextState);
      setLastXpEarned(result.xpAwarded);
      setLastCoinsEarned(result.coinsAwarded);
      setJustLeveledUp(anyLevelUp);
      if (anyLevelUp) {
        window.setTimeout(() => sound.levelUp(), 260);
      }
    },
    [
      activeBook,
      activePartQuestions,
      activePartNumber,
      selectedChoice,
      eliminatedIndices,
      quizIndex,
      quizCorrect,
      quizLives,
      db,
      applyAchievements,
      sound,
    ]
  );

  const handleNextQuestion = useCallback(() => {
    if (!activeBook) return;
    sound.unlock();
    if (quizLives <= 0) {
      sound.outOfLives();
      setQuizOutOfLives(true);
      return;
    }
    const nextIdx = quizIndex + 1;
    if (nextIdx >= activePartQuestions.length) {
      const done = completeBookPart(
        db,
        activeBook,
        activePartNumber,
        quizCorrect,
        quizScore
      );
      const ach = applyAchievements(done.nextState);
      const anyLevelUp = done.leveledUp || ach.leveledUp;
      setDb(ach.nextState);
      setQuizCompletion({
        xpBonus: done.xpBonus,
        leveledUp: anyLevelUp,
        newLevel: ach.nextState.profile.player_level,
        completedBook: done.completedBook,
        unlockedBookTitle: done.unlockedBookTitle,
        newRelic: done.newRelic,
      });
      if (anyLevelUp) {
        sound.levelUp();
      } else {
        sound.victory();
      }
      return;
    }
    sound.uiClick();
    setQuizIndex(nextIdx);
    setSelectedChoice(null);
    setLastXpEarned(null);
    setLastCoinsEarned(null);
    setJustLeveledUp(false);
    setHintUsed(false);
    setEliminatedIndices([]);
  }, [activeBook, activePartQuestions.length, activePartNumber, quizIndex, quizLives, db, quizCorrect, quizScore, applyAchievements, sound]);

  const handleNextQuestionRef = useRef<() => void>(() => {});
  useEffect(() => {
    handleNextQuestionRef.current = handleNextQuestion;
  });

  // Auto-advance to the next question after the answer is revealed in the single quiz.
  useEffect(() => {
    if (screen !== 'quiz' || !activeBook) return;
    if (selectedChoice === null || quizOutOfLives || quizCompletion) return;
    if (quizLives <= 0) return;
    const id = window.setTimeout(() => {
      handleNextQuestionRef.current();
    }, 3200);
    return () => window.clearTimeout(id);
  }, [screen, activeBook, selectedChoice, quizOutOfLives, quizCompletion, quizLives, quizIndex]);

  const handleStartNextPart = useCallback(() => {
    if (!activeBook) return;
    startBibleBookPart(activeBook, activePartNumber + 1);
  }, [activeBook, activePartNumber, startBibleBookPart]);

  const handleUnlockNextBook = useCallback(() => {
    if (!activeBook) return;
    const nextBook = allBooks.find((b) => b.unlock_after_book_id === activeBook.id && b.is_available);
    if (nextBook) {
      startBibleBookPart(nextBook, 1);
    } else {
      goToScreen('journey');
    }
  }, [activeBook, allBooks, startBibleBookPart, goToScreen]);

  const launchLevel = useCallback(
    (level: HydratedLevel) => {
      sound.unlock();
      sound.uiConfirm();
      setActiveLevel(level);
      setActiveBook(null);
      setActiveWisdom(null);
      setOutcomeData(null);
      setHud({
        ...INITIAL_HUD,
        objectiveTarget: level.objective_target,
        timeRemaining: level.time_limit_sec,
      });
      setScreen('playing');
      engineRef.current?.startLevel(level);
    },
    [sound]
  );

  const activeLevelRef = useRef<HydratedLevel | null>(activeLevel);
  const dbRef = useRef<CovenantDatabaseState>(db);
  useEffect(() => {
    activeLevelRef.current = activeLevel;
  }, [activeLevel]);
  useEffect(() => {
    dbRef.current = db;
  }, [db]);

  const callbacksRef = useRef<EngineCallbacks>({
    onHudUpdate: (nextHud) => setHud(nextHud),
    onTriggerStory: () => {},
    onTriggerWisdom: (question) => {
      setActiveWisdom(question);
      setScreen('wisdom');
    },
    onVictory: (summary) => {
      const lvl = activeLevelRef.current;
      if (!lvl) return;
      const result = recordLevelOutcome(
        dbRef.current,
        lvl,
        'victory',
        summary.score,
        summary.elapsedSec,
        summary.distanceMeters,
        summary.stars
      );
      setDb(result.nextState);
      setOutcomeData({
        outcome: 'victory',
        score: summary.score,
        elapsedSec: summary.elapsedSec,
        distanceMeters: summary.distanceMeters,
        stars: summary.stars,
        newRelic: result.newRelic,
        unlockedNextTitle: result.unlockedNextTitle,
      });
      setScreen('victory');
    },
    onGameOver: (summary) => {
      const lvl = activeLevelRef.current;
      if (!lvl) return;
      const result = recordLevelOutcome(
        dbRef.current,
        lvl,
        'defeat',
        summary.score,
        summary.elapsedSec,
        summary.distanceMeters,
        0
      );
      setDb(result.nextState);
      setOutcomeData({
        outcome: 'gameover',
        score: summary.score,
        elapsedSec: summary.elapsedSec,
        distanceMeters: summary.distanceMeters,
        stars: 0,
        newRelic: null,
        unlockedNextTitle: null,
      });
      setScreen('gameover');
    },
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        toggleMute();
        return;
      }
      if (screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        goToScreen('journey');
      } else if (screen === 'playing' && (e.code === 'Escape' || e.code === 'KeyP')) {
        sound.uiClick();
        goToScreen('paused');
      } else if (screen === 'paused' && (e.code === 'Escape' || e.code === 'KeyP')) {
        sound.uiClick();
        goToScreen('playing');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, goToScreen, toggleMute, sound]);

  const handleEngineReady = useCallback((engine: CovenantGameEngine | null) => {
    engineRef.current = engine;
  }, []);

  const handleVirtualInput = useCallback((patch: Partial<VirtualInput>) => {
    engineRef.current?.setVirtualInput(patch);
  }, []);

  const handleWisdomResolve = useCallback(
    (shrineIndex: number, isCorrect: boolean, reward: number) => {
      setActiveWisdom(null);
      setScreen('playing');
      engineRef.current?.setScreen('playing');
      engineRef.current?.applyWisdomAnswer(shrineIndex, isCorrect, reward);
    },
    []
  );

  const nextLevel = useMemo(() => {
    if (!activeLevel) return null;
    const sameMode = allLevels.filter((l) => l.mode_id === activeLevel.mode_id);
    const idx = sameMode.findIndex((l) => l.id === activeLevel.id);
    return idx >= 0 && idx < sameMode.length - 1 ? sameMode[idx + 1] : null;
  }, [activeLevel, allLevels]);

  const playerLevel = db.profile.player_level || 1;
  const playerRank = getRankTitle(playerLevel);

  return (
    <LanguageProvider>
    <main className="landscape-stage">
      {/* Isolated WebGL 2.5D Diorama Canvas */}
      <GameCanvas
        sound={sound}
        callbacksRef={callbacksRef}
        onEngineReady={handleEngineReady}
      />

      {screen === 'title' && (
        <TitleScreen
          displayName={db.profile.display_name || 'Pilgrim'}
          avatar={db.profile.avatar}
          playerLevel={playerLevel}
          playerRank={playerRank}
          coins={db.profile.coins ?? 120}
          totalScore={db.profile.total_score}
          relicsCount={Object.keys(db.player_relics).length}
          totalRelics={RELICS.length}
          badgesCount={Object.keys(db.player_achievements || {}).length}
          totalBadges={ACHIEVEMENTS.length}
          dailyClaimable={canClaimDailyReward(db.profile)}
          muted={db.profile.audio_muted}
          musicEnabled={musicEnabled}
          sfxEnabled={sfxEnabled}
          ambientTheme={ambientTheme}
          activeAccount={activeAccount}
          onStartJourney={() => {
            sound.unlock();
            sound.uiConfirm();
            goToScreen('journey');
          }}
          onOpenAccount={handleOpenAccount}
          onOpenCustomizer={handleOpenCustomizer}
          onOpenDailyRewards={handleOpenDailyRewards}
          onOpenAchievements={handleOpenAchievements}
          onOpenLeaderboard={handleOpenLeaderboard}
          onOpenMultiplayer={() => {
            sound.unlock();
            sound.uiClick();
            goToScreen('multiplayer');
          }}
          onOpenModes={() => {
            sound.unlock();
            sound.uiClick();
            goToScreen('modes');
          }}
          onOpenRelics={() => {
            sound.unlock();
            sound.uiClick();
            goToScreen('relics');
          }}
          onToggleMute={toggleMute}
          onToggleMusic={toggleMusic}
          onToggleSfx={toggleSfx}
          onChangeTheme={changeAmbientTheme}
        />
      )}

      {screen === 'journey' && (
        <BookJourneyScreen
          profile={db.profile}
          activeAccount={activeAccount}
          books={allBooks}
          badgesCount={Object.keys(db.player_achievements || {}).length}
          totalBadges={ACHIEVEMENTS.length}
          dailyClaimable={canClaimDailyReward(db.profile)}
          muted={db.profile.audio_muted}
          musicEnabled={musicEnabled}
          sfxEnabled={sfxEnabled}
          ambientTheme={ambientTheme}
          onStartBook={startBibleBookPart}
          onOpenAccount={handleOpenAccount}
          onOpenCustomizer={handleOpenCustomizer}
          onOpenDailyRewards={handleOpenDailyRewards}
          onOpenAchievements={handleOpenAchievements}
          onOpenLeaderboard={handleOpenLeaderboard}
          onOpenMultiplayer={() => {
            sound.unlock();
            sound.uiClick();
            goToScreen('multiplayer');
          }}
          onOpenOtherModes={() => {
            sound.uiClick();
            goToScreen('modes');
          }}
          onBack={() => {
            sound.uiClick();
            goToScreen('title');
          }}
          onToggleMute={toggleMute}
          onToggleMusic={toggleMusic}
          onToggleSfx={toggleSfx}
          onChangeTheme={changeAmbientTheme}
        />
      )}

      {screen === 'multiplayer' && (
        <MultiplayerScreen
          profile={db.profile}
          books={allBooks}
          onPlayCorrectSfx={(streak) => {
            sound.unlock();
            sound.quizCorrect(streak);
          }}
          onPlayIncorrectSfx={() => {
            sound.unlock();
            sound.quizIncorrect(1);
          }}
          onPlayClickSfx={() => {
            sound.unlock();
            sound.uiClick();
          }}
          onPlayVictorySfx={() => {
            sound.unlock();
            sound.victory();
          }}
          onBack={() => goToScreen('title')}
        />
      )}

      {screen === 'quiz' && activeBook && (
        <BibleQuizModal
          book={activeBook}
          partNumber={activePartNumber}
          partQuestions={activePartQuestions}
          profile={db.profile}
          questionIndex={quizIndex}
          selectedChoice={selectedChoice}
          lives={quizLives}
          maxLives={MAX_QUIZ_LIVES}
          outOfLives={quizOutOfLives}
          sessionScore={quizScore}
          sessionCorrect={quizCorrect}
          lastXpEarned={lastXpEarned}
          lastCoinsEarned={lastCoinsEarned}
          justLeveledUp={justLeveledUp}
          hintUsed={hintUsed}
          eliminatedIndices={eliminatedIndices}
          muted={db.profile.audio_muted}
          musicEnabled={musicEnabled}
          sfxEnabled={sfxEnabled}
          ambientTheme={ambientTheme}
          completionSummary={quizCompletion}
          onSelectChoice={handleQuizChoice}
          onUseHint={handleUseHint}
          onNextQuestion={handleNextQuestion}
          onStartNextPart={handleStartNextPart}
          onUnlockNextBook={handleUnlockNextBook}
          onReplayPart={() => startBibleBookPart(activeBook, activePartNumber)}
          onExitToJourney={() => {
            sound.uiClick();
            goToScreen('journey');
          }}
          onOpenCustomizer={handleOpenCustomizer}
          onToggleMute={toggleMute}
          onToggleMusic={toggleMusic}
          onToggleSfx={toggleSfx}
          onChangeTheme={changeAmbientTheme}
        />
      )}

      {screen === 'modes' && (
        <ModeSelectScreen
          modes={GAME_MODES}
          selectedModeId={selectedModeId}
          levels={allLevels}
          onSelectMode={(id) => {
            sound.uiClick();
            setSelectedModeId(id);
          }}
          onLaunchLevel={launchLevel}
          onBack={() => {
            sound.uiClick();
            goToScreen('title');
          }}
        />
      )}

      {screen === 'playing' && activeLevel && (
        <>
          <GameHud
            level={activeLevel}
            hud={hud}
            muted={db.profile.audio_muted}
            onPause={() => {
              sound.uiClick();
              goToScreen('paused');
            }}
            onToggleMute={toggleMute}
            onInteract={() => engineRef.current?.triggerInteract()}
          />
          <TouchControls
            visible
            actionLabel={activeLevel.hero.action_label}
            nearInteractLabel={hud.nearInteractLabel}
            onInput={handleVirtualInput}
          />
        </>
      )}

      {screen === 'wisdom' && activeWisdom && (
        <StoryEncounterModal
          question={activeWisdom}
          onResolve={handleWisdomResolve}
        />
      )}

      {screen === 'paused' && activeLevel && (
        <PauseModal
          levelTitle={activeLevel.title}
          onResume={() => {
            sound.uiClick();
            goToScreen('playing');
          }}
          onRestart={() => launchLevel(activeLevel)}
          onModes={() => {
            sound.uiClick();
            goToScreen('modes');
          }}
        />
      )}

      {(screen === 'victory' || screen === 'gameover') && activeLevel && outcomeData && (
        <OutcomeModal
          outcome={outcomeData.outcome}
          level={activeLevel}
          score={outcomeData.score}
          elapsedSec={outcomeData.elapsedSec}
          distanceMeters={outcomeData.distanceMeters}
          stars={outcomeData.stars}
          newRelic={outcomeData.newRelic}
          unlockedNextTitle={outcomeData.unlockedNextTitle}
          hasNextLevel={Boolean(nextLevel)}
          onNextLevel={() => {
            if (nextLevel) launchLevel(nextLevel);
          }}
          onRetry={() => launchLevel(activeLevel)}
          onModes={() => {
            sound.uiClick();
            goToScreen('modes');
          }}
        />
      )}

      {screen === 'relics' && (
        <RelicVaultModal
          relics={RELICS}
          unlockedMap={db.player_relics}
          totalScore={db.profile.total_score}
          onClose={() => {
            sound.uiClick();
            goToScreen('title');
          }}
        />
      )}

      {dailyModalOpen && (
        <DailyRewardsModal
          canClaim={canClaimDailyReward(db.profile)}
          activeDay={getNextDailyRewardDay(db.profile)}
          currentStreakDay={db.profile.daily_streak_day || 0}
          coins={db.profile.coins ?? 120}
          lastClaimedReward={lastDailyClaimed}
          justLeveledUp={dailyJustLeveledUp}
          playerLevel={playerLevel}
          onClaim={handleClaimDailyReward}
          onOpenAchievements={() => {
            setDailyModalOpen(false);
            handleOpenAchievements();
          }}
          onClose={() => {
            sound.uiClick();
            setDailyModalOpen(false);
          }}
        />
      )}

      {achievementsOpen && (
        <AchievementsModal
          db={db}
          onClose={() => {
            sound.uiClick();
            setAchievementsOpen(false);
          }}
        />
      )}

      {leaderboardOpen && (
        <LeaderboardModal
          db={db}
          onToggleFriend={handleToggleFriend}
          onClose={() => {
            sound.uiClick();
            setLeaderboardOpen(false);
          }}
        />
      )}

      {customizerOpen && (
        <CharacterCustomizerModal
          initialName={db.profile.display_name || 'Pilgrim'}
          initialAvatar={db.profile.avatar}
          playerLevel={playerLevel}
          playerRank={playerRank}
          onSave={handleSaveCustomization}
          onClose={() => {
            sound.uiClick();
            setCustomizerOpen(false);
          }}
        />
      )}

      {accountModalOpen && (
        <AccountAuthModal
          activeAccount={activeAccount}
          playerLevel={playerLevel}
          playerRank={playerRank}
          avatar={db.profile.avatar}
          hasGuestProgress={
            !activeAccount &&
            ((db.profile.total_score || 0) > 0 ||
              (db.profile.correct_answers_total || 0) > 0 ||
              (db.profile.total_daily_claims || 0) > 0)
          }
          onAuthSuccess={handleAuthSuccess}
          onSignOut={handleSignOut}
          onClose={() => {
            sound.uiClick();
            setAccountModalOpen(false);
          }}
        />
      )}

      <AchievementToast
        achievement={activeToast}
        onOpenAchievements={() => {
          setToastQueue((prev) => prev.slice(1));
          handleOpenAchievements();
        }}
        onDismiss={() => setToastQueue((prev) => prev.slice(1))}
      />
    </main>
    </LanguageProvider>
  );
}
