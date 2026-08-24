import React from 'react';
import { 
  BarChart3, 
  CheckCircle2, 
  Flame, 
  Bookmark, 
  Award, 
  Clock, 
  Target,
  Sparkles,
  TrendingUp,
  RotateCcw
} from 'lucide-react';
import { Question, QuestionProgress, ExamRecord } from '../types';

interface StatsDashboardProps {
  questions: Question[];
  progressMap: Record<string, QuestionProgress>;
  examRecords: ExamRecord[];
  onResetProgress: () => void;
  onJumpToPractice: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  questions,
  progressMap,
  examRecords,
  onResetProgress,
  onJumpToPractice,
}) => {
  const totalQuestions = questions.length;
  
  // Calculate answered questions
  const progressList: QuestionProgress[] = Object.values(progressMap);
  const answeredQuestions = progressList.filter(p => p.correctCount > 0 || p.wrongCount > 0);
  const totalAnsweredCount = answeredQuestions.length;
  
  // Mastered: answered correctly consecutive >= 2 times
  const masteredCount = progressList.filter(p => p.consecutiveCorrect >= 2).length;
  
  // Wrong questions currently pending
  const wrongCount = progressList.filter(p => p.wrongCount > 0).length;
  
  // Starred count
  const favoriteCount = progressList.filter(p => p.isFavorite).length;

  // Correct calculation
  const totalCorrectAnswers: number = progressList.reduce((acc, cur) => acc + (cur.correctCount || 0), 0);
  const totalWrongAnswers: number = progressList.reduce((acc, cur) => acc + (cur.wrongCount || 0), 0);
  const totalTries = totalCorrectAnswers + totalWrongAnswers;
  const overallAccuracy = totalTries > 0 ? Math.round((totalCorrectAnswers / totalTries) * 100) : 0;

  // Progress percentage
  const coveragePercent = totalQuestions > 0 ? Math.round((totalAnsweredCount / totalQuestions) * 100) : 0;

  // Question type breakdown
  const typeStats = {
    single: { total: 0, answered: 0, wrong: 0 },
    multiple: { total: 0, answered: 0, wrong: 0 },
    judge: { total: 0, answered: 0, wrong: 0 },
  };

  questions.forEach(q => {
    typeStats[q.type].total++;
    const p = progressMap[q.id];
    if (p && (p.correctCount > 0 || p.wrongCount > 0)) {
      typeStats[q.type].answered++;
      if (p.wrongCount > 0) typeStats[q.type].wrong++;
    }
  });

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Overview Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-2">
            <span>题库刷题覆盖率</span>
            <Target className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100 font-mono">
            {coveragePercent}%
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono">
            已做 {totalAnsweredCount} / 共 {totalQuestions} 题
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-2">
            <span>综合答题正确率</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {overallAccuracy}%
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono">
            对 {totalCorrectAnswers} 次 / 错 {totalWrongAnswers} 次
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-2">
            <span>当前错题本</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 font-mono">
            {wrongCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            需要继续巩固的错题
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-2">
            <span>已熟练掌握</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 font-mono">
            {masteredCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            连续答对2次以上
          </div>
        </div>
      </div>

      {/* Progress by Question Type */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 rounded-3xl shadow-xs space-y-4">
        <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          各类题型练习进度与攻克情况
        </h3>

        <div className="space-y-4 pt-1">
          {/* Single Choice */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">单项选择题</span>
              <span className="text-slate-500 font-mono">
                已做 {typeStats.single.answered} / {typeStats.single.total} 题 ({Math.round((typeStats.single.answered / (typeStats.single.total || 1)) * 100)}%)
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${(typeStats.single.answered / (typeStats.single.total || 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Multiple Choice */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">多项选择题 (重点攻坚)</span>
              <span className="text-slate-500 font-mono">
                已做 {typeStats.multiple.answered} / {typeStats.multiple.total} 题 ({Math.round((typeStats.multiple.answered / (typeStats.multiple.total || 1)) * 100)}%)
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-purple-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${(typeStats.multiple.answered / (typeStats.multiple.total || 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Judge */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">判断题</span>
              <span className="text-slate-500 font-mono">
                已做 {typeStats.judge.answered} / {typeStats.judge.total} 题 ({Math.round((typeStats.judge.answered / (typeStats.judge.total || 1)) * 100)}%)
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${(typeStats.judge.answered / (typeStats.judge.total || 1)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Exam Performance Trend */}
      {examRecords.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 rounded-3xl shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            模拟考试成绩走势 (最近 {Math.min(examRecords.length, 5)} 次)
          </h3>

          <div className="space-y-2">
            {examRecords.slice(0, 5).map((rec, i) => (
              <div 
                key={rec.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs sm:text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-slate-400">#{i + 1}</span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {new Date(rec.timestamp).toLocaleDateString()}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    rec.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {rec.passed ? '及格' : '不及格'}
                  </span>
                </div>

                <div className="font-mono font-bold text-slate-900 dark:text-slate-100 text-base">
                  {rec.score} <span className="text-xs text-slate-400 font-normal">分</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={onJumpToPractice}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors"
        >
          继续刷题
        </button>

        <button
          onClick={() => {
            if (confirm('确定要清空全部做题记录、答题历史和错题本吗？（题库题目不会被删除）')) {
              onResetProgress();
            }
          }}
          id="btn-reset-user-progress"
          className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          重置并清空做题进度
        </button>
      </div>
    </div>
  );
};
