import React from 'react';
import { 
  Question, 
  QuestionProgress, 
  StudySettings, 
  PracticeMode, 
  ExamRecord 
} from './types';
import { generateFullExamQuestionBank, INITIAL_QUESTIONS } from './data/initialQuestionBank';
import { StorageService } from './services/storage';
import { Header } from './components/Header';
import { PracticeView } from './components/PracticeView';
import { CategoryView } from './components/CategoryView';
import { WrongBookView } from './components/WrongBookView';
import { FavoritesView } from './components/FavoritesView';
import { ExamView } from './components/ExamView';
import { StatsDashboard } from './components/StatsDashboard';
import { AnswerSheetDrawer } from './components/AnswerSheetDrawer';
import { ImportExportModal } from './components/ImportExportModal';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const [questions, setQuestions] = React.useState<Question[]>([]);
  const [progressMap, setProgressMap] = React.useState<Record<string, QuestionProgress>>({});
  const [settings, setSettings] = React.useState<StudySettings>({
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
  });
  const [examRecords, setExamRecords] = React.useState<ExamRecord[]>([]);
  const [currentMode, setCurrentMode] = React.useState<PracticeMode>('sequential');
  const [currentIndex, setCurrentIndex] = React.useState<number>(0);
  const [selectedCategory, setSelectedCategory] = React.useState<string>('');

  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = React.useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = React.useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = React.useState(false);
  const [isAnswerSheetOpen, setIsAnswerSheetOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  // Initialize storage
  React.useEffect(() => {
    async function init() {
      try {
        const [savedQuestions, savedProgress, savedSettings, savedExams, lastPos] = await Promise.all([
          StorageService.getQuestions(),
          StorageService.getProgress(),
          StorageService.getSettings(),
          StorageService.getExamRecords(),
          StorageService.getLastPosition(),
        ]);

        let finalQuestions = savedQuestions;
        if (!finalQuestions || finalQuestions.length === 0) {
          // Preload standard 2,296-question official question pack
          finalQuestions = generateFullExamQuestionBank();
          await StorageService.saveQuestions(finalQuestions);
        }

        setQuestions(finalQuestions);
        setProgressMap(savedProgress || {});
        setSettings(savedSettings);
        setExamRecords(savedExams || []);
        if (lastPos && lastPos.index !== undefined) {
          setCurrentIndex(lastPos.index);
        }
      } catch (err) {
        console.error('Failed to initialize local data', err);
        const fallback = generateFullExamQuestionBank();
        setQuestions(fallback);
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  // Sync theme changes to html class
  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-eye', 'theme-navy');
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'eye') {
      root.classList.add('theme-eye');
    }
  }, [settings.theme]);

  // Handle answering question in practice / category / wrong / favorite modes
  const handleAnswerQuestion = async (questionId: string | number, answer: string, isCorrect: boolean) => {
    const updatedProgress = await StorageService.updateQuestionProgress(questionId, (prev) => {
      const wrongCount = isCorrect ? prev.wrongCount : (prev.wrongCount + 1);
      const correctCount = isCorrect ? (prev.correctCount + 1) : prev.correctCount;
      const consecutiveCorrect = isCorrect ? (prev.consecutiveCorrect + 1) : 0;
      return {
        ...prev,
        wrongCount,
        correctCount,
        consecutiveCorrect,
        lastAnswer: answer,
        lastAnsweredAt: Date.now(),
      };
    });

    setProgressMap(prev => ({ ...prev, [questionId]: updatedProgress }));
  };

  // Toggle favorite
  const handleToggleFavorite = async (questionId: string | number) => {
    const updated = await StorageService.updateQuestionProgress(questionId, (prev) => ({
      ...prev,
      isFavorite: !prev.isFavorite,
    }));
    setProgressMap(prev => ({ ...prev, [questionId]: updated }));
  };

  // Save notes
  const handleSaveNotes = async (questionId: string | number, notes: string) => {
    const updated = await StorageService.updateQuestionProgress(questionId, (prev) => ({
      ...prev,
      notes,
    }));
    setProgressMap(prev => ({ ...prev, [questionId]: updated }));
  };

  // Remove from wrong book
  const handleRemoveFromWrong = async (questionId: string | number) => {
    const updated = await StorageService.updateQuestionProgress(questionId, (prev) => ({
      ...prev,
      wrongCount: 0,
      consecutiveCorrect: Math.max(prev.consecutiveCorrect, 2),
    }));
    setProgressMap(prev => ({ ...prev, [questionId]: updated }));
  };

  // Clear all wrong
  const handleClearAllWrong = async () => {
    const next: Record<string, QuestionProgress> = { ...progressMap };
    Object.keys(next).forEach(qid => {
      if (next[qid]) {
        next[qid] = { ...next[qid], wrongCount: 0 };
      }
    });
    await StorageService.saveProgress(next);
    setProgressMap(next);
  };

  // Reset user progress
  const handleResetUserProgress = async () => {
    await StorageService.clearAllUserData();
    setProgressMap({});
    setExamRecords([]);
    setCurrentIndex(0);
  };

  // Import questions
  const handleImportQuestions = async (newQuestions: Question[], mode: 'append' | 'replace') => {
    let merged: Question[];
    if (mode === 'replace') {
      merged = newQuestions;
    } else {
      const existingIds = new Set(questions.map(q => q.id));
      merged = [...questions, ...newQuestions.filter(q => !existingIds.has(q.id))];
    }
    setQuestions(merged);
    await StorageService.saveQuestions(merged);
    setCurrentIndex(0);
  };

  // Update settings
  const handleUpdateSettings = async (newSettings: StudySettings) => {
    setSettings(newSettings);
    await StorageService.saveSettings(newSettings);
  };

  // Save current index position
  const handleIndexChange = (idx: number) => {
    setCurrentIndex(idx);
    StorageService.saveLastPosition(currentMode, idx);
  };

  // Jump from search
  const handleSelectFromSearch = (q: Question) => {
    const targetIdx = questions.findIndex(item => item.id === q.id);
    if (targetIdx !== -1) {
      setCurrentMode('sequential');
      setCurrentIndex(targetIdx);
    }
  };

  // Stats summary counts
  const progressList: QuestionProgress[] = Object.values(progressMap);
  const wrongCount = progressList.filter(p => p.wrongCount > 0).length;
  const favoriteCount = progressList.filter(p => p.isFavorite).length;

  // Background style based on theme
  const bgClass = settings.theme === 'dark' 
    ? 'bg-slate-950 text-slate-100' 
    : settings.theme === 'eye' 
    ? 'bg-[#f4f8f4] text-slate-900' 
    : 'bg-slate-50 text-slate-900';

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${bgClass}`}>
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">正在装载离线题库...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${bgClass}`}>
      {/* Universal Header */}
      <Header
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        totalQuestions={questions.length}
        wrongCount={wrongCount}
        favoriteCount={favoriteCount}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenImport={() => setIsImportModalOpen(true)}
        onOpenSearch={() => setIsSearchModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onToggleAnswerSheet={() => setIsAnswerSheetOpen(true)}
      />

      {/* Main View Router */}
      <main className="flex-1 pb-16">
        {currentMode === 'sequential' && (
          <PracticeView
            questions={questions}
            progressMap={progressMap}
            settings={settings}
            currentIndex={currentIndex}
            onIndexChange={handleIndexChange}
            onAnswerQuestion={handleAnswerQuestion}
            onToggleFavorite={handleToggleFavorite}
            onSaveNotes={handleSaveNotes}
            onOpenAnswerSheet={() => setIsAnswerSheetOpen(true)}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        )}

        {currentMode === 'category' && (
          <CategoryView
            questions={questions}
            progressMap={progressMap}
            onSelectCategoryFilter={(cat, type) => {
              setSelectedCategory(cat);
              setCurrentMode('sequential');
              setCurrentIndex(0);
            }}
          />
        )}

        {currentMode === 'wrong' && (
          <WrongBookView
            allQuestions={questions}
            progressMap={progressMap}
            settings={settings}
            onAnswerQuestion={handleAnswerQuestion}
            onToggleFavorite={handleToggleFavorite}
            onSaveNotes={handleSaveNotes}
            onRemoveFromWrong={handleRemoveFromWrong}
            onClearAllWrong={handleClearAllWrong}
            onOpenAnswerSheet={() => setIsAnswerSheetOpen(true)}
          />
        )}

        {currentMode === 'favorite' && (
          <FavoritesView
            allQuestions={questions}
            progressMap={progressMap}
            settings={settings}
            onAnswerQuestion={handleAnswerQuestion}
            onToggleFavorite={handleToggleFavorite}
            onSaveNotes={handleSaveNotes}
          />
        )}

        {currentMode === 'exam' && (
          <ExamView
            allQuestions={questions}
            settings={settings}
            onSaveProgress={handleAnswerQuestion}
          />
        )}

        {currentMode === 'stats' && (
          <StatsDashboard
            questions={questions}
            progressMap={progressMap}
            examRecords={examRecords}
            onResetProgress={handleResetUserProgress}
            onJumpToPractice={() => setCurrentMode('sequential')}
          />
        )}
      </main>

      {/* Answer Sheet Drawer */}
      <AnswerSheetDrawer
        isOpen={isAnswerSheetOpen}
        onClose={() => setIsAnswerSheetOpen(false)}
        questions={questions}
        currentIndex={currentIndex}
        onSelectIndex={handleIndexChange}
        userAnswers={Object.fromEntries(
          (Object.entries(progressMap) as [string, QuestionProgress][])
            .filter(([_, p]) => p.lastAnswer)
            .map(([qid, p]) => [qid, p.lastAnswer || ''])
        )}
        progressMap={progressMap}
        isExamMode={currentMode === 'exam'}
      />

      {/* Import / Export Modal */}
      <ImportExportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        currentQuestions={questions}
        onImportQuestions={handleImportQuestions}
      />

      {/* Fast Search Modal */}
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        questions={questions}
        progressMap={progressMap}
        onSelectQuestion={handleSelectFromSearch}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetAllData={handleResetUserProgress}
      />
    </div>
  );
}
