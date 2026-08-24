import React from 'react';
import { 
  Bookmark, 
  Trash2, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Star,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { Question, QuestionProgress, StudySettings, QuestionType } from '../types';
import { QuestionCard } from './QuestionCard';
import { feedback } from '../utils/feedback';
import { exportQuestionsToCSV } from '../utils/parser';

interface FavoritesViewProps {
  allQuestions: Question[];
  progressMap: Record<string, QuestionProgress>;
  settings: StudySettings;
  onAnswerQuestion: (questionId: string | number, answer: string, isCorrect: boolean) => void;
  onToggleFavorite: (questionId: string | number) => void;
  onSaveNotes: (questionId: string | number, notes: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  allQuestions,
  progressMap,
  settings,
  onAnswerQuestion,
  onToggleFavorite,
  onSaveNotes,
}) => {
  const [typeFilter, setTypeFilter] = React.useState<QuestionType | 'all'>('all');
  const [currentIndex, setCurrentIndex] = React.useState<number>(0);
  const [userAnswers, setUserAnswers] = React.useState<Record<string, string>>({});

  const favoriteQuestions = React.useMemo(() => {
    return allQuestions.filter(q => {
      const isFav = progressMap[q.id]?.isFavorite;
      if (!isFav) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
  }, [allQuestions, progressMap, typeFilter]);

  const safeIndex = Math.max(0, Math.min(currentIndex, favoriteQuestions.length - 1));
  const currentQuestion = favoriteQuestions[safeIndex];

  const handleExportFavorites = () => {
    const csv = exportQuestionsToCSV(favoriteQuestions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `我的收藏重点题目_${new Date().toLocaleDateString()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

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
  };

  if (favoriteQuestions.length === 0) {
    return (
      <div className="w-full max-w-md mx-auto my-20 p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="w-16 h-16 rounded-3xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 flex items-center justify-center mx-auto mb-4">
          <Star className="w-8 h-8 fill-current" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">暂无收藏题目</h3>
        <p className="text-sm text-slate-500 leading-relaxed mb-6">
          在刷题或模考过程中，点击题目右上角的“收藏”按钮即可将难点、重点或高频考点加入此收藏夹。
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
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
              <Bookmark className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
                重点题目收藏夹
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-mono">
                  {favoriteQuestions.length} 题
                </span>
              </h2>
            </div>
          </div>

          <button
            onClick={handleExportFavorites}
            id="btn-export-favorites"
            className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1.5 font-medium hover:underline"
          >
            <Download className="w-3.5 h-3.5" />
            导出收藏题目 (CSV)
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          {(['all', 'single', 'multiple', 'judge'] as const).map(t => (
            <button
              key={t}
              onClick={() => {
                setTypeFilter(t);
                setCurrentIndex(0);
              }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                typeFilter === t
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {t === 'all' ? '全部收藏' : t === 'single' ? '单选题' : t === 'multiple' ? '多选题' : '判断题'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Question Card */}
      {currentQuestion && (
        <QuestionCard
          question={currentQuestion}
          progress={progressMap[currentQuestion.id]}
          userAnswer={userAnswers[currentQuestion.id] || ''}
          onAnswer={handleAnswer}
          onToggleFavorite={() => onToggleFavorite(currentQuestion.id)}
          onSaveNotes={(notes) => onSaveNotes(currentQuestion.id, notes)}
          settings={settings}
          onNext={safeIndex < favoriteQuestions.length - 1 ? () => setCurrentIndex(safeIndex + 1) : undefined}
          totalInList={favoriteQuestions.length}
          currentIndex={safeIndex}
        />
      )}

      {/* Bottom Sticky Action Bar */}
      <div className="sticky bottom-3 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 sm:p-3 shadow-lg flex items-center justify-between gap-2 max-w-4xl mx-auto">
        <button
          onClick={() => setCurrentIndex(Math.max(0, safeIndex - 1))}
          disabled={safeIndex === 0}
          id="btn-fav-prev"
          className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 font-medium rounded-xl text-sm transition-all flex items-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>上一题</span>
        </button>

        <span className="text-xs font-mono text-slate-500">
          {safeIndex + 1} / {favoriteQuestions.length}
        </span>

        <button
          onClick={() => setCurrentIndex(Math.min(favoriteQuestions.length - 1, safeIndex + 1))}
          disabled={safeIndex >= favoriteQuestions.length - 1}
          id="btn-fav-next"
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm shadow-xs transition-all flex items-center gap-1.5"
        >
          <span>下一题</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
