import { BadgeDefinition, BadgeId, PlayerProgress, QuestionAttempt } from '../types/game';

const STORAGE_KEY = 'parkir_pintar_progress_v1';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_trip',
    title: 'Sopir Pemula',
    description: 'Menyelesaikan 1 sesi perjalanan mobil.',
    targetText: '1 Sesi Selesai',
  },
  {
    id: 'combo_5',
    title: 'Raja Kombo',
    description: 'Menjawab 5 soal berturut-turut tanpa salah.',
    targetText: '5 Kombo Beruntun',
  },
  {
    id: 'multiply_ace',
    title: 'Jago Perkalian',
    description: 'Mengangkut penumpang dengan 10 jawaban perkalian benar.',
    targetText: '10 Perkalian Benar',
  },
  {
    id: 'divide_ace',
    title: 'Ahli Pembagian',
    description: 'Menurunkan penumpang dengan 10 jawaban pembagian benar.',
    targetText: '10 Pembagian Benar',
  },
  {
    id: 'perfect_round',
    title: 'Bintang Tiga',
    description: 'Menyelesaikan 1 sesi dengan akurasi 100%.',
    targetText: '100% Akurasi Sesi',
  },
  {
    id: 'point_master',
    title: 'Kapten Terminal',
    description: 'Mengumpulkan total 2.000 poin sepanjang permainan.',
    targetText: '2.000 Total Poin',
  },
];

const DEFAULT_PROGRESS: PlayerProgress = {
  totalPoints: 0,
  roundsCompleted: 0,
  bestRoundScore: 0,
  bestStreak: 0,
  correctByOp: {
    multiply: 0,
    divide: 0,
    add: 0,
    subtract: 0,
  },
  unlockedBadges: [],
};

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      totalPoints: typeof parsed.totalPoints === 'number' ? parsed.totalPoints : 0,
      roundsCompleted: typeof parsed.roundsCompleted === 'number' ? parsed.roundsCompleted : 0,
      bestRoundScore: typeof parsed.bestRoundScore === 'number' ? parsed.bestRoundScore : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      correctByOp: {
        multiply: parsed.correctByOp?.multiply ?? 0,
        divide: parsed.correctByOp?.divide ?? 0,
        add: parsed.correctByOp?.add ?? 0,
        subtract: parsed.correctByOp?.subtract ?? 0,
      },
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveRoundProgress(
  current: PlayerProgress,
  roundScore: number,
  maxStreakInRound: number,
  attempts: QuestionAttempt[]
): { updated: PlayerProgress; newlyUnlocked: BadgeId[] } {
  const nextCorrectByOp = { ...current.correctByOp };
  for (const item of attempts) {
    nextCorrectByOp[item.question.operation] += 1;
  }

  const nextTotalPoints = current.totalPoints + roundScore;
  const nextRounds = current.roundsCompleted + 1;
  const nextBestRound = Math.max(current.bestRoundScore, roundScore);
  const nextBestStreak = Math.max(current.bestStreak, maxStreakInRound);
  const allFirstTry = attempts.length > 0 && attempts.every((a) => a.firstTryCorrect);

  const badgeSet = new Set<BadgeId>(current.unlockedBadges);
  const newlyUnlocked: BadgeId[] = [];

  const maybeUnlock = (id: BadgeId, condition: boolean) => {
    if (condition && !badgeSet.has(id)) {
      badgeSet.add(id);
      newlyUnlocked.push(id);
    }
  };

  maybeUnlock('first_trip', nextRounds >= 1);
  maybeUnlock('combo_5', nextBestStreak >= 5);
  maybeUnlock('multiply_ace', nextCorrectByOp.multiply >= 10);
  maybeUnlock('divide_ace', nextCorrectByOp.divide >= 10);
  maybeUnlock('perfect_round', allFirstTry);
  maybeUnlock('point_master', nextTotalPoints >= 2000);

  const updated: PlayerProgress = {
    totalPoints: nextTotalPoints,
    roundsCompleted: nextRounds,
    bestRoundScore: nextBestRound,
    bestStreak: nextBestStreak,
    correctByOp: nextCorrectByOp,
    unlockedBadges: Array.from(badgeSet),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota/storage errors
  }

  return { updated, newlyUnlocked };
}
