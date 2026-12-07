import React, { useState } from 'react';
import { BookOpen, GraduationCap, Lock, Mail, UserCheck, Users } from 'lucide-react';
import { api } from '../lib/api';
import { User } from '../types/domain';

interface AuthScreenProps {
  onAuthenticated: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [email, setEmail] = useState('student1@english7.edu.vn');
  const [password, setPassword] = useState('Student@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await api.login(email, password);
      onAuthenticated(user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPwd: string) => {
    setEmail(demoEmail);
    setPassword(demoPwd);
    setError(null);
    setLoading(true);
    try {
      const user = await api.login(demoEmail, demoPwd);
      onAuthenticated(user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập nhanh thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#172554]">
                ENGLISH 7 – FINAL EXAM MASTER
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                LEARN SMART – PRACTICE MORE – ACHIEVE YOUR GOAL
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-[#172554] bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
            CHẾ ĐỘ DEMO · Dữ liệu mẫu 48 học sinh &amp; 1 giáo viên
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Hero & Curriculum Showcase */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#2563EB] tracking-wide mb-2">
              CHƯƠNG TRÌNH TIẾNG ANH 7 – GLOBAL SUCCESS · HỌC KỲ I
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554] leading-tight mb-3 text-balance">
              Ôn tập toàn diện Unit 4, 5, 6 &amp; Chinh phục đề thi 70/30
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
              Nền tảng luyện thi thông minh dành cho học sinh lớp 7 và giáo viên THCS tại Việt Nam:
              ngân hàng câu hỏi chuẩn sách giáo khoa, 3 chế độ luyện tập, chấm điểm tự động,
              Sổ tay lỗi sai và Gia sư AI bám sát năng lực từng học sinh.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-[#F8FAFC]">
                <img
                  src="/src/assets/images/unit4_music_arts_1796658260802.jpg"
                  alt="Unit 4 Music and Arts"
                  referrerPolicy="no-referrer"
                  className="w-full h-28 object-cover"
                />
                <div className="p-3">
                  <div className="text-xs font-bold text-[#2563EB]">UNIT 4</div>
                  <div className="text-sm font-bold text-[#172554]">Music and Arts</div>
                  <div className="text-xs text-slate-500 mt-0.5">/ʃ/ · /ʒ/ · So sánh</div>
                </div>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-[#F8FAFC]">
                <img
                  src="/src/assets/images/unit5_food_drink_1796658259553.jpg"
                  alt="Unit 5 Food and Drink"
                  referrerPolicy="no-referrer"
                  className="w-full h-28 object-cover"
                />
                <div className="p-3">
                  <div className="text-xs font-bold text-[#16A34A]">UNIT 5</div>
                  <div className="text-sm font-bold text-[#172554]">Food and Drink</div>
                  <div className="text-xs text-slate-500 mt-0.5">/ɒ/ · /ɔː/ · Lượng từ</div>
                </div>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-[#F8FAFC]">
                <img
                  src="/src/assets/images/unit6_school_visit_1796658260206.jpg"
                  alt="Unit 6 A Visit to a School"
                  referrerPolicy="no-referrer"
                  className="w-full h-28 object-cover"
                />
                <div className="p-3">
                  <div className="text-xs font-bold text-[#8B5CF6]">UNIT 6</div>
                  <div className="text-sm font-bold text-[#172554]">A Visit to a School</div>
                  <div className="text-xs text-slate-500 mt-0.5">/tʃ/ · /dʒ/ · in/on/at</div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 grid grid-cols-3 gap-4 text-center sm:text-left">
            <div>
              <div className="text-xl font-extrabold text-[#172554] tabular-nums">70% / 30%</div>
              <div className="text-xs text-slate-500">Cấu trúc Trắc nghiệm / Tự luận (10đ)</div>
            </div>
            <div>
              <div className="text-xl font-extrabold text-[#2563EB] tabular-nums">48 HS · 2 Lớp</div>
              <div className="text-xs text-slate-500">Dữ liệu lớp 7A1 &amp; 7A2 sẵn sàng</div>
            </div>
            <div>
              <div className="text-xl font-extrabold text-[#16A34A]">3 Cấp độ</div>
              <div className="text-xs text-slate-500">Lộ trình thích ứng theo năng lực</div>
            </div>
          </div>
        </section>

        {/* Right Login Form & Demo Credentials */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold text-[#172554] mb-1">Đăng nhập hệ thống</h3>
            <p className="text-xs text-slate-500 mb-6">
              Học sinh chỉ truy cập hồ sơ cá nhân · Giáo viên quản lý lớp học và ngân hàng đề.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email tài khoản
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    placeholder="student1@english7.edu.vn"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Đang xác thực...' : 'Đăng nhập'}
              </button>
            </form>

            {/* Demo Quick Login Section */}
            <div className="mt-7 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#172554]">
                  Tài khoản DEMO (Nhấp để vào nhanh)
                </span>
                <span className="text-xs text-slate-500">48 HS: student1..48@english7.edu.vn</span>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => quickLogin('student1@english7.edu.vn', 'Student@123')}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 text-[#2563EB] flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#172554]">Học sinh: Trần Bảo Ngọc (7A1)</div>
                      <div className="text-xs text-slate-500 font-mono">
                        student1@english7.edu.vn · Student@123
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#2563EB] whitespace-nowrap">Vào học</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => quickLogin('student2@english7.edu.vn', 'Student@123')}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#16A34A] hover:bg-emerald-50/40 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#16A34A] flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#172554]">Học sinh: Lê Gia Huy (7A1)</div>
                      <div className="text-xs text-slate-500 font-mono">
                        student2@english7.edu.vn · Student@123
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#16A34A] whitespace-nowrap">Vào học</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => quickLogin('teacher@english7.edu.vn', 'Teacher@123')}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-[#8B5CF6] hover:bg-purple-50/40 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-purple-100 text-[#8B5CF6] flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#172554]">Giáo viên: Cô Nguyễn Minh Hương</div>
                      <div className="text-xs text-slate-500 font-mono">
                        teacher@english7.edu.vn · Teacher@123
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#8B5CF6] whitespace-nowrap">Quản lý</span>
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-6">
            Dữ liệu DEMO được lưu trữ trên máy chủ phiên bản trình diễn. Kết nối Gemini AI qua biến môi trường máy chủ bảo mật.
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-6 text-center text-xs text-slate-500">
        ENGLISH 7 – FINAL EXAM MASTER · Global Success Unit 4, 5, 6 · Phiên bản hỗ trợ ôn thi Học kỳ I
      </footer>
    </div>
  );
};
