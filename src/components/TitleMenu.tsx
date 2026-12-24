import { Award, Car, Play, Sparkles, Star, Trophy, Volume2, VolumeX } from 'lucide-react';
import { CAR_COLORS } from '../data/colors';
import { GradeLevel, MathTopic, PlayerProgress } from '../types/game';
import { BADGE_DEFINITIONS } from '../utils/storage';
import { CarIllustration } from './CarIllustration';
import { PassengerPerson } from './PassengerIllustration';

interface TitleMenuProps {
  grade: GradeLevel;
  topic: MathTopic;
  questionCount: number;
  soundEnabled: boolean;
  progress: PlayerProgress;
  onChangeGrade: (grade: GradeLevel) => void;
  onChangeTopic: (topic: MathTopic) => void;
  onChangeCount: (count: number) => void;
  onToggleSound: () => void;
  onStart: () => void;
}

const TOPIC_OPTIONS: Array<{
  id: MathTopic;
  title: string;
  subtitle: string;
  symbol: string;
}> = [
  {
    id: 'mix',
    title: 'Campuran Seru',
    subtitle: 'Gabungan ×, ÷, +, dan -',
    symbol: '× ÷ + -',
  },
  {
    id: 'multiply',
    title: 'Perkalian',
    subtitle: 'Angkut kelompok penumpang',
    symbol: '×',
  },
  {
    id: 'divide',
    title: 'Pembagian',
    subtitle: 'Turunkan penumpang sama rata',
    symbol: '÷',
  },
  {
    id: 'add',
    title: 'Penjumlahan',
    subtitle: 'Gabungkan antrean penumpang',
    symbol: '+',
  },
  {
    id: 'subtract',
    title: 'Pengurangan',
    subtitle: 'Hitung sisa penumpang di mobil',
    symbol: '-',
  },
];

