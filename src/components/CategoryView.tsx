import React from 'react';
import { 
  FolderOpen, 
  BookOpen, 
  CheckCircle2, 
  Flame, 
  ArrowRight, 
  Layers,
  ShieldAlert,
  HardHat,
  Zap,
  FlameKindling,
  Truck,
  Building2,
  TreePine
} from 'lucide-react';
import { Question, QuestionProgress } from '../types';

interface CategoryViewProps {
  questions: Question[];
  progressMap: Record<string, QuestionProgress>;
  onSelectCategoryFilter: (category: string, type?: 'single' | 'multiple' | 'judge' | 'all') => void;
}

export const CategoryView: React.FC<CategoryViewProps> = ({
  questions,
  progressMap,
  onSelectCategoryFilter,
}) => {
  // Category stats grouping
  const categoryStats = React.useMemo(() => {
    const map: Record<string, { total: number; answered: number; wrong: number; singles: number; multiples: number; judges: number }> = {};

    questions.forEach(q => {
      const cat = q.category || '综合安全知识';
      if (!map[cat]) {
        map[cat] = { total: 0, answered: 0, wrong: 0, singles: 0, multiples: 0, judges: 0 };
      }
      map[cat].total++;
      if (q.type === 'single') map[cat].singles++;
      else if (q.type === 'multiple') map[cat].multiples++;
      else if (q.type === 'judge') map[cat].judges++;

      const p = progressMap[q.id];
      if (p && p.lastAnswer) map[cat].answered++;
      if (p && p.wrongCount > 0) map[cat].wrong++;
    });

    return Object.entries(map).map(([category, stats]) => ({
      category,
      ...stats,
      accuracy: stats.answered > 0 ? Math.round(((stats.answered - stats.wrong) / stats.answered) * 100) : 0,
      progress: Math.round((stats.answered / stats.total) * 100)
    }));
  }, [questions, progressMap]);

  // Overall type stats
  const singleCount = questions.filter(q => q.type === 'single').length;
  const multiCount = questions.filter(q => q.type === 'multiple').length;
  const judgeCount = questions.filter(q => q.type === 'judge').length;

  const getCatIcon = (name: string) => {
    if (name.includes('法规') || name.includes('规章')) return ShieldAlert;
    if (name.includes('脚手架') || name.includes('高处')) return HardHat;
    if (name.includes('用电')) return Zap;
    if (name.includes('消防') || name.includes('火灾')) return FlameKindling;
    if (name.includes('机械') || name.includes('起重')) return Truck;
    if (name.includes('基坑') || name.includes('土方')) return Building2;
    if (name.includes('绿色') || name.includes('环境')) return TreePine;
    return BookOpen;
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {/* Type-based quick entry */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          按考卷题型专项刷题
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div
            onClick={() => onSelectCategoryFilter('', 'single')}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-2xl p-5 shadow-xs cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200">
                单项选择题
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono">
              {singleCount} <span className="text-xs text-slate-400 font-normal">题</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">单选专练 · 四选一核心常识与规程</p>
          </div>

          <div
            onClick={() => onSelectCategoryFilter('', 'multiple')}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-500 rounded-2xl p-5 shadow-xs cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200">
                多项选择题
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform text-purple-600" />
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono">
              {multiCount} <span className="text-xs text-slate-400 font-normal">题</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">多选攻坚 · 2~5个答案综合高难考点</p>
          </div>

          <div
            onClick={() => onSelectCategoryFilter('', 'judge')}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 rounded-2xl p-5 shadow-xs cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                判断题
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono">
              {judgeCount} <span className="text-xs text-slate-400 font-normal">题</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">判断题强化 · 快速辨析法律禁令与红线</p>
          </div>
        </div>
      </div>

      {/* Chapter & Knowledge Topics Grid */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
          <FolderOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          知识模块与专业章节分类
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {categoryStats.map((item) => {
            const Icon = getCatIcon(item.category);
            return (
              <div
                key={item.category}
                onClick={() => onSelectCategoryFilter(item.category, 'all')}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-2xl p-4 sm:p-5 shadow-xs cursor-pointer group transition-all flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {item.category}
                      </h3>
                      <div className="text-xs text-slate-400 mt-0.5 font-mono">
                        共 {item.total} 题 (单选{item.singles} / 多选{item.multiples} / 判断{item.judges})
                      </div>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform group-hover:text-blue-600" />
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-xs text-slate-500 font-mono">
                    <span>已完成: {item.answered}/{item.total} ({item.progress}%)</span>
                    {item.wrong > 0 && (
                      <span className="text-rose-500 flex items-center gap-1">
                        <Flame className="w-3 h-3" /> 错题 {item.wrong}
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
