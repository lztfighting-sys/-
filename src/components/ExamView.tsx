import React from 'react';
import { 
  Award, 
  Timer, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Layers, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw,
  Sparkles,
  ArrowRight,
  BookOpen,
  Calendar,
  History,
  FileCheck2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question, ExamRecord, StudySettings } from '../types';
import { QuestionCard } from './QuestionCard';
import { AnswerSheetDrawer } from './AnswerSheetDrawer';
import { StorageService } from '../services/storage';
import { feedback } from '../utils/feedback';

interface ExamViewProps {
  allQuestions: Question[];
  settings: StudySettings;
  onSaveProgress: (questionId: string | number, answer: string, isCorrect: boolean) => void;
}

export const ExamView: React.FC<ExamViewProps> = ({
  allQuestions,
  settings,
  onSaveProgress,
}) => {
  const [examState, setExamState] = React.useState<'intro' | 'active' | 'result' | 'history'>('intro');
  const [examQuestions, setExamQuestions] = React.useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = React.useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = React.useState<number>(0);
  const [timeLeft, setTimeLeft] = React.useState<number>(90 * 60); // 90 minutes
  const [isPaused, setIsPaused] = React.useState<boolean>(false);
  const [isAnswerSheetOpen, setIsAnswerSheetOpen] = React.useState<boolean>(false);
  const [examResult, setExamResult] = React.useState<ExamRecord | null>(null);
  const [pastExams, setPastExams] = React.useState<ExamRecord[]>([]);
  const [reviewMode, setReviewMode] = React.useState<boolean>(false);

  // Load history on mount
  React.useEffect(() => {
    StorageService.getExamRecords().then(setPastExams);
  }, []);

  // Timer countdown
  React.useEffect(() => {
    if (examState !== 'active' || isPaused) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examState, isPaused, userAnswers, examQuestions]);

  // Generate official standardized test: 30 single, 20 multiple, 30 judge
  const startNewExam = () => {
    const singles = allQuestions.filter(q => q.type === 'single');
    const multiples = allQuestions.filter(q => q.type === 'multiple');
    const judges = allQuestions.filter(q => q.type === 'judge');

    // Shuffle helper
    const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

    const pickedSingles = shuffle(singles).slice(0, 30);
    const pickedMultiples = shuffle(multiples).slice(0, 20);
    const pickedJudges = shuffle(judges).slice(0, 30);

    const fullExam = [...pickedSingles, ...pickedMultiples, ...pickedJudges];

    if (fullExam.length < 10) {
      alert('题库题目不足，请先导入或载入标准题库！');
      return;
    }

    setExamQuestions(fullExam);
    setUserAnswers({});
    setCurrentIndex(0);
    setTimeLeft(90 * 60);
    setIsPaused(false);
    setReviewMode(false);
    setExamState('active');
  };

  const handleAnswer = (key: string) => {
    const q = examQuestions[currentIndex];
    if (!q) return;

    setUserAnswers(prev => ({
      ...prev,
      [q.id]: key
    }));
  };

  const handleSubmitExam = () => {
    const duration = (90 * 60) - timeLeft;
    let totalScore = 0;
    let singleCorrect = 0;
    let singleTotal = 0;
    let multipleCorrect = 0;
    let multipleTotal = 0;
    let judgeCorrect = 0;
    let judgeTotal = 0;

    const questionResults: ExamRecord['questionResults'] = {};

    examQuestions.forEach((q) => {
      const uAns = userAnswers[q.id] || '';
      const sAns = q.answer;
      let score = 0;
      let isCorrect = false;

      if (q.type === 'single') {
        singleTotal++;
        if (uAns === sAns) {
          score = 1;
          isCorrect = true;
          singleCorrect++;
        }
      } else if (q.type === 'judge') {
        judgeTotal++;
        if (uAns === sAns) {
          score = 1;
          isCorrect = true;
          judgeCorrect++;
        }
      } else if (q.type === 'multiple') {
        multipleTotal++;
        // Multiple choice rules: 2 pts each. Missing 1扣0.5. Wrong option = 0.
        const uSet = new Set(uAns.split(''));
        const sSet = new Set(sAns.split(''));
        
        let hasWrongOption = false;
        uSet.forEach(opt => {
          if (!sSet.has(opt)) hasWrongOption = true;
        });

        if (!hasWrongOption) {
          if (uSet.size === sSet.size) {
            score = 2;
            isCorrect = true;
            multipleCorrect++;
          } else if (uSet.size > 0) {
            // Missing options: Deduct 0.5 for each missing option
            const missing = sSet.size - uSet.size;
            score = Math.max(0, 2 - missing * 0.5);
            isCorrect = false;
          }
        }
      }

      totalScore += score;
      questionResults[q.id] = {
        isCorrect,
        score,
        userAnswer: uAns,
        standardAnswer: sAns
      };

      // Save user answer to global progress / wrong notebook
      onSaveProgress(q.id, uAns, isCorrect);
    });

    const passed = totalScore >= 60;
    const record: ExamRecord = {
      id: `exam_${Date.now()}`,
      timestamp: Date.now(),
      durationSeconds: duration,
      score: Math.round(totalScore * 10) / 10,
      totalScore: 100,
      passed,
      userAnswers,
      questionResults,
      stats: {
        singleCorrect,
        singleTotal,
        multipleCorrect,
        multipleTotal,
        judgeCorrect,
        judgeTotal
      }
    };

    setExamResult(record);
    StorageService.saveExamRecord(record);
    StorageService.getExamRecords().then(setPastExams);
    setExamState('result');

    if (passed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      feedback.playCorrect();
    } else {
      feedback.playWrong();
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // 1. Exam Intro / Home Page
  if (examState === 'intro') {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Exam Banner */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              山东省建筑安管人员（C类专职安全员）机考全真标准
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              全真模拟考核考场
            </h2>
            <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
              严格按照官方考核大纲组卷：单选题30道（30分）、多选题20道（40分，少选扣分）、判断题30道（30分），总分100分，60分及格，限时90分钟。
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={startNewExam}
                id="btn-start-exam"
                className="px-8 py-3.5 bg-white text-blue-700 font-bold rounded-2xl shadow-lg hover:bg-blue-50 transition-all transform active:scale-95 text-base flex items-center gap-2"
              >
                <Award className="w-5 h-5 text-blue-600" />
                立即开始模拟考试
              </button>

              {pastExams.length > 0 && (
                <button
                  onClick={() => setExamState('history')}
                  className="px-6 py-3.5 bg-white/15 hover:bg-white/25 text-white font-medium rounded-2xl backdrop-blur-md transition-all text-sm flex items-center gap-1.5"
                >
                  <History className="w-4 h-4" />
                  历史考卷记录 ({pastExams.length})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Exam Standards Card */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">SECTION 1</div>
            <div className="text-lg font-bold text-slate-800 dark:text-slate-100">单项选择题</div>
            <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              共 <strong className="text-blue-600 dark:text-blue-400">30</strong> 题 · 每题 1 分 · 共 30 分
            </div>
            <p className="text-xs text-slate-400 mt-1">4选1，错选、不选不得分</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">SECTION 2</div>
            <div className="text-lg font-bold text-slate-800 dark:text-slate-100">多项选择题</div>
            <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              共 <strong className="text-purple-600 dark:text-purple-400">20</strong> 题 · 每题 2 分 · 共 40 分
            </div>
            <p className="text-xs text-slate-400 mt-1">2-5个答案，错选0分，少选扣0.5分</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">SECTION 3</div>
            <div className="text-lg font-bold text-slate-800 dark:text-slate-100">判断题</div>
            <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              共 <strong className="text-emerald-600 dark:text-emerald-400">30</strong> 题 · 每题 1 分 · 共 30 分
            </div>
            <p className="text-xs text-slate-400 mt-1">正确选A，错误选B，错选不得分</p>
          </div>
        </div>
      </div>
    );
  }

  // 2. Exam History View
  if (examState === 'history') {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setExamState('intro')}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">模拟考试历史记录</h2>
          </div>
          <button
            onClick={startNewExam}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
          >
            开始新考试
          </button>
        </div>

        <div className="space-y-3">
          {pastExams.map((rec) => (
            <div
              key={rec.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    rec.passed 
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                  }`}>
                    {rec.passed ? '考核及格' : '未及格'}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(rec.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  用时: {Math.floor(rec.durationSeconds / 60)} 分钟 · 单选 ({rec.stats.singleCorrect}/{rec.stats.singleTotal}) · 多选 ({rec.stats.multipleCorrect}/{rec.stats.multipleTotal}) · 判断 ({rec.stats.judgeCorrect}/{rec.stats.judgeTotal})
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-2xl font-black text-slate-900 dark:text-slate-100 font-mono">
                    {rec.score} <span className="text-xs text-slate-400 font-normal">分</span>
                  </div>
                  <div className="text-[11px] text-slate-400">满分 100 分</div>
                </div>

                <button
                  onClick={() => {
                    setExamResult(rec);
                    setExamState('result');
                    setReviewMode(true);
                  }}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-medium"
                >
                  查看考卷
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 3. Exam Result Summary & Review
  if (examState === 'result' && examResult) {
    const answeredCount = Object.keys(examResult.userAnswers).length;
    const accuracy = Math.round((examResult.score / 100) * 100);

    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Score Card */}
        <div className={`rounded-3xl p-6 sm:p-8 text-white shadow-xl text-center relative overflow-hidden ${
          examResult.passed 
            ? 'bg-gradient-to-br from-emerald-600 to-teal-700' 
            : 'bg-gradient-to-br from-rose-600 to-red-700'
        }`}>
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">
              <FileCheck2 className="w-4 h-4" /> 考试成绩单
            </div>
            
            <div className="text-5xl sm:text-7xl font-black tracking-tight font-mono">
              {examResult.score} <span className="text-2xl font-normal">分</span>
            </div>

            <div className="text-lg sm:text-xl font-bold">
              {examResult.passed ? '恭喜您，顺利通过专职安全员C类考试！' : '很遗憾，成绩未达60分合格线，请继续强化错题！'}
            </div>

            <div className="flex justify-center gap-6 text-sm text-white/90 pt-2 font-mono">
              <div>用时: <strong>{Math.floor(examResult.durationSeconds / 60)}分{examResult.durationSeconds % 60}秒</strong></div>
              <div>答题率: <strong>{answeredCount}/80</strong></div>
              <div>正确率: <strong>{accuracy}%</strong></div>
            </div>
          </div>
        </div>

        {/* Section Score Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center">
            <div className="text-xs text-slate-400 font-bold mb-1">单选题得分</div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 font-mono">
              {examResult.stats.singleCorrect} <span className="text-xs text-slate-400 font-normal">/ 30 分</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center">
            <div className="text-xs text-slate-400 font-bold mb-1">多选题得分</div>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 font-mono">
              {examResult.stats.multipleCorrect * 2} <span className="text-xs text-slate-400 font-normal">/ 40 分</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center">
            <div className="text-xs text-slate-400 font-bold mb-1">判断题得分</div>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {examResult.stats.judgeCorrect} <span className="text-xs text-slate-400 font-normal">/ 30 分</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              setReviewMode(true);
              setCurrentIndex(0);
            }}
            id="btn-review-exam"
            className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            查看全部试题解析与对错
          </button>

          <button
            onClick={startNewExam}
            id="btn-retry-exam"
            className="px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            再考一次
          </button>

          <button
            onClick={() => setExamState('intro')}
            className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-200"
          >
            返回考场主页
          </button>
        </div>

        {/* Detailed Question Review List (if review enabled) */}
        {reviewMode && examQuestions.length > 0 && (
          <div className="mt-8 space-y-4 border-t border-slate-200 dark:border-slate-800 pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                试题回看 (第 {currentIndex + 1} / {examQuestions.length} 题)
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                  disabled={currentIndex === 0}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs disabled:opacity-40"
                >
                  上一题
                </button>
                <button
                  onClick={() => setCurrentIndex(Math.min(examQuestions.length - 1, currentIndex + 1))}
                  disabled={currentIndex >= examQuestions.length - 1}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs disabled:opacity-40"
                >
                  下一题
                </button>
              </div>
            </div>

            <QuestionCard
              question={examQuestions[currentIndex]}
              userAnswer={examResult.userAnswers[examQuestions[currentIndex]?.id] || ''}
              onAnswer={() => {}}
              onToggleFavorite={() => {}}
              onSaveNotes={() => {}}
              settings={settings}
              showResultDirectly={true}
              currentIndex={currentIndex}
              totalInList={examQuestions.length}
            />
          </div>
        )}
      </div>
    );
  }

  // 4. Active Exam in Progress
  const currentQ = examQuestions[currentIndex];
  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-4">
      {/* Exam Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 rounded-xl font-mono text-sm font-bold">
            <Timer className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>{formatTime(timeLeft)}</span>
          </div>

          <span className="text-xs text-slate-500">
            进度: <strong className="text-slate-800 dark:text-slate-100">{currentIndex + 1}</strong> / {examQuestions.length}
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            已答: <strong className="text-emerald-600 dark:text-emerald-400">{answeredCount}</strong> 题
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAnswerSheetOpen(true)}
            id="btn-exam-sheet"
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-medium flex items-center gap-1.5"
          >
            <Layers className="w-4 h-4 text-blue-500" />
            答题卡 ({answeredCount}/{examQuestions.length})
          </button>

          <button
            onClick={() => {
              if (answeredCount < examQuestions.length) {
                if (confirm(`您还有 ${examQuestions.length - answeredCount} 道题未作答，确定现在交卷吗？`)) {
                  handleSubmitExam();
                }
              } else {
                if (confirm('确认提交考卷并查看成绩吗？')) {
                  handleSubmitExam();
                }
              }
            }}
            id="btn-submit-exam"
            className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            交卷评分
          </button>
        </div>
      </div>

      {/* Main Question Card in Exam Mode */}
      {currentQ && (
        <QuestionCard
          question={currentQ}
          userAnswer={userAnswers[currentQ.id] || ''}
          onAnswer={handleAnswer}
          onToggleFavorite={() => {}}
          onSaveNotes={() => {}}
          settings={settings}
          isExamMode={true}
          currentIndex={currentIndex}
          totalInList={examQuestions.length}
        />
      )}

      {/* Navigation Footer */}
      <div className="sticky bottom-3 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 sm:p-3 shadow-lg flex items-center justify-between gap-2 max-w-4xl mx-auto">
        <button
          onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
          disabled={currentIndex === 0}
          id="btn-exam-prev"
          className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 font-medium rounded-xl text-sm transition-all flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          上一题
        </button>

        <button
          onClick={() => setIsAnswerSheetOpen(true)}
          className="px-4 py-2 text-xs font-mono text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          {currentIndex + 1} / {examQuestions.length}
        </button>

        <button
          onClick={() => setCurrentIndex(Math.min(examQuestions.length - 1, currentIndex + 1))}
          disabled={currentIndex >= examQuestions.length - 1}
          id="btn-exam-next"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-xl text-sm shadow-xs transition-all flex items-center gap-1"
        >
          下一题
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Answer Sheet Drawer */}
      <AnswerSheetDrawer
        isOpen={isAnswerSheetOpen}
        onClose={() => setIsAnswerSheetOpen(false)}
        questions={examQuestions}
        currentIndex={currentIndex}
        onSelectIndex={setCurrentIndex}
        userAnswers={userAnswers}
        progressMap={{}}
        isExamMode={true}
      />
    </div>
  );
};
