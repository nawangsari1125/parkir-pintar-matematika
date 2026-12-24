import { Home, RotateCcw, Star, Trophy } from 'lucide-react';
import { BadgeId, QuestionAttempt } from '../types/game';
import { BADGE_DEFINITIONS } from '../utils/storage';
import { CarIllustration } from './CarIllustration';

interface RoundSummaryProps {
  totalScore: number;
  maxStreak: number;
  attempts: QuestionAttempt[];
  newlyUnlockedBadges: BadgeId[];
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export function RoundSummary({
  totalScore,
  maxStreak,
  attempts,
  newlyUnlockedBadges,
  onPlayAgain,
  onBackToMenu,
}: RoundSummaryProps) {
  const firstTryCount = attempts.filter((a) => a.firstTryCorrect).length;
  const accuracy = attempts.length > 0 ? Math.round((firstTryCount / attempts.length) * 100) : 100;
  const stars = accuracy >= 90 ? 3 : accuracy >= 65 ? 2 : 1;
  const trickyQuestions = attempts.filter((a) => !a.firstTryCorrect);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50/50 py-8 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-3xl bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Celebration Header */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((idx) => (
              <Star
                key={idx}
                className={`w-10 h-10 sm:w-12 sm:h-12 transition-transform ${
                  idx <= stars
                    ? 'text-amber-400 fill-amber-400 scale-105'
                    : 'text-slate-200 fill-slate-100'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900">
            {stars === 3
              ? 'Luar Biasa! Pengemudi Bintang Tiga!'
              : stars === 2
              ? 'Hebat! Semua Penumpang Tiba Selamat!'
              : 'Bagus! Terus Berlatih Ya!'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base">
            Kamu telah menyelesaikan semua {attempts.length} misi pengantaran mobil hari ini.
          </p>
        </div>

        {/* Parade of Colorful Cars */}
        <div className="bg-slate-700 rounded-2xl p-4 grid grid-cols-3 gap-3">
          <div className="max-w-[140px] mx-auto w-full">
            <CarIllustration colorId="merah" vehicleType="sedan" driving passengerDots={3} />
          </div>
          <div className="max-w-[140px] mx-auto w-full">
            <CarIllustration colorId="biru" vehicleType="minibus" driving passengerDots={4} />
          </div>
          <div className="max-w-[140px] mx-auto w-full">
            <CarIllustration colorId="kuning" vehicleType="jeep" driving passengerDots={3} />
          </div>
        </div>

        {/* Score Breakdown (Clean Tabular Metrics) */}
        <div className="grid grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
          <div>
            <div className="text-xs font-medium text-slate-500">Poin Sesi Ini</div>
            <div className="font-display font-bold text-2xl sm:text-3xl text-blue-700 tabular-nums mt-0.5">
              {totalScore.toLocaleString('id-ID')}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Ketepatan</div>
            <div className="font-display font-bold text-2xl sm:text-3xl text-emerald-600 tabular-nums mt-0.5">
              {accuracy}%
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Kombo Tertinggi</div>
            <div className="font-display font-bold text-2xl sm:text-3xl text-amber-600 tabular-nums mt-0.5">
              {maxStreak}×
            </div>
          </div>
        </div>

        {/* Newly Unlocked Badges */}
        {newlyUnlockedBadges.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
            <div className="font-display font-bold text-base text-amber-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-600" aria-hidden="true" />
              <span>Lencana Baru Terbuka!</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {newlyUnlockedBadges.map((id) => {
                const def = BADGE_DEFINITIONS.find((b) => b.id === id);
                if (!def) return null;
                return (
                  <div key={id} className="bg-white rounded-xl px-3 py-2 border border-amber-200">
                    <div className="font-display font-bold text-sm text-slate-900">
                      {def.title}
                    </div>
                    <div className="text-xs text-slate-600">{def.description}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Encouraging Review of Tricky Questions */}
        {trickyQuestions.length > 0 && (
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2">
            <div className="font-display font-bold text-sm text-sky-900">
              Catatan Belajar ({trickyQuestions.length} soal untuk diingat):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {trickyQuestions.map((item) => (
                <div
                  key={item.question.id}
                  className="bg-white rounded-xl px-3 py-2 border border-sky-200 text-sm font-semibold text-slate-800 tabular-nums"
                >
                  {item.question.equationText.replace('?', String(item.question.answer))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onBackToMenu}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-base transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ganti Topik</span>
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-lg border-b-4 border-blue-800 transition-all cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            <span>Main Lagi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
