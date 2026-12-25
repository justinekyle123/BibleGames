import {
  AvatarCustomization,
  MultiplayerPlayerRow,
  MultiplayerRoomRow,
  PlayerProfileRow,
  RoomTopic,
  RoomVisibility,
} from '@/features/persistence/schema';
import { QUESTIONS_PER_PART, QUIZ_QUESTIONS } from '@/features/persistence/bibleQuizData';
import { BIBLE_BOOKS } from '@/features/persistence/bibleBooksCanon';

export const DEFAULT_ROOM_TIMER_SECONDS = 30;
export const ROOM_TIMER_OPTIONS = [0, 15, 30, 45, 60];
export const ROOM_TOPIC_OPTIONS: RoomTopic[] = ['current', 'book', 'old', 'new', 'shuffle'];

function shufflePick<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/** Pick the question ids for a room based on its topic. */
export function pickRoomQuestions(
  topic: RoomTopic,
  bookId: string,
  partNumber: number
): string[] {
  if (topic === 'current') {
    return QUIZ_QUESTIONS.filter(
      (q) => q.book_id === bookId && q.part_number === partNumber
    ).map((q) => q.id);
  }
  if (topic === 'book') {
    const pool = QUIZ_QUESTIONS.filter((q) => q.book_id === bookId);
    return shufflePick(pool, QUESTIONS_PER_PART).map((q) => q.id);
  }
  const testamentByBook = new Map(BIBLE_BOOKS.map((b) => [b.id, b.testament]));
  const filtered = QUIZ_QUESTIONS.filter((q) => {
    const testament = testamentByBook.get(q.book_id);
    if (topic === 'old') return testament === 'old';
    if (topic === 'new') return testament === 'new';
    return true;
  });
  // Fall back to the whole bank when a topic has no questions yet.
  const pool = filtered.length >= QUESTIONS_PER_PART ? filtered : QUIZ_QUESTIONS;
  return shufflePick(pool, QUESTIONS_PER_PART).map((q) => q.id);
}

const BOT_ROSTER: { id: string; name: string; level: number; avatar: AvatarCustomization }[] = [
  {
    id: 'bot_miriam',
    name: 'Miriam',
    level: 8,
    avatar: {
      avatar_preset: 'gleaner',
      skin_tone: '#d4a37a',
      robe_color: '#2d5c66',
      cloak_color: '#d4a24c',
      hair_color: '#211811',
      headwear_style: 'headcloth',
      accessory_style: 'lamp',
    },
  },
  {
    id: 'bot_caleb',
    name: 'Caleb',
    level: 7,
    avatar: {
      avatar_preset: 'shepherd',
      skin_tone: '#b67d54',
      robe_color: '#4f6c42',
      cloak_color: '#6d5034',
      hair_color: '#3d2817',
      headwear_style: 'headcloth',
      accessory_style: 'sling',
    },
  },
  {
    id: 'bot_deborah',
    name: 'Deborah',
    level: 9,
    avatar: {
      avatar_preset: 'scribe',
      skin_tone: '#e2b591',
      robe_color: '#6e3f5b',
      cloak_color: '#d4a24c',
      hair_color: '#3d2817',
      headwear_style: 'circlet',
      accessory_style: 'scroll',
    },
  },
  {
    id: 'bot_ezra',
    name: 'Ezra',
    level: 6,
    avatar: {
      avatar_preset: 'scribe',
      skin_tone: '#e2b591',
      robe_color: '#2d5c66',
      cloak_color: '#ede2cb',
      hair_color: '#3d2817',
      headwear_style: 'turban',
      accessory_style: 'scroll',
    },
  },
  {
    id: 'bot_hannah',
    name: 'Hannah',
    level: 5,
    avatar: {
      avatar_preset: 'gleaner',
      skin_tone: '#f0cbb0',
      robe_color: '#344c6e',
      cloak_color: '#d4a24c',
      hair_color: '#694425',
      headwear_style: 'headcloth',
      accessory_style: 'lamp',
    },
  },
  {
    id: 'bot_nehemiah',
    name: 'Nehemiah',
    level: 10,
    avatar: {
      avatar_preset: 'deliverer',
      skin_tone: '#8e5a38',
      robe_color: '#8f3427',
      cloak_color: '#ede2cb',
      hair_color: '#211811',
      headwear_style: 'turban',
      accessory_style: 'staff',
    },
  },
];

function makeBotPlayer(idx: number, isHost = false, isReady = true): MultiplayerPlayerRow {
  const b = BOT_ROSTER[idx % BOT_ROSTER.length];
  return {
    profile_id: b.id,
    display_name: b.name,
    avatar: b.avatar,
    player_level: b.level,
    is_host: isHost,
    is_ready: isReady,
    is_bot: true,
    match_score: 0,
    questions_done: 0,
  };
}

