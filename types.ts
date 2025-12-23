
export enum GameMode {
  HOME = 'HOME',
  STORY = 'STORY',
  QUIZ = 'QUIZ',
  DRAW = 'DRAW'
}

export interface StoryState {
  currentScene: string;
  image: string | null;
  history: string[];
  isLoading: boolean;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizState {
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  isFinished: boolean;
  isLoading: boolean;
}
