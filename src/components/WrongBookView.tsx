import React from 'react';
import { 
  Flame, 
  Trash2, 
  CheckCircle2, 
  Filter, 
  Layers, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight,
  BookOpen,
  Award
} from 'lucide-react';
import { Question, QuestionProgress, StudySettings, QuestionType } from '../types';
import { QuestionCard } from './QuestionCard';
import { feedback } from '../utils/feedback';

interface WrongBookViewProps {
  allQuestions: Question[];
  progressMap: Record<string, QuestionProgress>;
  settings: StudySettings;
  onAnswerQuestion: (questionId: string | number, answer: string, isCorrect: boolean) => void;
  onToggleFavorite: (questionId: string | number) => void;
  onSaveNotes: (questionId: string | number, notes: string) => void;
  onRemoveFromWrong: (questionId: string | number) => void;
  onClearAllWrong: () => void;
  onOpenAnswerSheet: () => void;
}

export const WrongBookView: React.FC<WrongBookViewProps> = ({
  allQuestions,
  progressMap,
  settings,
  onAnswerQuestion,
  onToggleFavorite,
  onSaveNotes,
  onRemoveFromWrong,
  onClearAllWrong,
  onOpenAnswerSheet,
}) => {
  const [filterFrequency, setFilterFrequency] = React.useState<'all' | 'high'>('all');
  const [typeFilter, setTypeFilter] = React.useState<QuestionType | 'all'>('all');
  const [currentIndex, setCurrentIndex] = React.useState<number>(0);
  const [userAnswers, setUserAnswers] = React.useState<Record<string, string>>({});

  // Filter wrong questions
  const wrongQuestions = React.useMemo(() => {
    return allQuestions.filter((q) => {
      const p = progressMap[q.id];
      if (!p || p.wrongCount <= 0) return false;
      if (filterFrequency === 'high' && p.wrongCount < 2) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
  }, [allQuestions, progressMap, filterFrequency, typeFilter]);

  const safeIndex = Math.max(0, Math.min(currentIndex, wrongQuestions.length - 1));
  const currentQuestion = wrongQuestions[safeIndex];

  const handleAnswer = (ans: string) => {
    if (!currentQuestion) return;
    setUserAnswers(prev => ({ ...prev, [currentQuestion.id]: ans }));

    const isMulti = currentQuestion.type === 'multiple';
    const isCorrect = isMulti
      ? ans.split('').sort().join('') === currentQuestion.answer.split('').sort().join('')
      : ans === currentQuestion.answer;

    if (settings.soundEnabled) {
      if (isCorrect) feedback.playCorrect();
      else feedback.playWrong();
    }
    feedback.vibrate(25);

    onAnswerQuestion(currentQuestion.id, ans, isCorrect);

    // Auto remove mastered if consecutive correct hits threshold
    const p = progressMap[currentQuestion.id];
    const newConsecutive = isCorrect ? (p?.consecutiveCorrect || 0) + 1 : 0;
    if (isCorrect && settings.autoRemoveMasteredWrong && newConsecutive >= settings.wrongMasteryThreshold) {
      setTimeout(() => {
        onRemoveFromWrong(currentQuestion.id);
      }, 700);
    }
  };

  if (wrongQuestions.length === 0) {
    return (
      <div className="w-full max-w-md mx-auto my-20 p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">太棒了！错题本为空</h3>
        <p className="text-sm text-slate-500 leading-relaxed mb-6">
          当前没有需要复习的错题。在日常练习中做错的题目会自动收录到这里，方便针对性重练与攻克。
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-4">
      {/* Header and Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
                错题本专项攻坚
                <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-mono">
                  {wrongQuestions.length} 题
                </span>
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              if (confirm('确定要清空错题记录吗？')) {
                onClearAllWrong();
              }
            }}
            className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 flex items-center gap-1 hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" />
            清空所有错题
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <button
            onClick={() => setFilterFrequency('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterFrequency === 'all'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            全部错题
          </button>
          <button
            onClick={() => setFilterFrequency('high')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterFrequency === 'high'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            高频易错 (错2次以上)
          </button>

          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

          {(['all', 'single', 'multiple', 'judge'] as const).map(t => (
            <button
              key={t}
              onClick={() => {
                setTypeFilter(t);
                setCurrentIndex(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                typeFilter === t
                  ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {t === 'all' ? '全部题型' : t === 'single' ? '单选' : t === 'multiple' ? '多选' : '判断'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Question Card */}
      {currentQuestion && (
        <div className="relative">
          <QuestionCard
            question={currentQuestion}
            progress={progressMap[currentQuestion.id]}
            userAnswer={userAnswers[currentQuestion.id] || ''}
            onAnswer={handleAnswer}
            onToggleFavorite={() => onToggleFavorite(currentQuestion.id)}
            onSaveNotes={(notes) => onSaveNotes(currentQuestion.id, notes)}
            settings={settings}
            onNext={safeIndex < wrongQuestions.length - 1 ? () => setCurrentIndex(safeIndex + 1) : undefined}
            totalInList={wrongQuestions.length}
            currentIndex={safeIndex}
          />

          {/* Remove from wrong book button */}
          <div className="max-w-4xl mx-auto mt-2 flex justify-end">
            <button
              onClick={() => onRemoveFromWrong(currentQuestion.id)}
              className="text-xs text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1 p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
              title="标记为已掌握并从错题本移出"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              标记掌握，移出错题本
            </button>
          </div>
        </div>
      )}

      {/* Bottom Sticky Action Bar */}
      <div className="sticky bottom-3 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 sm:p-3 shadow-lg flex items-center justify-between gap-2 max-w-4xl mx-auto">
        <button
          onClick={() => setCurrentIndex(Math.max(0, safeIndex - 1))}
          disabled={safeIndex === 0}
          id="btn-wrong-prev"
          className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 font-medium rounded-xl text-sm transition-all flex items-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>上一题</span>
        </button>

        <span className="text-xs font-mono text-slate-500">
          {safeIndex + 1} / {wrongQuestions.length}
        </span>

        <button
          onClick={() => setCurrentIndex(Math.min(wrongQuestions.length - 1, safeIndex + 1))}
          disabled={safeIndex >= wrongQuestions.length - 1}
          id="btn-wrong-next"
          className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm shadow-xs transition-all flex items-center gap-1.5"
        >
          <span>下一题</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