export function createInitialMockRooms(): MultiplayerRoomRow[] {
  return [
    {
      id: 'room_eden_study',
      room_code: 'EDEN01',
      name: 'Garden of Eden Study',
      book_id: 'book_genesis',
      part_number: 1,
      host_profile_id: 'bot_miriam',
      host_name: 'Miriam',
      visibility: 'public',
      status: 'waiting',
      max_players: 6,
      players: [makeBotPlayer(0, true, true), makeBotPlayer(1, false, true)],
      created_at: new Date().toISOString(),
      timer_seconds: 30,
      topic: 'current',
      question_ids: pickRoomQuestions('current', 'book_genesis', 1),
    },
    {
      id: 'room_sinai_duel',
      room_code: 'SINA04',
      name: 'Sinai Speed Trial',
      book_id: 'book_exodus',
      part_number: 3,
      host_profile_id: 'bot_deborah',
      host_name: 'Deborah',
      visibility: 'public',
      status: 'waiting',
      max_players: 4,
      players: [makeBotPlayer(2, true, true), makeBotPlayer(3, false, false)],
      created_at: new Date().toISOString(),
      timer_seconds: 20,
      topic: 'current',
      question_ids: pickRoomQuestions('current', 'book_exodus', 3),
    },
    {
      id: 'room_ararat_fellowship',
      room_code: 'ARK202',
      name: 'Ararat Fellowship',
      book_id: 'book_genesis',
      part_number: 2,
      host_profile_id: 'bot_caleb',
      host_name: 'Caleb',
      visibility: 'public',
      status: 'waiting',
      max_players: 6,
      players: [
        makeBotPlayer(1, true, true),
        makeBotPlayer(4, false, true),
        makeBotPlayer(5, false, true),
      ],
      created_at: new Date().toISOString(),
      timer_seconds: 30,
      topic: 'book',
      question_ids: pickRoomQuestions('book', 'book_genesis', 2),
    },
    {
      id: 'room_nile_reeds',
      room_code: 'NILE08',
      name: 'Reeds of the Nile',
      book_id: 'book_exodus',
      part_number: 1,
      host_profile_id: 'bot_nehemiah',
      host_name: 'Nehemiah',
      visibility: 'public',
      status: 'in_progress',
      max_players: 4,
      players: [
        makeBotPlayer(5, true, true),
        makeBotPlayer(0, false, true),
        makeBotPlayer(3, false, true),
      ],
      created_at: new Date().toISOString(),
      timer_seconds: 45,
      topic: 'shuffle',
      question_ids: pickRoomQuestions('shuffle', 'book_exodus', 1),
    },
  ];
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function makePlayerFromProfile(
  profile: PlayerProfileRow,
  isHost: boolean
): MultiplayerPlayerRow {
  return {
    profile_id: profile.id,
    display_name: profile.display_name || 'Pilgrim',
    avatar: profile.avatar,
    player_level: profile.player_level || 1,
    is_host: isHost,
    is_ready: isHost,
    is_current_player: true,
    match_score: 0,
    questions_done: 0,
  };
}

export function createLocalRoom(
  profile: PlayerProfileRow,
  opts: {
    name: string;
    bookId: string;
    partNumber: number;
    maxPlayers: number;
    visibility: RoomVisibility;
    timerSeconds?: number;
    topic?: RoomTopic;
  }
): MultiplayerRoomRow {
  const code = generateRoomCode();
  const cleanName = opts.name.trim().slice(0, 42) || `${profile.display_name || 'Pilgrim'}’s Room`;
  const topic: RoomTopic = opts.topic ?? 'current';
  return {
    id: `room_${Date.now()}`,
    room_code: code,
    name: cleanName,
    book_id: opts.bookId,
    part_number: opts.partNumber,
    host_profile_id: profile.id,
    host_name: profile.display_name || 'Pilgrim',
    visibility: opts.visibility,
    status: 'waiting',
    max_players: opts.maxPlayers,
    players: [makePlayerFromProfile(profile, true)],
    created_at: new Date().toISOString(),
    timer_seconds: opts.timerSeconds ?? DEFAULT_ROOM_TIMER_SECONDS,
    topic,
    question_ids: pickRoomQuestions(topic, opts.bookId, opts.partNumber),
  };
}

export function addNextBotPlayer(room: MultiplayerRoomRow): MultiplayerRoomRow {
  if (room.players.length >= room.max_players) return room;
  const taken = new Set(room.players.map((p) => p.profile_id));
  const candidateIdx = BOT_ROSTER.findIndex((b) => !taken.has(b.id));
  if (candidateIdx === -1) return room;
  return {
    ...room,
    players: [...room.players, makeBotPlayer(candidateIdx, false, true)],
  };
}
