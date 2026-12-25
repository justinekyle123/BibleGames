'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Crown,
  Flame,
  Globe,
  Lock,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CharacterAvatar } from '@/features/characters/components/CharacterAvatar';
import { LanguageToggle } from '@/features/i18n/components/LanguageToggle';
import { useI18n } from '@/features/i18n/LanguageContext';
import { QuizPlayStage } from '@/features/ui/components/QuizPlayStage';
import { localizeQuizQuestion } from '@/features/persistence/bibleQuizDataTl';
import {
  addNextBotPlayer,
  createInitialMockRooms,
  createLocalRoom,
  DEFAULT_ROOM_TIMER_SECONDS,
  makePlayerFromProfile,
  ROOM_TIMER_OPTIONS,
  ROOM_TOPIC_OPTIONS,
} from '@/features/multiplayer/mockMultiplayer';
import { getSceneForPart } from '@/features/ui/quizBackdrops';
import { PARTS_PER_BOOK, QUESTIONS_PER_PART } from '@/features/persistence/mockDatabase';
import {
  HydratedBibleBook,
  MultiplayerPlayerRow,
  MultiplayerRoomRow,
  PlayerProfileRow,
  QuizQuestionRow,
  RoomTopic,
  RoomVisibility,
} from '@/features/persistence/schema';

interface MultiplayerScreenProps {
  profile: PlayerProfileRow;
  books: HydratedBibleBook[];
  onPlayCorrectSfx: (streak: number) => void;
  onPlayIncorrectSfx: () => void;
  onPlayClickSfx: () => void;
  onPlayVictorySfx: () => void;
  onBack: () => void;
}

type LobbyFilter = 'all' | 'waiting' | 'book_genesis' | 'book_exodus';
type MpPhase = 'lobby' | 'room' | 'match' | 'results';

