import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  Lightbulb,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CAR_COLORS } from '../data/colors';
import {
  MathOperation,
  MathQuestion,
  ParkedCar,
  QuestionAttempt,
} from '../types/game';
import { soundFX } from '../utils/sound';
import { CarIllustration } from './CarIllustration';
import { PassengerPerson, PassengerVisualScene, ScenePhase } from './PassengerIllustration';
import { TeamBadgeIcon } from './TeamBadgeIcon';

interface GameArenaProps {
  questions: MathQuestion[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitToMenu: () => void;
  onFinishRound: (
    totalScore: number,
    maxStreak: number,
    attempts: QuestionAttempt[]
  ) => void;
}

const OP_LABELS: Record<MathOperation, string> = {
  multiply: 'Perkalian',
  divide: 'Pembagian',
  add: 'Penjumlahan',
  subtract: 'Pengurangan',
};

export function GameArena({
  questions,
  soundEnabled,
  onToggleSound,
  onExitToMenu,
  onFinishRound,
}: GameArenaProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [wrongBayIndices, setWrongBayIndices] = useState<number[]>([]);
  const [shakingBay, setShakingBay] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'info' | 'retry' | 'success';
    text: string;
  } | null>(null);
  const [phase, setPhase] = useState<ScenePhase>('waiting');
  const [chosenCar, setChosenCar] = useState<ParkedCar | null>(null);
  const [carLaneStep, setCarLaneStep] = useState<'parking' | 'halte' | 'exit'>('parking');
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [boardingSprites, setBoardingSprites] = useState<Array<{ id: number; offsetX: number }>>([]);
  const [loadingBump, setLoadingBump] = useState<boolean>(false);
  const [lastPointsGain, setLastPointsGain] = useState<number | null>(null);
  const [recordedAttempts, setRecordedAttempts] = useState<QuestionAttempt[]>([]);

  const timersRef = useRef<number[]>([]);

  const clearPendingTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const currentQuestion = questions[currentIndex];
  const targetTheme = CAR_COLORS[currentQuestion.targetColor];

  const advanceToNext = useCallback(
    (latestAttempts: QuestionAttempt[], latestScore: number, latestMaxStreak: number) => {
      clearPendingTimers();
      if (currentIndex + 1 >= questions.length) {
        soundFX.playFanfare();
        onFinishRound(latestScore, latestMaxStreak, latestAttempts);
        return;
      }
      setCurrentIndex((prev) => prev + 1);
      setAttemptsCount(0);
      setShowHint(false);
      setWrongBayIndices([]);
      setShakingBay(null);
      setFeedback(null);
      setPhase('waiting');
      setChosenCar(null);
      setCarLaneStep('parking');
      setLoadedCount(0);
      setBoardingSprites([]);
      setLoadingBump(false);
      setLastPointsGain(null);
    },
    [clearPendingTimers, currentIndex, onFinishRound, questions.length]
  );

