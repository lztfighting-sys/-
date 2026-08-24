import React from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Shuffle, 
  Layers, 
  Filter, 
  RotateCcw, 
  CheckCircle2, 
  ListOrdered,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Question, QuestionProgress, StudySettings, QuestionType } from '../types';
import { QuestionCard } from './QuestionCard';
import { feedback } from '../utils/feedback';

interface PracticeViewProps {
  questions: Question[];
  progressMap: Record<string, QuestionProgress>;
  settings: StudySettings;
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onAnswerQuestion: (questionId: string | number, answer: string, isCorrect: boolean) => void;
  onToggleFavorite: (questionId: string | number) => void;
  onSaveNotes: (questionId: string | number, notes: string) => void;
  onOpenAnswerSheet: () => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  questions,
  progressMap,
  settings,
  currentIndex,
  onIndexChange,
  onAnswerQuestion,
  onToggleFavorite,
  onSaveNotes,
  onOpenAnswerSheet,
  selectedCategory,
  onSelectCategory,
}) => {
  const [typeFilter, setTypeFilter] = React.useState<QuestionType | 'all'>('all');
  const [userAnswers, setUserAnswers] = React.useState<Record<string, string>>({});
  const [jumpInput, setJumpInput] = React.useState<string>('');
  const [isJumpOpen, setIsJumpOpen] = React.useState<boolean>(false);

  // Filter questions based on type and category
  const filteredQuestions = React.useMemo(() => {
    return questions.filter((q) => {
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (selectedCategory && q.category !== selectedCategory) return false;
      return true;
    });
  }, [questions, typeFilter, selectedCategory]);

  // Categories list
  const categories = React.useMemo(() => {
    const set = new Set<string>();
    questions.forEach(q => {
      if (q.category) set.add(q.category);
    });
    return Array.from(set);
  }, [questions]);

  // Safe current question index in filtered list
  const safeIndex = Math.max(0, Math.min(currentIndex, filteredQuestions.length - 1));
  const currentQuestion = filteredQuestions[safeIndex];

  // Keyboard navigation
  React.useEffect(() => {
    if (!settings.keyboardShortcuts) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in textarea/input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        handleNext();
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const map = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E' } as Record<string, string>;
        if (currentQuestion) {
          handleAnswer(map[e.key]);
        }
      } else if (['a', 'b', 'c', 'd', 'e', 'A', 'B', 'C', 'D', 'E'].includes(e.key)) {
        if (currentQuestion) {
          handleAnswer(e.key.toUpperCase());
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [safeIndex, filteredQuestions, settings.keyboardShortcuts, currentQuestion]);

  if (filteredQuestions.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-400">
          <Filter className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">当前筛选无题目</h3>
        <p className="text-sm text-slate-500 mb-6">请调整题型或分类筛选条件，或在题库导入中添加更多题目。</p>
        <button
          onClick={() => {
            setTypeFilter('all');
            if (onSelectCategory) onSelectCategory('');
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
        >
          重置所有筛选
        </button>
      </div>
    );
  }

  const handleAnswer = (ans: string) => {
    if (!currentQuestion) return;
    setUserAnswers((prev) => ({ ...prev, [currentQuestion.id]: ans }));

    const isMulti = currentQuestion.type === 'multiple';
    const isCorrect = isMulti
      ? ans.split('').sort().join('') === currentQuestion.answer.split('').sort().join('')
      : ans === currentQuestion.answer;

    if (settings.soundEnabled) {
      if (isCorrect) {
        feedback.playCorrect();
      } else {
        feedback.playWrong();
      }
    }
    feedback.vibrate(25);

    onAnswerQuestion(currentQuestion.id, ans, isCorrect);

    // Auto next on correct if enabled and single/judge
    if (isCorrect && settings.autoNextOnCorrect && !isMulti) {
      setTimeout(() => {
        handleNext();
      }, 400);
    }
  };

  const handlePrev = () => {
    if (safeIndex > 0) {
      onIndexChange(safeIndex - 1);
    }
  };

  const handleNext = () => {
    if (safeIndex < filteredQuestions.length - 1) {
      onIndexChange(safeIndex + 1);
    }
  };

  const handleRandom = () => {
    if (filteredQuestions.length <= 1) return;
    let nextIdx = safeIndex;
    while (nextIdx === safeIndex) {
      nextIdx = Math.floor(Math.random() * filteredQuestions.length);
    }
    onIndexChange(nextIdx);
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(jumpInput, 10);
    if (!isNaN(target) && target >= 1 && target <= filteredQuestions.length) {
      onIndexChange(target - 1);
      setIsJumpOpen(false);
      setJumpInput('');
    }
  };

  // Progress stats
  const answeredInFilter = filteredQuestions.filter(q => userAnswers[q.id] || progressMap[q.id]?.lastAnswer).length;
  const progressPercent = Math.round((answeredInFilter / filteredQuestions.length) * 100) || 0;

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-4">
      {/* Top Filter and Progress Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          {/* Question Type Filter Pills */}
          <div className="flex items-center gap-1 sm:gap-2">
            {[
              { type: 'all', label: '全部题型' },
              { type: 'single', label: '单选题' },
              { type: 'multiple', label: '多选题' },
              { type: 'judge', label: '判断题' }
            ].map((tab) => (
              <button
                key={tab.type}
                onClick={() => {
                  setTypeFilter(tab.type as QuestionType | 'all');
                  onIndexChange(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  typeFilter === tab.type
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Category Dropdown (if multiple categories) */}
          {categories.length > 1 && onSelectCategory && (
            <select
              value={selectedCategory || ''}
              onChange={(e) => {
                onSelectCategory(e.target.value);
                onIndexChange(0);
              }}
              className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">全部分类章节</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Progress Bar & Quick jump Trigger */}
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-blue-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${((safeIndex + 1) / filteredQuestions.length) * 100}%` }}
            />
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono whitespace-nowrap flex items-center gap-2">
            <span>第 <strong className="text-blue-600 dark:text-blue-400 font-bold">{safeIndex + 1}</strong> / {filteredQuestions.length} 题</span>
            
            <button
              onClick={() => setIsJumpOpen(!isJumpOpen)}
              className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-[11px]"
            >
              跳转
            </button>
          </div>
        </div>

        {/* Jump to index inline form */}
        {isJumpOpen && (
          <form onSubmit={handleJumpSubmit} className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <span className="text-xs text-slate-500">跳转至第:</span>
            <input
              type="number"
              min={1}
              max={filteredQuestions.length}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={`1-${filteredQuestions.length}`}
              className="w-24 px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            <span className="text-xs text-slate-500">题</span>
            <button
              type="submit"
              className="px-3 py-1 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700"
            >
              确定
            </button>
            <button
              type="button"
              onClick={() => setIsJumpOpen(false)}
              className="px-2.5 py-1 text-xs text-slate-400 hover:text-slate-600"
            >
              取消
            </button>
          </form>
        )}
      </div>

      {/* Main Question Card */}
      {currentQuestion && (
        <QuestionCard
          question={currentQuestion}
          progress={progressMap[currentQuestion.id]}
          userAnswer={userAnswers[currentQuestion.id] || progressMap[currentQuestion.id]?.lastAnswer || ''}
          onAnswer={handleAnswer}
          onToggleFavorite={() => onToggleFavorite(currentQuestion.id)}
          onSaveNotes={(notes) => onSaveNotes(currentQuestion.id, notes)}
          settings={settings}
          onNext={safeIndex < filteredQuestions.length - 1 ? handleNext : undefined}
          totalInList={filteredQuestions.length}
          currentIndex={safeIndex}
        />
      )}

      {/* Bottom Sticky Action Bar */}
      <div className="sticky bottom-3 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 sm:p-3 shadow-lg flex items-center justify-between gap-2 max-w-4xl mx-auto">
        <button
          onClick={handlePrev}
          disabled={safeIndex === 0}
          id="btn-practice-prev"
          className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 font-medium rounded-xl text-sm transition-all flex items-center justify-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>上一题</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleRandom}
            id="btn-practice-random"
            className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-all"
            title="随机跳题"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenAnswerSheet}
            id="btn-practice-sheet"
            className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-xl text-sm transition-all flex items-center gap-1.5"
          >
            <Layers className="w-4 h-4 text-blue-500" />
            <span className="hidden sm:inline">答题卡</span>
          </button>
        </div>

        <button
          onClick={handleNext}
          disabled={safeIndex >= filteredQuestions.length - 1}
          id="btn-practice-next"
          className="flex-1 sm:flex-none px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm shadow-sm transition-all flex items-center justify-center gap-1.5"
        >
          <span>下一题</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
