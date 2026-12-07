import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { api } from '../../lib/api';
import {
  formatQuestionTypeLabel,
  formatTopicLabel,
  formatUnitLabel,
  renderHighlightedText,
} from '../../lib/formatters';
import { MistakeEntry, Question } from '../../types/domain';

interface MistakeNotebookViewProps {
  mistakes: MistakeEntry[];
  onRefreshDashboard: () => void;
}

export const MistakeNotebookView: React.FC<MistakeNotebookViewProps> = ({
  mistakes,
  onRefreshDashboard,
}) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [showResolved, setShowResolved] = useState<boolean>(false);

  // Interactive Review Mode
  const [reviewMode, setReviewMode] = useState<boolean>(false);
  const [reviewIdx, setReviewIdx] = useState<number>(0);
  const [retryAnswer, setRetryAnswer] = useState<string>('');
  const [retryResult, setRetryResult] = useState<{ ok: boolean; xp: number } | null>(null);

  useEffect(() => {
    api.getQuestions().then((res) => setQuestions(res.questions)).catch(() => {});
  }, []);

  const enriched = useMemo(() => {
    return mistakes
      .map((m) => ({
        entry: m,
        question: questions.find((q) => q.id === m.questionId),
      }))
      .filter((item) => item.question !== undefined)
      .filter((item) => (showResolved ? true : !item.entry.resolved))
      .filter((item) => (unitFilter === 'all' ? true : item.entry.unitId === unitFilter))
      .filter((item) => (topicFilter === 'all' ? true : item.entry.topicId === topicFilter));
  }, [mistakes, questions, showResolved, unitFilter, topicFilter]);

  const unresolvedCount = mistakes.filter((m) => !m.resolved).length;

  const startReviewAll = () => {
    if (enriched.length === 0) return;
    setReviewMode(true);
    setReviewIdx(0);
    setRetryAnswer('');
    setRetryResult(null);
  };

  const handleCheckRetry = async (q: Question) => {
    if (!retryAnswer.trim()) return;
    try {
      const res = await api.recordAttempt({
        questionId: q.id,
        submittedAnswer: retryAnswer,
        mode: 'instant',
        timeSpentSeconds: 20,
      });
      setRetryResult({ ok: res.isCorrect, xp: res.xpEarned });
      onRefreshDashboard();
    } catch {
      const ok = retryAnswer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
      setRetryResult({ ok, xp: ok ? 15 : 5 });
    }
  };

  if (reviewMode && enriched[reviewIdx]?.question) {
    const currentItem = enriched[reviewIdx];
    const q = currentItem.question!;
    return (
      <div className="space-y-6">
        <div className="bg-[#172554] text-white rounded-2xl p-6 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-blue-300">ÔN TẬP SỔ TAY LỖI SAI</div>
            <h2 className="text-xl font-extrabold mt-0.5">
              Câu {reviewIdx + 1}/{enriched.length} · {formatUnitLabel(q.unitId)}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setReviewMode(false)}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            Thoát chế độ ôn
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="text-xs text-slate-500">
            Trước đây em từng trả lời: <span className="font-bold text-red-600">{currentItem.entry.lastStudentAnswer || '(Bỏ trống)'}</span>
            {' · '}Số lần sai: {currentItem.entry.attemptsCount}
          </div>

          <div className="text-lg font-bold text-[#172554] whitespace-pre-line">
            {renderHighlightedText(q.promptEn)}
          </div>

          {q.questionType === 'mcq' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={retryResult !== null}
                  onClick={() => setRetryAnswer(opt.label)}
                  className={`p-3.5 rounded-xl border text-left text-sm flex items-center gap-3 cursor-pointer ${
                    retryAnswer === opt.label
                      ? 'border-[#2563EB] bg-blue-50 font-semibold'
                      : 'border-slate-200 bg-[#F8FAFC]'
                  }`}
                >
                  <span className="font-bold text-xs">{opt.label}.</span>
                  <span>{renderHighlightedText(opt.text)}</span>
                </button>
              ))}
            </div>
          ) : (
            <input
              type="text"
              disabled={retryResult !== null}
              value={retryAnswer}
              onChange={(e) => setRetryAnswer(e.target.value)}
              placeholder="Nhập lại đáp án đúng..."
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl"
            />
          )}

          {!retryResult ? (
            <button
              type="button"
              disabled={!retryAnswer.trim()}
              onClick={() => handleCheckRetry(q)}
              className="px-6 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              Kiểm tra lại
            </button>
          ) : (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  retryResult.ok ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
                }`}
              >
                {retryResult.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                )}
                <div className="text-sm">
                  <div className="font-bold text-[#172554]">
                    {retryResult.ok
                      ? `Tuyệt vời! Em đã sửa đúng lỗi này (+${retryResult.xp} XP)`
                      : `Vẫn chưa đúng. Đáp án chuẩn: ${q.correctAnswer}`}
                  </div>
                  <p className="text-slate-700 mt-1">{q.explanationVi}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (reviewIdx + 1 < enriched.length) {
                    setReviewIdx((i) => i + 1);
                    setRetryAnswer('');
                    setRetryResult(null);
                  } else {
                    setReviewMode(false);
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-[#16A34A] text-white text-sm font-semibold cursor-pointer"
              >
                {reviewIdx + 1 < enriched.length ? 'Câu lỗi sai tiếp theo →' : 'Hoàn thành lượt ôn tập'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#172554]">Sổ tay Lỗi sai (Mistake Notebook)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tự động lưu lại các câu làm sai để em ôn kỹ quy tắc và theo dõi tiến bộ qua từng lần làm lại.
          </p>
        </div>

        <button
          type="button"
          disabled={enriched.length === 0}
          onClick={startReviewAll}
          className="px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          ÔN TẬP LỖI SAI CỦA TÔI ({unresolvedCount})
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-4">
        <select
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
        >
          <option value="all">Tất cả Unit</option>
          <option value="unit4">Unit 4: Music &amp; Arts</option>
          <option value="unit5">Unit 5: Food &amp; Drink</option>
          <option value="unit6">Unit 6: A Visit to a School</option>
        </select>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
        >
          <option value="all">Tất cả chuyên đề</option>
          <option value="pronunciation">Phát âm</option>
          <option value="word_stress">Trọng âm</option>
          <option value="vocabulary">Từ vựng</option>
          <option value="grammar">Ngữ pháp</option>
          <option value="written">Tự luận</option>
        </select>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={showResolved}
            onChange={(e) => setShowResolved(e.target.checked)}
            className="rounded border-slate-300"
          />
          Hiển thị cả câu đã khắc phục
        </label>
      </div>

      {enriched.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <BookMarked className="w-8 h-8 text-[#16A34A] mx-auto" />
          <div className="font-bold text-[#172554]">Không có lỗi sai nào cần khắc phục trong bộ lọc này!</div>
          <p className="text-xs text-slate-500">Hãy tiếp tục luyện tập hoặc thử sức đề thi thử để kiểm tra kiến thức mới.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {enriched.map(({ entry, question }, idx) => {
            const q = question!;
            return (
              <div key={entry.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div>
                    {formatUnitLabel(entry.unitId)} · {formatTopicLabel(entry.topicId)} ·{' '}
                    {formatQuestionTypeLabel(q.questionType)} · Sai {entry.attemptsCount} lần ·{' '}
                    {entry.lastAttemptAt.slice(0, 10)}
                  </div>
                  <span className={`font-bold ${entry.resolved ? 'text-[#16A34A]' : 'text-amber-600'}`}>
                    {entry.resolved ? 'Đã khắc phục' : 'Cần ôn lại'}
                  </span>
                </div>

                <div className="text-base font-bold text-[#172554] whitespace-pre-line">
                  {renderHighlightedText(q.promptEn)}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900">
                    Câu trả lời gần nhất của em:{' '}
                    <span className="font-bold">{entry.lastStudentAnswer || '(Bỏ trống)'}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                    Đáp án đúng: <span className="font-bold">{q.correctAnswer}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-700 bg-[#F8FAFC] p-3.5 rounded-xl space-y-1">
                  <div>
                    <span className="font-bold text-[#172554]">Giải thích: </span>
                    {q.explanationVi}
                  </div>
                  <div className="text-slate-500">Kiến thức liên quan: {q.knowledgeRuleVi}</div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setReviewMode(true);
                      setReviewIdx(idx);
                      setRetryAnswer('');
                      setRetryResult(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                  >
                    Làm lại câu này
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
