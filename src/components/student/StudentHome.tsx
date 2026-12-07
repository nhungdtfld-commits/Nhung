import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Flame,
  Target,
  TrendingUp,
} from 'lucide-react';
import { StudentDashboardPayload, TopicId, UnitId } from '../../types/domain';
import { formatTopicLabel, formatUnitLabel } from '../../lib/formatters';

interface StudentHomeProps {
  dashboard: StudentDashboardPayload;
  onNavigate: (tab: string, context?: { unitId?: UnitId; topicId?: TopicId }) => void;
}

export const StudentHome: React.FC<StudentHomeProps> = ({ dashboard, onNavigate }) => {
  const { user, profile, progress, recentResults, mistakes, assignments, adaptiveRecommendation } = dashboard;

  const getUnitPct = (unitId: UnitId) => {
    const items = progress.filter((p) => p.unitId === unitId);
    const att = items.reduce((s, i) => s + i.attempts, 0);
    const cor = items.reduce((s, i) => s + i.correct, 0);
    return att > 0 ? Math.round((cor / att) * 100) : 0;
  };

  const u4Pct = getUnitPct('unit4');
  const u5Pct = getUnitPct('unit5');
  const u6Pct = getUnitPct('unit6');
  const overallPct = Math.round((u4Pct + u5Pct + u6Pct) / 3);

  const weakTopics = [...progress]
    .filter((p) => p.attempts > 0 && p.accuracyPercent < 70)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
    .slice(0, 4);

  const initials = user.name
    .split(' ')
    .slice(-2)
    .map((s) => s[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-8">
      {/* Top Personalized Greeting & KPI Row */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#172554] text-white flex items-center justify-center font-display font-bold text-lg shrink-0">
              {initials}
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Lớp {profile.className} · Mã HS: {profile.studentCode} · {adaptiveRecommendation.levelLabelVi}
              </div>
              <h2 className="text-2xl font-extrabold text-[#172554] mt-0.5">
                Chào {user.name}, sẵn sàng bứt phá điểm 10!
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-center">
              <div className="text-xs text-slate-500">Điểm tích lũy</div>
              <div className="text-lg font-extrabold text-[#2563EB] tabular-nums">{profile.xp} XP</div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-center">
              <div className="text-xs text-slate-500 flex items-center justify-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-500" /> Chuỗi học
              </div>
              <div className="text-lg font-extrabold text-[#172554] tabular-nums">{profile.streakDays} ngày</div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-center">
              <div className="text-xs text-slate-500">Tiến độ chung</div>
              <div className="text-lg font-extrabold text-[#16A34A] tabular-nums">{overallPct}%</div>
            </div>
          </div>
        </div>
      </section>

      {/* YOUR NEXT LEARNING TASK - Adaptive AI Highlight */}
      <section className="bg-[#172554] text-white rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-bold tracking-wider text-blue-300 uppercase">
              YOUR NEXT LEARNING TASK · Đề xuất thông minh theo năng lực
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-balance">
              {adaptiveRecommendation.nextTaskTitleVi}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {adaptiveRecommendation.nextTaskReasonVi}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                onNavigate('practice', {
                  unitId: adaptiveRecommendation.weakestUnit,
                  topicId: adaptiveRecommendation.weakestTopic,
                })
              }
              className="px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              Luyện tập ngay
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('units', { unitId: adaptiveRecommendation.weakestUnit })}
              className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Xem lại lý thuyết Unit
            </button>
          </div>
        </div>
      </section>

      {/* Unit 4, 5, 6 Progress */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-[#172554]">Tiến độ theo Unit (Global Success 7)</h3>
          <button
            type="button"
            onClick={() => onNavigate('units')}
            className="text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            Vào ôn tập chi tiết →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              id: 'unit4' as UnitId,
              title: 'Unit 4: Music and Arts',
              sub: 'Âm /ʃ/-/ʒ/ · So sánh like, as...as',
              pct: u4Pct,
              barColor: 'bg-[#2563EB]',
              img: '/src/assets/images/unit4_music_arts_1796658260802.jpg',
            },
            {
              id: 'unit5' as UnitId,
              title: 'Unit 5: Food and Drink',
              sub: 'Âm /ɒ/-/ɔː/ · How much/many, some/any',
              pct: u5Pct,
              barColor: 'bg-[#16A34A]',
              img: '/src/assets/images/unit5_food_drink_1796658259553.jpg',
            },
            {
              id: 'unit6' as UnitId,
              title: 'Unit 6: A Visit to a School',
              sub: 'Âm /tʃ/-/dʒ/ · Giới từ in, on, at',
              pct: u6Pct,
              barColor: 'bg-[#8B5CF6]',
              img: '/src/assets/images/unit6_school_visit_1796658260206.jpg',
            },
          ].map((u) => (
            <div
              key={u.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <img
                  src={u.img}
                  alt={u.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-36 object-cover"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-bold text-[#172554]">{u.title}</h4>
                    <span className="text-sm font-extrabold text-[#172554] tabular-nums">{u.pct}%</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{u.sub}</p>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${u.barColor} rounded-full transition-all`}
                      style={{ width: `${u.pct}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="px-5 pb-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('units', { unitId: u.id })}
                  className="flex-1 py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#172554] cursor-pointer"
                >
                  Ôn kiến thức
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('practice', { unitId: u.id })}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-semibold text-white cursor-pointer"
                >
                  Làm bài tập
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Column Bottom Section: Weak Topics & Recent Exams + Assignments */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-[#2563EB]" />
              <h3 className="text-base font-bold text-[#172554]">Chuyên đề cần cải thiện</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mistakes')}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Sổ tay lỗi sai ({mistakes.filter((m) => !m.resolved).length})
            </button>
          </div>

          {weakTopics.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Phong độ rất tốt! Em chưa có chuyên đề nào dưới 70%. Hãy thử thách đề thi tổng hợp nhé.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {weakTopics.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-[#172554]">
                      {formatUnitLabel(item.unitId)} · {formatTopicLabel(item.topicId)}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      Đúng {item.correct}/{item.attempts} câu ({item.accuracyPercent}%)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('practice', { unitId: item.unitId, topicId: item.topicId })
                    }
                    className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-xs font-semibold text-[#2563EB] cursor-pointer whitespace-nowrap"
                  >
                    Ôn lại
                  </button>
                </div>
              ))}
            </div>
          )}

          {assignments.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-200">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-4 h-4 text-[#8B5CF6]" />
                <h4 className="text-sm font-bold text-[#172554]">Bài tập giáo viên giao cho lớp {profile.className}</h4>
              </div>
              <div className="space-y-2">
                {assignments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 py-2 text-xs">
                    <div>
                      <div className="font-semibold text-[#172554]">{a.title}</div>
                      <div className="text-slate-500">Hạn nộp: {a.dueDate} · {a.questionIds.length} câu</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('practice', {
                          unitId: a.unitId === 'all' ? undefined : a.unitId,
                          topicId: a.topicId === 'all' ? undefined : a.topicId,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-semibold text-[#172554] cursor-pointer whitespace-nowrap"
                    >
                      Làm bài
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#16A34A]" />
              <h3 className="text-base font-bold text-[#172554]">Kết quả thi thử gần đây</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Xem tất cả →
            </button>
          </div>

          {recentResults.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500 mb-3">Em chưa làm bài thi thử nào.</p>
              <button
                type="button"
                onClick={() => onNavigate('mock_exams')}
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
              >
                Làm đề thi thử 70/30 đầu tiên
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentResults.slice(0, 4).map((res) => (
                <div key={res.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-[#172554]">{res.examTitle}</div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      Trắc nghiệm: {res.mcScore}/{res.mcMaxScore} · Tự luận: {res.writtenScore}/{res.writtenMaxScore} · {res.submittedAt.slice(0, 10)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-extrabold text-[#16A34A] tabular-nums">
                      {res.totalScore}/{res.totalMaxScore}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Đã đạt {dashboard.achievements.length} huy hiệu học tập</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mock_exams')}
              className="px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              Thi thử Học kỳ I
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