export function TitleMenu({
  grade,
  topic,
  questionCount,
  soundEnabled,
  progress,
  onChangeGrade,
  onChangeTopic,
  onChangeCount,
  onToggleSound,
  onStart,
}: TitleMenuProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50/40 flex flex-col">
      {/* Clean Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-8">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <Car className="w-6 h-6 text-blue-600" aria-hidden="true" />
          <span className="font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight">
            Parkir Pintar
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a href="#pengaturan" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
            Pilih Level
          </a>
          <a href="#cara-main" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
            Cara Bermain
          </a>
          <a href="#lencana" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
            Lencana Saya
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
            aria-label={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-blue-600" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
          </button>

          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:translate-y-0.5 text-white text-sm font-semibold border-b-4 border-blue-800 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Mulai Bermain</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-12 pt-2 flex flex-col gap-8">
        {/* Hero Showcase + Parking Lot Preview */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
                  <span>Matematika Kelas 3 & 4 SD</span>
                  <span aria-hidden="true">·</span>
                  <span>Perkalian, Pembagian, Tambah & Kurang</span>
                </div>
                <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 leading-tight text-balance">
                  Bantu Mobil Warna-Warni Mengangkut & Menurunkan Penumpang!
                </h1>
                <p className="text-slate-600 text-base leading-relaxed max-w-xl">
                  Mobil-mobil ceria sudah berjajar rapi di parkiran menunggu perintahmu. Cocokkan warna penumpang dan hitung soal matematikanya untuk mengumpulkan poin serta bintang!
                </p>
              </div>

              {/* Quick Stats Row (unboxed tabular numerals) */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <div className="text-xs font-medium text-slate-500">Total Poinmu</div>
                  <div className="font-display font-bold text-2xl text-slate-900 tabular-nums mt-0.5">
                    {progress.totalPoints.toLocaleString('id-ID')}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Rekor Terbaik</div>
                  <div className="font-display font-bold text-2xl text-amber-600 tabular-nums mt-0.5">
                    {progress.bestRoundScore.toLocaleString('id-ID')}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Lencana Terbuka</div>
                  <div className="font-display font-bold text-2xl text-emerald-600 tabular-nums mt-0.5">
                    {progress.unlockedBadges.length}/{BADGE_DEFINITIONS.length}
                  </div>
                </div>
              </div>
            </div>

            {/* Illustrated Mini Parking Lot Stage */}
            <div className="lg:col-span-5 bg-gradient-to-b from-sky-200/70 to-sky-100 p-6 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-200">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Halte Terminal Ceria</span>
                <span>Area Parkir Siap</span>
              </div>

              {/* Mini Passengers Waiting */}
              <div className="my-4 flex items-center justify-center gap-3">
                <div className="bg-white/90 rounded-2xl px-3.5 py-2 border border-sky-200 flex items-center gap-1.5 shadow-xs">
                  <PassengerPerson colorId="biru" size="sm" waving />
                  <PassengerPerson colorId="biru" size="sm" />
                  <PassengerPerson colorId="biru" size="sm" />
                  <span className="font-display font-bold text-base text-blue-700 ml-1 tabular-nums">
                    3 × 4 = 12
                  </span>
                </div>
              </div>

              {/* Mini 3 Parked Cars */}
              <div className="bg-slate-700 rounded-2xl p-3.5 grid grid-cols-3 gap-2.5 border-b-4 border-slate-800">
                <div className="border-x border-dashed border-amber-300/60 px-1 pt-3 pb-1 flex flex-col items-center">
                  <CarIllustration colorId="merah" vehicleType="sedan" numberLabel={9} />
                </div>
                <div className="border-x border-dashed border-amber-300/60 px-1 pt-3 pb-1 flex flex-col items-center bg-slate-600/50 rounded-lg">
                  <CarIllustration colorId="biru" vehicleType="minibus" numberLabel={12} driving />
                </div>
                <div className="border-x border-dashed border-amber-300/60 px-1 pt-3 pb-1 flex flex-col items-center">
                  <CarIllustration colorId="kuning" vehicleType="jeep" numberLabel={15} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Configuration Section */}
        <section id="pengaturan" className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="font-display font-bold text-2xl text-slate-900">
                Atur Perjalanan Belajarmu
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Pilih kelas dan topik matematika yang ingin dimainkan hari ini.
              </p>
            </div>

            {/* Grade Selector */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl self-start">
              <button
                type="button"
                onClick={() => onChangeGrade(3)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  grade === 3
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Kelas 3 SD
              </button>
              <button
                type="button"
                onClick={() => onChangeGrade(4)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  grade === 4
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Kelas 4 SD
              </button>
            </div>
          </div>

          {/* Topic Selection */}
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-3">
              Pilih Topik Matematika
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {TOPIC_OPTIONS.map((opt) => {
                const active = topic === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTopic(opt.id)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 min-h-[108px] focus-visible:outline-2 focus-visible:outline-blue-600 ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-display font-bold text-xl tabular-nums ${
                          active ? 'text-blue-700' : 'text-slate-800'
                        }`}
                      >
                        {opt.symbol}
                      </span>
                      {active && (
                        <Sparkles className="w-4 h-4 text-blue-600" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <div className="font-display font-bold text-base text-slate-900">
                        {opt.title}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5 leading-snug">
                        {opt.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Round Length & Start CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-700">Jumlah Soal:</span>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {[8, 12].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => onChangeCount(cnt)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                      questionCount === cnt
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cnt} Soal
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:translate-y-0.5 text-white font-display font-bold text-lg border-b-4 border-emerald-800 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>Mulai Mengemudi & Berhitung!</span>
            </button>
          </div>
        </section>

        {/* How to Play & Badges */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section id="cara-main" className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-display font-bold text-xl text-slate-900">
              Cara Bermain
            </h2>
            <ol className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="font-display font-bold text-blue-700 bg-blue-50 w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  Perhatikan <strong>warna & bentuk tim</strong> penumpang yang ingin naik atau turun di halte.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-display font-bold text-blue-700 bg-blue-50 w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Hitung soal matematika pada papan terminal (bisa pakai tombol <strong>Bantuan</strong> jika butuh panduan).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="font-display font-bold text-blue-700 bg-blue-50 w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  Klik <strong>mobil yang berjajar di parkiran</strong> dengan warna dan angka jawaban yang tepat untuk melaju!
                </span>
              </li>
            </ol>
            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2 text-xs text-slate-600">
              {Object.values(CAR_COLORS).map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1">
                  <span
                    className="w-2.5 h-2.5 rounded-xs inline-block"
                    style={{ backgroundColor: c.body }}
                  />
                  {c.name} ({c.symbolLabel})
                </span>
              ))}
            </div>
          </section>

          <section id="lencana" className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-slate-900 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" aria-hidden="true" />
                <span>Koleksi Lencana Prestasi</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {progress.unlockedBadges.length} dari {BADGE_DEFINITIONS.length} terbuka
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {BADGE_DEFINITIONS.map((badge) => {
                const unlocked = progress.unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3.5 rounded-2xl border transition-colors ${
                      unlocked
                        ? 'bg-amber-50/70 border-amber-200'
                        : 'bg-slate-50 border-slate-200 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {unlocked ? (
                        <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" aria-hidden="true" />
                      ) : (
                        <Award className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-display font-bold text-sm text-slate-900">
                        {badge.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">{badge.description}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
