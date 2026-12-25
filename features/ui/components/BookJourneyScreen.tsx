'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image, { StaticImageData } from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Coins,
  Compass,
  Crosshair,
  Gift,
  Lock,
  LogIn,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import mapBackground from '@/src/assets/images/bible_journey_map_bg_1798185137311.jpg';
import nodeGenesisEden from '@/src/assets/images/node_genesis_eden_1798185136080.jpg';
import nodeExodusSinai from '@/src/assets/images/node_exodus_sinai_1798185137082.jpg';
import nodeSanctuaryArt from '@/src/assets/images/mode_trial_wisdom_1798183595357.jpg';
import nodeWildernessArt from '@/src/assets/images/mode_endless_pilgrimage_1798183593681.jpg';
import nodeFieldsArt from '@/src/assets/images/mode_story_chronicles_1798183594227.jpg';
import { AudioControlsMenu } from '@/features/audio/components/AudioControlsMenu';
import { CharacterAvatar } from '@/features/characters/components/CharacterAvatar';
import { getBookQuizBackdrops } from '@/features/ui/quizBackdrops';
import {
  getRankTitle,
  getXpForNextLevel,
  PARTS_PER_BOOK,
} from '@/features/persistence/mockDatabase';
import {
  AmbientTheme,
  BibleDivision,
  BiomeType,
  HydratedBibleBook,
  PlayerProfileRow,
  PublicUserAccount,
} from '@/features/persistence/schema';

interface BookJourneyScreenProps {
  profile: PlayerProfileRow;
  activeAccount: PublicUserAccount | null;
  books: HydratedBibleBook[];
  badgesCount: number;
  totalBadges: number;
  dailyClaimable: boolean;
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  ambientTheme: AmbientTheme;
  onStartBook: (book: HydratedBibleBook, partNumber: number) => void;
  onOpenAccount: () => void;
  onOpenCustomizer: () => void;
  onOpenDailyRewards: () => void;
  onOpenAchievements: () => void;
  onOpenLeaderboard: () => void;
  onOpenMultiplayer: () => void;
  onOpenOtherModes: () => void;
  onBack: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onChangeTheme: (theme: AmbientTheme) => void;
}

const MAP_WIDTH = 2640;
const MAP_HEIGHT = 1780;
const COLS_PER_ROW = 11;
const COL_SPACING = 216;
const ROW_SPACING = 248;
const START_X = 240;
const START_Y = 238;
const MIN_ZOOM = 0.36;
const MAX_ZOOM = 1.6;

interface NodePosition {
  x: number;
  y: number;
  row: number;
  col: number;
}

function getBookPosition(index: number): NodePosition {
  const row = Math.floor(index / COLS_PER_ROW);
  const rawCol = index % COLS_PER_ROW;
  const col = row % 2 === 0 ? rawCol : COLS_PER_ROW - 1 - rawCol;
  const wave = Math.sin(index * 1.15) * 26 + (row % 2 === 1 ? 8 : -8);
  return {
    x: START_X + col * COL_SPACING,
    y: START_Y + row * ROW_SPACING + wave,
    row,
    col,
  };
}

function getBookArt(book: HydratedBibleBook): { src: StaticImageData; cropScale: string } {
  if (book.id === 'book_genesis') {
    return { src: nodeGenesisEden, cropScale: 'scale-[1.28]' };
  }
  if (book.id === 'book_exodus') {
    return { src: nodeExodusSinai, cropScale: 'scale-[1.28]' };
  }
  const byBiome: Record<BiomeType, { src: StaticImageData; cropScale: string }> = {
    eden_garden: { src: nodeGenesisEden, cropScale: 'scale-[1.24]' },
    exodus_sinai: { src: nodeExodusSinai, cropScale: 'scale-[1.24]' },
    sanctuary_courtyard: { src: nodeSanctuaryArt, cropScale: 'scale-[1.12]' },
    sinai_canyon: { src: nodeWildernessArt, cropScale: 'scale-[1.12]' },
    elah_valley: { src: nodeFieldsArt, cropScale: 'scale-[1.22]' },
    parting_sea: { src: nodeExodusSinai, cropScale: 'scale-[1.22]' },
    bethlehem_fields: { src: nodeFieldsArt, cropScale: 'scale-[1.22]' },
  };
  return byBiome[book.biome_type] ?? { src: nodeSanctuaryArt, cropScale: 'scale-[1.15]' };
}

