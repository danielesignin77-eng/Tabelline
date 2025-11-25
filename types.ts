export enum CharacterType {
  WIZARD = 'Mago Merlino',
  PRINCESS = 'Principessa Sofia',
  ROBOT = 'Robo-X',
  SUPERHERO = 'Captain Math'
}

export enum GameState {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  PLAYING = 'PLAYING',
  LEVEL_COMPLETE = 'LEVEL_COMPLETE'
}

export interface UserProfile {
  name: string;
  avatar: CharacterType;
  level: number;
  xp: number;
  unlockedLevels: number;
}

export interface MathQuestion {
  factorA: number;
  factorB: number;
  answer: number;
  options: number[]; // Multiple choice options
}

export interface LevelConfig {
  id: number;
  name: string;
  description: string;
  tables: number[]; // Which tables e.g. [2, 3]
  targetScore: number;
  isTimed?: boolean;
}
