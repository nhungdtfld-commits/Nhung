import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  FileText,
  Gamepad2,
  GraduationCap,
  Home,
  Layers,
  LogOut,
  Menu,
  MessageCircle,
  PenTool,
  X,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { AiTutorView } from './components/student/AiTutorView';
import { EnglishGamesView } from './components/student/EnglishGamesView';
import { MistakeNotebookView } from './components/student/MistakeNotebookView';
import { MockExamView } from './components/student/MockExamView';
import { MyResultsView } from './components/student/MyResultsView';
import { StudentHome } from './components/student/StudentHome';
import { TopicPracticeView } from './components/student/TopicPracticeView';
import { UnitReviewView } from './components/student/UnitReviewView';
import { ExamBuilderView } from './components/teacher/ExamBuilderView';
import { MaterialsAndReportsView } from './components/teacher/MaterialsAndReportsView';
import { QuestionBankView } from './components/teacher/QuestionBankView';
import { TeacherDashboardView } from './components/teacher/TeacherDashboardView';
import { api } from './lib/api';
import { Question, StudentDashboardPayload, TopicId, UnitId, User } from './types/domain';

type StudentTab =
  | 'home'
  | 'units'
  | 'practice'
  | 'mock_exams'
  | 'ai_tutor'
  | 'mistakes'
  | 'games'
  | 'results';

