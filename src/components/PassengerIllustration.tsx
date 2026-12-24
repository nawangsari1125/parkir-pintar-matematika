import { CAR_COLORS } from '../data/colors';
import { CarColorId, MathQuestion } from '../types/game';
import { TeamBadgeIcon } from './TeamBadgeIcon';

interface PassengerPersonProps {
  colorId: CarColorId;
  waving?: boolean;
  size?: 'sm' | 'md';
}

export function PassengerPerson({
  colorId,
  waving = false,
  size = 'md',
}: PassengerPersonProps) {
  const theme = CAR_COLORS[colorId];
  const dims = size === 'sm' ? 'w-6 h-8' : 'w-8 h-10';

  return (
    <svg
      viewBox="0 0 36 46"
      className={`${dims} shrink-0 ${waving ? 'animate-passenger-hop' : ''}`}
      aria-hidden="true"
    >
      {/* Cap */}
      <path d="M10 11 Q18 3 26 11 Z" fill={theme.body} stroke={theme.dark} strokeWidth="1.5" />
      <rect x="9" y="10" width="20" height="3" rx="1.5" fill={theme.dark} />
      {/* Head */}
      <circle cx="18" cy="18" r="7.5" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" />
      {/* Eyes & Smile */}
      <circle cx="15.5" cy="17.5" r="1.1" fill="#1E293B" />
      <circle cx="20.5" cy="17.5" r="1.1" fill="#1E293B" />
      <path d="M15.5 21 Q18 23.2 20.5 21" stroke="#92400E" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Shirt */}
      <path
        d="M9 36 C9 28 13 26 18 26 C23 26 27 28 27 36 L27 42 L9 42 Z"
        fill={theme.shirt}
        stroke={theme.dark}
        strokeWidth="1.5"
      />
      {/* Waving arm */}
      {waving && (
        <path
          d="M27 30 L33 21"
          stroke="#FDE68A"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export type ScenePhase = 'waiting' | 'arriving' | 'boarding' | 'driving' | 'completed';

interface PassengerVisualSceneProps {
  question: MathQuestion;
  phase: ScenePhase;
  loadedCount?: number;
}

export function PassengerVisualScene({
  question,
  phase,
  loadedCount = 0,
}: PassengerVisualSceneProps) {
  const theme = CAR_COLORS[question.targetColor];
  const isGone = phase === 'driving' || phase === 'completed';

  // 1. MULTIPLICATION: Show grouped clusters of passengers waiting at Halte
  if (question.operation === 'multiply' && question.visualGroups) {
    const { groups, perGroup } = question.visualGroups;
    const renderIconsPerGroup = Math.min(perGroup, 6);
    const hasOverflow = perGroup > 6;
    const boardedGroups =
      phase === 'boarding'
        ? Math.floor(loadedCount / perGroup)
        : isGone
        ? groups
        : 0;

    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <TeamBadgeIcon symbol={theme.symbol} color={theme.body} size={14} />
            <span>
              {groups} Kelompok Penumpang {theme.name} ({perGroup} orang per kelompok)
            </span>
          </div>
          {phase === 'boarding' && (
            <span className="text-emerald-700 font-bold tabular-nums">
              Naik: {loadedCount}/{question.answer}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {Array.from({ length: groups }).map((_, gIdx) => {
            const groupBoarded = gIdx < boardedGroups;
            const groupIsNext = phase === 'boarding' && gIdx === boardedGroups;
            return (
              <div
                key={gIdx}
                className={`border rounded-xl px-2.5 py-1.5 flex items-center gap-1 shadow-xs transition-all duration-500 ${
                  groupBoarded
                    ? 'bg-emerald-50/70 border-emerald-200 opacity-35 translate-y-3 scale-90'
                    : groupIsNext
                    ? 'bg-amber-50 border-amber-300 scale-105'
                    : 'bg-white/95 border-slate-200'
                }`}
              >
                <div className="flex items-center -space-x-1">
                  {Array.from({ length: renderIconsPerGroup }).map((__, pIdx) => (
                    <PassengerPerson
                      key={pIdx}
                      colorId={question.targetColor}
                      size="sm"
                      waving={(phase === 'waiting' || groupIsNext) && pIdx === 0}
                    />
                  ))}
                </div>
                {hasOverflow && (
                  <span className="text-xs font-bold text-slate-600 pl-1">...</span>
                )}
                <span
                  className={`ml-1 font-display font-bold text-sm px-1.5 py-0.5 rounded-md tabular-nums ${
                    groupBoarded
                      ? 'bg-emerald-100 text-emerald-700'
                      : `${theme.badgeBg} ${theme.badgeText}`
                  }`}
                >
                  {groupBoarded ? '✓' : perGroup}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. ADDITION: Two groups joining at the Halte
  if (question.operation === 'add' && question.visualJoin) {
    const { first, second } = question.visualJoin;
    const renderFirst = Math.min(first, 6);
    const renderSecond = Math.min(second, 6);
    const firstBoardedCount = Math.min(first, phase === 'boarding' ? loadedCount : isGone ? first : 0);
    const secondBoardedCount = Math.max(
      0,
      Math.min(second, phase === 'boarding' ? loadedCount - first : isGone ? second : 0)
    );
    const firstRemaining = Math.max(0, first - firstBoardedCount);
    const secondRemaining = Math.max(0, second - secondBoardedCount);

    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <TeamBadgeIcon symbol={theme.symbol} color={theme.body} size={14} />
            <span>Antrean Penumpang {theme.name} di Halte</span>
          </div>
          {phase === 'boarding' && (
            <span className="text-emerald-700 font-bold tabular-nums">
              Naik: {loadedCount}/{question.answer}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`border rounded-xl px-3 py-1.5 flex items-center gap-2 transition-all duration-500 ${
              firstRemaining === 0 && (phase === 'boarding' || isGone)
                ? 'bg-emerald-50/70 border-emerald-200 opacity-35 translate-y-2 scale-95'
                : 'bg-white/95 border-slate-200'
            }`}
          >
            <div className="flex items-center -space-x-1.5">
              {Array.from({ length: renderFirst }).map((_, idx) => (
                <PassengerPerson key={idx} colorId={question.targetColor} size="sm" />
              ))}
            </div>
            <span
              className={`font-display font-bold text-base tabular-nums px-2 py-0.5 rounded-md ${theme.badgeBg} ${theme.badgeText}`}
            >
              {phase === 'boarding' || isGone ? `${firstRemaining} sisa` : `${first} orang`}
            </span>
          </div>

          <span className="font-display font-bold text-2xl text-slate-700">+</span>

          <div
            className={`border rounded-xl px-3 py-1.5 flex items-center gap-2 transition-all duration-500 ${
              secondRemaining === 0 && (phase === 'boarding' || isGone)
                ? 'bg-emerald-50/70 border-emerald-200 opacity-35 translate-y-2 scale-95'
                : 'bg-white/95 border-slate-200'
            }`}
          >
            <div className="flex items-center -space-x-1.5">
              {Array.from({ length: renderSecond }).map((_, idx) => (
                <PassengerPerson
                  key={idx}
                  colorId={question.targetColor}
                  size="sm"
                  waving={idx === 0 && !isGone}
                />
              ))}
            </div>
            <span
              className={`font-display font-bold text-base tabular-nums px-2 py-0.5 rounded-md ${theme.badgeBg} ${theme.badgeText}`}
            >
              {phase === 'boarding' || isGone ? `${secondRemaining} sisa` : `${second} datang`}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 3. DIVISION: Dropoff evenly onto benches, then relay car boards 1 bench count
  if (question.operation === 'divide' && question.visualDropoff) {
    const { total, droppedOrGroups: groups } = question.visualDropoff;
    const perBench = question.answer;
    const iconsPerBench = Math.min(perBench, 5);
    const activeShow = phase === 'boarding' || isGone;

    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <TeamBadgeIcon symbol={theme.symbol} color={theme.body} size={14} />
            <span>
              {total} Penumpang {theme.name} dibagi ke {groups} Bangku Halte
            </span>
          </div>
          {phase === 'boarding' && (
            <span className="text-emerald-700 font-bold tabular-nums">
              Masuk mobil: {loadedCount}/{question.answer}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {Array.from({ length: groups }).map((_, bIdx) => (
            <div
              key={bIdx}
              className={`border rounded-xl px-2.5 py-1.5 flex flex-col items-center min-w-[72px] transition-all duration-500 ${
                bIdx === 0 && isGone
                  ? 'bg-emerald-50 border-emerald-300 opacity-50'
                  : 'bg-white/95 border-slate-200'
              }`}
            >
              <span className="text-[11px] font-semibold text-slate-500 mb-1">
                Bangku {bIdx + 1}
              </span>
              {!activeShow ? (
                <div className="h-8 flex items-center justify-center text-sm font-display font-bold text-slate-400">
                  ? orang
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <div className="flex items-center -space-x-1.5">
                    {Array.from({ length: iconsPerBench }).map((__, pIdx) => (
                      <PassengerPerson
                        key={pIdx}
                        colorId={question.targetColor}
                        size="sm"
                        waving={!isGone}
                      />
                    ))}
                  </div>
                  <span
                    className={`font-display font-bold text-sm tabular-nums px-1.5 rounded ${theme.badgeBg} ${theme.badgeText}`}
                  >
                    {perBench}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 4. SUBTRACTION: Total passengers in car, some step off, remaining stay inside
  if (question.operation === 'subtract' && question.visualDropoff) {
    const { total, droppedOrGroups: dropped } = question.visualDropoff;
    const renderDropped = Math.min(dropped, 6);
    const activeShow = phase === 'boarding' || isGone;

    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <TeamBadgeIcon symbol={theme.symbol} color={theme.body} size={14} />
            <span>
              Di mobil ada {total} penumpang {theme.name}, lalu {dropped} orang turun
            </span>
          </div>
          {phase === 'boarding' && (
            <span className="text-emerald-700 font-bold tabular-nums">
              Di mobil: {loadedCount}/{question.answer}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-white/95 border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
            <span
              className={`font-display font-bold text-base tabular-nums px-2 py-0.5 rounded-md ${theme.badgeBg} ${theme.badgeText}`}
            >
              Awal: {total}
            </span>
          </div>

          <span className="font-display font-bold text-xl text-rose-600">-</span>

          <div
            className={`bg-white/95 border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-2 transition-all duration-500 ${
              activeShow ? 'translate-y-1 ring-2 ring-emerald-400' : ''
            }`}
          >
            <div className="flex items-center -space-x-1.5">
              {Array.from({ length: renderDropped }).map((_, idx) => (
                <PassengerPerson
                  key={idx}
                  colorId={question.targetColor}
                  size="sm"
                  waving={activeShow}
                />
              ))}
            </div>
            <span className="font-display font-bold text-sm text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md tabular-nums">
              {dropped} turun
            </span>
          </div>

          <span className="font-display font-bold text-xl text-slate-600">=</span>

          <div className="bg-white/95 border border-slate-200 rounded-xl px-3 py-1.5 font-display font-bold text-base text-slate-800 tabular-nums">
            {phase === 'waiting' || phase === 'arriving'
              ? '? sisa'
              : `${phase === 'boarding' ? loadedCount : question.answer} sisa`}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
