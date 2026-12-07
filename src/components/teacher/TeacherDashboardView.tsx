import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, Search, TrendingDown, TrendingUp, UserPlus, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { exportRowsToCsv, exportRowsToExcel } from '../../lib/exportUtils';
import { formatTopicLabel, formatUnitLabel } from '../../lib/formatters';
import { TeacherOverviewPayload } from '../../types/domain';

export const TeacherDashboardView: React.FC = () => {
  const [overview, setOverview] = useState<TeacherOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState('all');
  const [unitFilter, setUnitFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [studentSearch, setStudentSearch] = useState('');

  // Class & Student Creation state
  const [showAddClass, setShowAddClass] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStuName, setNewStuName] = useState('');
  const [newStuEmail, setNewStuEmail] = useState('');
  const [newStuPwd, setNewStuPwd] = useState('Student@123');
  const [newStuClassId, setNewStuClassId] = useState('class_7a1');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadOverview = () => {
    setLoading(true);
    api
      .getTeacherOverview({ classId: classFilter, unitId: unitFilter, topicId: topicFilter })
      .then((res) => {
        setOverview(res);
        if (res.classes.length > 0 && !res.classes.some((c) => c.id === newStuClassId)) {
          setNewStuClassId(res.classes[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classFilter, unitFilter, topicFilter]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    try {
      await api.createClass(newClassName.trim());
      setNewClassName('');
      setShowAddClass(false);
      setActionMsg('Đã tạo lớp học mới thành công.');
      loadOverview();
    } catch (err: unknown) {
      setActionMsg(err instanceof Error ? err.message : 'Lỗi tạo lớp.');
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createStudent({
        name: newStuName,
        email: newStuEmail,
        password: newStuPwd,
        classId: newStuClassId,
      });
      setNewStuName('');
      setNewStuEmail('');
      setShowAddStudent(false);
      setActionMsg('Đã tạo tài khoản học sinh mới.');
      loadOverview();
    } catch (err: unknown) {
      setActionMsg(err instanceof Error ? err.message : 'Lỗi tạo tài khoản.');
    }
  };

  if (loading && !overview) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
        Đang tải dữ liệu phân tích lớp học...
      </div>
    );
  }

  if (!overview) return null;

  const filteredStudents = overview.students.filter((st) => {
    if (!studentSearch.trim()) return true;
    const q = studentSearch.toLowerCase();
    return (
      st.user.name.toLowerCase().includes(q) ||
      st.profile.studentCode.toLowerCase().includes(q) ||
      st.user.email.toLowerCase().includes(q)
    );
  });

  const exportSingleStudent = (st: (typeof overview.students)[number], format: 'xlsx' | 'csv') => {
    const rows = [
      {
        'Mã HS': st.profile.studentCode,
        'Họ và tên': st.user.name,
        Lớp: st.profile.className,
        'Điểm Unit 4': st.unit4Score,
        'Điểm Unit 5': st.unit5Score,
        'Điểm Unit 6': st.unit6Score,
        'Điểm TB': st.overallScore,
        'Hoàn thành (%)': st.completionRate,
        'Số đề đã thi': st.completedExams,
      },
    ];
    if (format === 'xlsx') exportRowsToExcel(rows, 'Bao_cao_HS', `Bao_cao_${st.profile.studentCode}.xlsx`);
    else exportRowsToCsv(rows, `Bao_cao_${st.profile.studentCode}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#172554]">Bảng điều khiển Giáo viên &amp; Phân tích lớp</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Số liệu tổng hợp trực tiếp từ bài làm, đề thi thử và Sổ tay lỗi sai của {overview.totalStudents} học sinh.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowAddClass((v) => !v)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#172554] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Thêm lớp
            </button>
            <button
              type="button"
              onClick={() => setShowAddStudent((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" /> Tạo tài khoản HS
            </button>
          </div>
        </div>

        {actionMsg && (
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-[#172554]">
            {actionMsg}
          </div>
        )}

        {showAddClass && (
          <form onSubmit={handleCreateClass} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex gap-2 items-center">
            <input
              type="text"
              required
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Tên lớp mới (ví dụ: 7A3)"
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#16A34A] text-white text-xs font-semibold cursor-pointer">
              Lưu lớp
            </button>
          </form>
        )}

        {showAddStudent && (
          <form onSubmit={handleCreateStudent} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={newStuName}
              onChange={(e) => setNewStuName(e.target.value)}
              placeholder="Họ và tên học sinh"
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="email"
              required
              value={newStuEmail}
              onChange={(e) => setNewStuEmail(e.target.value)}
              placeholder="Email đăng nhập"
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            />
            <select
              value={newStuClassId}
              onChange={(e) => setNewStuClassId(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {overview.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Lớp {c.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={newStuPwd}
                onChange={(e) => setNewStuPwd(e.target.value)}
                placeholder="Mật khẩu"
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer shrink-0">
                Tạo
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
          >
            <option value="all">Tất cả lớp ({overview.classes.length} lớp)</option>
            {overview.classes.map((c) => (
              <option key={c.id} value={c.id}>
                Lớp {c.name} ({c.studentCount} HS)
              </option>
            ))}
          </select>

          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
          >
            <option value="all">Tất cả Unit (4, 5, 6)</option>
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
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 tabular-nums">
        {[
          { label: 'Tổng học sinh', value: overview.totalStudents, color: 'text-[#172554]' },
          { label: 'Đang hoạt động', value: overview.activeStudents, color: 'text-[#2563EB]' },
          { label: 'Điểm trung bình', value: `${overview.averageScore}/10`, color: 'text-[#16A34A]' },
          { label: 'Tỷ lệ hoàn thành', value: `${overview.completionRate}%`, color: 'text-[#8B5CF6]' },
          { label: 'Lượt làm bài tập', value: overview.completedAssignments, color: 'text-[#172554]' },
          { label: 'Bài thi thử đã nộp', value: overview.completedMockExams, color: 'text-[#2563EB]' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="text-xs text-slate-500">{kpi.label}</div>
            <div className={`text-2xl font-extrabold mt-1 ${kpi.color}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[#172554] mb-3">Độ chính xác theo Unit (%)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.unitAnalytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="avgAccuracy" name="TB đúng (%)" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[#172554] mb-3">Độ chính xác theo Chuyên đề (%)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.topicAnalytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="avgAccuracy" name="TB đúng (%)" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[#172554] mb-3">Xu hướng điểm thi theo ngày</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overview.progressTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="avgScore" name="Điểm TB" stroke="#8B5CF6" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Question Type & Difficulty + Common Mistakes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-[#172554] mb-3">Độ chính xác theo Loại câu hỏi</h3>
            <div className="space-y-2.5">
              {overview.questionTypeAnalytics.map((qt) => (
                <div key={qt.type} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{qt.type}</span>
                    <span className="tabular-nums">{qt.avgAccuracy}% ({qt.count} lượt)</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#2563EB]" style={{ width: `${qt.avgAccuracy}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-bold text-[#172554] mb-3">Phân bố ngân hàng câu hỏi</h3>
            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
              {overview.difficultyDistribution.map((d) => (
                <div key={d.difficulty} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-lg font-extrabold text-[#172554]">{d.count}</div>
                  <div className="text-xs text-slate-500">{d.difficulty}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-[#172554] mb-3">Lỗi sai phổ biến nhất của học sinh</h3>
          <div className="divide-y divide-slate-100">
            {overview.commonMistakes.map((cm) => (
              <div key={cm.questionId} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#2563EB]">
                    {formatUnitLabel(cm.unitId)} · {formatTopicLabel(cm.topicId)}
                  </div>
                  <div className="text-sm font-bold text-[#172554] mt-0.5">{cm.promptEn}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{cm.knowledgeRuleVi}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-extrabold text-red-600 tabular-nums">{cm.wrongCount} lượt sai</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Student Performance Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#2563EB]" />
            <h3 className="text-base font-bold text-[#172554]">
              Bảng theo dõi kết quả học sinh ({filteredStudents.length} HS)
            </h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Tìm tên, mã HS, email..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3 pr-3">Học sinh</th>
                <th className="py-3 px-2">Lớp</th>
                <th className="py-3 px-2 text-right">Unit 4</th>
                <th className="py-3 px-2 text-right">Unit 5</th>
                <th className="py-3 px-2 text-right">Unit 6</th>
                <th className="py-3 px-2 text-right">Tổng TB</th>
                <th className="py-3 px-2 text-right">Hoàn thành</th>
                <th className="py-3 px-2 text-center">Xu hướng</th>
                <th className="py-3 pl-2 text-right">Xuất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filteredStudents.map((st) => (
                <tr key={st.user.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-3">
                    <div className="font-bold text-[#172554]">{st.user.name}</div>
                    <div className="text-xs text-slate-400 font-mono">{st.profile.studentCode}</div>
                  </td>
                  <td className="py-2.5 px-2 font-semibold text-slate-700">{st.profile.className}</td>
                  <td className="py-2.5 px-2 text-right">{st.unit4Score}</td>
                  <td className="py-2.5 px-2 text-right">{st.unit5Score}</td>
                  <td className="py-2.5 px-2 text-right">{st.unit6Score}</td>
                  <td className="py-2.5 px-2 text-right font-extrabold text-[#2563EB]">{st.overallScore}</td>
                  <td className="py-2.5 px-2 text-right">{st.completionRate}%</td>
                  <td className="py-2.5 px-2 text-center">
                    {st.trend === 'up' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                        <TrendingUp className="w-3.5 h-3.5" /> Tốt
                      </span>
                    ) : st.trend === 'down' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600">
                        <TrendingDown className="w-3.5 h-3.5" /> Cần kèm
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-600">Ổn định</span>
                    )}
                  </td>
                  <td className="py-2.5 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => exportSingleStudent(st, 'xlsx')}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Excel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
