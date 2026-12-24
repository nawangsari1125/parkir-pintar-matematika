import { useState } from 'react';
import { GameArena } from './components/GameArena';
import { RoundSummary } from './components/RoundSummary';
import { TitleMenu } from './components/TitleMenu';
import {
  BadgeId,
  GameState,
  GradeLevel,
  MathQuestion,
  MathTopic,
  PlayerProgress,
  QuestionAttempt,
} from './types/game';
import { generateQuestionDeck } from './utils/questionGenerator';
import { soundFX } from './utils/sound';
import { loadProgress, saveRoundProgress } from './utils/storage';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [grade, setGrade] = useState<GradeLevel>(3);
  const [topic, setTopic] = useState<MathTopic>('mix');
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());

  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [roundScore, setRoundScore] = useState<number>(0);
  const [roundMaxStreak, setRoundMaxStreak] = useState<number>(0);
  const [roundAttempts, setRoundAttempts] = useState<QuestionAttempt[]>([]);
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<BadgeId[]>([]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundFX.setEnabled(next);
    if (next) {
      soundFX.playClick();
    }
  };

  const handleStartGame = () => {
    soundFX.playClick();
    const deck = generateQuestionDeck(grade, topic, questionCount);
    setQuestions(deck);
    setRoundScore(0);
    setRoundMaxStreak(0);
    setRoundAttempts([]);
    setNewlyUnlockedBadges([]);
    setGameState('PLAYING');
  };

  const handleFinishRound = (
    totalScore: number,
    maxStreak: number,
    attempts: QuestionAttempt[]
  ) => {
    const { updated, newlyUnlocked } = saveRoundProgress(
      progress,
      totalScore,
      maxStreak,
      attempts
    );
    setProgress(updated);
    setRoundScore(totalScore);
    setRoundMaxStreak(maxStreak);
    setRoundAttempts(attempts);
    setNewlyUnlockedBadges(newlyUnlocked);
    setGameState('ROUND_SUMMARY');
  };

  if (gameState === 'PLAYING' && questions.length > 0) {
    return (
      <GameArena
        questions={questions}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onExitToMenu={() => setGameState('TITLE_MENU')}
        onFinishRound={handleFinishRound}
      />
    );
  }

  if (gameState === 'ROUND_SUMMARY') {
    return (
      <RoundSummary
        totalScore={roundScore}
        maxStreak={roundMaxStreak}
        attempts={roundAttempts}
        newlyUnlockedBadges={newlyUnlockedBadges}
        onPlayAgain={handleStartGame}
        onBackToMenu={() => setGameState('TITLE_MENU')}
      />
    );
  }

  return (
    <TitleMenu
      grade={grade}
      topic={topic}
      questionCount={questionCount}
      soundEnabled={soundEnabled}
      progress={progress}
      onChangeGrade={(g) => {
        soundFX.playClick();
        setGrade(g);
      }}
      onChangeTopic={(t) => {
        soundFX.playClick();
        setTopic(t);
      }}
      onChangeCount={(c) => {
        soundFX.playClick();
        setQuestionCount(c);
      }}
      onToggleSound={handleToggleSound}
      onStart={handleStartGame}
    />
  );
}