function buildTrailPath(positions: NodePosition[]): { fullPath: string; playablePath: string } {
  if (positions.length === 0) return { fullPath: '', playablePath: '' };
  let fullPath = `M ${positions[0].x} ${positions[0].y}`;
  for (let i = 1; i < positions.length; i++) {
    const prev = positions[i - 1];
    const curr = positions[i];
    if (prev.row !== curr.row) {
      // Smooth wide bend around serpentine row turn
      const bendDir = prev.row % 2 === 0 ? 115 : -115;
      const midY = (prev.y + curr.y) / 2;
      fullPath += ` C ${prev.x + bendDir} ${prev.y + 40}, ${curr.x + bendDir} ${curr.y - 40}, ${curr.x} ${curr.y}`;
      void midY;
    } else {
      const cx = (prev.x + curr.x) / 2;
      const cy = (prev.y + curr.y) / 2 + (i % 2 === 0 ? -24 : 24);
      fullPath += ` Q ${cx} ${cy} ${curr.x} ${curr.y}`;
    }
  }

  let playablePath = '';
  if (positions.length >= 2) {
    const p0 = positions[0];
    const p1 = positions[1];
    playablePath = `M ${p0.x} ${p0.y} Q ${(p0.x + p1.x) / 2} ${(p0.y + p1.y) / 2 + 24} ${p1.x} ${p1.y}`;
  }
  return { fullPath, playablePath };
}

const QUICK_JUMP_TARGETS: { label: string; bookId: string }[] = [
  { label: 'Genesis', bookId: 'book_genesis' },
  { label: 'Exodus', bookId: 'book_exodus' },
  { label: 'Psalms', bookId: 'book_psalms' },
  { label: 'Matthew', bookId: 'book_matthew' },
  { label: 'Revelation', bookId: 'book_revelation' },
];

const DIVISION_BADGE_POSITIONS: { label: string; x: number; y: number; testament?: 'old' | 'new' }[] = [
  { label: 'Old Testament · The Law', x: 640, y: 122, testament: 'old' },
  { label: 'History', x: 1860, y: 122 },
  { label: 'Poetry & Wisdom', x: 960, y: 382 },
  { label: 'Major Prophets', x: 670, y: 626 },
  { label: 'Minor Prophets', x: 1860, y: 626 },
  { label: 'New Testament · The Gospels', x: 780, y: 868, testament: 'new' },
  { label: 'Acts & Pauline Epistles', x: 1320, y: 1118 },
  { label: 'General Epistles & Prophecy', x: 1260, y: 1368 },
];

