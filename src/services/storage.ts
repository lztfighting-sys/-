import { get, set, del } from 'idb-keyval';
import { Question, QuestionProgress, ExamRecord, StudySettings } from '../types';

const STORAGE_KEYS = {
  QUESTIONS: 'app_questions_v1',
  PROGRESS: 'app_progress_v1',
  EXAM_RECORDS: 'app_exam_records_v1',
  SETTINGS: 'app_settings_v1',
  LAST_INDEX: 'app_last_index_v1',
};

const DEFAULT_SETTINGS: StudySettings = {
  fontSize: 'base',
  autoNextOnCorrect: true,
  showExplanationImmediately: true,
  memorizeMode: false,
  autoRemoveMasteredWrong: true,
  wrongMasteryThreshold: 2,
  soundEnabled: true,
  theme: 'light',
  keyboardShortcuts: true,
  shuffleOptions: false,
};

// Safe fallback for browsers without IndexedDB
async function safeGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const val = await get<T>(key);
    if (val !== undefined && val !== null) return val;
    const local = localStorage.getItem(key);
    if (local) return JSON.parse(local);
    return fallback;
  } catch (e) {
    try {
      const local = localStorage.getItem(key);
      if (local) return JSON.parse(local);
    } catch {
      // ignore
    }
    return fallback;
  }
}

async function safeSet<T>(key: string, val: T): Promise<void> {
  try {
    await set(key, val);
    // Also save light metadata/backup to localStorage if small
    if (key === STORAGE_KEYS.SETTINGS || key === STORAGE_KEYS.LAST_INDEX) {
      localStorage.setItem(key, JSON.stringify(val));
    }
  } catch (e) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // local storage full or disabled
    }
  }
}

export const StorageService = {
  async getQuestions(): Promise<Question[]> {
    return safeGet<Question[]>(STORAGE_KEYS.QUESTIONS, []);
  },

  async saveQuestions(questions: Question[]): Promise<void> {
    await safeSet(STORAGE_KEYS.QUESTIONS, questions);
  },

  async getProgress(): Promise<Record<string, QuestionProgress>> {
    return safeGet<Record<string, QuestionProgress>>(STORAGE_KEYS.PROGRESS, {});
  },

  async saveProgress(progress: Record<string, QuestionProgress>): Promise<void> {
    await safeSet(STORAGE_KEYS.PROGRESS, progress);
  },

  async updateQuestionProgress(
    questionId: string | number,
    updater: (prev: QuestionProgress) => QuestionProgress
  ): Promise<QuestionProgress> {
    const all = await this.getProgress();
    const prev = all[questionId] || {
      questionId,
      wrongCount: 0,
      correctCount: 0,
      consecutiveCorrect: 0,
      isFavorite: false,
      notes: '',
    };
    const updated = updater(prev);
    all[questionId] = updated;
    await this.saveProgress(all);
    return updated;
  },

  async getExamRecords(): Promise<ExamRecord[]> {
    return safeGet<ExamRecord[]>(STORAGE_KEYS.EXAM_RECORDS, []);
  },

  async saveExamRecord(record: ExamRecord): Promise<void> {
    const list = await this.getExamRecords();
    list.unshift(record); // newest first
    // keep max 50 recent exams
    const trimmed = list.slice(0, 50);
    await safeSet(STORAGE_KEYS.EXAM_RECORDS, trimmed);
  },

  async getSettings(): Promise<StudySettings> {
    return safeGet<StudySettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  },

  async saveSettings(settings: StudySettings): Promise<void> {
    await safeSet(STORAGE_KEYS.SETTINGS, settings);
  },

  async getLastPosition(): Promise<{ mode: string; index: number }> {
    return safeGet<{ mode: string; index: number }>(STORAGE_KEYS.LAST_INDEX, { mode: 'sequential', index: 0 });
  },

  async saveLastPosition(mode: string, index: number): Promise<void> {
    await safeSet(STORAGE_KEYS.LAST_INDEX, { mode, index });
  },

  async clearAllUserData(): Promise<void> {
    try {
      await del(STORAGE_KEYS.PROGRESS);
      await del(STORAGE_KEYS.EXAM_RECORDS);
      await del(STORAGE_KEYS.LAST_INDEX);
      localStorage.removeItem(STORAGE_KEYS.PROGRESS);
      localStorage.removeItem(STORAGE_KEYS.EXAM_RECORDS);
      localStorage.removeItem(STORAGE_KEYS.LAST_INDEX);
    } catch (e) {
      console.error(e);
    }
  },

  async resetAllToDefault(initialQuestions: Question[]): Promise<void> {
    await this.clearAllUserData();
    await this.saveQuestions(initialQuestions);
    await this.saveSettings(DEFAULT_SETTINGS);
  }
};
