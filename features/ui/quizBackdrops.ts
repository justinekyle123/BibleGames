import { StaticImageData } from 'next/image';
import genBgEden from '@/src/assets/images/gen_bg_eden_1798185488007.jpg';
import genBgArk from '@/src/assets/images/gen_bg_ark_1798185487997.jpg';
import genBgStars from '@/src/assets/images/gen_bg_stars_1798185489777.jpg';
import genBgBethel from '@/src/assets/images/gen_bg_bethel_1798185490403.jpg';
import genBgEgypt from '@/src/assets/images/gen_bg_egypt_1798185486789.jpg';
import exoBgNile from '@/src/assets/images/exo_bg_nile_1798185507340.jpg';
import exoBgBush from '@/src/assets/images/exo_bg_bush_1798185508536.jpg';
import exoBgSea from '@/src/assets/images/exo_bg_sea_1798185509390.jpg';
import exoBgOasis from '@/src/assets/images/exo_bg_oasis_1798185509899.jpg';
import exoBgSinai from '@/src/assets/images/exo_bg_sinai_1798185507644.jpg';

export interface QuizBackdropScene {
  id: string;
  partNumber: number;
  title: string;
  subtitle: string;
  src: StaticImageData;
}

export const BOOK_QUIZ_BACKDROPS: Record<string, QuizBackdropScene[]> = {
  book_genesis: [
    {
      id: 'gen_eden',
      partNumber: 1,
      title: 'Garden of Eden',
      subtitle: 'Genesis 1–4',
      src: genBgEden,
    },
    {
      id: 'gen_ark',
      partNumber: 2,
      title: 'Ararat & The Rainbow',
      subtitle: 'Genesis 5–11',
      src: genBgArk,
    },
    {
      id: 'gen_stars',
      partNumber: 3,
      title: 'Stars Over Mamre',
      subtitle: 'Genesis 12–24',
      src: genBgStars,
    },
    {
      id: 'gen_bethel',
      partNumber: 4,
      title: 'Bethel at Sunset',
      subtitle: 'Genesis 25–35',
      src: genBgBethel,
    },
    {
      id: 'gen_egypt',
      partNumber: 5,
      title: 'Land of Goshen',
      subtitle: 'Genesis 37–50',
      src: genBgEgypt,
    },
  ],
  book_exodus: [
    {
      id: 'exo_nile',
      partNumber: 1,
      title: 'Reeds of the Nile',
      subtitle: 'Exodus 1–2',
      src: exoBgNile,
    },
    {
      id: 'exo_bush',
      partNumber: 2,
      title: 'Burning Bush on Horeb',
      subtitle: 'Exodus 3–12',
      src: exoBgBush,
    },
    {
      id: 'exo_sea',
      partNumber: 3,
      title: 'Crossing the Red Sea',
      subtitle: 'Exodus 12–15',
      src: exoBgSea,
    },
    {
      id: 'exo_oasis',
      partNumber: 4,
      title: 'Springs of Elim',
      subtitle: 'Exodus 15–19',
      src: exoBgOasis,
    },
    {
      id: 'exo_sinai',
      partNumber: 5,
      title: 'Tabernacle at Sinai',
      subtitle: 'Exodus 20–40',
      src: exoBgSinai,
    },
  ],
};

export function getBookQuizBackdrops(bookId: string): QuizBackdropScene[] {
  return BOOK_QUIZ_BACKDROPS[bookId] ?? BOOK_QUIZ_BACKDROPS.book_genesis;
}

export function getSceneForPart(bookId: string, partNumber: number): QuizBackdropScene {
  const scenes = getBookQuizBackdrops(bookId);
  const idx = Math.max(0, Math.min(scenes.length - 1, partNumber - 1));
  return scenes[idx];
}
