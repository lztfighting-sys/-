import React from 'react';
import { X, CheckCircle, XCircle, Bookmark, Layers, Filter } from 'lucide-react';
import { Question, QuestionProgress } from '../types';

interface AnswerSheetDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  questions: Question[];
  currentIndex: number;
  onSelectIndex: (index: number) => void;
  userAnswers: Record<string, string>;
  progressMap: Record<string, QuestionProgress>;
  isExamMode?: boolean;
}

export const AnswerSheetDrawer: React.FC<AnswerSheetDrawerProps> = ({
  isOpen,
  onClose,
  questions,
  currentIndex,
  onSelectIndex,
  userAnswers,
  progressMap,
  isExamMode = false,
}) => {
  const [filterType, setFilterType] = React.useState<'all' | 'unanswered' | 'wrong' | 'favorite'>('all');
  const [activeChunk, setActiveChunk] = React.useState<number>(Math.floor(currentIndex / 100));

  React.useEffect(() => {
    setActiveChunk(Math.floor(currentIndex / 100));
  }, [currentIndex]);

  if (!isOpen) return null;

  const totalQuestions = questions.length;
  const chunkCount = Math.ceil(totalQuestions / 100);

  // Statistics
  const answeredCount = Object.keys(userAnswers).length;
  const wrongCount = isExamMode ? 0 : questions.filter(q => {
    const p = progressMap[q.id];
    return p && p.wrongCount > 0;
  }).length;
  const favoriteCount = questions.filter(q => progressMap[q.id]?.isFavorite).length;

  const getStatus = (q: Question, idx: number) => {
    const isCurrent = idx === currentIndex;
    const ans = userAnswers[q.id];
    const isFav = progressMap[q.id]?.isFavorite;
    
    let isCorrect = false;
    let isWrong = false;

    if (!isExamMode && ans) {
      if (q.type === 'multiple') {
        isCorrect = ans.split('').sort().join('') === q.answer.split('').sort().join('');
      } else {
        isCorrect = ans === q.answer;
      }
      isWrong = !isCorrect;
    }

    const isAnswered = ans !== undefined && ans.length > 0;

    return { isCurrent, isAnswered, isCorrect, isWrong, isFav };
  };

  // Filter questions for display
  const startIdx = activeChunk * 100;
  const endIdx = Math.min(startIdx + 100, totalQuestions);

  const displayedQuestions: { q: Question; originalIdx: number }[] = [];
  for (let i = 0; i < totalQuestions; i++) {
    const q = questions[i];
    const status = getStatus(q, i);

    if (filterType === 'unanswered' && status.isAnswered) continue;
    if (filterType === 'wrong' && !status.isWrong) continue;
    if (filterType === 'favorite' && !status.isFav) continue;

    // If "all" filter, limit to active chunk to keep rendering smooth and lightning fast
    if (filterType === 'all') {
      if (i >= startIdx && i < endIdx) {
        displayedQuestions.push({ q, originalIdx: i });
      }
    } else {
      displayedQuestions.push({ q, originalIdx: i });
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div 
        className="w-full sm:max-w-md md:max-w-lg bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg">
              答题卡 & 题号定位
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview Badges */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            <span className="text-slate-600 dark:text-slate-400">
              已做: <strong className="text-blue-600 dark:text-blue-400">{answeredCount}</strong>/{totalQuestions}
            </span>
            {!isExamMode && (
              <span className="text-slate-600 dark:text-slate-400">
                错题: <strong className="text-rose-600 dark:text-rose-400">{wrongCount}</strong>
              </span>
            )}
            <span className="text-slate-600 dark:text-slate-400">
              收藏: <strong className="text-amber-600 dark:text-amber-400">{favoriteCount}</strong>
            </span>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterType === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            全部题目
          </button>
          <button
            onClick={() => setFilterType('unanswered')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterType === 'unanswered'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            未答 ({totalQuestions - answeredCount})
          </button>
          {!isExamMode && (
            <button
              onClick={() => setFilterType('wrong')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterType === 'wrong'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              错题
            </button>
          )}
          <button
            onClick={() => setFilterType('favorite')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterType === 'favorite'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            收藏 ({favoriteCount})
          </button>
        </div>

        {/* 100-Question Chunks Selector (for thousands of questions) */}
        {filterType === 'all' && chunkCount > 1 && (
          <div className="p-2 border-b border-slate-100 dark:border-slate-800 flex gap-1 overflow-x-auto text-xs no-scrollbar">
            {Array.from({ length: chunkCount }).map((_, cIdx) => {
              const cStart = cIdx * 100 + 1;
              const cEnd = Math.min((cIdx + 1) * 100, totalQuestions);
              const isActive = activeChunk === cIdx;
              return (
                <button
                  key={cIdx}
                  onClick={() => setActiveChunk(cIdx)}
                  className={`px-2.5 py-1 rounded-md whitespace-nowrap font-mono font-medium transition-all ${
                    isActive
                      ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {cStart}-{cEnd}
                </button>
              );
            })}
          </div>
        )}

        {/* Question Grid */}
        <div className="flex-1 p-4 overflow-y-auto">
          {displayedQuestions.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              此筛选条件下暂无题目
            </div>
          ) : (
            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
              {displayedQuestions.map(({ q, originalIdx }) => {
                const status = getStatus(q, originalIdx);
                const displayNum = q.originalIndex || (originalIdx + 1);

                // Colors
                let btnStyle = "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300";
                
                if (status.isCurrent) {
                  btnStyle = "ring-2 ring-blue-500 ring-offset-2 border-blue-500 bg-blue-50 dark:bg-blue-950 font-bold text-blue-700 dark:text-blue-300";
                } else if (isExamMode) {
                  if (status.isAnswered) {
                    btnStyle = "bg-blue-600 border-blue-600 text-white font-medium";
                  }
                } else if (status.isCorrect) {
                  btnStyle = "bg-emerald-500 border-emerald-500 text-white font-medium";
                } else if (status.isWrong) {
                  btnStyle = "bg-rose-500 border-rose-500 text-white font-medium";
                } else if (status.isAnswered) {
                  btnStyle = "bg-slate-700 text-white border-slate-700";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      onSelectIndex(originalIdx);
                      onClose();
                    }}
                    id={`sheet-btn-${originalIdx}`}
                    className={`relative h-11 rounded-xl border flex items-center justify-center font-mono text-sm transition-all hover:scale-105 active:scale-95 ${btnStyle}`}
                  >
                    {displayNum}
                    {status.isFav && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Legend Footer */}
        <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
          {isExamMode ? (
            <>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> 已作答
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" /> 未作答
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> 正确
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" /> 错误
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" /> 未做
              </div>
            </>
          )}
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> 收藏
          </div>
        </div>
      </div>
    </div>
  );
};
