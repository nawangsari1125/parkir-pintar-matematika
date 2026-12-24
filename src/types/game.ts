export type GradeLevel = 3 | 4;

export type MathOperation = 'multiply' | 'divide' | 'add' | 'subtract';

export type MathTopic = 'mix' | MathOperation;

export type MissionMode = 'pickup' | 'dropoff';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

export type CarColorId = 'merah' | 'biru' | 'kuning' | 'hijau' | 'oranye' | 'ungu';

export type VehicleType = 'sedan' | 'minivan' | 'minibus' | 'jeep';

export type TeamSymbol = 'star' | 'heart' | 'triangle' | 'circle' | 'diamond' | 'square';

export interface CarColorTheme {
  id: CarColorId;
  name: string;
  symbol: TeamSymbol;
  symbolLabel: string;
  body: string;
  roof: string;
  dark: string;
  light: string;
  shirt: string;
  badgeBg: string;
  badgeText: string;
  ring: string;
}

export interface ParkedCar {
  bayIndex: number; // 0..5
  bayCode: string; // P1..P6
  colorId: CarColorId;
  vehicleType: VehicleType;
  numberValue: number;
  isCorrect: boolean;
}

export interface MathQuestion {
  id: string;
  operation: MathOperation;
  missionMode: MissionMode;
  targetColor: CarColorId;
  operandA: number;
  operandB: number;
  answer: number;
  equationText: string;
  storyText: string;
  hintTitle: string;
  hintSteps: string[];
  visualGroups?: {
    groups: number;
    perGroup: number;
  };
  visualJoin?: {
    first: number;
    second: number;
  };
  visualDropoff?: {
    total: number;
    droppedOrGroups: number;
  };
  cars: ParkedCar[];
}

export interface QuestionAttempt {
  question: MathQuestion;
  firstTryCorrect: boolean;
  attempts: number;
  pointsEarned: number;
}

export type BadgeId =
  | 'first_trip'
  | 'combo_5'
  | 'multiply_ace'
  | 'divide_ace'
  | 'perfect_round'
  | 'point_master';

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
  targetText: string;
}

export interface PlayerProgress {
  totalPoints: number;
  roundsCompleted: number;
  bestRoundScore: number;
  bestStreak: number;
  correctByOp: Record<MathOperation, number>;
  unlockedBadges: BadgeId[];
}
