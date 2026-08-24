export type QuestionType = 'single' | 'multiple' | 'judge';

export interface QuestionOption {
  key: string;
  text: string;
}

export interface Question {
  id: string | number;
  originalIndex?: number;
  type: QuestionType;
  title: string;
  options: QuestionOption[];
  answer: string; // e.g. "A", "ABC", "D"
  explanation?: string;
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface QuestionProgress {
  questionId: string | number;
  wrongCount: number;
  correctCount: number;
  consecutiveCorrect: number;
  lastAnswer?: string;
  lastAnsweredAt?: number;
  isFavorite: boolean;
  notes?: string;
  userTags?: string[];
}

export interface ExamRecord {
  id: string;
  timestamp: number;
  durationSeconds: number;
  score: number;
  totalScore: number;
  passed: boolean;
  userAnswers: Record<string, string>;
  questionResults: Record<string, { isCorrect: boolean; score: number; userAnswer: string; standardAnswer: string }>;
  stats: {
    singleCorrect: number;
    singleTotal: number;
    multipleCorrect: number;
    multipleTotal: number;
    judgeCorrect: number;
    judgeTotal: number;
  };
}

export interface StudySettings {
  fontSize: 'sm' | 'base' | 'lg' | 'xl';
  autoNextOnCorrect: boolean;
  showExplanationImmediately: boolean;
  memorizeMode: boolean; // 背题模式：直接显示答案与解析
  autoRemoveMasteredWrong: boolean;
  wrongMasteryThreshold: number; // 连续答对N次移出错题本
  soundEnabled: boolean;
  theme: 'light' | 'dark' | 'eye' | 'navy'; // eye = 护眼绿, navy = 沉浸蓝
  keyboardShortcuts: boolean;
  shuffleOptions: boolean;
}

export type PracticeMode = 
  | 'sequential' // 顺序练习
  | 'random'     // 随机刷题
  | 'wrong'      // 错题重练
  | 'favorite'   // 重点收藏
  | 'category'   // 专项题库 (单选/多选/判断/专题)
  | 'exam'       // 模拟考试
  | 'search'     // 题库检索
  | 'stats';     // 学习统计
