import React from 'react';
import { 
  BookOpen, 
  Layers, 
  Flame, 
  Bookmark, 
  Award, 
  BarChart3, 
  Search, 
  Settings, 
  UploadCloud, 
  Sparkles,
  Sun,
  Moon,
  Eye,
  SlidersHorizontal,
  FolderOpen
} from 'lucide-react';
import { PracticeMode, StudySettings } from '../types';

interface HeaderProps {
  currentMode: PracticeMode;
  onSelectMode: (mode: PracticeMode) => void;
  totalQuestions: number;
  wrongCount: number;
  favoriteCount: number;
  settings: StudySettings;
  onUpdateSettings: (settings: StudySettings) => void;
  onOpenImport: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onToggleAnswerSheet: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  onSelectMode,
  totalQuestions,
  wrongCount,
  favoriteCount,
  settings,
  onUpdateSettings,
  onOpenImport,
  onOpenSearch,
  onOpenSettings,
  onToggleAnswerSheet,
}) => {
  const toggleTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : (settings.theme === 'light' ? 'eye' : (settings.theme === 'eye' ? 'dark' : 'light'));
    onUpdateSettings({ ...settings, theme: nextTheme });
  };

  const toggleMemorize = () => {
    onUpdateSettings({ ...settings, memorizeMode: !settings.memorizeMode });
  };

  const navItems: { mode: PracticeMode; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { mode: 'sequential', label: '顺序练习', icon: BookOpen },
    { mode: 'category', label: '题型分类', icon: FolderOpen },
    { mode: 'wrong', label: '错题本', icon: Flame, badge: wrongCount },
    { mode: 'favorite', label: '重点收藏', icon: Bookmark, badge: favoriteCount },
    { mode: 'exam', label: '全真模考', icon: Award },
    { mode: 'stats', label: '学情分析', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        {/* Upper Row: Brand & Fast Actions */}
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
          {/* Logo & Title */}
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer" onClick={() => onSelectMode('sequential')}>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <ShieldIcon className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg text-slate-800 dark:text-slate-100 tracking-tight leading-tight">
                  安管题库 <span className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 font-normal">C类专职</span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block">
                总题量: {totalQuestions} 题 · 支持离线离线练习
              </p>
            </div>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Memorize Mode Switch */}
            <button
              onClick={toggleMemorize}
              id="btn-toggle-memorize-mode"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                settings.memorizeMode
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
              title="背题模式：直接显示标准答案与解析"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{settings.memorizeMode ? '背题模式' : '做题模式'}</span>
            </button>

            {/* Search */}
            <button
              onClick={onOpenSearch}
              id="btn-open-search"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="搜索题目 (快捷键 /)"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Answer Sheet Button */}
            {['sequential', 'category', 'random', 'wrong', 'favorite', 'exam'].includes(currentMode) && (
              <button
                onClick={onToggleAnswerSheet}
                id="btn-header-sheet"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
                title="答题卡与题号跳转"
              >
                <Layers className="w-4 h-4" />
              </button>
            )}

            {/* Import / Export */}
            <button
              onClick={onOpenImport}
              id="btn-open-import"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="导入/导出题库"
            >
              <UploadCloud className="w-4 h-4" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              id="btn-header-theme"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={`切换主题 (当前: ${settings.theme})`}
            >
              {settings.theme === 'dark' ? (
                <Moon className="w-4 h-4 text-blue-400" />
              ) : settings.theme === 'eye' ? (
                <Eye className="w-4 h-4 text-emerald-600" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
            </button>

            {/* Settings */}
            <button
              onClick={onOpenSettings}
              id="btn-open-settings"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="偏好设置"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lower Row: Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 -mx-1 px-1 no-scrollbar text-xs sm:text-sm font-medium">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentMode === item.mode;

            return (
              <button
                key={item.mode}
                onClick={() => onSelectMode(item.mode)}
                id={`nav-tab-${item.mode}`}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all whitespace-nowrap select-none ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive 
                      ? 'bg-white/20 text-white' 
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

function ShieldIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