export function BookJourneyScreen({
  profile,
  activeAccount,
  books,
  badgesCount,
  totalBadges,
  dailyClaimable,
  muted,
  musicEnabled,
  sfxEnabled,
  ambientTheme,
  onStartBook,
  onOpenAccount,
  onOpenCustomizer,
  onOpenDailyRewards,
  onOpenAchievements,
  onOpenLeaderboard,
  onOpenMultiplayer,
  onOpenOtherModes,
  onBack,
  onToggleMute,
  onToggleMusic,
  onToggleSfx,
  onChangeTheme,
}: BookJourneyScreenProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const [selectedBookId, setSelectedBookId] = useState<string | null>(
    books[0]?.id ?? 'book_genesis'
  );
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(0.92);
  const [isDragging, setIsDragging] = useState(false);
  const [animateCamera, setAnimateCamera] = useState(false);

  const positions = useMemo(
    () => books.map((_, idx) => getBookPosition(idx)),
    [books]
  );

  const positionById = useMemo(() => {
    const map: Record<string, NodePosition> = {};
    books.forEach((b, idx) => {
      map[b.id] = positions[idx];
    });
    return map;
  }, [books, positions]);

  const { fullPath, playablePath } = useMemo(
    () => buildTrailPath(positions),
    [positions]
  );

  const selectedBook = selectedBookId
    ? (books.find((b) => b.id === selectedBookId) ?? null)
    : null;

  const clampView = useCallback((nx: number, ny: number, nz: number) => {
    const vp = viewportRef.current;
    const vw = vp ? vp.clientWidth : 1280;
    const vh = vp ? vp.clientHeight : 720;
    const scaledW = MAP_WIDTH * nz;
    const scaledH = MAP_HEIGHT * nz;
    const maxOffsetX = Math.max(200, (scaledW - vw) / 2 + 180);
    const maxOffsetY = Math.max(180, (scaledH - vh) / 2 + 220);
    return {
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nx)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, ny)),
    };
  }, []);

  const focusPoint = useCallback(
    (worldX: number, worldY: number, targetZoom: number, smooth = true) => {
      const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom));
      const offsetX = Math.round((MAP_WIDTH / 2 - worldX) * clampedZoom);
      const offsetY = Math.round((MAP_HEIGHT / 2 - worldY) * clampedZoom);
      setAnimateCamera(smooth);
      setZoom(clampedZoom);
      setPan(clampView(offsetX, offsetY, clampedZoom));
      if (smooth) {
        window.setTimeout(() => setAnimateCamera(false), 360);
      }
    },
    [clampView]
  );

  const recenterMap = useCallback(
    (smooth = true) => {
      const gen = positionById.book_genesis;
      const exo = positionById.book_exodus;
      const cx = gen && exo ? (gen.x + exo.x) / 2 + 90 : 480;
      const cy = gen ? gen.y + 85 : 320;
      const vp = viewportRef.current;
      const vw = vp ? vp.clientWidth : 1280;
      const focusZoom = vw < 640 ? 0.72 : 0.94;
      focusPoint(cx, cy, focusZoom, smooth);
    },
    [positionById, focusPoint]
  );

  const fitAllMap = useCallback(() => {
    const vp = viewportRef.current;
    const vw = vp ? vp.clientWidth : 1280;
    const vh = vp ? vp.clientHeight : 720;
    const fitZoom = Math.max(
      MIN_ZOOM,
      Math.min(0.85, Math.min(vw / (MAP_WIDTH * 0.94), vh / (MAP_HEIGHT * 1.15)))
    );
    focusPoint(MAP_WIDTH / 2, MAP_HEIGHT / 2 - 40, fitZoom, true);
  }, [focusPoint]);

  const jumpToBook = useCallback(
    (bookId: string) => {
      const pos = positionById[bookId];
      if (!pos) return;
      setSelectedBookId(bookId);
      const vp = viewportRef.current;
      const vw = vp ? vp.clientWidth : 1280;
      focusPoint(pos.x, pos.y + 50, vw < 640 ? 0.78 : 0.96, true);
    },
    [positionById, focusPoint]
  );

  useEffect(() => {
    const id = window.setTimeout(() => recenterMap(false), 0);
    return () => window.clearTimeout(id);
  }, [recenterMap]);

  useEffect(() => {
    if (!selectedBookId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedBookId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBookId]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setAnimateCamera(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    if (!ds.active || ds.pointerId !== e.pointerId) return;
    const rawDx = e.clientX - ds.startX;
    const rawDy = e.clientY - ds.startY;
    const isPortraitRotated =
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 900px) and (orientation: portrait)').matches;
    const dx = isPortraitRotated ? rawDy : rawDx;
    const dy = isPortraitRotated ? -rawDx : rawDy;
    if (Math.hypot(dx, dy) > 4) {
      ds.moved = true;
    }
    setPan(clampView(ds.originX + dx, ds.originY + dy, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    if (ds.pointerId !== e.pointerId) return;
    const wasTap = ds.active && !ds.moved;
    ds.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    if (wasTap && !(e.target as HTMLElement).closest('button')) {
      setSelectedBookId(null);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    setAnimateCamera(false);
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev * factor));
      setPan((p) => clampView(p.x, p.y, next));
      return next;
    });
  };

  const adjustZoom = (delta: number) => {
    setAnimateCamera(true);
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev + delta));
      setPan((p) => clampView(p.x, p.y, next));
      return next;
    });
    window.setTimeout(() => setAnimateCamera(false), 260);
  };

  const level = profile.player_level || 1;
  const xpNeeded = getXpForNextLevel(level);
  const xpRatio = Math.min(1, Math.max(0, (profile.current_xp || 0) / xpNeeded));
  const rank = getRankTitle(level);
  const coins = profile.coins ?? 0;

  return (
    <div className="fixed inset-0 z-20 overflow-hidden bg-[#1e160f]">
      {/* Draggable & Zoomable Genesis → Revelation Antique Atlas Viewport */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`relative h-full w-full touch-none select-none overflow-hidden ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          className={`absolute left-1/2 top-1/2 will-change-transform ${
            animateCamera ? 'transition-transform duration-300 ease-out' : ''
          }`}
          style={{
            width: MAP_WIDTH,
            height: MAP_HEIGHT,
            transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          {/* Seamless 2×2 Mirrored Painted Parchment Atlas Backdrop */}
          <div className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2 overflow-hidden">
            {[
              { flip: '' },
              { flip: '-scale-x-100' },
              { flip: '-scale-y-100' },
              { flip: '-scale-x-100 -scale-y-100' },
            ].map((tile, idx) => (
              <div key={idx} className="relative h-full w-full overflow-hidden">
                <Image
                  src={mapBackground}
                  alt=""
                  fill
                  sizes="1320px"
                  priority={idx === 0}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className={`object-cover ${tile.flip}`}
                />
              </div>
            ))}
          </div>

          {/* Warm antique atlas vignette & Testament divider line */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(28,19,11,0.06) 44%, rgba(20,13,7,0.55) 100%)',
            }}
          />

          {/* Subtle engraved division labels on the parchment */}
          {DIVISION_BADGE_POSITIONS.map((div) => (
            <div
              key={div.label}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-[#9e7437]/50 bg-[#1e160f]/75 px-3.5 py-1 font-display text-xs font-semibold tracking-[0.18em] text-[#ecd29b] shadow-md uppercase"
              style={{ left: div.x, top: div.y }}
            >
              {div.label}
            </div>
          ))}

          {/* Serpentine Golden Pilgrimage Trail across all 66 books */}
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Dark etched shadow */}
            <path
              d={fullPath}
              fill="none"
              stroke="rgba(30,20,11,0.48)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="14 14"
            />
            {/* Soft bronze path for upcoming books */}
            <path
              d={fullPath}
              fill="none"
              stroke="rgba(210,174,108,0.52)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="14 14"
            />
            {/* Bright golden highlighted trail connecting Genesis & Exodus */}
            {playablePath && (
              <path
                d={playablePath}
                fill="none"
                stroke="#f2c664"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="14 12"
              />
            )}
          </svg>

          {/* 66 Circular Medallion Book Nodes (Genesis → Revelation) */}
          {books.map((book, idx) => {
            const coord = positions[idx];
            const art = getBookArt(book);
            const isSelected = selectedBook?.id === book.id;
            const isUnlocked = book.progress.is_unlocked;
            const isCompleted = book.progress.is_completed;
            const totalQ = book.questions.length || book.total_questions;
            const answered = Math.min(totalQ, book.progress.questions_answered || 0);
            const progressRatio =
              book.is_available && totalQ > 0 ? answered / totalQ : 0;

            const isNewTestamentStart = book.id === 'book_matthew';
            const nodeSize = book.is_available ? 114 : 74;
            const ringRadius = nodeSize / 2 + (book.is_available ? 7 : 5);
            const svgSize = nodeSize + (book.is_available ? 24 : 18);
            const circumference = 2 * Math.PI * ringRadius;
            const dashOffset = circumference * (1 - progressRatio);

            return (
              <div
                key={book.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: coord.x, top: coord.y }}
              >
                {isNewTestamentStart && (
                  <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-[#d4a24c] bg-[#2c1d11] px-2 py-0.5 font-display text-[9px] font-bold tracking-widest text-[#f3cd78] shadow">
                    NEW TESTAMENT
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (dragStateRef.current.moved) return;
                    setSelectedBookId(book.id);
                  }}
                  aria-label={`${book.book_order}. ${book.title} — ${
                    !book.is_available
                      ? 'Coming soon (no questions yet)'
                      : !isUnlocked
                        ? 'Locked'
                        : `${answered} of ${totalQ} questions completed`
                  }`}
                  className="group relative flex flex-col items-center focus-visible:outline-none"
                >
                  {/* Circular Medallion + SVG Progress Ring */}
                  <div
                    className={`relative flex items-center justify-center rounded-full transition-transform duration-200 ${
                      isSelected ? 'scale-110' : 'hover:scale-105'
                    }`}
                    style={{ width: svgSize, height: svgSize }}
                  >
                    <svg
                      width={svgSize}
                      height={svgSize}
                      className="pointer-events-none absolute inset-0 -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx={svgSize / 2}
                        cy={svgSize / 2}
                        r={ringRadius}
                        fill="rgba(26,18,12,0.72)"
                        stroke={
                          isSelected
                            ? '#f2cb76'
                            : book.is_available
                              ? 'rgba(229,184,88,0.85)'
                              : 'rgba(182,148,92,0.38)'
                        }
                        strokeWidth={isSelected ? 4 : book.is_available ? 3 : 2}
                      />
                      {progressRatio > 0 && (
                        <circle
                          cx={svgSize / 2}
                          cy={svgSize / 2}
                          r={ringRadius}
                          fill="none"
                          stroke={isCompleted ? '#78b85e' : '#f2c15a'}
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                        />
                      )}
                    </svg>

                    {/* Clipped Circular Artwork */}
                    <div
                      className={`relative overflow-hidden rounded-full border-2 shadow-xl ${
                        isSelected
                          ? 'border-[#f4d489]'
                          : isUnlocked && book.is_available
                            ? 'border-[#d4a24c]'
                            : 'border-[#7a644a]/80'
                      }`}
                      style={{ width: nodeSize, height: nodeSize }}
                    >
                      <Image
                        src={art.src}
                        alt={book.title}
                        fill
                        sizes={book.is_available ? '120px' : '80px'}
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className={`object-cover ${art.cropScale} ${
                          !isUnlocked || !book.is_available
                            ? 'grayscale brightness-70'
                            : ''
                        }`}
                      />
                      {(!isUnlocked || !book.is_available) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-[#18120d]/42">
                          <Lock
                            className={
                              book.is_available
                                ? 'h-5 w-5 text-[#ebd7b0]'
                                : 'h-4 w-4 text-[#e0cba3]/85'
                            }
                          />
                        </div>
                      )}
                    </div>

                    {/* Stars Badge on Completed Playable Circle */}
                    {isCompleted && book.is_available && (
                      <div className="absolute -bottom-1 flex items-center gap-0.5 rounded-full border border-[#8f6425] bg-[#1e160f] px-2 py-0.5 shadow">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`h-3 w-3 ${
                              s <= book.progress.stars
                                ? 'fill-[#e8bc5d] text-[#e8bc5d]'
                                : 'text-[#5b4730]'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Book Title Plaque */}
                  <div
                    className={`mt-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-center shadow-lg transition-colors ${
                      isSelected
                        ? 'border-[#e6be6a] bg-[#241910]/96 text-[#fff4d8]'
                        : book.is_available
                          ? 'border-[#d4a24c]/85 bg-[#1b140e]/92 text-[#f6e6c4]'
                          : 'border-[#8a6839]/60 bg-[#1b140e]/84 text-[#dfd0b3]'
                    }`}
                  >
                    <div
                      className={`font-display font-bold tracking-wide ${
                        book.is_available ? 'text-xs' : 'text-[10px]'
                      }`}
                    >
                      {book.book_order}. {book.title}
                    </div>
                    <div className="text-[9px] text-[#d6be90] tabular-nums">
                      {!book.is_available
                        ? 'Coming Soon'
                        : !isUnlocked
                          ? 'Locked'
                          : `${answered}/${totalQ} Qs`}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top HUD Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 p-3 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 px-3 font-display text-xs font-semibold text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Title</span>
            </button>

            <button
              type="button"
              onClick={onOpenCustomizer}
              title="Customize character"
              className="flex items-center gap-2.5 rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 py-1 pl-1.5 pr-3 text-left transition-colors hover:border-[#d4a24c]"
            >
              <div className="overflow-hidden rounded-full border border-[#d4a24c]/70">
                <CharacterAvatar avatar={profile.avatar} variant="portrait" size={32} />
              </div>
              <div>
                <div className="font-display text-xs font-semibold text-[#f7eed9]">
                  {profile.display_name || 'Pilgrim'} · Lv.{level} {rank}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#3a2d21]">
                    <div
                      className="h-full origin-left bg-[#d4a24c] transition-transform duration-300"
                      style={{ transform: `scaleX(${xpRatio})` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#d6c29d] tabular-nums">
                    {profile.current_xp || 0}/{xpNeeded} XP
                  </span>
                </div>
              </div>
            </button>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <div className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 px-3 font-display text-xs font-semibold text-[#f2cb73] tabular-nums">
              <Coins className="h-4 w-4 text-[#e0ac48]" />
              <span>{coins.toLocaleString()}</span>
            </div>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              aria-label="Open leaderboard"
              title="Leaderboard"
              className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 px-3 font-display text-xs font-medium text-[#efe3ca] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
            >
              <Trophy className="h-4 w-4 text-[#e0b254]" />
              <span className="hidden lg:inline">Ranks</span>
            </button>

            <button
              type="button"
              onClick={onOpenMultiplayer}
              aria-label="Open multiplayer rooms"
              title="Multiplayer Rooms"
              className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 px-3 font-display text-xs font-medium text-[#efe3ca] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
            >
              <Users className="h-4 w-4 text-[#e0b254]" />
              <span className="hidden lg:inline">Rooms</span>
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={activeAccount ? 'Manage account' : 'Sign in or create account'}
              title={activeAccount ? `Signed in as @${activeAccount.username}` : 'Sign In / Sign Up'}
              className={`flex h-10 items-center gap-1.5 rounded-md border px-2.5 font-display text-xs font-medium transition-colors ${
                activeAccount
                  ? 'border-[#7aa064]/65 bg-[#1c2419]/90 text-[#dcead5] hover:border-[#9bc282]'
                  : 'border-[#d4a24c]/45 bg-[#1a140f]/90 text-[#efe3ca] hover:border-[#d4a24c] hover:text-[#e8c373]'
              }`}
            >
              {activeAccount ? (
                <ShieldCheck className="h-4 w-4 text-[#8cc270]" />
              ) : (
                <LogIn className="h-4 w-4 text-[#e0b254]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAchievements}
              className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 px-3 font-display text-xs font-medium text-[#efe3ca] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
            >
              <Award className="h-4 w-4 text-[#e0b254]" />
              <span className="hidden sm:inline tabular-nums">
                {badgesCount}/{totalBadges}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenDailyRewards}
              className={`flex h-10 items-center gap-1.5 rounded-md border px-3 font-display text-xs font-semibold transition-colors ${
                dailyClaimable
                  ? 'border-[#e5ba62] bg-[#d4a24c] text-[#1a140f] hover:bg-[#e1b561]'
                  : 'border-[#d4a24c]/45 bg-[#1a140f]/90 text-[#efe3ca] hover:border-[#d4a24c]'
              }`}
            >
              <Gift className="h-4 w-4" />
              <span>{dailyClaimable ? 'Daily Reward' : 'Daily'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenOtherModes}
              className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 px-3 font-display text-xs font-medium text-[#efe3ca] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
            >
              <Compass className="h-4 w-4" />
              <span className="hidden md:inline">Adventure</span>
            </button>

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

        {/* Compact Quick-Jump Landmark Bar (Genesis → Revelation) */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          {QUICK_JUMP_TARGETS.map((target) => {
            const active = selectedBook?.id === target.bookId;
            return (
              <button
                key={target.bookId}
                type="button"
                onClick={() => jumpToBook(target.bookId)}
                className={`rounded border px-2.5 py-1 font-display text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[#e5ba62] bg-[#d4a24c] text-[#1a140f]'
                    : 'border-[#d4a24c]/40 bg-[#1a140f]/86 text-[#efe3ca] hover:border-[#d4a24c] hover:text-[#f3cd78]'
                }`}
              >
                {target.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={fitAllMap}
            className="rounded border border-[#d4a24c]/40 bg-[#1a140f]/86 px-2.5 py-1 font-display text-[11px] font-semibold text-[#e6cf9d] transition-colors hover:border-[#d4a24c] hover:text-[#f3cd78]"
          >
            All 66 Books
          </button>
        </div>
      </div>

      {/* Right Zoom & Recenter Controls */}
      <div className="pointer-events-auto fixed right-3 top-28 z-30 flex flex-col gap-1.5 md:right-5">
        <button
          type="button"
          onClick={() => adjustZoom(0.18)}
          aria-label="Zoom in map"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(-0.18)}
          aria-label="Zoom out map"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => recenterMap(true)}
          aria-label="Center map on Genesis and Exodus"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#d4a24c]/45 bg-[#1a140f]/90 text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
        >
          <Crosshair className="h-4 w-4" />
        </button>
      </div>

      {/* Bottom Selected Book Inspector Drawer */}
      {selectedBook && (() => {
        const partsCompleted = Math.min(
          PARTS_PER_BOOK,
          selectedBook.progress.completed_parts || 0
        );
        const nextPartNum = Math.min(PARTS_PER_BOOK, partsCompleted + 1);
        const bookScenes = getBookQuizBackdrops(selectedBook.id);
        const art = getBookArt(selectedBook);
        const division: BibleDivision | undefined = selectedBook.division;
        const testamentLabel =
          selectedBook.testament === 'new' ? 'New Testament' : 'Old Testament';

        return (
          <motion.div
            key={selectedBook.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center p-3 md:p-5"
          >
            <div className="pointer-events-auto flex w-full max-w-4xl flex-col gap-3 rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0]/96 p-4 text-[#241911] shadow-2xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#b08036] shadow">
                    <Image
                      src={art.src}
                      alt={selectedBook.title}
                      fill
                      sizes="48px"
                      referrerPolicy="no-referrer"
                      className={`object-cover ${art.cropScale} ${
                        !selectedBook.progress.is_unlocked || !selectedBook.is_available
                          ? 'grayscale'
                          : ''
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-bold text-[#22170f]">
                        {selectedBook.book_order}. {selectedBook.title}
                      </h2>
                      <span className="text-[11px] font-medium text-[#7a5422] tabular-nums">
                        {selectedBook.is_available
                          ? `${partsCompleted}/${PARTS_PER_BOOK} Parts · 50 Questions`
                          : `${testamentLabel}${division ? ` · ${division}` : ''}`}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#4f3b26]">
                      {selectedBook.theme_summary}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {selectedBook.is_available && selectedBook.progress.is_unlocked ? (
                    <button
                      type="button"
                      onClick={() => onStartBook(selectedBook, nextPartNum)}
                      className="flex min-h-[42px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#8c6125] bg-[#d4a24c] px-5 py-2 font-display text-xs font-semibold tracking-wider text-[#1a140f] transition-colors hover:bg-[#e1b561] sm:flex-none"
                    >
                      <span>
                        {selectedBook.progress.is_completed
                          ? 'Replay Part 5'
                          : `Play Part ${nextPartNum}`}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <div className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md border border-[#c6b08c] bg-[#ebe0c8] px-4 py-2 font-display text-xs font-medium text-[#6f5738] sm:flex-none">
                      <Lock className="h-3.5 w-3.5" />
                      <span>
                        {!selectedBook.is_available
                          ? 'Coming Soon · No Questions Yet'
                          : 'Complete Genesis First'}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedBookId(null)}
                    aria-label="Close book details"
                    title="Close"
                    className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-md border border-[#b99357]/60 bg-[#efe4ce] text-[#4a341e] transition-colors hover:border-[#8c6125] hover:bg-[#e5d5b5] hover:text-[#1a140f]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* 5 Parts Strip with matching 3D scene thumbnails for playable books */}
              {selectedBook.is_available && (
                <div className="grid grid-cols-2 gap-2 border-t border-[#b99357]/35 pt-3 sm:grid-cols-5">
                  {bookScenes.map((scene) => {
                    const partNum = scene.partNumber;
                    const isPartUnlocked =
                      selectedBook.progress.is_unlocked && partNum <= partsCompleted + 1;
                    const isPartDone = partNum <= partsCompleted;
                    const targetLv =
                      (selectedBook.book_order - 1) * PARTS_PER_BOOK + partNum + 1;

                    return (
                      <button
                        key={scene.id}
                        type="button"
                        disabled={!isPartUnlocked}
                        onClick={() => onStartBook(selectedBook, partNum)}
                        className={`group relative overflow-hidden rounded-md border text-left transition-all ${
                          isPartDone
                            ? 'border-[#5a844f] bg-[#e6efe1] hover:scale-[1.02]'
                            : isPartUnlocked
                              ? 'border-[#b98a38] bg-[#fff5d9] hover:scale-[1.02]'
                              : 'cursor-not-allowed border-[#cbb48c]/55 bg-[#e6dac1]/75 opacity-70'
                        }`}
                      >
                        <div className="relative h-12 w-full overflow-hidden">
                          <Image
                            src={scene.src}
                            alt={`${selectedBook.title} Part ${partNum}: ${scene.title}`}
                            fill
                            sizes="180px"
                            referrerPolicy="no-referrer"
                            className={`object-cover ${
                              !isPartUnlocked ? 'grayscale brightness-75' : ''
                            }`}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#1a120a]/80 via-transparent to-transparent" />
                          <div className="absolute left-1.5 top-1 font-display text-[10px] font-bold text-[#fff4d6] drop-shadow">
                            Part {partNum}
                          </div>
                          <div className="absolute right-1.5 top-1">
                            {isPartDone ? (
                              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#4a7540] text-white">
                                <Check className="h-2.5 w-2.5" />
                              </span>
                            ) : !isPartUnlocked ? (
                              <Lock className="h-3.5 w-3.5 text-[#f0dec0] drop-shadow" />
                            ) : null}
                          </div>
                        </div>
                        <div className="px-2 py-1">
                          <div className="truncate font-display text-[10px] font-bold text-[#241911]">
                            {scene.title}
                          </div>
                          <div className="text-[9px] text-[#6d5330] tabular-nums">
                            10 Qs · Lv.{targetLv}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        );
      })()}
    </div>
  );
}
