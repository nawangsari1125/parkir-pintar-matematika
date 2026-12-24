import { CAR_COLORS } from '../data/colors';
import { CarColorId, VehicleType } from '../types/game';
import { TeamBadgeIcon } from './TeamBadgeIcon';

interface CarIllustrationProps {
  colorId: CarColorId;
  vehicleType?: VehicleType;
  numberLabel?: number | string;
  driving?: boolean;
  slowDrive?: boolean;
  loadingBump?: boolean;
  passengerDots?: number;
  facing?: 'right' | 'left';
  className?: string;
}

export function CarIllustration({
  colorId,
  vehicleType = 'minibus',
  numberLabel,
  driving = false,
  slowDrive = false,
  loadingBump = false,
  passengerDots = 0,
  facing = 'right',
  className = 'w-full h-auto',
}: CarIllustrationProps) {
  const theme = CAR_COLORS[colorId];
  const visiblePassengers = Math.min(passengerDots, 4);

  const containerAnim = loadingBump
    ? 'animate-car-load-bump'
    : driving
    ? slowDrive
      ? 'animate-car-drive-slow'
      : 'animate-car-drive'
    : '';

  const wheelAnim = driving
    ? slowDrive
      ? 'animate-wheel-spin-slow'
      : 'animate-wheel-spin'
    : '';

  return (
    <div
      className={`relative select-none ${containerAnim} ${className}`}
      style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
    >
      <svg viewBox="0 0 180 104" className="w-full h-auto overflow-visible" aria-hidden="true">
        {/* Ground shadow */}
        <ellipse cx="90" cy="92" rx="68" ry="8" fill="rgba(15, 23, 42, 0.22)" />

        {/* Vehicle Body by Type */}
        {vehicleType === 'minibus' && (
          <g>
            {/* Roof sign / Number rack */}
            <rect x="34" y="20" width="112" height="58" rx="14" fill={theme.body} stroke={theme.dark} strokeWidth="3" />
            <path d="M48 20 h84 a14 14 0 0 1 14 14 v6 H34 v-6 a14 14 0 0 1 14 -14 z" fill={theme.roof} opacity="0.45" />
            {/* Windows */}
            <rect x="44" y="30" width="24" height="20" rx="5" fill="#E0F2FE" stroke={theme.dark} strokeWidth="2" />
            <rect x="74" y="30" width="24" height="20" rx="5" fill="#E0F2FE" stroke={theme.dark} strokeWidth="2" />
            <rect x="104" y="30" width="32" height="20" rx="5" fill="#BAE6FD" stroke={theme.dark} strokeWidth="2" />
            {/* Stripe */}
            <rect x="35" y="56" width="110" height="7" fill={theme.roof} opacity="0.85" />
            {/* Headlight & Taillight */}
            <rect x="140" y="57" width="8" height="10" rx="3" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
            <rect x="32" y="58" width="6" height="9" rx="2" fill="#FCA5A5" stroke="#991B1B" strokeWidth="1.5" />
          </g>
        )}

        {vehicleType === 'minivan' && (
          <g>
            <path
              d="M28 66 L34 32 Q38 22 50 22 L114 22 Q128 22 136 38 L152 48 Q156 52 156 62 L156 72 Q156 78 148 78 L34 78 Q28 78 28 66 Z"
              fill={theme.body}
              stroke={theme.dark}
              strokeWidth="3"
            />
            <rect x="44" y="30" width="28" height="19" rx="5" fill="#E0F2FE" stroke={theme.dark} strokeWidth="2" />
            <rect x="78" y="30" width="28" height="19" rx="5" fill="#E0F2FE" stroke={theme.dark} strokeWidth="2" />
            <path d="M112 30 L127 30 L137 49 L112 49 Z" fill="#BAE6FD" stroke={theme.dark} strokeWidth="2" />
            <rect x="34" y="56" width="116" height="6" rx="3" fill={theme.roof} opacity="0.85" />
            <rect x="148" y="55" width="8" height="10" rx="3" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          </g>
        )}

        {vehicleType === 'sedan' && (
          <g>
            {/* Cabin */}
            <path
              d="M46 48 L58 24 Q64 20 74 20 L110 20 Q120 20 128 32 L138 48 Z"
              fill={theme.body}
              stroke={theme.dark}
              strokeWidth="3"
            />
            {/* Main Chassis */}
            <rect x="24" y="46" width="134" height="32" rx="12" fill={theme.body} stroke={theme.dark} strokeWidth="3" />
            {/* Windows */}
            <path d="M54 46 L63 27 L88 27 L88 46 Z" fill="#E0F2FE" stroke={theme.dark} strokeWidth="2" />
            <path d="M94 27 L114 27 L127 46 L94 46 Z" fill="#BAE6FD" stroke={theme.dark} strokeWidth="2" />
            <rect x="34" y="56" width="112" height="5" rx="2.5" fill={theme.roof} opacity="0.8" />
            <rect x="150" y="54" width="8" height="10" rx="3" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
            <rect x="22" y="55" width="6" height="9" rx="2" fill="#FCA5A5" stroke="#991B1B" strokeWidth="1.5" />
          </g>
        )}

        {vehicleType === 'jeep' && (
          <g>
            {/* Spare tire on back */}
            <rect x="20" y="42" width="12" height="24" rx="4" fill="#334155" stroke="#0F172A" strokeWidth="2" />
            <rect x="32" y="22" width="96" height="28" rx="7" fill={theme.body} stroke={theme.dark} strokeWidth="3" />
            <rect x="30" y="46" width="126" height="32" rx="10" fill={theme.body} stroke={theme.dark} strokeWidth="3" />
            <rect x="42" y="29" width="26" height="17" rx="4" fill="#E0F2FE" stroke={theme.dark} strokeWidth="2" />
            <rect x="74" y="29" width="26" height="17" rx="4" fill="#E0F2FE" stroke={theme.dark} strokeWidth="2" />
            <rect x="106" y="29" width="16" height="17" rx="3" fill="#BAE6FD" stroke={theme.dark} strokeWidth="2" />
            <rect x="148" y="53" width="8" height="10" rx="3" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          </g>
        )}

        {/* Cute Passengers inside windows when boarded */}
        {visiblePassengers > 0 && (
          <g>
            {Array.from({ length: visiblePassengers }).map((_, idx) => {
              const px = 56 + idx * 24;
              return (
                <g key={idx}>
                  <circle cx={px} cy="40" r="6.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.5" />
                  <circle cx={px - 2} cy="39" r="1" fill="#1E293B" />
                  <circle cx={px + 2} cy="39" r="1" fill="#1E293B" />
                  <path d={`M ${px - 2.5} 42.5 Q ${px} 44.5 ${px + 2.5} 42.5`} stroke="#78350F" strokeWidth="1.3" fill="none" strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        )}

        {/* Wheels */}
        {[54, 128].map((wx, idx) => (
          <g key={idx} className={wheelAnim}>
            <circle cx={wx} cy="80" r="14" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx={wx} cy="80" r="7" fill="#E2E8F0" />
            <circle cx={wx} cy="80" r="2.5" fill="#475569" />
            <line x1={wx - 5} y1="80" x2={wx + 5} y2="80" stroke="#64748B" strokeWidth="1.5" />
            <line x1={wx} y1="75" x2={wx} y2="85" stroke="#64748B" strokeWidth="1.5" />
          </g>
        ))}

        {/* Team Emblem Badge on Door */}
        <g transform={facing === 'left' ? 'translate(90, 62) scale(-1, 1) translate(-90, -62)' : undefined}>
          <circle cx="90" cy="64" r="11" fill="#FFFFFF" stroke={theme.dark} strokeWidth="2" />
        </g>
      </svg>

      {/* Crisp Symbol + Number Overlay (unflipped so text always reads left-to-right) */}
      <div
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
        style={{ transform: facing === 'left' ? 'scaleX(-1)' : undefined }}
      >
        <div className="relative w-full h-full">
          {/* Team symbol centered on door badge */}
          <div
            className="absolute flex items-center justify-center"
            style={{ left: '50%', top: '61.5%', transform: 'translate(-50%, -50%)' }}
          >
            <TeamBadgeIcon symbol={theme.symbol} color={theme.dark} size={13} />
          </div>

          {/* Roof Number Plate if provided */}
          {numberLabel !== undefined && (
            <div
              className="absolute left-1/2 -top-2 -translate-x-1/2 bg-white border-2 rounded-xl px-3 py-0.5 shadow-sm flex items-center gap-1.5"
              style={{ borderColor: theme.dark }}
            >
              <TeamBadgeIcon symbol={theme.symbol} color={theme.body} size={14} />
              <span className="font-display font-bold text-xl sm:text-2xl text-slate-900 tabular-nums leading-none">
                {numberLabel}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
