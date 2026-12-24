import { TeamSymbol } from '../types/game';

interface TeamBadgeIconProps {
  symbol: TeamSymbol;
  color?: string;
  size?: number;
  className?: string;
}

export function TeamBadgeIcon({
  symbol,
  color = 'currentColor',
  size = 16,
  className = '',
}: TeamBadgeIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      className={className}
      aria-hidden="true"
    >
      {symbol === 'star' && (
        <path d="M12 2.4l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.2l-5.8 3.06 1.11-6.46-4.7-4.58 6.49-.94L12 2.4z" />
      )}
      {symbol === 'heart' && (
        <path d="M12 20.6l-1.45-1.32C5.4 14.62 2 11.53 2 7.75 2 4.66 4.42 2.25 7.5 2.25c1.74 0 3.41.81 4.5 2.09a5.98 5.98 0 0 1 4.5-2.09C19.58 2.25 22 4.66 22 7.75c0 3.78-3.4 6.87-8.55 11.54L12 20.6z" />
      )}
      {symbol === 'triangle' && (
        <path d="M12 3.2L21.5 19.8H2.5L12 3.2z" />
      )}
      {symbol === 'circle' && <circle cx="12" cy="12" r="8.5" />}
      {symbol === 'diamond' && <path d="M12 2.2L21.8 12 12 21.8 2.2 12 12 2.2z" />}
      {symbol === 'square' && <rect x="4" y="4" width="16" height="16" rx="3" />}
    </svg>
  );
}