  const handleSelectCar = useCallback(
    (car: ParkedCar) => {
      if (phase !== 'waiting') return;
      if (wrongBayIndices.includes(car.bayIndex)) return;

      if (car.isCorrect) {
        soundFX.playHorn();

        const isFirstTry = attemptsCount === 0;
        const nextStreak = isFirstTry ? streak + 1 : 1;
        const nextMaxStreak = Math.max(maxStreak, nextStreak);
        const basePoints = 100;
        const streakBonus = isFirstTry ? Math.min((nextStreak - 1) * 20, 100) : 0;
        const retryPenalty = attemptsCount * 20;
        const earned = Math.max(40, basePoints + streakBonus - retryPenalty);

        const nextScore = score + earned;
        const attemptEntry: QuestionAttempt = {
          question: currentQuestion,
          firstTryCorrect: isFirstTry,
          attempts: attemptsCount + 1,
          pointsEarned: earned,
        };
        const nextAttemptsList = [...recordedAttempts, attemptEntry];

        setScore(nextScore);
        setStreak(nextStreak);
        setMaxStreak(nextMaxStreak);
        setLastPointsGain(earned);
        setRecordedAttempts(nextAttemptsList);
        setChosenCar(car);
        setLoadedCount(0);
        setBoardingSprites([]);
        setLoadingBump(false);
        setPhase('arriving');
        setCarLaneStep('parking');
        const tArriveMove = window.setTimeout(() => {
          setCarLaneStep('halte');
        }, 40);
        timersRef.current.push(tArriveMove);
        setFeedback({
          type: 'success',
          text:
            currentQuestion.missionMode === 'pickup'
              ? `Benar! Mobil ${targetTheme.name} bernomor ${car.numberValue} tiba di halte untuk menjemput penumpang...`
              : `Benar! Mobil ${targetTheme.name} bernomor ${car.numberValue} berhenti di halte...`,
        });

        // Build boarding progression steps that end strictly at currentQuestion.answer
        const targetAnswer = currentQuestion.answer;
        const stepValues: number[] = [];
        if (currentQuestion.operation === 'multiply' && currentQuestion.visualGroups) {
          const { groups, perGroup } = currentQuestion.visualGroups;
          for (let g = 1; g <= groups; g++) {
            stepValues.push(g * perGroup);
          }
        } else {
          const maxSteps = Math.min(targetAnswer, 8);
          for (let s = 1; s <= maxSteps; s++) {
            const val = Math.round((targetAnswer * s) / maxSteps);
            if (val > 0 && stepValues[stepValues.length - 1] !== val) {
              stepValues.push(val);
            }
          }
          if (stepValues[stepValues.length - 1] !== targetAnswer) {
            stepValues.push(targetAnswer);
          }
        }

        const arriveMs = 950;
        const stepIntervalMs = stepValues.length > 6 ? 270 : 340;
        const readyPauseMs = 650;
        const slowDriveMs = 3550;

        // Stage 2: Start passenger boarding after car arrives at halte
        const tStartBoarding = window.setTimeout(() => {
          setPhase('boarding');
          setFeedback({
            type: 'success',
            text:
              currentQuestion.missionMode === 'pickup'
                ? `Penumpang sedang naik ke mobil (${targetAnswer} orang)...`
                : `Menata ${targetAnswer} penumpang...`,
          });

          stepValues.forEach((val, idx) => {
            const tStep = window.setTimeout(() => {
              const spriteId = Date.now() + idx;
              const offsetX = ((idx % 3) - 1) * 18;
              setLoadedCount(val);
              setLoadingBump(true);
              setBoardingSprites((prev) => [...prev, { id: spriteId, offsetX }]);
              soundFX.playBoardPop(idx);

              const tBumpOff = window.setTimeout(() => setLoadingBump(false), 220);
              const tRemoveSprite = window.setTimeout(() => {
                setBoardingSprites((prev) => prev.filter((item) => item.id !== spriteId));
              }, 660);
              timersRef.current.push(tBumpOff, tRemoveSprite);
            }, idx * stepIntervalMs);
            timersRef.current.push(tStep);
          });

          const totalBoardingMs = (stepValues.length - 1) * stepIntervalMs + 500;

          // Stage 2b: All passengers loaded -> chime & ready pause
          const tLoaded = window.setTimeout(() => {
            soundFX.playSuccess();
            setFeedback({
              type: 'success',
              text:
                currentQuestion.missionMode === 'pickup'
                  ? `Lengkap! ${targetAnswer} penumpang sudah naik. Mobil berangkat pelan-pelan!`
                  : `Selesai! ${targetAnswer} penumpang siap melanjutkan perjalanan pelan-pelan!`,
            });
          }, totalBoardingMs);

          // Stage 3: Drive away slowly across the road
          const tDrive = window.setTimeout(() => {
            setPhase('driving');
            setCarLaneStep('exit');
          }, totalBoardingMs + readyPauseMs);

          // Stage 4: Show completed / advance to next question
          const tNext = window.setTimeout(() => {
            setPhase('completed');
            advanceToNext(nextAttemptsList, nextScore, nextMaxStreak);
          }, totalBoardingMs + readyPauseMs + slowDriveMs);

          timersRef.current.push(tLoaded, tDrive, tNext);
        }, arriveMs);

        timersRef.current.push(tStartBoarding);
      } else {
        soundFX.playRetry();
        setStreak(0);
        setAttemptsCount((prev) => prev + 1);
        setWrongBayIndices((prev) => [...prev, car.bayIndex]);
        setShakingBay(car.bayIndex);
        setShowHint(true);

        const tShake = window.setTimeout(() => setShakingBay(null), 460);
        timersRef.current.push(tShake);

        const carColorTheme = CAR_COLORS[car.colorId];
        if (car.numberValue === currentQuestion.answer && car.colorId !== currentQuestion.targetColor) {
          setFeedback({
            type: 'retry',
            text: `Hitungannya sudah benar ${car.numberValue}! Tapi penumpangnya tim ${targetTheme.name} (${targetTheme.symbolLabel}), bukan ${carColorTheme.name}.`,
          });
        } else if (car.colorId === currentQuestion.targetColor) {
          setFeedback({
            type: 'retry',
            text: `Warnanya sudah pas ${targetTheme.name}! Namun angka ${car.numberValue} belum tepat. Yuk lihat Bantuan Hitung!`,
          });
        } else {
          setFeedback({
            type: 'retry',
            text: `Ups, mobil ${carColorTheme.name} bernomor ${car.numberValue} belum cocok. Cari mobil ${targetTheme.name} dengan hasil ${currentQuestion.equationText.replace(' = ?', '')}!`,
          });
        }
      }
    },
    [
      advanceToNext,
      attemptsCount,
      currentQuestion,
      maxStreak,
      phase,
      recordedAttempts,
      score,
      streak,
      targetTheme.name,
      targetTheme.symbolLabel,
      wrongBayIndices,
    ]
  );

