import React, { useState, useEffect, useCallback } from 'react';
import { CharacterType, GameState, UserProfile, MathQuestion, LevelConfig } from './types';
import { LEVELS } from './constants';
import { AvatarDisplay } from './components/AvatarDisplay';
import { getCharacterMessage } from './services/geminiService';
import { Star, Trophy, ArrowRight, RefreshCcw, Home, Volume2 } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Helper to generate math questions ---
const generateQuestion = (level: LevelConfig): MathQuestion => {
  const table = level.tables[Math.floor(Math.random() * level.tables.length)];
  const multiplier = Math.floor(Math.random() * 9) + 2; // 2 to 10
  const answer = table * multiplier;

  // Generate distractors
  const options = new Set<number>();
  options.add(answer);
  while (options.size < 4) {
    const offset = Math.floor(Math.random() * 5) + 1;
    const sign = Math.random() > 0.5 ? 1 : -1;
    const distractor = answer + (offset * sign);
    if (distractor > 0 && distractor !== answer) {
      options.add(distractor);
    }
  }

  return {
    factorA: table,
    factorB: multiplier,
    answer: answer,
    options: Array.from(options).sort(() => Math.random() - 0.5)
  };
};

export default function App() {
  // --- State ---
  const [gameState, setGameState] = useState<GameState>(GameState.ONBOARDING);
  const [user, setUser] = useState<UserProfile>({
    name: '',
    avatar: CharacterType.WIZARD,
    level: 1,
    xp: 0,
    unlockedLevels: 1
  });
  
  // Game Session State
  const [currentLevel, setCurrentLevel] = useState<LevelConfig>(LEVELS[0]);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [isAnswering, setIsAnswering] = useState(false); // prevent double clicks

  // --- Effects & Handlers ---

  // Handle Onboarding Completion
  const handleStartAdventure = async (name: string, avatar: CharacterType) => {
    setUser(prev => ({ ...prev, name, avatar }));
    setGameState(GameState.DASHBOARD);
    
    // Initial greeting in background
    const msg = await getCharacterMessage(avatar, name, 'WELCOME');
    setFeedbackMessage(msg);
  };

  // Start a specific Level
  const startLevel = (levelId: number) => {
    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return;
    setCurrentLevel(level);
    setScore(0);
    setStreak(0);
    setQuestion(generateQuestion(level));
    setGameState(GameState.PLAYING);
    setFeedbackMessage(`Pronto per ${level.name}?`);
  };

  // Handle Answer
  const handleAnswer = async (selected: number) => {
    if (isAnswering || !question) return;
    setIsAnswering(true);

    const isCorrect = selected === question.answer;

    if (isCorrect) {
      // Logic for correct answer
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#4ade80', '#ffffff']
      });

      const newStreak = streak + 1;
      setStreak(newStreak);
      const points = 10 + (newStreak > 3 ? 5 : 0); // Bonus points
      setScore(prev => prev + points);

      // Trigger AI Feedback occasionally
      if (newStreak % 5 === 0) {
        getCharacterMessage(user.avatar, user.name, 'CORRECT').then(setFeedbackMessage);
      } else {
         setFeedbackMessage("Bravissimo!");
      }

      // Check Level Completion
      if (score + points >= currentLevel.targetScore) {
        setTimeout(() => handleLevelComplete(), 1000);
        return;
      }

      // Next Question
      setTimeout(() => {
        setQuestion(generateQuestion(currentLevel));
        setIsAnswering(false);
      }, 1000);

    } else {
      // Logic for wrong answer
      setStreak(0);
      const msg = await getCharacterMessage(user.avatar, user.name, 'MISTAKE', `${question.factorA} x ${question.factorB}`);
      setFeedbackMessage(msg);
      
      // Allow retry or next question after delay? Let's do next question to keep flow, but could be retry.
      // For this app, simply delay and show correct answer briefly.
      setTimeout(() => {
         setQuestion(generateQuestion(currentLevel));
         setIsAnswering(false);
      }, 2000);
    }
  };

  const handleLevelComplete = async () => {
    setGameState(GameState.LEVEL_COMPLETE);
    const msg = await getCharacterMessage(user.avatar, user.name, 'LEVEL_UP');
    setFeedbackMessage(msg);
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 }
    });

    // Update global progress
    if (user.unlockedLevels === currentLevel.id && currentLevel.id < LEVELS.length) {
      setUser(prev => ({
        ...prev,
        xp: prev.xp + score,
        unlockedLevels: prev.unlockedLevels + 1,
        level: prev.level + 1 // Simple leveling
      }));
    } else {
       setUser(prev => ({ ...prev, xp: prev.xp + score }));
    }
  };

  const returnToDashboard = () => {
    setGameState(GameState.DASHBOARD);
    setScore(0);
  };

  // --- Renders ---

  if (gameState === GameState.ONBOARDING) {
    return <OnboardingScreen onComplete={handleStartAdventure} />;
  }

  if (gameState === GameState.DASHBOARD) {
    return (
      <DashboardScreen 
        user={user} 
        levels={LEVELS} 
        onPlayLevel={startLevel} 
        welcomeMessage={feedbackMessage}
      />
    );
  }

  if (gameState === GameState.PLAYING && question) {
    return (
      <GameScreen
        user={user}
        level={currentLevel}
        question={question}
        score={score}
        streak={streak}
        feedback={feedbackMessage}
        onAnswer={handleAnswer}
        isAnswering={isAnswering}
      />
    );
  }

  if (gameState === GameState.LEVEL_COMPLETE) {
    return (
      <VictoryScreen
        user={user}
        score={score}
        message={feedbackMessage}
        onContinue={returnToDashboard}
      />
    );
  }

  return <div>Caricamento...</div>;
}

