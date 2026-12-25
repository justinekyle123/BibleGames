import { StoryNodeRow, WisdomQuestionRow } from '@/features/persistence/schema';

export type GameScreen =
  | 'title'
  | 'journey'
  | 'quiz'
  | 'multiplayer'
  | 'modes'
  | 'playing'
  | 'story'
  | 'wisdom'
  | 'paused'
  | 'victory'
  | 'gameover'
  | 'relics';

export interface HudSnapshot {
  health: number;
  maxHealth: number;
  score: number;
  combo: number;
  objectiveCurrent: number;
  objectiveTarget: number;
  objectiveLabel: string;
  timeRemaining: number | null;
  elapsedSec: number;
  distanceMeters: number;
  nearInteractLabel: string | null;
  bossHp: number | null;
  bossMaxHp: number | null;
  bannerText: string | null;
  bannerRef: string | null;
  actionCooldownRatio: number; // 0 ready -> 1 cooling
  oilRatio: number; // used in endless mode
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onTriggerStory: (node: StoryNodeRow) => void;
  onTriggerWisdom: (question: WisdomQuestionRow) => void;
  onVictory: (summary: { score: number; elapsedSec: number; distanceMeters: number; stars: number }) => void;
  onGameOver: (summary: { score: number; elapsedSec: number; distanceMeters: number }) => void;
}

export interface VirtualInput {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  actionPressed: boolean;
  interactPressed: boolean;
}
