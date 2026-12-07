import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { TOPICS } from '../../data/curriculum';
import { api } from '../../lib/api';
import {
  formatDifficultyLabel,
  formatQuestionTypeLabel,
  formatTopicLabel,
  formatUnitLabel,
  renderHighlightedText,
} from '../../lib/formatters';
import { Question, TopicId, UnitId } from '../../types/domain';

interface TopicPracticeViewProps {
  initialUnit?: UnitId;
  initialTopic?: TopicId;
  onRefreshDashboard: () => void;
  onAskTutorAboutQuestion: (q: Question) => void;
}

export const TopicPracticeView: React.FC<TopicPracticeViewProps> = ({
  initialUnit,
  initialTopic,
  onRefreshDashboard,
  onAskTutorAboutQuestion,
}) => {
  const [unitFilter, setUnitFilter] = useState<string>(initialUnit || 'all');
  const [topicFilter, setTopicFilter] = useState<string>(initialTopic || 'all');
  const [diffFilter, setDiffFilter] = useState<string>('all');
  const [mode, setMode] = useState<'instant' | 'practice_test'>('instant');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  // Mode 1: Instant Practice state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [instantAnswer, setInstantAnswer] = useState('');
  const [instantChecked, setInstantChecked] = useState<{
    isCorrect: boolean;
    xpEarned: number;
    achievement?: string;
  } | null>(null);
  const [questionStartMs, setQuestionStartMs] = useState<number>(Date.now());

  // Mode 2: Practice Test state
  const [testAnswers, setTestAnswers] = useState<Record<string, string>>({});
  const [testSubmitted, setTestSubmitted] = useState<{
    results: Record<string, boolean>;
    correctCount: number;
    totalCount: number;
    xpEarned: number;
  } | null>(null);
  const [testStartMs, setTestStartMs] = useState<number>(Date.now());

  useEffect(() => {
    if (initialUnit) setUnitFilter(initialUnit);
    if (initialTopic) setTopicFilter(initialTopic);
  }, [initialUnit, initialTopic]);

  useEffect(() => {
    setLoading(true);
    api
      .getQuestions({ unitId: unitFilter, topicId: topicFilter, difficulty: diffFilter })
      .then((res) => {
        setQuestions(res.questions);
        setCurrentIdx(0);
        setInstantAnswer('');
        setInstantChecked(null);
        setTestAnswers({});
        setTestSubmitted(null);
        setQuestionStartMs(Date.now());
        setTestStartMs(Date.now());
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [unitFilter, topicFilter, diffFilter]);

  const currentQ = questions[currentIdx];

  const practiceTestSet = useMemo(() => questions.slice(0, 10), [questions]);

  const checkMcqOrWrittenLocally = (q: Question, ans: string): boolean => {
    const norm = ans.trim().toLowerCase().replace(/[.!?]+$/g, '').replace(/\s+/g, ' ');
    if (!norm) return false;
    if (q.questionType === 'mcq') {
      return norm === q.correctAnswer.trim().toLowerCase();
    }
    if (q.questionType === 'open_writing') {
      return norm.split(' ').length >= 8 && /\b(in|on|at)\b/.test(norm);
    }
    return (
      norm === q.correctAnswer.trim().toLowerCase().replace(/[.!?]+$/g, '') ||
      q.acceptedAnswers.some((a) => a.trim().toLowerCase().replace(/[.!?]+$/g, '') === norm)
    );
  };

  const handleInstantCheck = async () => {
    if (!currentQ || !instantAnswer.trim()) return;
    const elapsedSec = Math.max(2, Math.round((Date.now() - questionStartMs) / 1000));
    try {
      const res = await api.recordAttempt({
        questionId: currentQ.id,
        submittedAnswer: instantAnswer,
        mode: 'instant',
        timeSpentSeconds: elapsedSec,
      });
      setInstantChecked({
        isCorrect: res.isCorrect,
        xpEarned: res.xpEarned,
        achievement: res.newAchievement?.titleVi,
      });
      onRefreshDashboard();
    } catch {
      const ok = checkMcqOrWrittenLocally(currentQ, instantAnswer);
      setInstantChecked({ isCorrect: ok, xpEarned: ok ? 15 : 5 });
    }
  };

  const handleInstantRetry = () => {
    setInstantAnswer('');
    setInstantChecked(null);
    setQuestionStartMs(Date.now());
  };

  const handleNextInstant = () => {
    setCurrentIdx((prev) => (prev + 1 < questions.length ? prev + 1 : 0));
    setInstantAnswer('');
    setInstantChecked(null);
    setQuestionStartMs(Date.now());
  };

  const handleSubmitPracticeTest = async () => {
    if (practiceTestSet.length === 0) return;
    const elapsedPerQ = Math.max(5, Math.round((Date.now() - testStartMs) / 1000 / practiceTestSet.length));
    const results: Record<string, boolean> = {};
    let correctCount = 0;
    let xpEarned = 0;

    for (const q of practiceTestSet) {
      const ans = testAnswers[q.id] || '';
      try {
        const res = await api.recordAttempt({
          questionId: q.id,
          submittedAnswer: ans,
          mode: 'practice_test',
          timeSpentSeconds: elapsedPerQ,
        });
        results[q.id] = res.isCorrect;
        if (res.isCorrect) correctCount += 1;
        xpEarned += res.xpEarned;
      } catch {
        const ok = checkMcqOrWrittenLocally(q, ans);
        results[q.id] = ok;
        if (ok) correctCount += 1;
      }
    }

    setTestSubmitted({
      results,
      correctCount,
      totalCount: practiceTestSet.length,
      xpEarned,
    });
    onRefreshDashboard();
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#172554]">Luyện tập theo Chuyên đề</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chọn chuyên đề và chế độ luyện tập tức thì (Mode 1) hoặc làm trọn bộ đề luyện (Mode 2).
            </p>
          </div>

          <div className="inline-flex p-1 bg-slate-100 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setMode('instant')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'instant'
                  ? 'bg-white text-[#172554] shadow-sm'
                  : 'text-slate-600 hover:text-[#172554]'
              }`}
            >
              Chế độ 1: Luyện tức thì
            </button>
            <button
              type="button"
              onClick={() => setMode('practice_test')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'practice_test'
                  ? 'bg-white text-[#172554] shadow-sm'
                  : 'text-slate-600 hover:text-[#172554]'
              }`}
            >
              Chế độ 2: Bài luyện tổng hợp
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-200">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Unit</label>
            <select
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="all">Tất cả Unit (4, 5, 6)</option>
              <option value="unit4">Unit 4: Music and Arts</option>
              <option value="unit5">Unit 5: Food and Drink</option>
              <option value="unit6">Unit 6: A Visit to a School</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Chuyên đề</label>
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="all">Tất cả chuyên đề</option>
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nameVi}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mức độ</label>
            <select
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="all">Tất cả mức độ</option>
              <option value="level1_basic">Level 1 · Cơ bản</option>
              <option value="level2_intermediate">Level 2 · Trung bình</option>
              <option value="level3_advanced">Level 3 · Nâng cao</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Đang tải bộ câu hỏi...
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          Không có câu hỏi nào khớp với bộ lọc hiện tại. Em hãy thử đổi Unit hoặc Mức độ nhé.
        </div>
      ) : mode === 'instant' && currentQ ? (
        /* ==================== MODE 1: INSTANT PRACTICE ==================== */
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div>
              Câu <span className="font-bold text-[#172554] tabular-nums">{currentIdx + 1}/{questions.length}</span>
              {' · '}
              {formatUnitLabel(currentQ.unitId)}
              {' · '}
              {formatTopicLabel(currentQ.topicId)}
              {' · '}
              {formatDifficultyLabel(currentQ.difficulty)}
              {' · '}
              {formatQuestionTypeLabel(currentQ.questionType)}
            </div>
            <button
              type="button"
              onClick={() => onAskTutorAboutQuestion(currentQ)}
              className="text-xs font-semibold text-[#8B5CF6] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Hỏi Gia sư AI câu này
            </button>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#2563EB] mb-1">{currentQ.instructionVi}</div>
            <div className="text-lg font-bold text-[#172554] whitespace-pre-line leading-relaxed">
              {renderHighlightedText(currentQ.promptEn)}
            </div>
          </div>

          {currentQ.questionType === 'mcq' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt) => {
                const isSelected = instantAnswer === opt.label;
                const showFeedback = instantChecked !== null;
                let style = 'border-slate-200 bg-[#F8FAFC] hover:border-[#2563EB]';
                if (showFeedback) {
                  if (opt.isCorrect) style = 'border-[#16A34A] bg-emerald-50 text-emerald-950';
                  else if (isSelected && !opt.isCorrect) style = 'border-red-500 bg-red-50 text-red-950';
                  else style = 'border-slate-200 bg-slate-50 opacity-75';
                } else if (isSelected) {
                  style = 'border-[#2563EB] bg-blue-50';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={showFeedback}
                    onClick={() => setInstantAnswer(opt.label)}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${style}`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-xs text-[#172554] shrink-0">
                      {opt.label}
                    </span>
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{renderHighlightedText(opt.text)}</div>
                      {showFeedback && opt.distractorReasonVi && (
                        <div className="text-xs text-slate-600 mt-1">{opt.distractorReasonVi}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Nhập câu trả lời của em:
              </label>
              <textarea
                rows={currentQ.questionType === 'open_writing' ? 3 : 2}
                disabled={instantChecked !== null}
                value={instantAnswer}
                onChange={(e) => setInstantAnswer(e.target.value)}
                placeholder="Gõ đáp án tiếng Anh chính xác..."
                className="w-full p-3.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          )}

          {!instantChecked ? (
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleNextInstant}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Bỏ qua câu này
              </button>
              <button
                type="button"
                disabled={!instantAnswer.trim()}
                onClick={handleInstantCheck}
                className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                Kiểm tra đáp án
              </button>
            </div>
          ) : (
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  instantChecked.isCorrect
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {instantChecked.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-sm">
                  <div className="font-bold">
                    {instantChecked.isCorrect
                      ? `Chính xác! (+${instantChecked.xpEarned} XP)`
                      : `Chưa chính xác! Đáp án đúng là: ${currentQ.correctAnswer} (+${instantChecked.xpEarned} XP nỗ lực)`}
                  </div>
                  {instantChecked.achievement && (
                    <div className="text-xs font-bold text-[#8B5CF6] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Mở khóa huy hiệu mới: {instantChecked.achievement}
                    </div>
                  )}
                  <p className="text-slate-800">{currentQ.explanationVi}</p>
                  <p className="text-xs font-semibold text-[#172554] pt-1">
                    Kiến thức liên quan: {currentQ.knowledgeRuleVi}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleInstantRetry}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#172554] flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Làm lại câu này
                </button>
                <button
                  type="button"
                  onClick={handleNextInstant}
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
                >
                  Câu tiếp theo →
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ==================== MODE 2: PRACTICE TEST ==================== */
        <div className="space-y-5">
          {testSubmitted && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#16A34A]">ĐÃ HOÀN THÀNH BÀI LUYỆN TẬP</div>
                <h3 className="text-2xl font-extrabold text-[#172554] tabular-nums mt-0.5">
                  Đúng {testSubmitted.correctCount}/{testSubmitted.totalCount} câu (
                  {Math.round((testSubmitted.correctCount / testSubmitted.totalCount) * 100)}%)
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Các câu làm sai đã được tự động lưu vào Sổ tay lỗi sai để em ôn lại. Cộng {testSubmitted.xpEarned} XP!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTestAnswers({});
                  setTestSubmitted(null);
                  setTestStartMs(Date.now());
                }}
                className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Làm lại bộ đề này
              </button>
            </div>
          )}

          {practiceTestSet.map((q, idx) => {
            const ans = testAnswers[q.id] || '';
            const isCorrect = testSubmitted?.results[q.id];
            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Câu {idx + 1} · {formatUnitLabel(q.unitId)} · {formatTopicLabel(q.topicId)}
                  </span>
                  {testSubmitted && (
                    <span className={`font-bold ${isCorrect ? 'text-[#16A34A]' : 'text-red-600'}`}>
                      {isCorrect ? 'Đúng' : `Sai (Đáp án: ${q.correctAnswer})`}
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#2563EB] mb-1">{q.instructionVi}</div>
                  <div className="text-base font-bold text-[#172554] whitespace-pre-line">
                    {renderHighlightedText(q.promptEn)}
                  </div>
                </div>

                {q.questionType === 'mcq' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(testSubmitted)}
                        onClick={() => setTestAnswers((prev) => ({ ...prev, [q.id]: opt.label }))}
                        className={`p-3 rounded-xl border text-left text-sm flex items-center gap-2.5 cursor-pointer ${
                          ans === opt.label
                            ? 'border-[#2563EB] bg-blue-50 font-semibold text-[#172554]'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-bold text-xs text-slate-500">{opt.label}.</span>
                        <span>{renderHighlightedText(opt.text)}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    type="text"
                    disabled={Boolean(testSubmitted)}
                    value={ans}
                    onChange={(e) => setTestAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Nhập đáp án của em..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                  />
                )}

                {testSubmitted && (
                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700 space-y-1">
                    <div>
                      <span className="font-bold text-[#172554]">Giải thích: </span>
                      {q.explanationVi}
                    </div>
                    <div className="text-slate-500">Kiến thức: {q.knowledgeRuleVi}</div>
                  </div>
                )}
              </div>
            );
          })}

          {!testSubmitted && practiceTestSet.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSubmitPracticeTest}
                className="px-6 py-3 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white font-semibold text-sm cursor-pointer"
              >
                Nộp bài &amp; Chấm điểm tự động ({Object.keys(testAnswers).length}/{practiceTestSet.length} câu đã chọn)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