export function MultiplayerScreen({
  profile,
  books,
  onPlayCorrectSfx,
  onPlayIncorrectSfx,
  onPlayClickSfx,
  onPlayVictorySfx,
  onBack,
}: MultiplayerScreenProps) {
  const { t, language } = useI18n();
  const playableBooks = useMemo(() => books.filter((b) => b.is_available), [books]);
  const [rooms, setRooms] = useState<MultiplayerRoomRow[]>(() => createInitialMockRooms());
  const [filter, setFilter] = useState<LobbyFilter>('all');
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [phase, setPhase] = useState<MpPhase>('lobby');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Create room modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBookId, setNewBookId] = useState('book_genesis');
  const [newPart, setNewPart] = useState(1);
  const [newMaxPlayers, setNewMaxPlayers] = useState(6);
  const [newVisibility, setNewVisibility] = useState<RoomVisibility>('public');
  const [newTimer, setNewTimer] = useState(DEFAULT_ROOM_TIMER_SECONDS);
  const [newTopic, setNewTopic] = useState<RoomTopic>('current');

  // Local simulated match state
  const [matchQIndex, setMatchQIndex] = useState(0);
  const [matchChoice, setMatchChoice] = useState<number | null>(null);
  const [matchStreak, setMatchStreak] = useState(0);
  const [matchLastGained, setMatchLastGained] = useState(0);
  const [matchTimeLeft, setMatchTimeLeft] = useState<number | null>(null);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) ?? null,
    [rooms, activeRoomId]
  );

  const activeBook = useMemo(() => {
    if (!activeRoom) return playableBooks[0] ?? null;
    return books.find((b) => b.id === activeRoom.book_id) ?? playableBooks[0] ?? null;
  }, [activeRoom, books, playableBooks]);

  const hasNewTestamentQuestions = useMemo(
    () => books.some((b) => b.testament === 'new' && b.questions.length > 0),
    [books]
  );

  const matchQuestions: QuizQuestionRow[] = useMemo(() => {
    if (!activeRoom) return [];
    const byId = new Map(
      books.flatMap((b) => b.questions).map((q) => [q.id, q] as const)
    );
    if (activeRoom.question_ids && activeRoom.question_ids.length > 0) {
      const picked = activeRoom.question_ids
        .map((id) => byId.get(id))
        .filter((q): q is QuizQuestionRow => Boolean(q));
      if (picked.length > 0) return picked;
    }
    if (!activeBook) return [];
    const start = (activeRoom.part_number - 1) * QUESTIONS_PER_PART;
    return activeBook.questions.slice(start, start + QUESTIONS_PER_PART);
  }, [activeBook, activeRoom, books]);

  const roomTimerSeconds = activeRoom?.timer_seconds ?? DEFAULT_ROOM_TIMER_SECONDS;
  const roomTopic: RoomTopic = activeRoom?.topic ?? 'current';
  const topicLabel = (topic: RoomTopic) => {
    switch (topic) {
      case 'book':
        return t('Whole Book');
      case 'old':
        return t('Old Testament');
      case 'new':
        return t('New Testament');
      case 'shuffle':
        return t('Shuffle All');
      default:
        return t('Current Part');
    }
  };

  const baseQuestion = matchQuestions[matchQIndex];
  const currentQuestion = useMemo(
    () => (baseQuestion ? localizeQuizQuestion(language, baseQuestion) : undefined),
    [baseQuestion, language]
  );
  const currentDifficultyLabel = currentQuestion
    ? t(currentQuestion.difficulty.charAt(0).toUpperCase() + currentQuestion.difficulty.slice(1))
    : '';

  const visibleRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (filter === 'waiting') return r.status === 'waiting';
      if (filter === 'book_genesis' || filter === 'book_exodus') return r.book_id === filter;
      return true;
    });
  }, [rooms, filter]);

  useEffect(() => {
    if (!copiedCode) return;
    const id = window.setTimeout(() => setCopiedCode(false), 1800);
    return () => window.clearTimeout(id);
  }, [copiedCode]);

  const updateRoom = (roomId: string, updater: (r: MultiplayerRoomRow) => MultiplayerRoomRow) => {
    setRooms((prev) => prev.map((r) => (r.id === roomId ? updater(r) : r)));
  };

  const handleJoinRoom = (roomId: string) => {
    onPlayClickSfx();
    setJoinError(null);
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id !== roomId) return r;
        const alreadyIn = r.players.some((p) => p.profile_id === profile.id);
        if (alreadyIn) return r;
        if (r.players.length >= r.max_players) return r;
        return {
          ...r,
          players: [...r.players, makePlayerFromProfile(profile, false)],
        };
      })
    );
    setActiveRoomId(roomId);
    setPhase('room');
  };

  const handleJoinByCode = () => {
    const clean = joinCode.trim().toUpperCase();
    if (!clean) {
      setJoinError(t('Enter a room code to join.'));
      return;
    }
    const found = rooms.find((r) => r.room_code.toUpperCase() === clean);
    if (!found) {
      setJoinError(t('No local room found with code "{clean}". Try EDEN01 or create a room.', { clean }));
      return;
    }
    if (found.players.length >= found.max_players && !found.players.some((p) => p.profile_id === profile.id)) {
      setJoinError(t('That room is already full.'));
      return;
    }
    setJoinCode('');
    handleJoinRoom(found.id);
  };

  const handleCreateRoom = () => {
    onPlayClickSfx();
    const created = createLocalRoom(profile, {
      name: newName,
      bookId: newBookId,
      partNumber: newPart,
      maxPlayers: newMaxPlayers,
      visibility: newVisibility,
      timerSeconds: newTimer,
      topic: newTopic,
    });
    setRooms((prev) => [created, ...prev]);
    setActiveRoomId(created.id);
    setNewName('');
    setCreateOpen(false);
    setPhase('room');
  };

  const handleLeaveRoom = () => {
    onPlayClickSfx();
    if (activeRoomId) {
      setRooms((prev) =>
        prev.map((r) => {
          if (r.id !== activeRoomId) return r;
          return {
            ...r,
            players: r.players.filter((p) => p.profile_id !== profile.id),
          };
        })
      );
    }
    setActiveRoomId(null);
    setPhase('lobby');
  };

  const handleToggleReady = () => {
    if (!activeRoomId) return;
    onPlayClickSfx();
    updateRoom(activeRoomId, (r) => ({
      ...r,
      players: r.players.map((p) =>
        p.profile_id === profile.id ? { ...p, is_ready: !p.is_ready } : p
      ),
    }));
  };

  const handleAddBot = () => {
    if (!activeRoomId) return;
    onPlayClickSfx();
    updateRoom(activeRoomId, (r) => addNextBotPlayer(r));
  };

  const handleCopyCode = () => {
    if (!activeRoom) return;
    onPlayClickSfx();
    try {
      void navigator.clipboard?.writeText(activeRoom.room_code);
    } catch {
      // ignore clipboard errors in restricted frames
    }
    setCopiedCode(true);
  };

  const handleStartMatch = () => {
    if (!activeRoomId) return;
    onPlayClickSfx();
    updateRoom(activeRoomId, (r) => ({
      ...r,
      status: 'in_progress',
      players: r.players.map((p) => ({
        ...p,
        match_score: 0,
        questions_done: 0,
      })),
    }));
    setMatchQIndex(0);
    setMatchChoice(null);
    setMatchStreak(0);
    setMatchLastGained(0);
    const startTimer = activeRoom?.timer_seconds ?? DEFAULT_ROOM_TIMER_SECONDS;
    setMatchTimeLeft(startTimer > 0 ? startTimer : null);
    setPhase('match');
  };

  const handleMatchAnswer = (idx: number) => {
    if (!activeRoomId || !currentQuestion || matchChoice !== null) return;
    setMatchChoice(idx);
    const isCorrect = idx === currentQuestion.correct_choice_index;
    const nextStreak = isCorrect ? matchStreak + 1 : 0;
    setMatchStreak(nextStreak);
    const gained = isCorrect ? 100 + Math.min(60, (nextStreak - 1) * 15) : 0;
    setMatchLastGained(gained);
    if (isCorrect) {
      onPlayCorrectSfx(nextStreak);
    } else {
      onPlayIncorrectSfx();
    }

    // Update current player and simulate local rival room members progressing
    updateRoom(activeRoomId, (r) => ({
      ...r,
      players: r.players.map((p, pIdx) => {
        if (p.profile_id === profile.id) {
          return {
            ...p,
            match_score: p.match_score + gained,
            questions_done: matchQIndex + 1,
          };
        }
        const simCorrect = ((matchQIndex + pIdx * 3 + r.part_number) % 4) !== 0;
        const simGain = simCorrect ? 100 + ((matchQIndex + pIdx) % 3) * 15 : 0;
        return {
          ...p,
          match_score: p.match_score + simGain,
          questions_done: matchQIndex + 1,
        };
      }),
    }));
  };

  const handleMatchNext = () => {
    if (!activeRoomId) return;
    const nextIdx = matchQIndex + 1;
    if (nextIdx >= matchQuestions.length) {
      updateRoom(activeRoomId, (r) => ({ ...r, status: 'finished' }));
      onPlayVictorySfx();
      setPhase('results');
      return;
    }
    onPlayClickSfx();
    setMatchQIndex(nextIdx);
    setMatchChoice(null);
    setMatchLastGained(0);
    const nextTimer = activeRoom?.timer_seconds ?? DEFAULT_ROOM_TIMER_SECONDS;
    setMatchTimeLeft(nextTimer > 0 ? nextTimer : null);
  };

  const handleMatchTimeout = () => {
    if (!activeRoomId || !currentQuestion || matchChoice !== null) return;
    setMatchChoice(-1);
    setMatchLastGained(0);
    onPlayIncorrectSfx();
    updateRoom(activeRoomId, (r) => ({
      ...r,
      players: r.players.map((p, pIdx) => {
        if (p.profile_id === profile.id) {
          return { ...p, questions_done: matchQIndex + 1 };
        }
        const simCorrect = ((matchQIndex + pIdx * 3 + r.part_number) % 4) !== 0;
        const simGain = simCorrect ? 100 + ((matchQIndex + pIdx) % 3) * 15 : 0;
        return {
          ...p,
          match_score: p.match_score + simGain,
          questions_done: matchQIndex + 1,
        };
      }),
    }));
  };

  const handleMatchNextRef = useRef<() => void>(() => {});
  const handleMatchTimeoutRef = useRef<() => void>(() => {});
  useEffect(() => {
    handleMatchNextRef.current = handleMatchNext;
    handleMatchTimeoutRef.current = handleMatchTimeout;
  });

  // Count down the question timer once per second while the question is open.
  useEffect(() => {
    if (phase !== 'match' || matchChoice !== null || roomTimerSeconds <= 0) return;
    if (matchTimeLeft === null || matchTimeLeft <= 0) return;
    const id = window.setTimeout(() => {
      setMatchTimeLeft((prev) => (prev === null ? prev : Math.max(0, prev - 1)));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, matchChoice, roomTimerSeconds, matchTimeLeft]);

  // Reveal the answer automatically when time is up.
  useEffect(() => {
    if (phase !== 'match' || matchChoice !== null || roomTimerSeconds <= 0) return;
    if (matchTimeLeft !== 0) return;
    handleMatchTimeoutRef.current();
  }, [phase, matchChoice, roomTimerSeconds, matchTimeLeft]);

  // Move to the next question automatically after the answer is revealed.
  useEffect(() => {
    if (phase !== 'match' || !activeRoom || !currentQuestion || matchChoice === null) return;
    const id = window.setTimeout(() => {
      handleMatchNextRef.current();
    }, 3200);
    return () => window.clearTimeout(id);
  }, [phase, activeRoom, currentQuestion, matchChoice]);

  const sortedMatchPlayers: MultiplayerPlayerRow[] = useMemo(() => {
    if (!activeRoom) return [];
    return [...activeRoom.players].sort((a, b) => b.match_score - a.match_score);
  }, [activeRoom]);

  const activeScene = activeRoom
    ? getSceneForPart(activeRoom.book_id, activeRoom.part_number)
    : getSceneForPart('book_genesis', 1);

  const questionScene = currentQuestion
    ? getSceneForPart(
        currentQuestion.book_id,
        currentQuestion.part_number ?? activeRoom?.part_number ?? 1
      )
    : activeScene;

  const meInRoom = activeRoom?.players.find((p) => p.profile_id === profile.id) ?? null;

  return (
    <div className="fixed inset-0 z-20 flex flex-col overflow-hidden bg-[#18120c]">
      {/* Thematic 3D Scene Backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <Image
          src={activeScene.src}
          alt={activeScene.title}
          fill
          sizes="100vw"
          priority
          referrerPolicy="no-referrer"
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              phase === 'match'
                ? 'linear-gradient(180deg, rgba(16,11,7,0.62) 0%, rgba(16,11,7,0.18) 38%, rgba(16,11,7,0.72) 100%)'
                : 'linear-gradient(180deg, rgba(16,11,7,0.76) 0%, rgba(16,11,7,0.58) 50%, rgba(16,11,7,0.86) 100%)',
          }}
        />
      </div>

      {/* Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#d4a24c]/30 bg-[#1a140f]/88 px-3 py-2 md:px-6 md:py-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (phase === 'lobby') {
                onPlayClickSfx();
                onBack();
              } else if (phase === 'room') {
                handleLeaveRoom();
              } else {
                onPlayClickSfx();
                setPhase('room');
              }
            }}
            className="flex h-9 items-center gap-1.5 rounded-md border border-[#d4a24c]/45 bg-[#241b13] px-3 font-display text-xs font-semibold text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>
              {phase === 'lobby' ? t('Back') : phase === 'room' ? t('Leave') : t('Room')}
            </span>
          </button>

          <div>
            <h1 className="font-display text-sm font-bold tracking-wide text-[#f6e8c8] md:text-base">
              {phase === 'lobby'
                ? t('Multiplayer Fellowship')
                : activeRoom?.name ?? t('Room')}
            </h1>
            <p className="text-[10px] text-[#d6c29d]">
              {t('Local rooms preview · Cloud sync coming soon')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {phase === 'lobby' && (
            <button
              type="button"
              onClick={() => {
                onPlayClickSfx();
                setCreateOpen(true);
              }}
              className="flex h-9 items-center gap-1.5 rounded-md border border-[#e3b963] bg-[#d4a24c] px-3.5 font-display text-xs font-semibold text-[#1a140f] transition-colors hover:bg-[#e1b561]"
            >
              <Plus className="h-4 w-4" />
              <span>{t('Create Room')}</span>
            </button>
          )}

          {(phase === 'room' || phase === 'match') && activeRoom && (
            <button
              type="button"
              onClick={handleCopyCode}
              className="flex h-9 items-center gap-1.5 rounded-md border border-[#d4a24c]/55 bg-[#241b13] px-3 font-display text-xs font-bold tracking-widest text-[#f3cd78] transition-colors hover:border-[#e5ba62]"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-[#7cc464]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedCode ? t('Copied') : activeRoom.room_code}</span>
            </button>
          )}

          <LanguageToggle />
        </div>
      </div>

      {/* Main Content */}
      <div className="parchment-scroll min-h-0 flex-1 overflow-y-auto p-2.5 sm:p-3 md:p-6">
        {/* PHASE 1: LOBBY BROWSER */}
        {phase === 'lobby' && (
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-3.5">
            {/* Join by Code + Filters */}
            <div className="flex flex-col gap-2.5 rounded-lg border border-[#a87c39]/80 bg-[#f7f0e0]/95 p-3 text-[#241911] shadow-xl sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all' as LobbyFilter, label: 'All Rooms' },
                  { id: 'waiting' as LobbyFilter, label: 'Waiting' },
                  { id: 'book_genesis' as LobbyFilter, label: 'Genesis' },
                  { id: 'book_exodus' as LobbyFilter, label: 'Exodus' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-md border px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                      filter === tab.id
                        ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f]'
                        : 'border-[#c6b08c]/70 bg-[#efe4cc] text-[#5c4324] hover:border-[#a87c39]'
                    }`}
                  >
                    {t(tab.label)}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase());
                    setJoinError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleJoinByCode();
                  }}
                  maxLength={8}
                  placeholder={t('Room code (EDEN01)')}
                  className="h-9 w-40 rounded-md border border-[#b99357]/70 bg-[#fffaf0] px-2.5 font-display text-xs uppercase tracking-wider text-[#241911] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#8c785c] focus:border-[#8c6125] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleJoinByCode}
                  className="h-9 rounded-md border border-[#261b12] bg-[#261b12] px-3 font-display text-xs font-semibold text-[#f5ecd9] transition-colors hover:bg-[#3a2a1c]"
                >
                  {t('Join')}
                </button>
              </div>
            </div>

            {joinError && (
              <div className="rounded-md border border-[#a63a2e]/60 bg-[#f6deda] px-3.5 py-2 text-xs font-medium text-[#6e1f17]">
                {joinError}
              </div>
            )}

            {/* Room Cards Grid */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {visibleRooms.map((room) => {
                const b = books.find((bk) => bk.id === room.book_id);
                const scene = getSceneForPart(room.book_id, room.part_number);
                const isFull = room.players.length >= room.max_players;
                const isWaiting = room.status === 'waiting';

                return (
                  <div
                    key={room.id}
                    className="flex flex-col overflow-hidden rounded-lg border-2 border-[#a87c39]/80 bg-[#f7f0e0]/95 text-[#241911] shadow-xl"
                  >
                    <div className="relative h-20 w-full overflow-hidden">
                      <Image
                        src={scene.src}
                        alt={scene.title}
                        fill
                        sizes="480px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1a120a]/88 via-[#1a120a]/30 to-transparent" />
                      <div className="absolute left-3 top-2 flex items-center gap-1.5">
                        <span className="rounded bg-[#1a140f]/82 px-2 py-0.5 font-display text-[10px] font-bold tracking-widest text-[#f3cd78]">
                          {room.room_code}
                        </span>
                        <span className="flex items-center gap-1 rounded bg-[#1a140f]/80 px-2 py-0.5 font-display text-[10px] font-semibold text-[#efe3ca]">
                          {room.visibility === 'private' ? (
                            <Lock className="h-2.5 w-2.5" />
                          ) : (
                            <Globe className="h-2.5 w-2.5" />
                          )}
                          {room.visibility === 'private' ? t('Private') : t('Public')}
                        </span>
                      </div>
                      <div className="absolute right-3 top-2 rounded bg-[#1a140f]/82 px-2 py-0.5 font-display text-[10px] font-bold uppercase text-[#f7eed9]">
                        {isWaiting ? (
                          <span className="text-[#8ad06e]">{t('Waiting')}</span>
                        ) : (
                          <span className="text-[#f0c76e]">{t('In Match')}</span>
                        )}
                      </div>
                      <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between">
                        <h2 className="truncate font-display text-sm font-bold text-[#fff4d8] drop-shadow">
                          {room.name}
                        </h2>
                        <span className="shrink-0 text-[10px] font-medium text-[#e9d7b4]">
                          {b?.title ?? 'Genesis'} · {t('Part')} {room.part_number}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 p-3">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {room.players.slice(0, 4).map((p) => (
                            <div
                              key={p.profile_id}
                              className="overflow-hidden rounded-full border-2 border-[#f7f0e0]"
                            >
                              <CharacterAvatar
                                avatar={p.avatar}
                                variant="portrait"
                                size={28}
                              />
                            </div>
                          ))}
                        </div>
                        <div className="text-[11px] text-[#5c4324] tabular-nums">
                          <strong className="text-[#22170f]">
                            {room.players.length}/{room.max_players}
                          </strong>{' '}
                          · {t('Host')} {room.host_name}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => handleJoinRoom(room.id)}
                        className={`flex min-h-[36px] items-center gap-1.5 rounded-md border px-3.5 py-1.5 font-display text-xs font-semibold transition-colors ${
                          isFull
                            ? 'cursor-not-allowed border-[#cbb48c] bg-[#dfd3ba] text-[#7c6a50]'
                            : 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f] hover:bg-[#e1b561]'
                        }`}
                      >
                        <span>{isFull ? t('Full') : t('Join Room')}</span>
                        {!isFull && <ArrowRight className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PHASE 2: ACTIVE ROOM STAGING */}
        {phase === 'room' && activeRoom && (
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-3.5">
            <div className="flex flex-col gap-3 rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0]/96 p-4 text-[#241911] shadow-2xl sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-display text-xs font-semibold tracking-wider text-[#7a5422] uppercase">
                  {activeBook?.title ?? 'Genesis'} · {t('Part {part} of {total}', { part: activeRoom.part_number, total: PARTS_PER_BOOK })}
                </div>
                <h2 className="font-display text-lg font-bold text-[#22170f]">
                  {activeScene.title} ({t('{n} Questions', { n: QUESTIONS_PER_PART })})
                </h2>
                <p className="text-[11px] text-[#5c4324]">
                  {t('Share code {code} or add practice pilgrims to test this room locally before cloud sync is added.', { code: activeRoom.room_code })}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                  <span className="flex items-center gap-1 rounded border border-[#b99357]/60 bg-[#efe4cc] px-2 py-0.5 text-[#5c4324] tabular-nums">
                    <Timer className="h-3 w-3" />
                    {roomTimerSeconds > 0 ? `${roomTimerSeconds}s` : t('No Timer')}
                  </span>
                  <span className="rounded border border-[#b99357]/60 bg-[#efe4cc] px-2 py-0.5 text-[#5c4324]">
                    {t('Topic')}: {topicLabel(roomTopic)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {activeRoom.players.length < activeRoom.max_players && (
                  <button
                    type="button"
                    onClick={handleAddBot}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#b99357]/70 bg-[#efe4cc] px-3 py-1.5 font-display text-xs font-semibold text-[#3a2a1b] transition-colors hover:bg-[#e3d2ae]"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{t('Add Bot')}</span>
                  </button>
                )}

                {meInRoom && (
                  <button
                    type="button"
                    onClick={handleToggleReady}
                    className={`flex min-h-[38px] items-center gap-1.5 rounded-md border px-3.5 py-1.5 font-display text-xs font-semibold transition-colors ${
                      meInRoom.is_ready
                        ? 'border-[#4a7540] bg-[#dfecd9] text-[#23411c]'
                        : 'border-[#b99357]/70 bg-[#efe4cc] text-[#4a351d]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{meInRoom.is_ready ? t('Ready') : t('Mark Ready')}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleStartMatch}
                  className="flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#8c6125] bg-[#d4a24c] px-4 py-1.5 font-display text-xs font-semibold tracking-wider text-[#1a140f] transition-colors hover:bg-[#e1b561]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{t('Start Match')}</span>
                </button>
              </div>
            </div>

            {/* Seated Players Grid */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {activeRoom.players.map((p) => (
                <div
                  key={p.profile_id}
                  className={`flex flex-col items-center rounded-lg border-2 p-3 text-center shadow-md ${
                    p.is_current_player
                      ? 'border-[#5a844f] bg-[#e5f0df]'
                      : 'border-[#a87c39]/75 bg-[#f7f0e0]/95'
                  }`}
                >
                  <div className="relative overflow-hidden rounded-full border-2 border-[#c28e34]">
                    <CharacterAvatar avatar={p.avatar} variant="portrait" size={50} />
                  </div>
                  <div className="mt-2 flex items-center gap-1 font-display text-xs font-bold text-[#22170f]">
                    {p.is_host && <Crown className="h-3.5 w-3.5 text-[#c28a24]" />}
                    <span className="truncate">{p.display_name}</span>
                  </div>
                  <div className="text-[10px] text-[#6d5330]">
                    Lv.{p.player_level}
                    {p.is_bot ? ` · ${t('Practice')}` : p.is_current_player ? ` · ${t('You')}` : ''}
                  </div>
                  <div
                    className={`mt-1.5 font-display text-[10px] font-bold uppercase tracking-wider ${
                      p.is_ready ? 'text-[#3c6932]' : 'text-[#8c6b3a]'
                    }`}
                  >
                    {p.is_ready ? t('Ready') : t('Waiting')}
                  </div>
                </div>
              ))}

              {/* Empty Seats */}
              {Array.from({
                length: Math.max(0, activeRoom.max_players - activeRoom.players.length),
              }).map((_, idx) => (
                <div
                  key={`empty_${idx}`}
                  className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#d4a24c]/55 bg-[#1a140f]/55 p-3 text-center text-[#d8c49f]"
                >
                  <Users className="h-5 w-5 opacity-60" />
                  <span className="mt-1 font-display text-[10px] tracking-wider uppercase opacity-80">
                    {t('Open Seat')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PHASE 3: LOCAL SIMULATED LIVE MATCH */}
        {phase === 'match' && activeRoom && currentQuestion && (
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-3 py-1 md:py-3">
            {/* Compact Rival Scoreboard Strip */}
            <div className="flex w-full flex-wrap items-center justify-center gap-2">
              {sortedMatchPlayers.map((p, idx) => (
                <div
                  key={p.profile_id}
                  className={`flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs shadow-[0_2px_0_0_rgba(0,0,0,0.35)] ${
                    p.is_current_player
                      ? 'border-[#e5ba62] bg-[#2a1f14]/92 text-[#fff4d8]'
                      : 'border-[#d4a24c]/40 bg-[#1a140f]/86 text-[#e8dcc2]'
                  }`}
                >
                  <span className="font-display text-[10px] font-bold text-[#e6bc66]">
                    #{idx + 1}
                  </span>
                  <div className="overflow-hidden rounded-full border border-[#d4a24c]/60">
                    <CharacterAvatar avatar={p.avatar} variant="portrait" size={20} />
                  </div>
                  <span className="max-w-[76px] truncate font-display text-[11px] font-semibold">
                    {p.display_name}
                  </span>
                  <span className="font-display text-[11px] font-bold text-[#f2cb73] tabular-nums">
                    {p.match_score}
                  </span>
                </div>
              ))}
              {matchStreak > 1 && (
                <div className="flex items-center gap-1 rounded-md border border-[#d4a24c]/40 bg-[#1a140f]/86 px-2.5 py-1 font-display text-[11px] font-bold text-[#f0c76e] tabular-nums shadow-[0_2px_0_0_rgba(0,0,0,0.35)]">
                  <Flame className="h-3.5 w-3.5" />
                  {matchStreak}
                </div>
              )}
              {roomTimerSeconds > 0 && matchChoice === null && matchTimeLeft !== null && (
                <div
                  className={`flex items-center gap-1 rounded-md border px-2.5 py-1 font-display text-[11px] font-bold tabular-nums shadow-[0_2px_0_0_rgba(0,0,0,0.35)] ${
                    matchTimeLeft <= 5
                      ? 'border-[#c4543f] bg-[#3a1712]/92 text-[#ffb3a1]'
                      : 'border-[#d4a24c]/40 bg-[#1a140f]/86 text-[#f3cd78]'
                  }`}
                >
                  <Timer className="h-3.5 w-3.5" />
                  {matchTimeLeft}s
                </div>
              )}
            </div>

            {/* Shared quiz stage — same look as the single Bible quiz */}
            <QuizPlayStage
              question={currentQuestion}
              questionIndex={matchQIndex}
              partCount={matchQuestions.length}
              metaLeft={
                <>
                  {t('Part')} {currentQuestion.part_number ?? activeRoom.part_number}:{' '}
                  {questionScene.title} · {currentQuestion.scripture_ref} ·{' '}
                  {currentDifficultyLabel}
                </>
              }
              metaRight={
                <span className="hidden text-[#6f5530] tabular-nums sm:inline">
                  +100–160 {t('pts')}
                </span>
              }
              selectedChoice={matchChoice}
              onSelectChoice={handleMatchAnswer}
              nextLabel={
                matchQIndex + 1 >= matchQuestions.length ? t('Finish Match') : t('Next')
              }
              onNext={handleMatchNext}
              explanation={
                <>
                  <span className="font-display font-bold text-[#7a521f]">
                    {matchChoice === -1
                      ? t("Time's Up")
                      : matchChoice === currentQuestion.correct_choice_index
                        ? t('Correct')
                        : t('Learn')}
                    {matchLastGained > 0 ? ` (+${matchLastGained} ${t('pts')})` : ''}:{' '}
                  </span>
                  {currentQuestion.explanation}
                  <span className="ml-1.5 text-[10px] text-[#7a684e]">
                    · {t('Auto next')}
                  </span>
                </>
              }
            />
          </div>
        )}

        {/* PHASE 4: MATCH RESULTS */}
        {phase === 'results' && activeRoom && (
          <div className="mx-auto w-full max-w-2xl rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0]/96 p-5 text-center text-[#241911] shadow-2xl">
            <Trophy className="mx-auto h-9 w-9 text-[#c28a24]" />
            <h2 className="mt-1 font-display text-2xl font-bold text-[#22170f]">
              {t('Room Match Complete')}
            </h2>
            <p className="text-xs text-[#694f2d]">
              {activeRoom.name} · {activeBook?.title ?? 'Genesis'} {t('Part')}{' '}
              {activeRoom.part_number}
            </p>

            <div className="my-4 space-y-2 text-left">
              {sortedMatchPlayers.map((p, idx) => (
                <div
                  key={p.profile_id}
                  className={`flex items-center justify-between rounded-md border px-3.5 py-2 ${
                    idx === 0
                      ? 'border-[#c28a24] bg-[#fff4d6]'
                      : p.is_current_player
                        ? 'border-[#5a844f] bg-[#e5f0df]'
                        : 'border-[#cbb48c]/70 bg-[#efe4cc]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-sm font-bold text-[#7a521f] tabular-nums">
                      #{idx + 1}
                    </span>
                    <div className="overflow-hidden rounded-full border border-[#b98a38]">
                      <CharacterAvatar avatar={p.avatar} variant="portrait" size={32} />
                    </div>
                    <span className="font-display text-sm font-bold text-[#22170f]">
                      {p.display_name}
                      {p.is_current_player ? ` (${t('You')})` : ''}
                    </span>
                  </div>
                  <span className="font-display text-sm font-bold text-[#22170f] tabular-nums">
                    {p.match_score.toLocaleString()} {t('pts')}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={handleStartMatch}
                className="flex min-h-[42px] items-center gap-2 rounded-md border border-[#8c6125] bg-[#d4a24c] px-5 py-2 font-display text-xs font-semibold text-[#1a140f] hover:bg-[#e1b561]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t('Play Again')}</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('room')}
                className="min-h-[42px] rounded-md border border-[#b99357]/60 bg-[#ece0c6] px-4 py-2 font-display text-xs font-semibold text-[#241911] hover:bg-[#e0cea7]"
              >
                {t('Back to Room')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Room Modal */}
      <AnimatePresence>
        {createOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#120d09]/78 p-2 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-room-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="parchment-scroll my-auto max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0] p-3.5 text-[#241911] shadow-2xl sm:p-5"
            >
              <div className="flex items-center justify-between border-b border-[#b99357]/40 pb-3">
                <h2
                  id="create-room-title"
                  className="font-display text-lg font-bold text-[#22170f]"
                >
                  {t('Create Fellowship Room')}
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  aria-label={t('Close create room dialog')}
                  className="flex h-8 w-8 items-center justify-center rounded border border-[#b99357]/45 text-[#5c4324] hover:bg-[#eadcc0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 space-y-2.5 text-xs sm:mt-3.5 sm:space-y-3">
                <div>
                  <label className="mb-1 block font-display font-semibold text-[#5c4324]">
                    {t('Room Name')}
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    maxLength={42}
                    placeholder={t('e.g. Sunday Genesis Study')}
                    className="h-9 w-full rounded-md border border-[#b99357]/70 bg-[#fffaf0] px-3 text-sm text-[#241911] focus:border-[#8c6125] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block font-display font-semibold text-[#5c4324]">
                      {t('Bible Book')}
                    </label>
                    <select
                      value={newBookId}
                      onChange={(e) => setNewBookId(e.target.value)}
                      className="h-9 w-full rounded-md border border-[#b99357]/70 bg-[#fffaf0] px-2.5 text-xs font-medium text-[#241911] focus:border-[#8c6125] focus:outline-none"
                    >
                      {playableBooks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-display font-semibold text-[#5c4324]">
                      {t('Part (10 Qs)')}
                    </label>
                    <select
                      value={newPart}
                      onChange={(e) => setNewPart(Number(e.target.value))}
                      className="h-9 w-full rounded-md border border-[#b99357]/70 bg-[#fffaf0] px-2.5 text-xs font-medium text-[#241911] focus:border-[#8c6125] focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5].map((p) => (
                        <option key={p} value={p}>
                          {t('Part')} {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block font-display font-semibold text-[#5c4324]">
                      {t('Time per Question')}
                    </label>
                    <select
                      value={newTimer}
                      onChange={(e) => setNewTimer(Number(e.target.value))}
                      className="h-9 w-full rounded-md border border-[#b99357]/70 bg-[#fffaf0] px-2.5 text-xs font-medium text-[#241911] focus:border-[#8c6125] focus:outline-none"
                    >
                      {ROOM_TIMER_OPTIONS.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec === 0 ? t('No Timer') : `${sec}s`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-display font-semibold text-[#5c4324]">
                      {t('Topic')}
                    </label>
                    <select
                      value={newTopic}
                      onChange={(e) => setNewTopic(e.target.value as RoomTopic)}
                      className="h-9 w-full rounded-md border border-[#b99357]/70 bg-[#fffaf0] px-2.5 text-xs font-medium text-[#241911] focus:border-[#8c6125] focus:outline-none"
                    >
                      {ROOM_TOPIC_OPTIONS.map((topic) => (
                        <option
                          key={topic}
                          value={topic}
                          disabled={topic === 'new' && !hasNewTestamentQuestions}
                        >
                          {topicLabel(topic)}
                          {topic === 'new' && !hasNewTestamentQuestions
                            ? ` (${t('Coming Soon')})`
                            : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block font-display font-semibold text-[#5c4324]">
                      {t('Max Players')}
                    </label>
                    <select
                      value={newMaxPlayers}
                      onChange={(e) => setNewMaxPlayers(Number(e.target.value))}
                      className="h-9 w-full rounded-md border border-[#b99357]/70 bg-[#fffaf0] px-2.5 text-xs font-medium text-[#241911] focus:border-[#8c6125] focus:outline-none"
                    >
                      {[2, 4, 6, 8].map((n) => (
                        <option key={n} value={n}>
                          {t('{n} Players', { n })}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block font-display font-semibold text-[#5c4324]">
                      {t('Visibility')}
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => setNewVisibility('public')}
                        className={`h-9 rounded-md border font-display text-[11px] font-semibold ${
                          newVisibility === 'public'
                            ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f]'
                            : 'border-[#c6b08c] bg-[#efe4cc] text-[#5c4324]'
                        }`}
                      >
                        {t('Public')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewVisibility('private')}
                        className={`h-9 rounded-md border font-display text-[11px] font-semibold ${
                          newVisibility === 'private'
                            ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f]'
                            : 'border-[#c6b08c] bg-[#efe4cc] text-[#5c4324]'
                        }`}
                      >
                        {t('Private')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-[#b99357]/35 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="min-h-[38px] rounded-md border border-[#b99357]/55 bg-[#ece0c6] px-4 py-1.5 font-display text-xs font-semibold text-[#3a2a1b]"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleCreateRoom}
                  className="min-h-[38px] rounded-md border border-[#8c6125] bg-[#d4a24c] px-5 py-1.5 font-display text-xs font-semibold text-[#1a140f] hover:bg-[#e1b561]"
                >
                  {t('Create Room')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