// --- Sub Components ---

const OnboardingScreen = ({ onComplete }: { onComplete: (name: string, char: CharacterType) => void }) => {
  const [name, setName] = useState('');
  const [selectedChar, setSelectedChar] = useState<CharacterType | null>(null);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          MatheMagia
        </h1>
        <p className="text-slate-300">Scegli il tuo compagno di avventura!</p>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {Object.values(CharacterType).map((char) => (
          <button
            key={char}
            onClick={() => setSelectedChar(char)}
            className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
              selectedChar === char 
                ? 'border-green-400 bg-slate-800 scale-105' 
                : 'border-slate-700 bg-slate-800/50 opacity-70'
            }`}
          >
            <AvatarDisplay type={char} size="md" />
            <span className="text-sm font-semibold text-white">{char}</span>
          </button>
        ))}
      </div>

      <div className="w-full max-w-md space-y-4">
        <input
          type="text"
          placeholder="Come ti chiami?"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-4 rounded-xl bg-slate-800 border border-slate-600 text-white text-lg placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
        />
        <button
          disabled={!name || !selectedChar}
          onClick={() => selectedChar && onComplete(name, selectedChar)}
          className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-bold text-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95 transition-transform"
        >
          Inizia l'Avventura!
        </button>
      </div>
    </div>
  );
};

const DashboardScreen = ({ user, levels, onPlayLevel, welcomeMessage }: { 
  user: UserProfile, 
  levels: LevelConfig[], 
  onPlayLevel: (id: number) => void,
  welcomeMessage: string
}) => {
  return (
    <div className="min-h-screen bg-slate-900 p-6 pb-20 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <AvatarDisplay type={user.avatar} size="sm" />
          <div>
            <h2 className="text-xl font-bold text-white">{user.name}</h2>
            <div className="flex items-center gap-1 text-yellow-400 text-sm">
              <Star size={14} fill="currentColor" />
              <span>{user.xp} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Message Bubble */}
      {welcomeMessage && (
         <div className="mb-8 bg-slate-800 p-4 rounded-2xl border border-slate-700 relative animate-bounce-short">
            <div className="absolute -top-2 -left-2 bg-purple-600 text-xs px-2 py-1 rounded-full uppercase font-bold">
              {user.avatar.split(' ')[0]} dice:
            </div>
            <p className="text-purple-200 italic">"{welcomeMessage}"</p>
         </div>
      )}

      {/* Levels Map */}
      <div className="space-y-6">
        <h3 className="text-slate-400 font-bold uppercase tracking-wider text-sm">Mappa dei Mondi</h3>
        {levels.map((level, index) => {
          const isLocked = level.id > user.unlockedLevels;
          return (
            <div 
              key={level.id}
              className={`relative p-5 rounded-2xl border-2 transition-all ${
                isLocked 
                  ? 'border-slate-800 bg-slate-900 opacity-60' 
                  : 'border-blue-500 bg-slate-800 shadow-lg shadow-blue-900/20'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className={`text-xl font-bold ${isLocked ? 'text-slate-500' : 'text-white'}`}>
                  Livello {level.id}
                </h4>
                {isLocked ? (
                  <span className="text-xs bg-slate-700 text-slate-400 px-2 py-1 rounded">Bloccato</span>
                ) : (
                  <span className="text-xs bg-green-900 text-green-300 px-2 py-1 rounded border border-green-700">Sbloccato</span>
                )}
              </div>
              <h5 className="text-lg text-blue-300 font-bold mb-1">{level.name}</h5>
              <p className="text-slate-400 text-sm mb-4">{level.description}</p>
              
              <button
                disabled={isLocked}
                onClick={() => onPlayLevel(level.id)}
                className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 ${
                  isLocked
                    ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 active:translate-y-1'
                }`}
              >
                {isLocked ? 'Completa i precedenti' : 'Gioca Ora'} <ArrowRight size={18} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const GameScreen = ({ 
  user, 
  level, 
  question, 
  score, 
  streak, 
  feedback, 
  onAnswer, 
  isAnswering 
}: {
  user: UserProfile,
  level: LevelConfig,
  question: MathQuestion,
  score: number,
  streak: number,
  feedback: string,
  onAnswer: (val: number) => void,
  isAnswering: boolean
}) => {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col p-4">
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-6">
         <div className="flex flex-col">
            <span className="text-slate-400 text-xs uppercase font-bold">Punti</span>
            <span className="text-2xl font-bold text-yellow-400">{score} / {level.targetScore}</span>
         </div>
         <div className="flex flex-col items-end">
            <span className="text-slate-400 text-xs uppercase font-bold">Serie</span>
            <span className="text-2xl font-bold text-orange-400 flex items-center gap-1">
              {streak} <span className="text-sm">🔥</span>
            </span>
         </div>
      </div>

      {/* Avatar Feedback Area */}
      <div className="flex flex-col items-center mb-6">
        <AvatarDisplay type={user.avatar} size="lg" className="mb-4 shadow-2xl shadow-purple-900/50" />
        <div className="bg-slate-800 px-6 py-3 rounded-xl border border-slate-700 text-center min-h-[3.5rem] flex items-center justify-center w-full max-w-sm">
          <p className="text-purple-200 font-medium text-lg leading-tight animate-pulse">
            {feedback || "Forza, puoi farcela!"}
          </p>
        </div>
      </div>

      {/* Question Card */}
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full gap-6">
        <div className="bg-white/5 p-8 rounded-3xl text-center border border-white/10 shadow-xl backdrop-blur-sm">
           <span className="text-6xl font-black text-white tracking-widest drop-shadow-lg">
             {question.factorA} × {question.factorB}
           </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {question.options.map((opt, idx) => {
             // Basic styling for options.
             // Visual feedback for correct/wrong is handled by game logic delay + sound ideally,
             // but here we rely on the rapid transition.
             return (
               <button
                 key={idx}
                 onClick={() => onAnswer(opt)}
                 disabled={isAnswering}
                 className={`
                   py-6 rounded-2xl text-3xl font-bold text-white shadow-lg transition-all transform active:scale-95
                   ${isAnswering && opt === question.answer ? 'bg-green-500' : ''}
                   ${isAnswering && opt !== question.answer ? 'bg-slate-700 opacity-50' : 'bg-slate-700 hover:bg-slate-600'}
                 `}
               >
                 {opt}
               </button>
             )
          })}
        </div>
      </div>
    </div>
  );
};

const VictoryScreen = ({ user, score, message, onContinue }: any) => {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center space-y-8">
      <div className="animate-bounce">
         <Trophy size={80} className="text-yellow-400 mx-auto drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
      </div>
      
      <div>
        <h1 className="text-4xl font-bold text-white mb-2">Livello Completato!</h1>
        <p className="text-slate-400 text-lg">Fantastico lavoro, {user.name}!</p>
      </div>

      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 w-full max-w-sm">
        <AvatarDisplay type={user.avatar} size="md" className="mx-auto mb-4" />
        <p className="text-purple-200 text-lg italic">"{message}"</p>
      </div>

      <div className="flex flex-col gap-2 w-full max-w-sm">
        <div className="bg-slate-800 rounded-lg p-4 flex justify-between items-center">
           <span className="text-slate-400">Punteggio Totale</span>
           <span className="text-2xl font-bold text-yellow-400">+{score} XP</span>
        </div>
      </div>

      <button
        onClick={onContinue}
        className="w-full max-w-sm py-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold text-xl shadow-lg transition-all"
      >
        Torna alla Mappa
      </button>
    </div>
  );
};
