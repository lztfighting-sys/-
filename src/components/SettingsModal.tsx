import React from 'react';
import { 
  X, 
  Settings, 
  Type, 
  Volume2, 
  Smartphone, 
  Sparkles, 
  Sun, 
  Moon, 
  Eye, 
  Keyboard, 
  Trash2,
  Check
} from 'lucide-react';
import { StudySettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: StudySettings;
  onUpdateSettings: (settings: StudySettings) => void;
  onResetAllData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetAllData,
}) => {
  if (!isOpen) return null;

  const handleUpdate = (partial: Partial<StudySettings>) => {
    onUpdateSettings({ ...settings, ...partial });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg">
              练习与界面偏好设置
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Form */}
        <div className="flex-1 p-5 overflow-y-auto space-y-6 text-sm">
          {/* Theme Palette */}
          <div className="space-y-2">
            <label className="font-bold text-slate-800 dark:text-slate-200 text-xs tracking-wider uppercase">
              界面色彩主题
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'light', label: '简约浅白', icon: Sun, bg: 'bg-white border-slate-300 text-slate-800' },
                { id: 'dark', label: '暗夜沉浸', icon: Moon, bg: 'bg-slate-900 border-slate-700 text-white' },
                { id: 'eye', label: '护眼柔绿', icon: Eye, bg: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
              ].map((theme) => {
                const Icon = theme.icon;
                const isSelected = settings.theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => handleUpdate({ theme: theme.id as StudySettings['theme'] })}
                    id={`theme-btn-${theme.id}`}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 text-xs font-medium transition-all ${theme.bg} ${
                      isSelected ? 'ring-2 ring-blue-500 shadow-md' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size Scaling */}
          <div className="space-y-2">
            <label className="font-bold text-slate-800 dark:text-slate-200 text-xs tracking-wider uppercase flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-blue-500" />
              题目字号大小
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { size: 'sm', label: '小号 (14px)' },
                { size: 'base', label: '标准 (16px)' },
                { size: 'lg', label: '大号 (18px)' },
                { size: 'xl', label: '特大 (20px)' },
              ].map((f) => (
                <button
                  key={f.size}
                  onClick={() => handleUpdate({ fontSize: f.size as StudySettings['fontSize'] })}
                  className={`py-2 px-1 text-center rounded-xl border text-xs font-medium transition-all ${
                    settings.fontSize === f.size
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-bold ring-1 ring-blue-500'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Options */}
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            {/* Auto Next */}
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  答对自动跳转下一题
                </div>
                <div className="text-xs text-slate-400">
                  单选题和判断题答对后0.4秒自动进入下一题，大幅提升刷题效率
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoNextOnCorrect}
                onChange={(e) => handleUpdate({ autoNextOnCorrect: e.target.checked })}
                className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Sound Feedback */}
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-blue-500" />
                  做题音效反馈
                </div>
                <div className="text-xs text-slate-400">
                  答对与答错时播放轻柔音效（纯本地离线合成，无需网络）
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => handleUpdate({ soundEnabled: e.target.checked })}
                className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* Auto Remove Wrong after Mastery */}
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  错题连续答对2次自动移出错题本
                </div>
                <div className="text-xs text-slate-400">
                  自动清理已熟练掌握的错题，保持错题本精简高效
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoRemoveMasteredWrong}
                onChange={(e) => handleUpdate({ autoRemoveMasteredWrong: e.target.checked })}
                className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>

            {/* PC Keyboard shortcuts */}
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Keyboard className="w-4 h-4 text-blue-500" />
                  电脑键盘快捷键支持
                </div>
                <div className="text-xs text-slate-400">
                  支持数字键 1-5 或字母 A-E 选择选项，左右方向键翻页
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.keyboardShortcuts}
                onChange={(e) => handleUpdate({ keyboardShortcuts: e.target.checked })}
                className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Danger Zone */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => {
                if (confirm('警告：此操作将清空所有刷题记录、收藏夹、错题本及模拟考记录。确定继续吗？')) {
                  onResetAllData();
                  onClose();
                }
              }}
              id="btn-factory-reset"
              className="w-full py-2.5 px-4 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              清空所有做题历史与缓存数据
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