  // Keyboard shortcuts 1..6 for parked cars
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const targetCar = currentQuestion.cars[idx];
        if (targetCar) {
          handleSelectCar(targetCar);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion.cars, handleSelectCar]);

  return (
    <div className="min-h-screen bg-sky-50 flex flex-col">
      {/* Compact Top HUD Bar */}
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                clearPendingTimers();
                onExitToMenu();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
            <span className="font-display font-bold text-lg text-slate-900 hidden sm:inline whitespace-nowrap">
              Parkir Pintar
            </span>
          </div>

          {/* Unboxed Metadata Progress */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-semibold text-slate-600 truncate">
            <span className="text-slate-900 tabular-nums whitespace-nowrap">
              Soal {currentIndex + 1}/{questions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {currentQuestion.missionMode === 'pickup' ? 'Mengangkut' : 'Menurunkan'}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline whitespace-nowrap">
              {OP_LABELS[currentQuestion.operation]}
            </span>
            {streak > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-600 font-bold tabular-nums whitespace-nowrap">
                  Kombo {streak}×
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="text-right pr-1">
              <span className="font-display font-bold text-lg sm:text-xl text-blue-700 tabular-nums">
                {score.toLocaleString('id-ID')}
              </span>
              <span className="text-xs font-semibold text-slate-500 ml-1">Poin</span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setShowHint((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                showHint
                  ? 'bg-amber-100 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Bantuan</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              aria-label={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-blue-600" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Thin Progress Line */}
        <div className="w-full h-1.5 bg-slate-100">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${((currentIndex + (phase !== 'waiting' ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      </header>

      {/* Main Playable Stage */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-5">
        {/* TOP STAGE: Animated Halte & Question Board */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Animated Terminal & Road Scene (7 cols) */}
          <div className="lg:col-span-7 bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 rounded-3xl border border-sky-200 overflow-hidden flex flex-col justify-between relative min-h-[260px]">
            {/* Sky clouds */}
            <div className="px-5 pt-4 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-3 animate-cloud-drift">
                <div className="w-16 h-6 bg-white/80 rounded-full" />
                <div className="w-10 h-4 bg-white/70 rounded-full -ml-6 mt-2" />
              </div>
              <div className="text-xs font-semibold text-sky-900/75 bg-white/70 px-3 py-1 rounded-lg">
                {currentQuestion.missionMode === 'pickup'
                  ? 'Halte Keberangkatan'
                  : 'Halte Penurunan'}
              </div>
            </div>

            {/* Halte Sidewalk + Passengers */}
            <div className="px-5 py-3 flex-1 flex flex-col justify-end relative">
              <div className="bg-white/85 backdrop-blur-xs border border-sky-200 rounded-2xl p-3.5 shadow-xs relative z-10">
                <PassengerVisualScene
                  question={currentQuestion}
                  phase={phase}
                  loadedCount={loadedCount}
                />
              </div>
            </div>

            {/* Asphalt Driving Lane where selected car arrives, loads passengers, and drives slowly away */}
            <div className="bg-slate-700 h-32 relative border-t-4 border-slate-300 flex items-center px-5 overflow-visible">
              <div className="w-full h-full absolute inset-0 flex items-center px-5 overflow-x-clip overflow-y-visible">
                {/* Road dashed center line */}
                <div className="w-full border-t-2 border-dashed border-amber-300/60 mt-4" />

                {/* Stationary bus at dropoff before player picks relay car */}
                {currentQuestion.missionMode === 'dropoff' && phase === 'waiting' && (
                  <div className="absolute left-6 bottom-2 w-36">
                    <CarIllustration
                      colorId={currentQuestion.targetColor}
                      vehicleType="minibus"
                      passengerDots={4}
                    />
                  </div>
                )}

                {/* Active chosen car animating slowly along the road */}
                {chosenCar && (
                  <div
                    className="absolute bottom-2 w-40"
                    style={{
                      transform:
                        carLaneStep === 'halte'
                          ? 'translateX(44px)'
                          : carLaneStep === 'exit'
                          ? 'translateX(780px)'
                          : 'translateX(-170px)',
                      transitionProperty: 'transform',
                      transitionDuration:
                        carLaneStep === 'exit' ? '3400ms' : '900ms',
                      transitionTimingFunction:
                        carLaneStep === 'exit'
                          ? 'cubic-bezier(0.28, 0.08, 0.32, 1)'
                          : 'cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    {/* Live Passenger Load Indicator hovering right above the car */}
                    {(phase === 'boarding' || phase === 'driving') && (
                      <div className="absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap bg-emerald-600 text-white text-xs font-display font-bold px-2.5 py-1 rounded-lg shadow-sm tabular-nums z-20">
                        {loadedCount === currentQuestion.answer
                          ? `Siap! ${loadedCount} penumpang`
                          : `Naik: ${loadedCount}/${currentQuestion.answer}`}
                      </div>
                    )}

                    <CarIllustration
                      colorId={chosenCar.colorId}
                      vehicleType={chosenCar.vehicleType}
                      numberLabel={chosenCar.numberValue}
                      driving={phase === 'arriving' || phase === 'driving'}
                      slowDrive={phase === 'driving'}
                      loadingBump={loadingBump}
                      passengerDots={
                        phase === 'arriving'
                          ? 0
                          : Math.min(
                              4,
                              Math.max(
                                loadedCount > 0 ? 1 : 0,
                                Math.ceil((loadedCount / Math.max(1, currentQuestion.answer)) * 4)
                              )
                            )
                      }
                    />
                  </div>
                )}
              </div>

              {/* Animated Passenger Sprites visibly hopping from Halte into the car door (unclipped above road edge) */}
              {phase === 'boarding' &&
                boardingSprites.map((sprite) => (
                  <div
                    key={sprite.id}
                    className={`absolute bottom-16 pointer-events-none z-30 ${
                      currentQuestion.missionMode === 'pickup'
                        ? 'animate-passenger-board'
                        : 'animate-passenger-alight'
                    }`}
                    style={{ left: `${124 + sprite.offsetX}px` }}
                  >
                    <PassengerPerson
                      colorId={currentQuestion.targetColor}
                      size="sm"
                    />
                  </div>
                ))}

              {/* Floating points animation */}
              {lastPointsGain !== null && (
                <div className="absolute left-52 top-2 font-display font-bold text-2xl text-amber-300 drop-shadow-sm animate-float-points pointer-events-none tabular-nums z-30">
                  +{lastPointsGain} Poin!
                </div>
              )}
            </div>
          </div>

          {/* Right: Question Board & Visual Math Helper (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-3">
              {/* Target Color & Mission Clarity (never hue-only: color + icon + text) */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                  <span
                    className="w-4 h-4 rounded-sm inline-block border border-black/15"
                    style={{ backgroundColor: targetTheme.body }}
                  />
                  <TeamBadgeIcon symbol={targetTheme.symbol} color={targetTheme.body} size={16} />
                  <span>Cari Mobil {targetTheme.name}</span>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {OP_LABELS[currentQuestion.operation]}
                </span>
              </div>

              {/* Big Clear Equation */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-center">
                <div className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tabular-nums tracking-tight">
                  {currentQuestion.equationText}
                </div>
              </div>

              {/* Kid-friendly Story */}
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {currentQuestion.storyText}
              </p>
            </div>

            {/* Dynamic Feedback or Hint Box */}
            <div className="space-y-2.5">
              {feedback && (
                <div
                  className={`rounded-2xl px-4 py-3 text-sm font-medium border ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {showHint && (
                <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3.5 text-xs sm:text-sm text-sky-950 space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5 text-sky-800">
                    <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
                    <span>{currentQuestion.hintTitle}</span>
                  </div>
                  {currentQuestion.hintSteps.map((step, i) => (
                    <div key={i} className="pl-5 text-sky-900 font-medium tabular-nums">
                      {step}
                    </div>
                  ))}
                </div>
              )}

              {(phase === 'driving' || phase === 'completed') && (
                <button
                  type="button"
                  onClick={() => advanceToNext(recordedAttempts, score, maxStreak)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                >
                  <span>Lanjut Soal Berikutnya</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* BOTTOM STAGE: 6 Neatly Parked Colorful Cars Waiting in Parking Bays */}
        <section className="bg-slate-800 rounded-3xl p-4 sm:p-6 border-b-4 border-slate-900 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 px-1">
            <h2 className="font-display font-bold text-lg sm:text-xl text-white">
              Area Parkir Mobil (Pilih 1 Mobil yang Tepat)
            </h2>
            <span className="text-xs font-medium text-slate-300">
              Klik mobil atau tekan tombol angka 1–6 di keyboard
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {currentQuestion.cars.map((car) => {
              const carTheme = CAR_COLORS[car.colorId];
              const isEliminated = wrongBayIndices.includes(car.bayIndex);
              const isChosen = chosenCar?.bayIndex === car.bayIndex;
              const isShaking = shakingBay === car.bayIndex;

              return (
                <button
                  key={`${currentQuestion.id}-${car.bayIndex}`}
                  type="button"
                  disabled={phase !== 'waiting' || isEliminated}
                  onClick={() => handleSelectCar(car)}
                  aria-label={`Parkir ${car.bayCode}, Mobil ${carTheme.name} bentuk ${carTheme.symbolLabel}, angka ${car.numberValue}`}
                  className={`group relative rounded-2xl border-2 border-dashed p-3 pt-6 flex flex-col items-center justify-between gap-2 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    isShaking ? 'animate-gentle-shake' : ''
                  } ${
                    isChosen
                      ? 'bg-emerald-500/20 border-emerald-400 scale-[1.02]'
                      : isEliminated
                      ? 'bg-slate-900/50 border-slate-600/60 opacity-45 cursor-not-allowed'
                      : 'bg-slate-700/90 border-amber-300/60 hover:bg-slate-700 hover:border-amber-300 hover:-translate-y-1 cursor-pointer'
                  }`}
                >
                  {/* Parking Bay Paint Code + Key Hint */}
                  <div className="w-full flex items-center justify-between text-[11px] font-bold text-amber-200/90 -mt-3 mb-1">
                    <span className="tabular-nums">{car.bayCode}</span>
                    <span className="text-slate-300 tabular-nums">[{car.bayIndex + 1}]</span>
                  </div>

                  {/* Car Illustration (slides out when chosen!) */}
                  <div
                    className={`w-full max-w-[140px] transition-all duration-500 ${
                      isChosen ? 'opacity-0 -translate-y-8 scale-90' : 'animate-car-idle'
                    }`}
                  >
                    <CarIllustration
                      colorId={car.colorId}
                      vehicleType={car.vehicleType}
                      numberLabel={car.numberValue}
                    />
                  </div>

                  {/* Color & Shape Name Footer */}
                  <div className="w-full pt-1.5 border-t border-slate-600/70 flex items-center justify-center gap-1.5 text-xs font-semibold text-white">
                    <TeamBadgeIcon symbol={carTheme.symbol} color={carTheme.roof} size={13} />
                    <span>{carTheme.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
