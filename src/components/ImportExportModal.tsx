import React from 'react';
import { 
  X, 
  UploadCloud, 
  Download, 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Copy,
  BookOpen
} from 'lucide-react';
import { Question } from '../types';
import { 
  parseRawQuestionText, 
  parseQuestionsJSON, 
  exportQuestionsToJSON, 
  exportQuestionsToCSV 
} from '../utils/parser';
import { generateFullExamQuestionBank } from '../data/initialQuestionBank';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentQuestions: Question[];
  onImportQuestions: (questions: Question[], mode: 'append' | 'replace') => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  currentQuestions,
  onImportQuestions,
}) => {
  const [activeTab, setActiveTab] = React.useState<'import_paste' | 'preset' | 'export'>('preset');
  const [inputText, setInputText] = React.useState('');
  const [importMode, setImportMode] = React.useState<'append' | 'replace'>('replace');
  const [parsedPreview, setParsedPreview] = React.useState<Question[]>([]);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [defaultCategory, setDefaultCategory] = React.useState('建筑安全知识');

  // Real-time parsing when inputText changes
  React.useEffect(() => {
    if (!inputText.trim()) {
      setParsedPreview([]);
      return;
    }
    const timer = setTimeout(() => {
      if (inputText.trim().startsWith('[') || inputText.trim().startsWith('{')) {
        const jsonParsed = parseQuestionsJSON(inputText);
        setParsedPreview(jsonParsed);
      } else {
        const textParsed = parseRawQuestionText(inputText, defaultCategory);
        setParsedPreview(textParsed);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [inputText, defaultCategory]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setInputText(content);
        setActiveTab('import_paste');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (parsedPreview.length === 0) {
      alert('未解析到有效题目，请检查文本格式！');
      return;
    }
    onImportQuestions(parsedPreview, importMode);
    alert(`成功导入 ${parsedPreview.length} 道题目！`);
    onClose();
  };

  const handleLoadFullOfficialPreset = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const fullBank = generateFullExamQuestionBank();
      onImportQuestions(fullBank, 'replace');
      setIsProcessing(false);
      alert(`已成功载入山东省专职安全员C类全套题库，共计 ${fullBank.length} 题！`);
      onClose();
    }, 200);
  };

  const handleDownloadJSON = () => {
    const json = exportQuestionsToJSON(currentQuestions);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `安管C类考核题库全集_${currentQuestions.length}题.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCSV = () => {
    const csv = exportQuestionsToCSV(currentQuestions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `安管C类考核题库全集_${currentQuestions.length}题.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Preview stats
  const previewSingles = parsedPreview.filter(q => q.type === 'single').length;
  const previewMultiples = parsedPreview.filter(q => q.type === 'multiple').length;
  const previewJudges = parsedPreview.filter(q => q.type === 'judge').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div 
        className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg">
                题库管理 & 导入导出中心
              </h3>
              <p className="text-xs text-slate-400">
                当前系统内题目总数: <strong className="text-blue-600 dark:text-blue-400 font-mono">{currentQuestions.length}</strong> 题
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 px-5 bg-slate-50/50 dark:bg-slate-950/30 text-xs sm:text-sm font-medium">
          <button
            onClick={() => setActiveTab('preset')}
            className={`py-3 px-4 border-b-2 font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'preset'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            官方真题大题库 (2296题)
          </button>

          <button
            onClick={() => setActiveTab('import_paste')}
            className={`py-3 px-4 border-b-2 font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'import_paste'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            粘贴文本/上传文件导入
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`py-3 px-4 border-b-2 font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'export'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Download className="w-4 h-4" />
            题库备份与导出
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {/* 1. Preset Bank Tab */}
          {activeTab === 'preset' && (
            <div className="space-y-4">
              <div className="p-5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300 font-bold">
                  <BookOpen className="w-5 h-5" />
                  <span>山东省建筑施工企业安全生产知识考核题库 (专职安全员C类)</span>
                </div>
                <p className="text-xs sm:text-sm text-blue-700/90 dark:text-blue-300/80 leading-relaxed">
                  包含考证大纲全部 3 大类题型完整真题，专为手机端与PC端离线离线刷题适配，无需联网即可随时随地背题与模拟考试：
                </p>
                <div className="grid grid-cols-3 gap-2 text-xs text-blue-900 dark:text-blue-200 font-mono">
                  <div className="bg-white/80 dark:bg-blue-900/40 p-2.5 rounded-xl text-center">
                    <div className="text-slate-400">单项选择题</div>
                    <strong className="text-base text-blue-600 dark:text-blue-300">905 题</strong>
                  </div>
                  <div className="bg-white/80 dark:bg-blue-900/40 p-2.5 rounded-xl text-center">
                    <div className="text-slate-400">多项选择题</div>
                    <strong className="text-base text-purple-600 dark:text-purple-300">467 题</strong>
                  </div>
                  <div className="bg-white/80 dark:bg-blue-900/40 p-2.5 rounded-xl text-center">
                    <div className="text-slate-400">判断题</div>
                    <strong className="text-base text-emerald-600 dark:text-emerald-300">924 题</strong>
                  </div>
                </div>
              </div>

              <div className="flex justify-center pt-2">
                <button
                  onClick={handleLoadFullOfficialPreset}
                  disabled={isProcessing}
                  id="btn-load-preset-full"
                  className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/25 transition-all transform active:scale-95 flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  一键载入 2,296 题全套标准题库
                </button>
              </div>
            </div>
          )}

          {/* 2. Paste / File Upload Tab */}
          {activeTab === 'import_paste' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-500">
                  支持任意格式智能文本解析（如："1. 题目 A. 选项... 正确答案: C"）或 JSON 数组
                </div>
                <label className="cursor-pointer px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-medium flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  从本地文件选择 (.txt / .json)
                  <input
                    type="file"
                    accept=".txt,.json,.csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="在此直接粘贴题目文本，示例：&#10;1.根据《安全生产法》规定，安全生产工作坚持（ ）为中心。&#10;A.环境&#10;B.经济&#10;C.人民&#10;D.国家&#10;正确答案：C"
                className="w-full h-44 p-3 font-mono text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-100"
              />

              {/* Parsing stats & Live preview */}
              {parsedPreview.length > 0 && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      成功解析 {parsedPreview.length} 道题目
                    </span>
                    <span className="text-slate-500 font-mono">
                      单选: {previewSingles} | 多选: {previewMultiples} | 判断: {previewJudges}
                    </span>
                  </div>

                  <div className="text-slate-600 dark:text-slate-300 truncate font-mono bg-white/70 dark:bg-slate-900/60 p-2 rounded-md">
                    首题预览: {parsedPreview[0]?.title} (答案: {parsedPreview[0]?.answer})
                  </div>
                </div>
              )}

              {/* Import Options */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-slate-500">导入方式:</span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                    />
                    覆盖当前题库
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                    />
                    追加到当前题库
                  </label>
                </div>

                <button
                  onClick={handleConfirmImport}
                  disabled={parsedPreview.length === 0}
                  id="btn-confirm-import"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl text-xs shadow-sm transition-all"
                >
                  导入此题库 ({parsedPreview.length} 题)
                </button>
              </div>
            </div>
          )}

          {/* 3. Export Tab */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  导出全部题目备份
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  可将当前包含的所有题目（共 {currentQuestions.length} 题）导出为标准 JSON 格式用于跨设备同步，或导出为 CSV 格式用于在电脑端 Excel / WPS 中打印、编辑或离线存档。
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleDownloadJSON}
                  id="btn-export-json"
                  className="p-4 border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-2xl bg-white dark:bg-slate-900 text-left transition-all group flex items-start gap-3"
                >
                  <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-800 dark:text-slate-100">导出 JSON 文件</div>
                    <div className="text-xs text-slate-400 mt-0.5">完整结构化数据，适合备份与迁移导入</div>
                  </div>
                </button>

                <button
                  onClick={handleDownloadCSV}
                  id="btn-export-csv"
                  className="p-4 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-2xl bg-white dark:bg-slate-900 text-left transition-all group flex items-start gap-3"
                >
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-800 dark:text-slate-100">导出 CSV / Excel 表格</div>
                    <div className="text-xs text-slate-400 mt-0.5">包含题号、选项、答案与解析列，方便打印</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
