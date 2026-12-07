import React, { useEffect, useState } from 'react';
import { Download, FileText, Plus, Printer, Send } from 'lucide-react';
import { api } from '../../lib/api';
import { exportRowsToCsv, exportRowsToExcel } from '../../lib/exportUtils';
import { formatTopicLabel, formatUnitLabel } from '../../lib/formatters';
import { Assignment, Question, TeacherMaterial, TeacherOverviewPayload, UnitId } from '../../types/domain';

export const MaterialsAndReportsView: React.FC<{ mode: 'materials' | 'reports' }> = ({ mode }) => {
  const [materials, setMaterials] = useState<TeacherMaterial[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [overview, setOverview] = useState<TeacherOverviewPayload | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Material form
  const [matUnit, setMatUnit] = useState<UnitId>('unit4');
  const [matTitle, setMatTitle] = useState('');
  const [matContent, setMatContent] = useState('');
  const [matFileName, setMatFileName] = useState('');

  // Assignment form
  const [assignTitle, setAssignTitle] = useState('');
  const [assignClass, setAssignClass] = useState('class_7a1');
  const [assignUnit, setAssignUnit] = useState<UnitId>('unit5');
  const [assignDueDate, setAssignDueDate] = useState('2026-12-18');

  const loadData = () => {
    Promise.all([
      api.getMaterials(),
      api.getAssignments(),
      api.getTeacherOverview(),
      api.getQuestions(),
    ])
      .then(([mRes, aRes, oRes, qRes]) => {
        setMaterials(mRes.materials);
        setAssignments(aRes.assignments);
        setOverview(oRes);
        setQuestions(qRes.questions);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadTextFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMatFileName(file.name);
    if (!matTitle) setMatTitle(file.name.replace(/\.[^/.]+$/, ''));
    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const txt = await file.text();
      setMatContent(txt);
    }
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.addMaterial({
        unitId: matUnit,
        title: matTitle,
        summaryVi: matTitle,
        contentText: matContent,
        fileName: matFileName || undefined,
      });
      setMatTitle('');
      setMatContent('');
      setMatFileName('');
      setStatusMsg('Đã tải lên tài liệu ôn tập. Gia sư AI và trang Ôn tập Unit sẽ sử dụng tài liệu này.');
      loadData();
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : 'Lỗi tải tài liệu.');
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const qIds = questions
      .filter((q) => q.unitId === assignUnit)
      .slice(0, 5)
      .map((q) => q.id);
    if (qIds.length === 0) return;

    await api.createAssignment({
      title: assignTitle,
      classId: assignClass,
      unitId: assignUnit,
      topicId: 'all',
      dueDate: assignDueDate,
      questionIds: qIds,
    });
    setAssignTitle('');
    setStatusMsg('Đã giao bài tập cho lớp.');
    loadData();
  };

  const handleExportClassReport = (fmt: 'xlsx' | 'csv') => {
    if (!overview) return;
    const rows = overview.students.map((st) => ({
      'Mã HS': st.profile.studentCode,
      'Họ và tên': st.user.name,
      Lớp: st.profile.className,
      'Unit 4': st.unit4Score,
      'Unit 5': st.unit5Score,
      'Unit 6': st.unit6Score,
      'Điểm TB': st.overallScore,
      'Hoàn thành (%)': st.completionRate,
      'Số đề đã thi': st.completedExams,
    }));
    if (fmt === 'xlsx') exportRowsToExcel(rows, 'Bao_cao_lop', 'Bao_cao_tong_hop_lop_7.xlsx');
    else exportRowsToCsv(rows, 'Bao_cao_tong_hop_lop_7.csv');
  };

  const handleExportUnitReport = (fmt: 'xlsx' | 'csv') => {
    if (!overview) return;
    const rows = overview.unitAnalytics.map((u) => ({
      Unit: u.name,
      'Độ chính xác trung bình (%)': u.avgAccuracy,
    }));
    if (fmt === 'xlsx') exportRowsToExcel(rows, 'Bao_cao_Unit', 'Bao_cao_theo_Unit.xlsx');
    else exportRowsToCsv(rows, 'Bao_cao_theo_Unit.csv');
  };

  const handleExportCommonMistakes = (fmt: 'xlsx' | 'csv') => {
    if (!overview) return;
    const rows = overview.commonMistakes.map((m) => ({
      Unit: formatUnitLabel(m.unitId),
      'Chuyên đề': formatTopicLabel(m.topicId),
      'Câu hỏi': m.promptEn,
      'Số lượt sai': m.wrongCount,
      'Kiến thức cần lưu ý': m.knowledgeRuleVi,
    }));
    if (fmt === 'xlsx') exportRowsToExcel(rows, 'Loi_sai_pho_bien', 'Thong_ke_loi_sai_pho_bien.xlsx');
    else exportRowsToCsv(rows, 'Thong_ke_loi_sai_pho_bien.csv');
  };

  const handleExportExamResults = async (fmt: 'xlsx' | 'csv') => {
    const res = await api.getTeacherExamResults();
    const rows = res.results.map((r) => ({
      'Học sinh': r.studentName,
      Lớp: r.className,
      'Đề thi': r.examTitle,
      'Điểm Trắc nghiệm': r.mcScore,
      'Điểm Tự luận': r.writtenScore,
      'Tổng điểm': r.totalScore,
      'Ngày nộp': r.submittedAt.slice(0, 10),
    }));
    if (fmt === 'xlsx') exportRowsToExcel(rows, 'Ket_qua_thi', 'Ket_qua_thi_thu_HK1.xlsx');
    else exportRowsToCsv(rows, 'Ket_qua_thi_thu_HK1.csv');
  };

  if (mode === 'materials') {
    return (
      <div className="space-y-6">
        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-[#172554]">
            {statusMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Material */}
          <form onSubmit={handleAddMaterial} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#172554]">Tải lên Tài liệu / Đề cương SGK</h3>
            <p className="text-xs text-slate-500">
              Nội dung giáo viên cung cấp sẽ hiển thị cho học sinh theo Unit và làm ngữ cảnh chuẩn cho Gia sư AI.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <select value={matUnit} onChange={(e) => setMatUnit(e.target.value as UnitId)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl">
                <option value="unit4">Unit 4: Music &amp; Arts</option>
                <option value="unit5">Unit 5: Food &amp; Drink</option>
                <option value="unit6">Unit 6: A Visit to a School</option>
              </select>
              <label className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl text-center cursor-pointer hover:bg-slate-50">
                Đính kèm file (.txt/.pdf)
                <input type="file" onChange={handleUploadTextFile} className="hidden" />
              </label>
            </div>
            <input
              type="text"
              required
              value={matTitle}
              onChange={(e) => setMatTitle(e.target.value)}
              placeholder="Tên tài liệu (ví dụ: Đề cương Unit 5)"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <textarea
              rows={4}
              required
              value={matContent}
              onChange={(e) => setMatContent(e.target.value)}
              placeholder="Nội dung kiến thức chuẩn của giáo viên..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Plus className="w-4 h-4" /> Lưu tài liệu
            </button>
          </form>

          {/* Create Assignment */}
          <form onSubmit={handleCreateAssignment} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#172554]">Giao bài tập ôn tập cho lớp</h3>
            <input
              type="text"
              required
              value={assignTitle}
              onChange={(e) => setAssignTitle(e.target.value)}
              placeholder="Tiêu đề bài tập (ví dụ: Ôn tập Giới từ Unit 6)"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <div className="grid grid-cols-3 gap-3">
              <select value={assignClass} onChange={(e) => setAssignClass(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl">
                {(overview?.classes || []).map((c) => (
                  <option key={c.id} value={c.id}>Lớp {c.name}</option>
                ))}
              </select>
              <select value={assignUnit} onChange={(e) => setAssignUnit(e.target.value as UnitId)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl">
                <option value="unit4">Unit 4</option>
                <option value="unit5">Unit 5</option>
                <option value="unit6">Unit 6</option>
              </select>
              <input type="date" value={assignDueDate} onChange={(e) => setAssignDueDate(e.target.value)} className="px-3 py-2 text-xs border border-slate-200 rounded-xl" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#16A34A] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Send className="w-4 h-4" /> Giao bài tập (5 câu trọng tâm)
            </button>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <div className="text-xs font-bold text-[#172554]">Bài tập đã giao ({assignments.length})</div>
              {assignments.map((a) => (
                <div key={a.id} className="text-xs text-slate-600 flex justify-between">
                  <span className="font-semibold text-[#172554]">{a.title}</span>
                  <span>Hạn: {a.dueDate}</span>
                </div>
              ))}
            </div>
          </form>
        </div>

        {/* Material List */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-bold text-[#172554]">Danh sách tài liệu đã đăng ({materials.length})</h3>
          {materials.map((m) => (
            <div key={m.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-start gap-3">
              <FileText className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-[#172554]">
                  [{m.unitId.toUpperCase()}] {m.title}
                </div>
                <div className="text-xs text-slate-600 mt-1">{m.contentText}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // REPORTS & EXPORTS VIEW
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl font-extrabold text-[#172554]">Báo cáo &amp; Xuất dữ liệu</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hỗ trợ xuất định dạng Excel (.xlsx), CSV chuẩn UTF-8 và bản in PDF báo cáo tổng hợp.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2.5 rounded-xl bg-[#172554] text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Printer className="w-4 h-4" /> Xuất / In Báo cáo PDF
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 no-print">
        {[
          {
            title: 'Báo cáo tổng hợp theo Lớp (7A1 & 7A2)',
            desc: 'Bảng điểm chi tiết từng học sinh theo Unit 4, 5, 6, điểm TB và tỷ lệ hoàn thành.',
            onExcel: () => handleExportClassReport('xlsx'),
            onCsv: () => handleExportClassReport('csv'),
          },
          {
            title: 'Báo cáo Kết quả Thi thử Học kỳ I',
            desc: 'Danh sách điểm Phần A (Trắc nghiệm 70%), Phần B (Tự luận 30%) và tổng điểm 10.',
            onExcel: () => void handleExportExamResults('xlsx'),
            onCsv: () => void handleExportExamResults('csv'),
          },
          {
            title: 'Báo cáo Phân tích theo Unit 4, 5, 6',
            desc: 'Tỷ lệ trả lời đúng trung bình của học sinh theo từng Unit trong sách Global Success.',
            onExcel: () => handleExportUnitReport('xlsx'),
            onCsv: () => handleExportUnitReport('csv'),
          },
          {
            title: 'Thống kê Lỗi sai phổ biến',
            desc: 'Các câu hỏi học sinh hay sai nhất kèm quy tắc kiến thức cần giảng lại trên lớp.',
            onExcel: () => handleExportCommonMistakes('xlsx'),
            onCsv: () => handleExportCommonMistakes('csv'),
          },
        ].map((card) => (
          <div key={card.title} className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#172554]">{card.title}</h3>
              <p className="text-xs text-slate-600 mt-1">{card.desc}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={card.onExcel}
                className="px-4 py-2 rounded-xl bg-[#16A34A] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Xuất Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={card.onCsv}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#172554] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Xuất CSV
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Printable Summary Sheet */}
      {overview && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-[#172554]">Bản xem trước Báo cáo Tổng hợp (Dùng cho in PDF)</h3>
          <div className="text-xs text-slate-600">
            Tổng học sinh: {overview.totalStudents} · Điểm trung bình: {overview.averageScore}/10 · Tỷ lệ hoàn thành thi thử:{' '}
            {overview.completionRate}%
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">Họ tên</th>
                  <th className="py-2">Lớp</th>
                  <th className="py-2 text-right">Unit 4</th>
                  <th className="py-2 text-right">Unit 5</th>
                  <th className="py-2 text-right">Unit 6</th>
                  <th className="py-2 text-right">Điểm TB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {overview.students.slice(0, 15).map((st) => (
                  <tr key={st.user.id}>
                    <td className="py-2 font-semibold">{st.user.name}</td>
                    <td className="py-2">{st.profile.className}</td>
                    <td className="py-2 text-right">{st.unit4Score}</td>
                    <td className="py-2 text-right">{st.unit5Score}</td>
                    <td className="py-2 text-right">{st.unit6Score}</td>
                    <td className="py-2 text-right font-bold">{st.overallScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
