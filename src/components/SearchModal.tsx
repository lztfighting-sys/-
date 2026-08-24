import React from 'react';
import { Search, X, ChevronRight, BookOpen, Check, Bookmark } from 'lucide-react';
import { Question, QuestionProgress } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: Question[];
  progressMap: Record<string, QuestionProgress>;
  onSelectQuestion: (question: Question) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  questions,
  progressMap,
  onSelectQuestion,
}) => {
  const [query, setQuery] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const results = query.trim()
    ? questions.filter((q) => {
        const qText = (q.title + ' ' + q.options.map(o => o.text).join(' ') + ' ' + (q.explanation || '')).toLowerCase();
        return qText.includes(query.toLowerCase().trim());
      }).slice(0, 50)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div 
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索题干、选项关键字（如：安全生产法、吊篮、消防、扣件...）"
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none placeholder-slate-400"
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            ESC
          </button>
        </div>

        {/* Search Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {!query.trim() ? (
            <div className="text-center py-12 text-slate-400 text-sm space-y-2">
              <BookOpen className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
              <p>输入关键词，在全库 2,000+ 题目中极速精准检索</p>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              未找到匹配 “{query}” 的相关题目
            </div>
          ) : (
            results.map((q) => {
              const isFav = progressMap[q.id]?.isFavorite;
              const typeBadge = q.type === 'single' ? '单选' : (q.type === 'multiple' ? '多选' : '判断');
              const badgeColor = q.type === 'single' ? 'text-blue-600 bg-blue-50 dark:bg-blue-950' : (q.type === 'multiple' ? 'text-purple-600 bg-purple-50 dark:bg-purple-950' : 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950');

              return (
                <div
                  key={q.id}
                  onClick={() => {
                    onSelectQuestion(q);
                    onClose();
                  }}
                  className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/30 dark:hover:bg-slate-800/60 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>
                        {typeBadge}
                      </span>
                      {isFav && <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-current" />}
                    </div>

                    <span className="text-xs text-slate-400 font-mono">
                      #{q.originalIndex || ''}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1.5 line-clamp-2 leading-relaxed">
                    {q.title}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-50 dark:border-slate-800/60">
                    <span>正确答案: <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{q.answer}</strong></span>
                    <span className="text-blue-600 dark:text-blue-400 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                      去练习 <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
