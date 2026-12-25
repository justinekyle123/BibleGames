'use client';

import { motion } from 'motion/react';
import { Award, BookOpen, Coins, Compass, Gift, LogIn, Play, ShieldCheck, Trophy, User, Users } from 'lucide-react';
import { AudioControlsMenu } from '@/features/audio/components/AudioControlsMenu';
import { CharacterAvatar } from '@/features/characters/components/CharacterAvatar';
import { LanguageToggle } from '@/features/i18n/components/LanguageToggle';
import { AmbientTheme, AvatarCustomization, PublicUserAccount } from '@/features/persistence/schema';

interface TitleScreenProps {
  displayName: string;
  avatar: AvatarCustomization;
  playerLevel: number;
  playerRank: string;
  coins: number;
  totalScore: number;
  relicsCount: number;
  totalRelics: number;
  badgesCount: number;
  totalBadges: number;
  dailyClaimable: boolean;
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  ambientTheme: AmbientTheme;
  activeAccount: PublicUserAccount | null;
  onStartJourney: () => void;
  onOpenAccount: () => void;
  onOpenCustomizer: () => void;
  onOpenDailyRewards: () => void;
  onOpenAchievements: () => void;
  onOpenLeaderboard: () => void;
  onOpenMultiplayer: () => void;
  onOpenModes: () => void;
  onOpenRelics: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onChangeTheme: (theme: AmbientTheme) => void;
}