type TeacherTab = 'overview' | 'question_bank' | 'exam_builder' | 'materials' | 'reports';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [studentTab, setStudentTab] = useState<StudentTab>('home');
  const [teacherTab, setTeacherTab] = useState<TeacherTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Student dashboard state & navigation context
  const [dashboard, setDashboard] = useState<StudentDashboardPayload | null>(null);
  const [dashLoading, setDashLoading] = useState(false);
  const [navUnit, setNavUnit] = useState<UnitId | undefined>(undefined);
  const [navTopic, setNavTopic] = useState<TopicId | undefined>(undefined);
  const [tutorPrompt, setTutorPrompt] = useState<string | undefined>(undefined);
  const [tutorQuestion, setTutorQuestion] = useState<Question | null>(null);

  const loadStudentDashboard = useCallback(() => {
    if (!user || user.role !== 'student') return;
    setDashLoading(true);
    api
      .getStudentDashboard()
      .then((data) => setDashboard(data))
      .catch(() => {})
      .finally(() => setDashLoading(false));
  }, [user]);

  useEffect(() => {
    if (user?.role === 'student') {
      loadStudentDashboard();
    }
  }, [user, loadStudentDashboard]);

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setDashboard(null);
    setStudentTab('home');
    setTeacherTab('overview');
  };

  if (!user) {
    return <AuthScreen onAuthenticated={(u) => setUser(u)} />;
  }

  const studentNavItems: { id: StudentTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Trang chủ', icon: Home },
    { id: 'units', label: 'Ôn tập Unit 4–6', icon: BookOpen },
    { id: 'practice', label: 'Luyện chuyên đề', icon: Layers },
    { id: 'mock_exams', label: 'Thi thử học kỳ', icon: ClipboardCheck },
    { id: 'ai_tutor', label: 'Gia sư AI', icon: MessageCircle },
    { id: 'mistakes', label: 'Sổ tay lỗi sai', icon: BookMarked },
    { id: 'games', label: 'Trò chơi English', icon: Gamepad2 },
    { id: 'results', label: 'Kết quả của tôi', icon: Award },
  ];

  const teacherNavItems: { id: TeacherTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Tổng quan & Lớp học', icon: BarChart3 },
    { id: 'question_bank', label: 'Ngân hàng câu hỏi', icon: Database },
    { id: 'exam_builder', label: 'Tạo đề & Chấm bài', icon: PenTool },
    { id: 'materials', label: 'Tài liệu & Giao bài', icon: FileText },
    { id: 'reports', label: 'Báo cáo & Xuất file', icon: FileSpreadsheet },
  ];

  const handleStudentNavigate = (tab: string, context?: { unitId?: UnitId; topicId?: TopicId }) => {
    setNavUnit(context?.unitId);
    setNavTopic(context?.topicId);
    setStudentTab(tab as StudentTab);
    setMobileMenuOpen(false);
  };

  const unresolvedMistakesCount = dashboard?.mistakes.filter((m) => !m.resolved).length || 0;
  const assignmentsCount = dashboard?.assignments.length || 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#172554] text-white no-print">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-extrabold text-sm tracking-tight truncate">
              ENGLISH 7 MASTER
            </div>
            <div className="text-[11px] text-blue-300 truncate">
              {user.role === 'student' ? 'Cổng Học sinh' : 'Cổng Giáo viên'}
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {user.role === 'student'
            ? studentNavItems.map((item) => {
                const Icon = item.icon;
                const active = studentTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleStudentNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {item.id === 'mistakes' && unresolvedMistakesCount > 0 && (
                      <span className="ml-auto text-xs font-bold tabular-nums text-amber-300">
                        {unresolvedMistakesCount}
                      </span>
                    )}
                  </button>
                );
              })
            : teacherNavItems.map((item) => {
                const Icon = item.icon;
                const active = teacherTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTeacherTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {user.isDemo && (
            <div className="text-[11px] text-amber-300 font-semibold">
              CHẾ ĐỘ DEMO · Dữ liệu mẫu
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-16 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#172554] cursor-pointer"
              aria-label="Mở menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="text-sm font-bold text-[#172554] truncate">
              {user.role === 'student'
                ? studentNavItems.find((i) => i.id === studentTab)?.label
                : teacherNavItems.find((i) => i.id === teacherTab)?.label}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#172554] relative cursor-pointer"
              aria-label="Thông báo học tập"
            >
              <Bell className="w-4 h-4" />
              {user.role === 'student' && (assignmentsCount > 0 || unresolvedMistakesCount > 0) && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {assignmentsCount + (unresolvedMistakesCount > 0 ? 1 : 0)}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-72 bg-white border border-slate-200 rounded-2xl shadow-lg p-4 z-30 space-y-2">
                <div className="text-xs font-bold text-[#172554]">Nhắc nhở học tập</div>
                {user.role === 'student' ? (
                  <>
                    <div className="text-xs text-slate-600">
                      • Em có {assignmentsCount} bài tập giáo viên giao cho lớp {dashboard?.profile.className}.
                    </div>
                    <div className="text-xs text-slate-600">
                      • Có {unresolvedMistakesCount} câu trong Sổ tay lỗi sai đang chờ ôn lại.
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-slate-600">
                    • Hệ thống đang quản lý 2 lớp (7A1, 7A2) với ngân hàng câu hỏi Unit 4–6.
                  </div>
                )}
              </div>
            )}

            <div className="hidden sm:block text-right">
              <div className="text-xs font-bold text-[#172554]">{user.name}</div>
              <div className="text-[11px] text-slate-500">
                {user.role === 'student' ? `Lớp ${dashboard?.profile.className || '7A1'}` : 'Giáo viên Tiếng Anh 7'}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 cursor-pointer"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Collapsible Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#172554] text-white p-3 space-y-1 no-print">
            {(user.role === 'student' ? studentNavItems : teacherNavItems).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (user.role === 'student') handleStudentNavigate(item.id);
                    else {
                      setTeacherTab(item.id as TeacherTab);
                      setMobileMenuOpen(false);
                    }
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left hover:bg-white/10 cursor-pointer"
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Main Content Viewport */}
        <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {user.role === 'student' ? (
            dashLoading && !dashboard ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                Đang tải dữ liệu học tập cá nhân...
              </div>
            ) : (
              <>
                {studentTab === 'home' && dashboard && (
                  <StudentHome dashboard={dashboard} onNavigate={handleStudentNavigate} />
                )}
                {studentTab === 'units' && (
                  <UnitReviewView
                    initialUnit={navUnit}
                    onPracticeUnit={(uId, tId) => handleStudentNavigate('practice', { unitId: uId, topicId: tId })}
                    onAskTutor={(uId, prompt) => {
                      setNavUnit(uId);
                      setTutorPrompt(prompt);
                      setTutorQuestion(null);
                      setStudentTab('ai_tutor');
                    }}
                  />
                )}
                {studentTab === 'practice' && (
                  <TopicPracticeView
                    initialUnit={navUnit}
                    initialTopic={navTopic}
                    onRefreshDashboard={loadStudentDashboard}
                    onAskTutorAboutQuestion={(q) => {
                      setTutorQuestion(q);
                      setNavUnit(q.unitId);
                      setTutorPrompt('Hãy giải thích chi tiết vì sao đáp án này đúng và các phương án khác sai.');
                      setStudentTab('ai_tutor');
                    }}
                  />
                )}
                {studentTab === 'mock_exams' && (
                  <MockExamView onRefreshDashboard={loadStudentDashboard} />
                )}
                {studentTab === 'ai_tutor' && (
                  <AiTutorView
                    initialPrompt={tutorPrompt}
                    initialUnit={navUnit}
                    contextQuestion={tutorQuestion}
                    onClearContext={() => setTutorQuestion(null)}
                  />
                )}
                {studentTab === 'mistakes' && dashboard && (
                  <MistakeNotebookView
                    mistakes={dashboard.mistakes}
                    onRefreshDashboard={loadStudentDashboard}
                  />
                )}
                {studentTab === 'games' && dashboard && (
                  <EnglishGamesView
                    profile={dashboard.profile}
                    achievements={dashboard.achievements}
                    onRefreshDashboard={loadStudentDashboard}
                  />
                )}
                {studentTab === 'results' && dashboard && <MyResultsView dashboard={dashboard} />}
              </>
            )
          ) : (
            <>
              {teacherTab === 'overview' && <TeacherDashboardView />}
              {teacherTab === 'question_bank' && <QuestionBankView />}
              {teacherTab === 'exam_builder' && <ExamBuilderView />}
              {teacherTab === 'materials' && <MaterialsAndReportsView mode="materials" />}
              {teacherTab === 'reports' && <MaterialsAndReportsView mode="reports" />}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation (Compact <= 56px height) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 h-14 bg-white border-t border-slate-200 flex items-center justify-around px-2 z-20 no-print">
        {user.role === 'student'
          ? [
              { id: 'home' as StudentTab, label: 'Trang chủ', icon: Home },
              { id: 'units' as StudentTab, label: 'Unit 4–6', icon: BookOpen },
              { id: 'practice' as StudentTab, label: 'Luyện tập', icon: Layers },
              { id: 'mock_exams' as StudentTab, label: 'Thi thử', icon: ClipboardCheck },
              { id: 'ai_tutor' as StudentTab, label: 'Gia sư AI', icon: MessageCircle },
            ].map((item) => {
              const Icon = item.icon;
              const active = studentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleStudentNavigate(item.id)}
                  className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-semibold cursor-pointer ${
                    active ? 'text-[#2563EB]' : 'text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-0.5" />
                  <span>{item.label}</span>
                </button>
              );
            })
          : teacherNavItems.map((item) => {
              const Icon = item.icon;
              const active = teacherTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTeacherTab(item.id)}
                  className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-semibold cursor-pointer ${
                    active ? 'text-[#2563EB]' : 'text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-0.5" />
                  <span className="truncate max-w-[62px]">{item.label.split(' ')[0]}</span>
                </button>
              );
            })}
      </nav>
    </div>
  );
}
