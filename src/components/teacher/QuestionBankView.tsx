import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Plus, Search, Trash2, Upload } from 'lucide-react';
import { TOPICS } from '../../data/curriculum';
import { api } from '../../lib/api';
import { parseQuestionBankSpreadsheet } from '../../lib/exportUtils';
import {
  formatDifficultyLabel,
  formatQuestionTypeLabel,
  formatTopicLabel,
  formatUnitLabel,
  renderHighlightedText,
} from '../../lib/formatters';
import { Question, QuestionDifficulty, QuestionType, TopicId, UnitId } from '../../types/domain';

export const QuestionBankView: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [unitFilter, setUnitFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [diffFilter, setDiffFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [previewQ, setPreviewQ] = useState<Question | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Add/Edit form state
  const [showEditor, setShowEditor] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [unitId, setUnitId] = useState<UnitId>('unit4');
  const [topicId, setTopicId] = useState<TopicId>('grammar');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('level2_intermediate');
  const [questionType, setQuestionType] = useState<QuestionType>('mcq');
  const [instructionVi, setInstructionVi] = useState('Chọn đáp án đúng nhất.');
  const [promptEn, setPromptEn] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [explanationVi, setExplanationVi] = useState('');
  const [knowledgeRuleVi, setKnowledgeRuleVi] = useState('');

  const loadQuestions = () => {
    api
      .getQuestions({
        unitId: unitFilter,
        topicId: topicFilter,
        difficulty: diffFilter,
        search,
        includeUnapproved: true,
      })
      .then((res) => setQuestions(res.questions))
      .catch(() => {});
  };

  useEffect(() => {
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitFilter, topicFilter, diffFilter, search]);

  const resetForm = () => {
    setEditId(undefined);
    setUnitId('unit4');
    setTopicId('grammar');
    setDifficulty('level2_intermediate');
    setQuestionType('mcq');
    setInstructionVi('Chọn đáp án đúng nhất.');
    setPromptEn('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectAnswer('A');
    setExplanationVi('');
    setKnowledgeRuleVi('');
  };

  const handleEdit = (q: Question) => {
    setEditId(q.id);
    setUnitId(q.unitId);
    setTopicId(q.topicId);
    setDifficulty(q.difficulty);
    setQuestionType(q.questionType);
    setInstructionVi(q.instructionVi);
    setPromptEn(q.promptEn);
    setOptA(q.options.find((o) => o.label === 'A')?.text || '');
    setOptB(q.options.find((o) => o.label === 'B')?.text || '');
    setOptC(q.options.find((o) => o.label === 'C')?.text || '');
    setOptD(q.options.find((o) => o.label === 'D')?.text || '');
    setCorrectAnswer(q.correctAnswer);
    setExplanationVi(q.explanationVi);
    setKnowledgeRuleVi(q.knowledgeRuleVi);
    setShowEditor(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const options =
      questionType === 'mcq'
        ? (['A', 'B', 'C', 'D'] as const).map((lbl, i) => ({
            id: `${editId || 'new'}_${lbl}`,
            questionId: editId || '',
            label: lbl,
            text: [optA, optB, optC, optD][i],
            isCorrect: correctAnswer.toUpperCase() === lbl,
            distractorReasonVi: '',
          }))
        : [];

    try {
      await api.saveQuestion({
        id: editId,
        unitId,
        topicId,
        difficulty,
        questionType,
        instructionVi,
        promptEn,
        options,
        correctAnswer: questionType === 'mcq' ? correctAnswer.toUpperCase() : correctAnswer,
        acceptedAnswers: [correctAnswer.toLowerCase()],
        explanationVi,
        knowledgeRuleVi,
        approved: true,
      });
      setStatusMsg('Đã lưu câu hỏi vào ngân hàng.');
      setShowEditor(false);
      resetForm();
      loadQuestions();
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : 'Lỗi lưu câu hỏi.');
    }
  };

  const handleApprove = async (q: Question) => {
    await api.saveQuestion({ ...q, approved: true });
    setStatusMsg(`Đã duyệt câu hỏi "${q.promptEn.slice(0, 40)}..." vào ngân hàng chính thức.`);
    loadQuestions();
  };

  const handleDelete = async (id: string) => {
    await api.deleteQuestion(id);
    setStatusMsg('Đã xóa câu hỏi.');
    loadQuestions();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseQuestionBankSpreadsheet(file);
      if (parsed.length === 0) {
        setStatusMsg('Không đọc được câu hỏi hợp lệ từ file. Cần có cột promptEn và correctAnswer.');
        return;
      }
      const res = await api.importQuestions(parsed);
      setStatusMsg(`Đã nhập thành công ${res.importedCount} câu hỏi từ ${file.name}.`);
      loadQuestions();
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : 'Lỗi đọc file Excel/CSV.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#172554]">Quản lý Ngân hàng Câu hỏi ({questions.length} câu)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Kiểm tra đáp án A/B/C/D, nhập Excel/CSV và duyệt câu hỏi AI trước khi đưa vào đề thi chính thức.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#172554] flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4 text-[#16A34A]" />
              Nhập Excel / CSV
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImportFile} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowEditor((v) => !v);
              }}
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Thêm câu hỏi mới
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-[#172554]">
            {statusMsg}
          </div>
        )}

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm nội dung câu hỏi..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>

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
            {TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nameVi}
              </option>
            ))}
          </select>

          <select
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
          >
            <option value="all">Tất cả mức độ</option>
            <option value="level1_basic">Level 1 · Cơ bản</option>
            <option value="level2_intermediate">Level 2 · Trung bình</option>
            <option value="level3_advanced">Level 3 · Nâng cao</option>
          </select>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showEditor && (
        <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#172554]">
            {editId ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select value={unitId} onChange={(e) => setUnitId(e.target.value as UnitId)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl">
              <option value="unit4">Unit 4</option>
              <option value="unit5">Unit 5</option>
              <option value="unit6">Unit 6</option>
            </select>
            <select value={topicId} onChange={(e) => setTopicId(e.target.value as TopicId)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl">
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>{t.nameVi}</option>
              ))}
            </select>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl">
              <option value="level1_basic">Level 1 · Cơ bản</option>
              <option value="level2_intermediate">Level 2 · Trung bình</option>
              <option value="level3_advanced">Level 3 · Nâng cao</option>
            </select>
            <select value={questionType} onChange={(e) => setQuestionType(e.target.value as QuestionType)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl">
              <option value="mcq">Trắc nghiệm (4 đáp án)</option>
              <option value="verb_form">Chia động từ</option>
              <option value="word_form">Từ loại</option>
              <option value="error_correction">Sửa lỗi sai</option>
              <option value="sentence_rewriting">Viết lại câu</option>
              <option value="sentence_completion">Hoàn thành câu</option>
            </select>
          </div>

          <input
            type="text"
            required
            value={instructionVi}
            onChange={(e) => setInstructionVi(e.target.value)}
            placeholder="Yêu cầu đề bài (tiếng Việt)"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />

          <textarea
            rows={2}
            required
            value={promptEn}
            onChange={(e) => setPromptEn(e.target.value)}
            placeholder="Nội dung câu hỏi tiếng Anh (dùng [[...]] để gạch chân âm tiết/từ)"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />

          {questionType === 'mcq' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Đáp án A" className="px-3 py-2 text-sm border border-slate-200 rounded-xl" />
              <input type="text" required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Đáp án B" className="px-3 py-2 text-sm border border-slate-200 rounded-xl" />
              <input type="text" required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Đáp án C" className="px-3 py-2 text-sm border border-slate-200 rounded-xl" />
              <input type="text" required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Đáp án D" className="px-3 py-2 text-sm border border-slate-200 rounded-xl" />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {questionType === 'mcq' ? (
              <select value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-xl">
                <option value="A">Đáp án đúng: A</option>
                <option value="B">Đáp án đúng: B</option>
                <option value="C">Đáp án đúng: C</option>
                <option value="D">Đáp án đúng: D</option>
              </select>
            ) : (
              <input type="text" required value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} placeholder="Đáp án chuẩn" className="px-3 py-2 text-sm border border-slate-200 rounded-xl" />
            )}
            <input type="text" value={knowledgeRuleVi} onChange={(e) => setKnowledgeRuleVi(e.target.value)} placeholder="Quy tắc kiến thức liên quan" className="px-3 py-2 text-sm border border-slate-200 rounded-xl" />
          </div>

          <textarea
            rows={2}
            required
            value={explanationVi}
            onChange={(e) => setExplanationVi(e.target.value)}
            placeholder="Giải thích chi tiết bằng tiếng Việt"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowEditor(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">
              Hủy
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#16A34A] text-white text-xs font-semibold cursor-pointer">
              Lưu câu hỏi
            </button>
          </div>
        </form>
      )}

      {/* Preview Modal */}
      {previewQ && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-[#2563EB]">
            <span>XEM TRƯỚC CÂU HỎI ({previewQ.id})</span>
            <button type="button" onClick={() => setPreviewQ(null)} className="text-slate-600 cursor-pointer">
              Đóng
            </button>
          </div>
          <div className="text-base font-bold text-[#172554]">{renderHighlightedText(previewQ.promptEn)}</div>
          {previewQ.options.length > 0 && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              {previewQ.options.map((o) => (
                <div key={o.id} className={o.isCorrect ? 'font-bold text-[#16A34A]' : 'text-slate-600'}>
                  {o.label}. {renderHighlightedText(o.text)}
                </div>
              ))}
            </div>
          )}
          <div className="text-xs text-slate-700">Đáp án: {previewQ.correctAnswer} · {previewQ.explanationVi}</div>
        </div>
      )}

      {/* Question List */}
      <div className="space-y-3">
        {questions.map((q) => (
          <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="text-xs text-slate-500">
                {formatUnitLabel(q.unitId)} · {formatTopicLabel(q.topicId)} · {formatDifficultyLabel(q.difficulty)} ·{' '}
                {formatQuestionTypeLabel(q.questionType)}
                {!q.approved && <span className="ml-2 font-bold text-amber-600">· Chờ giáo viên duyệt</span>}
              </div>
              <div className="text-sm font-bold text-[#172554] truncate">{q.promptEn}</div>
              <div className="text-xs text-slate-600">
                Đáp án: <span className="font-bold text-[#16A34A]">{q.correctAnswer}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!q.approved && (
                <button
                  type="button"
                  onClick={() => handleApprove(q)}
                  className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Duyệt
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewQ(q)}
                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
                title="Xem trước"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleEdit(q)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#172554] cursor-pointer"
              >
                Sửa
              </button>
              <button
                type="button"
                onClick={() => handleDelete(q.id)}
                className="p-2 rounded-lg border border-slate-200 hover:bg-red-50 text-red-600 cursor-pointer"
                title="Xóa"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