export function TitleScreen({
  displayName,
  avatar,
  playerLevel,
  playerRank,
  coins,
  totalScore,
  relicsCount,
  totalRelics,
  badgesCount,
  totalBadges,
  dailyClaimable,
  muted,
  musicEnabled,
  sfxEnabled,
  ambientTheme,
  activeAccount,
  onStartJourney,
  onOpenAccount,
  onOpenCustomizer,
  onOpenDailyRewards,
  onOpenAchievements,
  onOpenLeaderboard,
  onOpenMultiplayer,
  onOpenModes,
  onOpenRelics,
  onToggleMute,
  onToggleMusic,
  onToggleSfx,
  onChangeTheme,
}: TitleScreenProps) {
  return (
    <div className="parchment-scroll pointer-events-auto fixed inset-0 z-10 flex flex-col justify-between gap-4 overflow-y-auto p-4 md:p-12">
      {/* Subtle warm edge gradient scrim for crisp WCAG AA contrast over sunlit 3D world */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'linear-gradient(105deg, rgba(22,16,11,0.82) 0%, rgba(22,16,11,0.46) 44%, rgba(22,16,11,0.08) 78%)',
        }}
      />

      {/* Top row: customized avatar badge & progress metadata + daily/character/mute */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs font-body text-[#eadbc0]/92">
          <button
            type="button"
            onClick={onOpenCustomizer}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#d4a24c]/45 bg-[#1a140f]/80 py-1 pl-1 pr-3 text-left transition-colors hover:border-[#d4a24c]"
          >
            <div className="overflow-hidden rounded-full border border-[#d4a24c]/70">
              <CharacterAvatar avatar={avatar} variant="portrait" size={30} />
            </div>
            <span className="font-display font-semibold text-[#f5ecd9]">
              {displayName}
            </span>
            <span className="font-display font-semibold text-[#ebd08e] tabular-nums">
              Lv.{playerLevel} {playerRank}
            </span>
          </button>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1 font-display font-semibold text-[#f1cb72] tabular-nums">
            <Coins className="h-3.5 w-3.5 text-[#dfaa44]" />
            {coins.toLocaleString()}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Score {totalScore.toLocaleString()}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Relics {relicsCount}/{totalRelics}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/35 bg-[#1a140f]/80 px-3 font-display text-xs font-medium text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
          >
            <Trophy className="h-4 w-4 text-[#e0b254]" />
            <span className="hidden sm:inline">Ranks</span>
          </button>

          <button
            type="button"
            onClick={onOpenMultiplayer}
            className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/35 bg-[#1a140f]/80 px-3 font-display text-xs font-medium text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
          >
            <Users className="h-4 w-4 text-[#e0b254]" />
            <span className="hidden sm:inline">Rooms</span>
          </button>

          <button
            type="button"
            onClick={onOpenAchievements}
            className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/35 bg-[#1a140f]/80 px-3 font-display text-xs font-medium text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
          >
            <Award className="h-4 w-4 text-[#e0b254]" />
            <span className="hidden sm:inline tabular-nums">
              Badges {badgesCount}/{totalBadges}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className={`flex h-10 items-center gap-1.5 rounded-md border px-3 font-display text-xs font-medium transition-colors ${
              activeAccount
                ? 'border-[#7aa064]/65 bg-[#1c2419]/85 text-[#dcead5] hover:border-[#9bc282]'
                : 'border-[#d4a24c]/45 bg-[#1a140f]/80 text-[#f5ecd9] hover:border-[#d4a24c] hover:text-[#e8c373]'
            }`}
          >
            {activeAccount ? (
              <ShieldCheck className="h-4 w-4 text-[#8cc270]" />
            ) : (
              <LogIn className="h-4 w-4 text-[#e0b254]" />
            )}
            <span className="hidden sm:inline">
              {activeAccount ? `@${activeAccount.username}` : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomizer}
            className="flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/35 bg-[#1a140f]/80 px-3 font-display text-xs font-medium text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373]"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Character</span>
          </button>

          <button
            type="button"
            onClick={onOpenDailyRewards}
            className={`flex h-10 items-center gap-1.5 rounded-md border px-3 font-display text-xs font-semibold transition-colors ${
              dailyClaimable
                ? 'border-[#e3b963] bg-[#d4a24c] text-[#1a140f] hover:bg-[#e1b561]'
                : 'border-[#d4a24c]/35 bg-[#1a140f]/80 text-[#f5ecd9] hover:border-[#d4a24c] hover:text-[#e8c373]'
            }`}
          >
            <Gift className="h-4 w-4" />
            <span>{dailyClaimable ? 'Daily Reward' : 'Daily'}</span>
          </button>

          <LanguageToggle />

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

      {/* Left calm negative space: bespoke SVG title lockup & primary CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-lg"
      >
        <svg
          viewBox="0 0 420 116"
          className="mb-2 w-full max-w-[220px] drop-shadow-sm sm:mb-3 sm:max-w-[300px] md:max-w-[390px]"
          role="img"
          aria-label="Covenant: Bible Quiz Journey"
        >
          <g fill="none" stroke="#d4a24c" strokeWidth="1.5">
            <line x1="2" y1="22" x2="54" y2="22" />
            <path d="M62 22 L70 14 L78 22 L70 30 Z" fill="#d4a24c" fillOpacity="0.22" />
            <line x1="86" y1="22" x2="138" y2="22" />
          </g>
          <text
            x="2"
            y="78"
            fill="#f9f1df"
            fontFamily="var(--font-cinzel), Georgia, serif"
            fontWeight="700"
            fontSize="58"
            letterSpacing="6"
          >
            COVENANT
          </text>
          <text
            x="5"
            y="104"
            fill="#e2be73"
            fontFamily="var(--font-lora), Georgia, serif"
            fontSize="16"
            letterSpacing="4.5"
          >
            BIBLE QUIZ JOURNEY
          </text>
        </svg>

        <p className="mb-4 max-w-md text-xs leading-relaxed text-[#efe4ce]/92 sm:mb-6 sm:text-sm md:mb-7 md:text-[15px]">
          Explore the full Bible map from Genesis to Revelation. Begin with Genesis and Exodus—50 questions across 5 scenic parts, 3 lives per part, level ups, and coin hints.
        </p>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onStartJourney}
            className="flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md border border-[#e3b963] bg-[#d4a24c] px-4 py-2 font-display text-xs font-semibold tracking-wider text-[#1a140f] transition-colors hover:bg-[#e1b561] focus-visible:outline-2 focus-visible:outline-[#f5ecd9] sm:min-h-[46px] sm:gap-2.5 sm:px-6 sm:py-2.5 sm:text-sm"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Bible Quiz</span>
          </button>

          <button
            type="button"
            onClick={onOpenModes}
            className="flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md border border-[#d4a24c]/45 bg-[#1c1510]/85 px-4 py-2 font-display text-xs font-medium tracking-wide text-[#f5ecd9] transition-colors hover:border-[#d4a24c] hover:text-[#e8c373] focus-visible:outline-2 focus-visible:outline-[#d4a24c] sm:min-h-[46px] sm:px-5 sm:py-2.5 sm:text-sm"
          >
            <Compass className="h-4 w-4" />
            <span>Adventure Modes</span>
          </button>

          <button
            type="button"
            onClick={onOpenRelics}
            className="flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md border border-[#f5ecd9]/25 bg-[#1c1510]/70 px-3.5 py-2 font-display text-xs font-medium tracking-wide text-[#e8dcc2] transition-colors hover:border-[#d4a24c]/60 hover:text-[#f5ecd9] focus-visible:outline-2 focus-visible:outline-[#d4a24c] sm:min-h-[46px] sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <BookOpen className="h-4 w-4" />
            <span>Relics</span>
          </button>
        </div>
      </motion.div>

      {/* Single flat control-hint line */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-body text-[#eadbc0]/82 sm:text-xs">
        <span>1–4 or Click Answer</span>
        <span aria-hidden="true">·</span>
        <span>Enter Next Question</span>
        <span aria-hidden="true">·</span>
        <span>WASD Move in Adventure Modes</span>
        <span aria-hidden="true">·</span>
        <span>M Mute</span>
      </div>
    </div>
  );
}
