import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Clock } from 'lucide-react';
import { formatDuration, formatTopicLabel } from '../../lib/formatters';
import { StudentDashboardPayload, TopicId, UnitId } from '../../types/domain';

interface MyResultsViewProps {
  dashboard: StudentDashboardPayload;
}

export const MyResultsView: React.FC<MyResultsViewProps> = ({ dashboard }) => {
  const { progress, recentResults, achievements } = dashboard;

  const unitData = (['unit4', 'unit5', 'unit6'] as UnitId[]).map((u) => {
    const rows = progress.filter((p) => p.unitId === u);
    const att = rows.reduce((s, r) => s + r.attempts, 0);
    const cor = rows.reduce((s, r) => s + r.correct, 0);
    return {
      name: u === 'unit4' ? 'Unit 4' : u === 'unit5' ? 'Unit 5' : 'Unit 6',
      accuracy: att > 0 ? Math.round((cor / att) * 100) : 0,
    };
  });

  const topicData = (['pronunciation', 'word_stress', 'vocabulary', 'grammar', 'written'] as TopicId[]).map(
    (t) => {
      const rows = progress.filter((p) => p.topicId === t);
      const att = rows.reduce((s, r) => s + r.attempts, 0);
      const cor = rows.reduce((s, r) => s + r.correct, 0);
      return {
        name: formatTopicLabel(t),
        accuracy: att > 0 ? Math.round((cor / att) * 100) : 0,
      };
    }
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-xl font-extrabold text-[#172554]">Kết quả học tập của tôi</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Theo dõi độ chính xác theo từng Unit, chuyên đề và lịch sử điểm thi thử Học kỳ I.
        </p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-[#172554] mb-4">Độ chính xác theo Unit (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={unitData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="accuracy" name="Tỷ lệ đúng (%)" fill="#2563EB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-[#172554] mb-4">Độ chính xác theo Chuyên đề (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="accuracy" name="Tỷ lệ đúng (%)" fill="#16A34A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Exam Results Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="text-base font-bold text-[#172554] mb-4">Lịch sử bài thi thử</h3>
        {recentResults.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">Chưa có bài thi thử nào được nộp.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4">Tên đề thi</th>
                  <th className="py-3 px-3 text-right">Phần A (MC)</th>
                  <th className="py-3 px-3 text-right">Phần B (Tự luận)</th>
                  <th className="py-3 px-3 text-right">Tổng điểm</th>
                  <th className="py-3 px-3 text-right">Thời gian</th>
                  <th className="py-3 pl-3 text-right">Ngày nộp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {recentResults.map((res) => (
                  <tr key={res.id}>
                    <td className="py-3 pr-4 font-semibold text-[#172554]">{res.examTitle}</td>
                    <td className="py-3 px-3 text-right text-[#2563EB] font-semibold">
                      {res.mcScore}/{res.mcMaxScore}
                    </td>
                    <td className="py-3 px-3 text-right text-[#8B5CF6] font-semibold">
                      {res.writtenScore}/{res.writtenMaxScore}
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-[#16A34A]">
                      {res.totalScore}/{res.totalMaxScore}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {formatDuration(res.durationUsedSeconds)}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right text-slate-500">{res.submittedAt.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-amber-500" />
          <h3 className="text-base font-bold text-[#172554]">Thành tích đã đạt</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((a) => (
            <div key={a.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm text-[#172554]">{a.titleVi}</div>
                <div className="text-xs text-slate-600 mt-0.5">{a.descriptionVi}</div>
                <div className="text-xs font-bold text-[#2563EB] mt-1 tabular-nums">+{a.xpReward} XP</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
