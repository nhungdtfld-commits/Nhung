import React, { useEffect, useState } from 'react';
import { Check, Printer, Sparkles } from 'lucide-react';
import { AiGeneratedExamDraft } from '../../../server/ai';
import { api } from '../../lib/api';
import { formatUnitLabel, renderHighlightedText } from '../../lib/formatters';
import { Exam, ExamQuestion, ExamResult, Question, UnitId } from '../../types/domain';

export const ExamBuilderView: React.FC = () => {
  const [subTab, setSubTab] = useState<'builder' | 'ai_draft' | 'grading'>('builder');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<(ExamResult & { studentName: string; className: string })[]>([]);

  // Exam Builder State (Default 70% MC / 30% Written = 10 pts)
  const [title, setTitle] = useState('Đề kiểm tra cuối Học kỳ I – Tiếng Anh 7 (70/30)');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [totalPoints, setTotalPoints] = useState(10);
  const [mcPercent, setMcPercent] = useState(70);
  const [selectedUnits, setSelectedUnits] = useState<UnitId[]>(['unit4', 'unit5', 'unit6']);
  const [mcCount, setMcCount] = useState(14);
  const [wrCount, setWrCount] = useState(3);
  const [pickedMcIds, setPickedMcIds] = useState<string[]>([]);
  const [pickedWrIds, setPickedWrIds] = useState<string[]>([]);
  const [builderMsg, setBuilderMsg] = useState<string | null>(null);
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  // AI Draft Generator State
  const [aiDifficulty, setAiDifficulty] = useState<'balanced' | 'level1_basic' | 'level2_intermediate' | 'level3_advanced'>('balanced');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDraft, setAiDraft] = useState<AiGeneratedExamDraft | null>(null);

  // Grading State
  const [gradeEdits, setGradeEdits] = useState<Record<string, { score: string; comment: string }>>({});

  const loadAll = () => {
    Promise.all([api.getQuestions(), api.getExams(), api.getTeacherExamResults()])
      .then(([qRes, eRes, rRes]) => {
        setQuestions(qRes.questions);
        setExams(eRes.exams);
        setResults(rRes.results);
        if (pickedMcIds.length === 0) {
          const mcs = qRes.questions.filter((q) => q.questionType === 'mcq').slice(0, 14).map((q) => q.id);
          const wrs = qRes.questions.filter((q) => q.topicId === 'written').slice(0, 3).map((q) => q.id);
          setPickedMcIds(mcs);
          setPickedWrIds(wrs);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mcPool = questions.filter((q) => q.questionType === 'mcq' && selectedUnits.includes(q.unitId));
  const wrPool = questions.filter((q) => q.topicId === 'written' && selectedUnits.includes(q.unitId));

  const wrPercent = 100 - mcPercent;
  const mcPointsTarget = Number(((totalPoints * mcPercent) / 100).toFixed(2));
  const wrPointsTarget = Number((totalPoints - mcPointsTarget).toFixed(2));
  const perMcPoint = pickedMcIds.length > 0 ? Number((mcPointsTarget / pickedMcIds.length).toFixed(4)) : 0;
  const perWrPoint = pickedWrIds.length > 0 ? Number((wrPointsTarget / pickedWrIds.length).toFixed(4)) : 0;

  const autoSelectBalanced = () => {
    const mcs = mcPool.slice(0, mcCount).map((q) => q.id);
    const wrs = wrPool.slice(0, wrCount).map((q) => q.id);
    setPickedMcIds(mcs);
    setPickedWrIds(wrs);
    setBuilderMsg(`Đã chọn tự động ${mcs.length} câu Trắc nghiệm (${mcPointsTarget}đ) và ${wrs.length} câu Tự luận (${wrPointsTarget}đ).`);
  };

  const handleSaveExam = async () => {
    setBuilderMsg(null);
    if (pickedMcIds.length === 0 && pickedWrIds.length === 0) {
      setBuilderMsg('Vui lòng chọn ít nhất 1 câu hỏi cho đề thi.');
      return;
    }

    const items: ExamQuestion[] = [
      ...pickedMcIds.map((qId, idx) => ({
        id: `eq_mc_${idx + 1}`,
        examId: '',
        questionId: qId,
        section: 'A_MC' as const,
        orderIndex: idx + 1,
        points:
          idx === pickedMcIds.length - 1
            ? Number((mcPointsTarget - perMcPoint * (pickedMcIds.length - 1)).toFixed(2))
            : Number(perMcPoint.toFixed(2)),
      })),
      ...pickedWrIds.map((qId, idx) => ({
        id: `eq_wr_${idx + 1}`,
        examId: '',
        questionId: qId,
        section: 'B_WRITTEN' as const,
        orderIndex: pickedMcIds.length + idx + 1,
        points:
          idx === pickedWrIds.length - 1
            ? Number((wrPointsTarget - perWrPoint * (pickedWrIds.length - 1)).toFixed(2))
            : Number(perWrPoint.toFixed(2)),
      })),
    ];

    try {
      await api.saveExam({
        title,
        descriptionVi: `Cấu trúc ${mcPercent}% Trắc nghiệm (${mcPointsTarget}đ) + ${wrPercent}% Tự luận (${wrPointsTarget}đ).`,
        durationMinutes,
        totalPoints,
        mcWeightPercent: mcPercent,
        writtenWeightPercent: wrPercent,
        unitIds: selectedUnits,
        isPublished: true,
        items,
      });
      setBuilderMsg('Đã xuất bản đề thi mới! Học sinh có thể vào mục Thi thử học kỳ để làm ngay.');
      loadAll();
    } catch (err: unknown) {
      setBuilderMsg(err instanceof Error ? err.message : 'Lỗi lưu đề thi.');
    }
  };

  const handleGenerateAiDraft = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiDraft(null);
    try {
      const res = await api.generateAiExam({
        title,
        unitIds: selectedUnits,
        totalPoints,
        durationMinutes,
        mcCount: Math.min(14, mcCount),
        writtenCount: Math.min(6, wrCount),
        difficultyFocus: aiDifficulty,
      });
      setAiDraft(res.draft);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Không thể tạo bản nháp bằng Gemini AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApproveAiDraftIntoExam = async () => {
    if (!aiDraft) return;
    const savedMcIds: string[] = [];
    const savedWrIds: string[] = [];

    for (const q of aiDraft.questions) {
      const saved = await api.saveQuestion({
        unitId: q.unitId,
        topicId: q.topicId,
        difficulty: q.difficulty,
        questionType: q.questionType,
        instructionVi: q.instructionVi,
        promptEn: q.promptEn,
        options: (q.options || []).map((o) => ({
          id: '',
          questionId: '',
          label: o.label,
          text: o.text,
          isCorrect: o.label === q.correctAnswer,
          distractorReasonVi: o.reasonVi,
        })),
        correctAnswer: q.correctAnswer,
        acceptedAnswers: q.acceptedAnswers,
        explanationVi: q.explanationVi,
        knowledgeRuleVi: q.knowledgeRuleVi,
        approved: true,
        isAiGenerated: true,
      });
      if (q.questionType === 'mcq') savedMcIds.push(saved.question.id);
      else savedWrIds.push(saved.question.id);
    }

    setPickedMcIds(savedMcIds);
    setPickedWrIds(savedWrIds);
    setSubTab('builder');
    setBuilderMsg(`Đã duyệt ${aiDraft.questions.length} câu hỏi từ bản nháp AI vào trình dựng đề thi!`);
    loadAll();
  };

  const handleFinalizeWritten = async (resultId: string, wrId: string, defaultScore: number) => {
    const edit = gradeEdits[wrId];
    const score = edit ? Number(edit.score) : defaultScore;
    const comment = edit ? edit.comment : 'Đã duyệt điểm bởi giáo viên.';
    await api.gradeWrittenResponse({ resultId, writtenResponseId: wrId, finalScore: score, commentVi: comment });
    loadAll();
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl font-extrabold text-[#172554]">Trình dựng Đề thi 70/30 &amp; Chấm tự luận</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tự động cân bằng tổng điểm 10, tạo bản nháp bằng Gemini AI và duyệt điểm bài viết của học sinh.
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-xl shrink-0">
          {[
            { id: 'builder' as const, label: 'Dựng đề & In ấn' },
            { id: 'ai_draft' as const, label: 'Tạo nháp bằng AI' },
            { id: 'grading' as const, label: 'Chấm bài tự luận' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                subTab === t.id ? 'bg-white text-[#172554] shadow-sm' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'builder' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 no-print">
            {builderMsg && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-[#172554]">
                {builderMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tiêu đề đề thi</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Thời gian (phút)</label>
                <input
                  type="number"
                  min={15}
                  max={90}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Thang điểm</label>
                <input
                  type="number"
                  min={5}
                  max={100}
                  value={totalPoints}
                  onChange={(e) => setTotalPoints(Number(e.target.value) || 10)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tỷ lệ Trắc nghiệm / Tự luận: {mcPercent}% / {wrPercent}%
                </label>
                <input
                  type="range"
                  min={50}
                  max={90}
                  step={5}
                  value={mcPercent}
                  onChange={(e) => setMcPercent(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Số câu Trắc nghiệm</label>
                <input
                  type="number"
                  min={1}
                  max={mcPool.length || 30}
                  value={mcCount}
                  onChange={(e) => setMcCount(Number(e.target.value) || 14)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Số câu Tự luận</label>
                <input
                  type="number"
                  min={1}
                  max={wrPool.length || 12}
                  value={wrCount}
                  onChange={(e) => setWrCount(Number(e.target.value) || 3)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={autoSelectBalanced}
                className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#172554] cursor-pointer"
              >
                Chọn câu hỏi tự động
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-semibold text-slate-600">Phạm vi:</span>
                {(['unit4', 'unit5', 'unit6'] as UnitId[]).map((u) => (
                  <label key={u} className="flex items-center gap-1.5 font-semibold text-[#172554] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedUnits.includes(u)}
                      onChange={(e) =>
                        setSelectedUnits((prev) =>
                          e.target.checked ? [...prev, u] : prev.filter((item) => item !== u)
                        )
                      }
                    />
                    {u.toUpperCase()}
                  </label>
                ))}
              </div>

              <div className="text-xs font-bold text-[#2563EB] tabular-nums">
                Đã chọn: {pickedMcIds.length} MC ({mcPointsTarget}đ) + {pickedWrIds.length} Tự luận ({wrPointsTarget}đ) ={' '}
                {totalPoints}đ
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPrintPreview((v) => !v)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#172554] flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                {showPrintPreview ? 'Ẩn bản in' : 'Xem bản in đề thi'}
              </button>
              <button
                type="button"
                onClick={handleSaveExam}
                className="px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-xs font-semibold cursor-pointer"
              >
                Xuất bản đề thi ({exams.length} đề hiện có)
              </button>
            </div>
          </div>

          {showPrintPreview && (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-300 pb-4">
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500">TRƯỜNG THCS · ĐỀ KIỂM TRA TIẾNG ANH 7 (GLOBAL SUCCESS)</div>
                  <h3 className="text-xl font-extrabold text-[#172554] mt-1">{title}</h3>
                  <div className="text-xs text-slate-600 mt-1">
                    Thời gian: {durationMinutes} phút · Tổng điểm: {totalPoints} ({mcPercent}% Trắc nghiệm / {wrPercent}% Tự luận)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer no-print"
                >
                  <Printer className="w-4 h-4" /> In / Lưu PDF
                </button>
              </div>

              <div className="space-y-4">
                <h4 className="font-bold text-sm text-[#172554]">
                  PART A. MULTIPLE CHOICE ({mcPointsTarget} points · {pickedMcIds.length} questions)
                </h4>
                {pickedMcIds.map((id, i) => {
                  const q = questions.find((item) => item.id === id);
                  if (!q) return null;
                  return (
                    <div key={id} className="text-sm space-y-1">
                      <div className="font-semibold text-[#172554]">
                        {i + 1}. {renderHighlightedText(q.promptEn)}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-700 pl-4">
                        {q.options.map((o) => (
                          <div key={o.id}>
                            {o.label}. {renderHighlightedText(o.text)}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-200">
                <h4 className="font-bold text-sm text-[#172554]">
                  PART B. WRITTEN EXERCISES ({wrPointsTarget} points · {pickedWrIds.length} questions)
                </h4>
                {pickedWrIds.map((id, i) => {
                  const q = questions.find((item) => item.id === id);
                  if (!q) return null;
                  return (
                    <div key={id} className="text-sm space-y-1">
                      <div className="text-xs text-slate-500">{q.instructionVi}</div>
                      <div className="font-semibold text-[#172554] whitespace-pre-line">
                        {pickedMcIds.length + i + 1}. {q.promptEn}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'ai_draft' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#172554]">Trợ lý Soạn Đề Thi Gemini AI</h3>
              <p className="text-xs text-slate-500">
                Tạo bản nháp đề thi, đáp án, biểu điểm và giải thích chi tiết. Giáo viên kiểm duyệt trước khi xuất bản.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={aiDifficulty}
                onChange={(e) => setAiDifficulty(e.target.value as typeof aiDifficulty)}
                className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl"
              >
                <option value="balanced">Phân hóa chuẩn (Cơ bản + TB + Nâng cao)</option>
                <option value="level1_basic">Ưu tiên Level 1 · Cơ bản</option>
                <option value="level2_intermediate">Ưu tiên Level 2 · Trung bình</option>
                <option value="level3_advanced">Ưu tiên Level 3 · Nâng cao</option>
              </select>
              <button
                type="button"
                disabled={aiLoading}
                onClick={handleGenerateAiDraft}
                className="px-4 py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {aiLoading ? 'Đang soạn đề...' : 'Tạo bản nháp bằng AI'}
              </button>
            </div>
          </div>

          {aiError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {aiError}
            </div>
          )}

          {aiDraft && (
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-[#172554]">Hướng dẫn làm bài: {aiDraft.instructionsVi}</div>
                <div className="text-slate-600">Biểu điểm: {aiDraft.markingSchemeVi}</div>
              </div>

              {aiDraft.questions.map((q, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-1.5 text-sm">
                  <div className="text-xs text-slate-500">
                    Câu {idx + 1} · {formatUnitLabel(q.unitId)} · {q.questionType}
                  </div>
                  <div className="font-bold text-[#172554]">{renderHighlightedText(q.promptEn)}</div>
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-2 gap-1 text-xs text-slate-700">
                      {q.options.map((o) => (
                        <div key={o.label}>{o.label}. {renderHighlightedText(o.text)}</div>
                      ))}
                    </div>
                  )}
                  <div className="text-xs text-[#16A34A] font-bold">Đáp án: {q.correctAnswer}</div>
                  <div className="text-xs text-slate-600">{q.explanationVi}</div>
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleApproveAiDraftIntoExam}
                  className="px-5 py-2.5 rounded-xl bg-[#16A34A] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Duyệt toàn bộ câu hỏi &amp; Đưa vào Trình dựng đề
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'grading' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#172554]">Bài nộp cần giáo viên kiểm tra &amp; chấm tự luận</h3>
          {results.filter((r) => r.writtenResponses.length > 0).length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Chưa có bài thi có câu trả lời tự luận mới nộp từ học sinh. (Học sinh làm bài thi thử sẽ hiển thị tại đây để giáo viên duyệt điểm.)
            </div>
          ) : (
            <div className="space-y-4">
              {results
                .filter((r) => r.writtenResponses.length > 0)
                .map((res) => (
                  <div key={res.id} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-[#172554]">
                          {res.studentName} ({res.className}) — {res.examTitle}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums">
                          Phần A: {res.mcScore}/{res.mcMaxScore} · Phần B: {res.writtenScore}/{res.writtenMaxScore} · Tổng:{' '}
                          <span className="font-bold text-[#2563EB]">{res.totalScore}/{res.totalMaxScore}</span>
                        </div>
                      </div>
                    </div>

                    {res.writtenResponses.map((wr) => {
                      const q = questions.find((qq) => qq.id === wr.questionId);
                      const edit = gradeEdits[wr.id] || {
                        score: String(wr.teacherFinalScore ?? wr.aiSuggestedScore ?? wr.autoScore),
                        comment: wr.teacherCommentVi || '',
                      };
                      return (
                        <div key={wr.id} className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2 text-xs">
                          <div className="font-semibold text-[#172554]">{q?.promptEn || wr.questionId}</div>
                          <div>
                            Bài làm HS: <span className="font-bold text-[#2563EB]">{wr.studentAnswer || '(Bỏ trống)'}</span>
                          </div>
                          {wr.aiFeedbackVi && (
                            <div className="text-[#8B5CF6]">AI gợi ý ({wr.aiSuggestedScore ?? wr.autoScore}/{wr.maxPoints}đ): {wr.aiFeedbackVi}</div>
                          )}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="number"
                              step="0.25"
                              min={0}
                              max={wr.maxPoints}
                              value={edit.score}
                              onChange={(e) =>
                                setGradeEdits((prev) => ({
                                  ...prev,
                                  [wr.id]: { ...edit, score: e.target.value },
                                }))
                              }
                              className="w-20 px-2 py-1 border border-slate-200 rounded-lg tabular-nums"
                            />
                            <input
                              type="text"
                              value={edit.comment}
                              onChange={(e) =>
                                setGradeEdits((prev) => ({
                                  ...prev,
                                  [wr.id]: { ...edit, comment: e.target.value },
                                }))
                              }
                              placeholder="Nhận xét của giáo viên..."
                              className="flex-1 px-2.5 py-1 border border-slate-200 rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => handleFinalizeWritten(res.id, wr.id, wr.autoScore)}
                              className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white font-semibold cursor-pointer"
                            >
                              Chốt điểm
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
