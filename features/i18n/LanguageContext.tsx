'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Language = 'en' | 'tl';

const STORAGE_KEY = 'covenant_language';

/** English phrase -> Tagalog translation. Missing phrases fall back to English. */
export const TAGALOG: Record<string, string> = {
  // Shared quiz stage
  'Correct': 'Tama',
  'Learn': 'Aral',
  'Hint Used': 'Nagamit na Pahiwatig',
  'Hint ({cost})': 'Pahiwatig ({cost})',
  'Two incorrect choices have been crossed out. Reflect on':
    'May dalawang maling sagot na tinanggal. Pagnilayan ang',
  'Question {n} of {m}': 'Tanong {n} ng {m}',
  'Next Question': 'Susunod na Tanong',
  'Complete Part {part}': 'Tapusin ang Bahagi {part}',
  'Complete Book': 'Tapusin ang Aklat',
  'Finish Match': 'Tapusin ang Laban',
  'Next': 'Susunod',
  'Out of Lives': 'Wala nang Buhay',
  'Coins': 'Barya',
  'pts': 'puntos',
  'Easy': 'Madali',
  'Medium': 'Katamtaman',
  'Hard': 'Mahirap',
  'Part': 'Bahagi',
  'Q': 'T',

  // Ranks
  'Seeker': 'Naghahanap',
  'Pilgrim': 'Manlalakbay',
  'Scribe': 'Eskriba',
  'Shepherd': 'Pastol',
  'Watchman': 'Bantay',
  'Steward': 'Katiwala',
  'Elder': 'Matanda',
  'Patriarch': 'Patriarka',

  // Single quiz (BibleQuizModal)
  'Back to Bible Journey': 'Bumalik sa Bible Journey',
  'Customize character': 'I-customize ang karakter',
  'Customize character avatar': 'I-customize ang avatar ng karakter',
  '{lives} of {maxLives} lives remaining': '{lives} sa {maxLives} buhay ang natitira',
  'Repeat {book} · Part {part}': 'Ulitin ang {book} · Bahagi {part}',
  'You lost all {maxLives} lives in': 'Naubos ang lahat ng {maxLives} buhay mo sa',
  '. Take heart and repeat the 10 questions of Part {part} to continue your journey.':
    '. Lakasan ang loob at ulitin ang 10 tanong ng Bahagi {part} para magpatuloy sa paglalakbay.',
  'Reached': 'Naabot',
  'Score': 'Puntos',
  'Repeat Part {part}': 'Ulitin ang Bahagi {part}',
  'Journey Map': 'Mapa ng Paglalakbay',
  'All 5 Parts Completed': 'Tapos na ang Lahat ng 5 Bahagi',
  'Part {part} of {total} Completed': 'Tapos na ang Bahagi {part} ng {total}',
  '{book} Journey Fulfilled': 'Natupad na ang Paglalakbay sa {book}',
  'Book Bonus': 'Bonus sa Aklat',
  'Part Bonus': 'Bonus sa Bahagi',
  'Level Up! You reached Level {level} · {rank}':
    'Level Up! Umabot ka sa Level {level} · {rank}',
  'Relic Recovered:': 'Natagpuan ang Relikya:',
  'Next book unlocked:': 'Nabuksan ang susunod na aklat:',
  'Start Part {part}': 'Simulan ang Bahagi {part}',
  'Begin {title}': 'Simulan ang {title}',
  'Replay Part {part}': 'Ulitin ang Bahagi {part}',
  'No lives left — repeat Part {part}.': 'Wala nang buhay — ulitin ang Bahagi {part}.',
  '-1 life ({lives} left)': '-1 buhay ({lives} ang natitira)',
  'Level Up to Lv.{level}!': 'Level Up sa Lv.{level}!',

  // Room quiz / Multiplayer
  'Back': 'Bumalik',
  'Leave': 'Umalis',
  'Room': 'Silid',
  'Multiplayer Fellowship': 'Samahan sa Multiplayer',
  'Local rooms preview · Cloud sync coming soon':
    'Preview ng mga lokal na silid · Malapit nang dumating ang cloud sync',
  'Create Room': 'Gumawa ng Silid',
  'Copied': 'Nakopya',
  'All Rooms': 'Lahat ng Silid',
  'Waiting': 'Naghihintay',
  'Join': 'Sumali',
  'Room code (EDEN01)': 'Code ng silid (EDEN01)',
  'Enter a room code to join.': 'Maglagay ng code ng silid para sumali.',
  'No local room found with code "{clean}". Try EDEN01 or create a room.':
    'Walang nahanap na lokal na silid sa code na "{clean}". Subukan ang EDEN01 o gumawa ng silid.',
  'That room is already full.': 'Puno na ang silid na iyon.',
  'Private': 'Pribado',
  'Public': 'Pampubliko',
  'In Match': 'Naglalaro',
  'Host': 'Host',
  'Join Room': 'Sumali sa Silid',
  'Full': 'Puno',
  '{n} Questions': '{n} Tanong',
  'Share code {code} or add practice pilgrims to test this room locally before cloud sync is added.':
    'Ibahagi ang code na {code} o magdagdag ng practice pilgrims para subukan ang silid na ito nang lokal bago idagdag ang cloud sync.',
  'Add Bot': 'Magdagdag ng Bot',
  'Mark Ready': 'Handa na',
  'Ready': 'Handa',
  'Start Match': 'Simulan ang Laban',
  'Practice': 'Practice',
  'You': 'Ikaw',
  'Open Seat': 'Bakanteng Upuan',
  'Play Again': 'Maglaro Muli',
  'Back to Room': 'Bumalik sa Silid',
  'Room Match Complete': 'Tapos na ang Laban sa Silid',
  'Part {part} of {total}': 'Bahagi {part} ng {total}',
  'Create Fellowship Room': 'Gumawa ng Silid ng Samahan',
  'Room Name': 'Pangalan ng Silid',
  'e.g. Sunday Genesis Study': 'hal. Pag-aaral sa Genesis tuwing Linggo',
  'Bible Book': 'Aklat sa Biblia',
  'Part (10 Qs)': 'Bahagi (10 Tanong)',
  'Max Players': 'Max na Manlalaro',
  '{n} Players': '{n} Manlalaro',
  'Visibility': 'Pagpapakita',
  'Cancel': 'Kanselahin',
  'Close create room dialog': 'Isara ang dialog ng paggawa ng silid',
  "Time's Up": 'Tapos na ang Oras',
  'Time per Question': 'Oras bawat Tanong',
  'No Timer': 'Walang Timer',
  'Topic': 'Paksa',
  'Current Part': 'Kasalukuyang Bahagi',
  'Whole Book': 'Buong Aklat',
  'Old Testament': 'Lumang Tipan',
  'New Testament': 'Bagong Tipan',
  'Shuffle All': 'Ihalo Lahat',
  'Coming Soon': 'Malapit Na',
  'Auto next': 'Awtomatikong susunod',
};

export function translate(
  language: Language,
  text: string,
  vars?: Record<string, string | number>
): string {
  let out = language === 'tl' ? TAGALOG[text] ?? text : text;
  if (vars) {
    for (const [key, value] of Object.entries(vars)) {
      out = out.split(`{${key}}`).join(String(value));
    }
  }
  return out;
}

interface I18nContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (text: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === 'tl' || stored === 'en') setLanguageState(stored);
      } catch {
        // ignore storage errors in restricted frames
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'tl' ? 'tl' : 'en';
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors in restricted frames
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'en' ? 'tl' : 'en');
  }, [language, setLanguage]);

  const t = useCallback(
    (text: string, vars?: Record<string, string | number>) => translate(language, text, vars),
    [language]
  );

  const value = useMemo(
    () => ({ language, setLanguage, toggleLanguage, t }),
    [language, setLanguage, toggleLanguage, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside LanguageProvider');
  }
  return ctx;
}
