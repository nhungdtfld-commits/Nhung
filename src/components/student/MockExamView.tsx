import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, FileCheck, Play } from 'lucide-react';
import { api } from '../../lib/api';
import { formatDuration, formatQuestionTypeLabel, renderHighlightedText } from '../../lib/formatters';
import { Exam, ExamResult, Question } from '../../types/domain';

interface MockExamViewProps {
  onRefreshDashboard: () => void;
}

export const MockExamView: React.FC<MockExamViewProps> = ({ onRefreshDashboard }) => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [customMinutes, setCustomMinutes] = useState<number>(45);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [totalSecondsAllocated, setTotalSecondsAllocated] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeQIndex, setActiveQIndex] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [confirmUnanswered, setConfirmUnanswered] = useState(false);

  useEffect(() => {
    Promise.all([api.getExams(), api.getQuestions()])
      .then(([examRes, qRes]) => {
        setExams(examRes.exams);
        setQuestions(qRes.questions);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmitExam = async (force = false) => {
    if (!activeExam || submitting) return;
    const unansweredCount = activeExam.items.filter((i) => !(answers[i.questionId] || '').trim()).length;
    if (!force && unansweredCount > 0) {
      setConfirmUnanswered(true);
      return;
    }

    setSubmitting(true);
    setConfirmUnanswered(false);
    try {
      const used = Math.max(10, totalSecondsAllocated - secondsLeft);
      const res = await api.submitExam({
        examId: activeExam.id,
        answers,
        durationUsedSeconds: used,
      });
      setResult(res.result);
      setActiveExam(null);
      onRefreshDashboard();
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!activeExam || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void handleSubmitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeExam, secondsLeft]);

  const startExam = (exam: Exam, durationOverride?: number) => {
    const mins = durationOverride || exam.durationMinutes;
    const secs = mins * 60;
    setActiveExam(exam);
    setTotalSecondsAllocated(secs);
    setSecondsLeft(secs);
    setAnswers({});
    setActiveQIndex(0);
    setResult(null);
    setConfirmUnanswered(false);
  };

  const getQuestion = (qId: string) => questions.find((q) => q.id === qId);

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
        Đang tải danh sách đề thi thử...
      </div>
    );
  }

  // ==================== RESULT VIEW ====================
  if (result) {
    const submittedExam = exams.find((e) => e.id === result.examId);
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="text-xs font-bold text-[#16A34A]">KẾT QUẢ BÀI THI THỬ</div>
              <h2 className="text-2xl font-extrabold text-[#172554] mt-1">{result.examTitle}</h2>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                Thời gian làm bài: {formatDuration(result.durationUsedSeconds)} · Số câu đúng:{' '}
                {result.correctCount}/{result.totalQuestions}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="px-5 py-3 rounded-2xl bg-[#172554] text-white text-center">
                <div className="text-xs text-slate-300">TỔNG ĐIỂM</div>
                <div className="text-3xl font-extrabold tabular-nums">
                  {result.totalScore}
                  <span className="text-base font-normal text-slate-300">/{result.totalMaxScore}</span>
                </div>
              </div>
              <div className="px-4 py-3 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-center">
                <div className="text-xs text-slate-500">Phần A (70%)</div>
                <div className="text-lg font-extrabold text-[#2563EB] tabular-nums">
                  {result.mcScore}/{result.mcMaxScore}
                </div>
              </div>
              <div className="px-4 py-3 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-center">
                <div className="text-xs text-slate-500">Phần B (30%)</div>
                <div className="text-lg font-extrabold text-[#8B5CF6] tabular-nums">
                  {result.writtenScore}/{result.writtenMaxScore}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-200 flex justify-between items-center">
            <span className="text-xs text-slate-500">
              Kết quả đã được lưu vào hồ sơ học tập và các câu sai đã chuyển sang Sổ tay lỗi sai.
            </span>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
            >
              Quay lại danh sách đề thi
            </button>
          </div>
        </div>

        {/* Detailed Question Review */}
        {submittedExam && (
          <div className="space-y-4">
            {submittedExam.items.map((item, idx) => {
              const q = getQuestion(item.questionId);
              if (!q) return null;
              const stuAns = result.answers[q.id] || '(Bỏ trống)';
              const wr = result.writtenResponses.find((w) => w.questionId === q.id);
              const isMcRight =
                item.section === 'A_MC' &&
                stuAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

              return (
                <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#172554]">
                      Câu {idx + 1} ({item.section === 'A_MC' ? 'Phần A · Trắc nghiệm' : 'Phần B · Tự luận'} · {item.points}đ)
                    </span>
                    {item.section === 'A_MC' ? (
                      <span className={`font-bold ${isMcRight ? 'text-[#16A34A]' : 'text-red-600'}`}>
                        {isMcRight ? `Đúng (+${item.points}đ)` : 'Sai (0đ)'}
                      </span>
                    ) : (
                      <span className="font-bold text-[#8B5CF6] tabular-nums">
                        Điểm đạt: {wr?.teacherFinalScore ?? wr?.aiSuggestedScore ?? wr?.autoScore ?? 0}/{item.points}đ
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-[#172554] whitespace-pre-line">
                    {renderHighlightedText(q.promptEn)}
                  </div>
                  <div className="text-xs text-slate-600">
                    Em trả lời: <span className="font-bold text-[#172554]">{stuAns}</span> · Đáp án chuẩn:{' '}
                    <span className="font-bold text-[#16A34A]">{q.correctAnswer}</span>
                  </div>
                  {wr?.aiFeedbackVi && (
                    <div className="text-xs text-[#8B5CF6] bg-purple-50 border border-purple-200 rounded-lg p-2.5">
                      Nhận xét AI (chờ giáo viên xác nhận): {wr.aiFeedbackVi}
                    </div>
                  )}
                  <div className="text-xs text-slate-600 bg-[#F8FAFC] p-3 rounded-lg">
                    <span className="font-semibold text-[#172554]">Giải thích: </span>
                    {q.explanationVi}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ==================== ACTIVE EXAM SIMULATOR ====================
  if (activeExam) {
    const activeItem = activeExam.items[activeQIndex];
    const activeQ = activeItem ? getQuestion(activeItem.questionId) : undefined;
    const answeredCount = activeExam.items.filter((i) => (answers[i.questionId] || '').trim().length > 0).length;

    return (
      <div className="space-y-6">
        {/* Sticky Exam Header */}
        <div className="bg-[#172554] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-blue-300 font-semibold">
              CHẾ ĐỘ THI THỬ CHÍNH THỨC · Không hiển thị đáp án trong khi làm bài
            </div>
            <h2 className="text-lg font-extrabold mt-0.5">{activeExam.title}</h2>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="px-4 py-2 rounded-xl bg-white/10 flex items-center gap-2 font-mono text-lg font-bold tabular-nums">
              <Clock className="w-5 h-5 text-amber-300" />
              {formatDuration(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={() => handleSubmitExam(false)}
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              {submitting ? 'Đang chấm...' : `Nộp bài (${answeredCount}/${activeExam.items.length})`}
            </button>
          </div>
        </div>

        {confirmUnanswered && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-amber-950 font-medium">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                Em vẫn còn {activeExam.items.length - answeredCount} câu chưa trả lời. Em có chắc chắn muốn nộp bài ngay không?
              </span>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmUnanswered(false)}
                className="px-3.5 py-2 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-[#172554] cursor-pointer"
              >
                Kiểm tra lại
              </button>
              <button
                type="button"
                onClick={() => handleSubmitExam(true)}
                className="px-3.5 py-2 rounded-lg bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
              >
                Xác nhận nộp bài
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Viewport */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[380px]">
            {activeQ && activeItem && (
              <div className="space-y-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Câu {activeQIndex + 1}/{activeExam.items.length} ·{' '}
                    {activeItem.section === 'A_MC' ? 'Phần A: Trắc nghiệm' : 'Phần B: Tự luận'}
                  </span>
                  <span className="font-bold text-[#2563EB] tabular-nums">{activeItem.points} điểm</span>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-1">
                    {activeQ.instructionVi} ({formatQuestionTypeLabel(activeQ.questionType)})
                  </div>
                  <div className="text-lg font-bold text-[#172554] whitespace-pre-line leading-relaxed">
                    {renderHighlightedText(activeQ.promptEn)}
                  </div>
                </div>

                {activeQ.questionType === 'mcq' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {activeQ.options.map((opt) => {
                      const selected = answers[activeQ.id] === opt.label;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [activeQ.id]: opt.label }))}
                          className={`p-4 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                            selected
                              ? 'border-[#2563EB] bg-blue-50 text-[#172554] font-semibold'
                              : 'border-slate-200 bg-[#F8FAFC] hover:border-[#2563EB]'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                              selected ? 'bg-[#2563EB] text-white' : 'bg-white border border-slate-200 text-[#172554]'
                            }`}
                          >
                            {opt.label}
                          </span>
                          <span className="text-sm">{renderHighlightedText(opt.text)}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="pt-2">
                    <textarea
                      rows={activeQ.questionType === 'open_writing' ? 4 : 2}
                      value={answers[activeQ.id] || ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [activeQ.id]: e.target.value }))}
                      placeholder="Nhập câu trả lời tự luận của em..."
                      className="w-full p-4 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-200">
              <button
                type="button"
                disabled={activeQIndex === 0}
                onClick={() => setActiveQIndex((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#172554] disabled:opacity-40 cursor-pointer"
              >
                ← Câu trước
              </button>
              <button
                type="button"
                disabled={activeQIndex === activeExam.items.length - 1}
                onClick={() => setActiveQIndex((i) => Math.min(activeExam.items.length - 1, i + 1))}
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Câu tiếp theo →
              </button>
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#172554]">Bảng điều hướng câu hỏi</h3>
            <div className="grid grid-cols-6 gap-2">
              {activeExam.items.map((item, idx) => {
                const isDone = (answers[item.questionId] || '').trim().length > 0;
                const isCurrent = idx === activeQIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveQIndex(idx)}
                    className={`h-9 rounded-lg text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-[#2563EB] text-white ring-2 ring-blue-200'
                        : isDone
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="text-xs text-slate-500 pt-2 border-t border-slate-200 space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-200 inline-block" /> Đã trả lời ({answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-200 inline-block" /> Chưa trả lời (
                {activeExam.items.length - answeredCount})
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== EXAM LIST VIEW ====================
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#172554]">Phòng Thi Thử Học Kỳ I (Mode 3)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Mô phỏng đề thi thật cấu trúc chuẩn 70% Trắc nghiệm (7.0đ) + 30% Tự luận (3.0đ), chấm điểm tự động.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <label className="font-semibold text-slate-600">Tùy chỉnh thời gian (phút):</label>
          <input
            type="number"
            min={10}
            max={90}
            value={customMinutes}
            onChange={(e) => setCustomMinutes(Number(e.target.value) || 45)}
            className="w-20 px-3 py-1.5 border border-slate-200 rounded-lg text-center font-bold tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {exams.map((exam) => {
          const mcCount = exam.items.filter((i) => i.section === 'A_MC').length;
          const wrCount = exam.items.filter((i) => i.section === 'B_WRITTEN').length;
          return (
            <div
              key={exam.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{exam.unitIds.map((u) => u.toUpperCase()).join(' · ')}</span>
                  <span className="font-bold text-[#2563EB] tabular-nums">
                    {exam.mcWeightPercent}/{exam.writtenWeightPercent} · {exam.totalPoints}đ
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#172554] leading-snug">{exam.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{exam.descriptionVi}</p>

                <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1 tabular-nums">
                  <div className="flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                    <span>
                      {mcCount} câu Trắc nghiệm + {wrCount} câu Tự luận
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Thời gian mặc định: {exam.durationMinutes} phút</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startExam(exam)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Thi chuẩn ({exam.durationMinutes}p)
                </button>
                <button
                  type="button"
                  onClick={() => startExam(exam, customMinutes)}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#172554] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {customMinutes}p
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
