import React from 'react';
import { 
  BookOpen, 
  CheckCircle2, 
  HelpCircle, 
  RotateCcw, 
  Bookmark, 
  FileText, 
  Check, 
  X, 
  Lightbulb, 
  Eye, 
  EyeOff, 
  ChevronRight,
  Edit3,
  Flame,
  Award
} from 'lucide-react';
import { Question, QuestionProgress, StudySettings } from '../types';

interface QuestionCardProps {
  question: Question;
  progress?: QuestionProgress;
  userAnswer?: string;
  onAnswer: (answer: string) => void;
  onToggleFavorite: () => void;
  onSaveNotes: (notes: string) => void;
  settings: StudySettings;
  isExamMode?: boolean;
  showResultDirectly?: boolean;
  onNext?: () => void;
  totalInList?: number;
  currentIndex?: number;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  progress,
  userAnswer = '',
  onAnswer,
  onToggleFavorite,
  onSaveNotes,
  settings,
  isExamMode = false,
  showResultDirectly = false,
  onNext,
  totalInList,
  currentIndex,
}) => {
  const [selectedMulti, setSelectedMulti] = React.useState<string[]>([]);
  const [notesEditing, setNotesEditing] = React.useState(false);
  const [noteText, setNoteText] = React.useState(progress?.notes || '');
  const [eliminatedOptions, setEliminatedOptions] = React.useState<Set<string>>(new Set());
  const [showExplanation, setShowExplanation] = React.useState(
    settings.memorizeMode || showResultDirectly || !isExamMode
  );

  // Sync state when question changes
  React.useEffect(() => {
    setNoteText(progress?.notes || '');
    setNotesEditing(false);
    setEliminatedOptions(new Set());
    if (question.type === 'multiple') {
      setSelectedMulti(userAnswer ? userAnswer.split('') : []);
    } else {
      setSelectedMulti([]);
    }
  }, [question.id, userAnswer, progress?.notes]);

  const isMemorizeMode = settings.memorizeMode && !isExamMode;
  const isAnswered = userAnswer.length > 0 || isMemorizeMode || showResultDirectly;
  const isMultiple = question.type === 'multiple';

  // Check correctness
  const isCorrect = isAnswered && (
    question.type === 'multiple' 
      ? userAnswer.split('').sort().join('') === question.answer.split('').sort().join('')
      : userAnswer === question.answer
  );

  const handleOptionClick = (key: string) => {
    if (isMemorizeMode && !isExamMode) return;
    if (eliminatedOptions.has(key)) return;

    if (isMultiple) {
      if (isAnswered && !isExamMode && !showResultDirectly) return; // locked after submission in practice
      let updated: string[];
      if (selectedMulti.includes(key)) {
        updated = selectedMulti.filter(k => k !== key);
      } else {
        updated = [...selectedMulti, key].sort();
      }
      setSelectedMulti(updated);
      if (isExamMode) {
        onAnswer(updated.join(''));
      }
    } else {
      if (isAnswered && !isExamMode && !showResultDirectly) return; // already answered
      onAnswer(key);
    }
  };

  const handleConfirmMulti = () => {
    if (selectedMulti.length === 0) return;
    onAnswer(selectedMulti.join(''));
  };

  const toggleEliminate = (e: React.MouseEvent, key: string) => {
    e.stopPropagation();
    const next = new Set(eliminatedOptions);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setEliminatedOptions(next);
  };

  // Font size classes
  const fontClasses = {
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  }[settings.fontSize] || 'text-base';

  const typeLabels = {
    single: { text: '单选题', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' },
    multiple: { text: '多选题', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
    judge: { text: '判断题', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
  }[question.type];

  return (
    <div className="w-full max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm transition-all">
      {/* Top bar: Question metadata & Action items */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800 text-xs sm:text-sm">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-2.5 py-1 rounded-full font-semibold ${typeLabels.color}`}>
            {typeLabels.text}
          </span>
          {question.category && (
            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
              {question.category}
            </span>
          )}
          {progress && progress.wrongCount > 0 && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-medium">
              <Flame className="w-3.5 h-3.5 text-rose-500" />
              曾错 {progress.wrongCount} 次
            </span>
          )}
          {progress && progress.consecutiveCorrect >= 2 && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-medium">
              <Award className="w-3.5 h-3.5 text-emerald-500" />
              连对 {progress.consecutiveCorrect} 次
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {currentIndex !== undefined && totalInList !== undefined && (
            <span className="text-slate-400 dark:text-slate-500 font-mono mr-2">
              <strong className="text-slate-700 dark:text-slate-200">{currentIndex + 1}</strong> / {totalInList}
            </span>
          )}
          
          <button
            onClick={onToggleFavorite}
            id="btn-toggle-favorite"
            className={`p-2 rounded-lg transition-colors flex items-center gap-1.5 ${
              progress?.isFavorite 
                ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/30' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="收藏此题"
          >
            <Bookmark className={`w-4 h-4 ${progress?.isFavorite ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline text-xs font-medium">{progress?.isFavorite ? '已收藏' : '收藏'}</span>
          </button>

          {!isExamMode && (
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              id="btn-toggle-explanation"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs"
              title="切换考点解析显示"
            >
              {showExplanation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="hidden sm:inline">{showExplanation ? '隐藏解析' : '看解析'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Title */}
      <div className="mb-6">
        <h2 className={`${fontClasses} font-medium text-slate-800 dark:text-slate-100 leading-relaxed select-text`}>
          {question.title}
        </h2>
      </div>

      {/* Options List */}
      <div className="space-y-3 mb-6">
        {question.options.map((opt) => {
          const key = opt.key;
          const isEliminated = eliminatedOptions.has(key);
          const isSelected = isMultiple ? selectedMulti.includes(key) : userAnswer === key;
          const isStandardAnswer = question.answer.includes(key);

          // Determine option color style
          let styleClasses = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-700";
          let badgeClasses = "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300";

          if (isEliminated) {
            styleClasses = "border-dashed border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-400 dark:text-slate-600 line-through opacity-60";
            badgeClasses = "border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-400";
          } else if (isExamMode) {
            // In exam mode, show selection without immediate result
            if (isSelected) {
              styleClasses = "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 ring-2 ring-blue-400/30";
              badgeClasses = "border-blue-500 bg-blue-600 text-white";
            }
          } else if (isAnswered || isMemorizeMode || showResultDirectly) {
            // Practice / Review mode - show green for correct, red for wrong
            if (isStandardAnswer) {
              styleClasses = "border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-400/40";
              badgeClasses = "border-emerald-500 bg-emerald-600 text-white font-bold";
            } else if (isSelected && !isStandardAnswer) {
              styleClasses = "border-rose-500 bg-rose-50/80 dark:bg-rose-950/30 text-rose-950 dark:text-rose-100 ring-1 ring-rose-400/40";
              badgeClasses = "border-rose-500 bg-rose-600 text-white font-bold";
            }
          } else if (isSelected) {
            styleClasses = "border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100";
            badgeClasses = "border-blue-500 bg-blue-600 text-white";
          }

          return (
            <div
              key={key}
              onClick={() => handleOptionClick(key)}
              id={`option-${question.id}-${key}`}
              className={`group relative flex items-start gap-3.5 p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer select-none ${styleClasses}`}
            >
              {/* Option Circle Badge */}
              <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0 transition-transform group-hover:scale-105 ${badgeClasses}`}>
                {isAnswered && !isExamMode && isStandardAnswer ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : isAnswered && !isExamMode && isSelected && !isStandardAnswer ? (
                  <X className="w-4 h-4 stroke-[3]" />
                ) : (
                  key
                )}
              </div>

              {/* Option Text */}
              <div className={`flex-1 pt-0.5 sm:pt-1 ${fontClasses} leading-relaxed`}>
                {opt.text}
              </div>

              {/* Elimination Toggle button */}
              {!isExamMode && (
                <button
                  onClick={(e) => toggleEliminate(e, key)}
                  className={`opacity-0 group-hover:opacity-100 p-1 text-xs rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-opacity`}
                  title={isEliminated ? "取消排除" : "排除此项"}
                >
                  {isEliminated ? '恢复' : '排除'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Multiple Choice Submit Button (when in practice mode & not yet confirmed) */}
      {isMultiple && !isExamMode && (!userAnswer || selectedMulti.length > 0) && !isAnswered && (
        <div className="flex justify-end mb-6">
          <button
            onClick={handleConfirmMulti}
            disabled={selectedMulti.length === 0}
            id="btn-confirm-multiple"
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl shadow-sm transition-all flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            确认答案 ({selectedMulti.join('') || '未选'})
          </button>
        </div>
      )}

      {/* Answer feedback & Analysis (when answered or in memorize mode) */}
      {(isAnswered || isMemorizeMode || showResultDirectly) && !isExamMode && (
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
          {/* Result banner */}
          {!isMemorizeMode && userAnswer && (
            <div className={`p-4 rounded-xl flex items-center justify-between gap-3 ${
              isCorrect 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/60'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800/60'
            }`}>
              <div className="flex items-center gap-3">
                {isCorrect ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                ) : (
                  <X className="w-6 h-6 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                )}
                <div>
                  <div className="font-bold text-base">
                    {isCorrect ? '回答正确！' : '回答错误'}
                  </div>
                  <div className="text-xs sm:text-sm mt-0.5 opacity-90">
                    你的选择: <span className="font-bold underline">{userAnswer}</span> | 正确答案: <span className="font-bold text-emerald-600 dark:text-emerald-400">{question.answer}</span>
                  </div>
                </div>
              </div>

              {onNext && (
                <button
                  onClick={onNext}
                  id="btn-quick-next"
                  className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-1"
                >
                  下一题 <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Memorize mode banner */}
          {isMemorizeMode && (
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl text-amber-900 dark:text-amber-200 text-sm flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500 flex-shrink-0" />
              <div>
                <strong>背题模式：</strong>标准答案为 <span className="text-emerald-600 dark:text-emerald-400 font-bold text-base">{question.answer}</span>
              </div>
            </div>
          )}

          {/* Explanation Section */}
          {showExplanation && (
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-800 text-sm">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200 mb-2">
                <BookOpen className="w-4 h-4 text-blue-500" />
                <span>试题解析与考点精解</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {question.explanation || `本题考查${question.category || '安全生产管理'}核心考点。正确答案是【${question.answer}】。在日常安全生产考核与现场监理过程中需严格执行相应规范标准。`}
              </p>
            </div>
          )}

          {/* Personal Note Section */}
          <div className="pt-2">
            {!notesEditing ? (
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {progress?.notes ? (
                      <span className="text-slate-700 dark:text-slate-200 font-medium">我的笔记: {progress.notes}</span>
                    ) : (
                      '暂无学习笔记/速记口诀'
                    )}
                  </span>
                </div>
                <button
                  onClick={() => setNotesEditing(true)}
                  id="btn-edit-notes"
                  className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {progress?.notes ? '修改笔记' : '添加笔记/口诀'}
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="记录你的记忆技巧、易混淆点或口诀..."
                  className="w-full p-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-100"
                  rows={2}
                />
                <div className="flex justify-end gap-2 text-xs">
                  <button
                    onClick={() => setNotesEditing(false)}
                    className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      onSaveNotes(noteText.trim());
                      setNotesEditing(false);
                    }}
                    id="btn-save-note"
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
                  >
                    保存笔记
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
