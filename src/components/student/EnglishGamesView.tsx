import React, { useEffect, useMemo, useState } from 'react';
import { Award, Flame, Gamepad2, RotateCw, Timer, Trophy } from 'lucide-react';
import { UNITS } from '../../data/curriculum';
import { api } from '../../lib/api';
import { Achievement, Question, StudentProfile } from '../../types/domain';

interface EnglishGamesViewProps {
  profile: StudentProfile;
  achievements: Achievement[];
  onRefreshDashboard: () => void;
}

type GameMode = 'flashcards' | 'matching' | 'spelling' | 'speed_quiz';

export const EnglishGamesView: React.FC<EnglishGamesViewProps> = ({
  profile,
  achievements,
  onRefreshDashboard,
}) => {
  const [gameMode, setGameMode] = useState<GameMode>('flashcards');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [leaderboard, setLeaderboard] = useState<
    { studentId: string; name: string; className: string; xp: number; streakDays: number }[]
  >([]);

  // Flashcards state
  const allVocab = useMemo(
    () =>
      UNITS.flatMap((u) =>
        u.vocabularyGroups.flatMap((g) =>
          g.items.map((item) => ({ ...item, unitLabel: `Unit ${u.number}` }))
        )
      ),
    []
  );
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Matching game state
  const matchPairs = useMemo(() => allVocab.slice(0, 6), [allVocab]);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [matchMsg, setMatchMsg] = useState<string>('');

  // Spelling / Word Guessing state
  const [spellIdx, setSpellIdx] = useState(0);
  const [spellInput, setSpellInput] = useState('');
  const [spellFeedback, setSpellFeedback] = useState<string | null>(null);

  // Speed Quiz state
  const [quizRunning, setQuizRunning] = useState(false);
  const [quizTime, setQuizTime] = useState(45);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);

  useEffect(() => {
    api.getQuestions({ topicId: 'grammar' }).then((res) => setQuestions(res.questions)).catch(() => {});
    api.getLeaderboard(profile.classId).then((res) => setLeaderboard(res.leaderboard)).catch(() => {});
  }, [profile.classId]);

  useEffect(() => {
    if (!quizRunning || quizTime <= 0) return;
    const t = window.setInterval(() => {
      setQuizTime((p) => {
        if (p <= 1) {
          setQuizRunning(false);
          return 0;
        }
        return p - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [quizRunning, quizTime]);

  const shuffledVi = useMemo(
    () => [...matchPairs].sort((a, b) => a.meaningVi.localeCompare(b.meaningVi)),
    [matchPairs]
  );

  const handleMatchVi = (word: string) => {
    if (!selectedEn) return;
    if (selectedEn === word) {
      setMatchedWords((prev) => [...prev, word]);
      setSelectedEn(null);
      setMatchMsg(`Chính xác! "${word}" ghép đúng nghĩa (+20 XP).`);
      if (questions[0]) {
        void api
          .recordAttempt({
            questionId: questions[0].id,
            submittedAnswer: questions[0].correctAnswer,
            mode: 'game',
            timeSpentSeconds: 10,
          })
          .then(onRefreshDashboard)
          .catch(() => {});
      }
    } else {
      setMatchMsg('Chưa khớp rồi, em thử chọn lại nhé!');
      setSelectedEn(null);
    }
  };

  const currentSpellWord = allVocab[spellIdx % allVocab.length];
  const handleCheckSpell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spellInput.trim()) return;
    const ok = spellInput.trim().toLowerCase() === currentSpellWord.word.toLowerCase();
    setSpellFeedback(
      ok
        ? `Chính xác! "${currentSpellWord.word}" (${currentSpellWord.ipa}) — Em viết chuẩn lắm!`
        : `Chưa đúng. Đáp án chuẩn là "${currentSpellWord.word}".`
    );
  };

  const handleSpeedAnswer = async (label: string) => {
    const q = questions[quizIdx % Math.max(1, questions.length)];
    if (!q || !quizRunning) return;
    const ok = label === q.correctAnswer;
    if (ok) setQuizScore((s) => s + 1);
    setQuizIdx((i) => i + 1);
    try {
      await api.recordAttempt({
        questionId: q.id,
        submittedAnswer: label,
        mode: 'game',
        timeSpentSeconds: 6,
      });
      onRefreshDashboard();
    } catch {
      // ignore offline
    }
  };

  return (
    <div className="space-y-6">
      {/* Gamification Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#172554]">Trò chơi Tiếng Anh &amp; Thử thách Unit 4–6</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ghi nhận nỗ lực và tiến bộ hàng ngày · Tích lũy XP, chuỗi ngày học và mở khóa huy hiệu.
          </p>
        </div>

        <div className="flex items-center gap-4 tabular-nums">
          <div className="px-4 py-2 rounded-xl bg-blue-50 text-[#2563EB] font-extrabold text-sm">
            {profile.xp} XP
          </div>
          <div className="px-4 py-2 rounded-xl bg-amber-50 text-amber-800 font-extrabold text-sm flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-500" />
            {profile.streakDays} ngày
          </div>
        </div>
      </div>

      {/* Game Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'flashcards' as const, label: 'Flashcards Từ vựng' },
          { id: 'matching' as const, label: 'Ghép từ & Nghĩa' },
          { id: 'spelling' as const, label: 'Đoán từ & Chính tả' },
          { id: 'speed_quiz' as const, label: 'Speed Quiz Ngữ pháp' },
        ].map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGameMode(g.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              gameMode === g.id
                ? 'bg-[#2563EB] text-white'
                : 'bg-white border border-slate-200 text-[#172554] hover:border-[#2563EB]'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Game Stage */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          {gameMode === 'flashcards' && (
            <div className="space-y-6 text-center">
              <div className="text-xs text-slate-500 font-semibold">
                Thẻ {cardIdx + 1}/{allVocab.length} · {allVocab[cardIdx].unitLabel} · Nhấn vào thẻ để lật nghĩa
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[220px] rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] hover:border-[#2563EB] p-8 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {!flipped ? (
                  <>
                    <div className="text-3xl font-extrabold text-[#172554]">{allVocab[cardIdx].word}</div>
                    <div className="text-sm font-mono text-[#2563EB]">
                      ({allVocab[cardIdx].pos}) {allVocab[cardIdx].ipa}
                    </div>
                    <div className="text-xs text-slate-400 mt-3 flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5" /> Chạm để xem nghĩa tiếng Việt
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-2xl font-extrabold text-[#16A34A]">{allVocab[cardIdx].meaningVi}</div>
                    <div className="text-sm text-[#172554] font-medium mt-2">{allVocab[cardIdx].exampleEn}</div>
                    <div className="text-xs text-slate-500">{allVocab[cardIdx].exampleVi}</div>
                  </>
                )}
              </button>

              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i - 1 + allVocab.length) % allVocab.length);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
                >
                  ← Thẻ trước
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % allVocab.length);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                >
                  Thẻ tiếp theo →
                </button>
              </div>
            </div>
          )}

          {gameMode === 'matching' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#172554]">Chọn từ tiếng Anh bên trái rồi ghép với nghĩa tiếng Việt bên phải</h3>
                <button
                  type="button"
                  onClick={() => {
                    setMatchedWords([]);
                    setSelectedEn(null);
                    setMatchMsg('');
                  }}
                  className="text-xs font-semibold text-[#2563EB] cursor-pointer"
                >
                  Chơi lại
                </button>
              </div>

              {matchMsg && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-[#172554]">
                  {matchMsg}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  {matchPairs.map((p) => {
                    const done = matchedWords.includes(p.word);
                    return (
                      <button
                        key={p.word}
                        type="button"
                        disabled={done}
                        onClick={() => setSelectedEn(p.word)}
                        className={`w-full p-3 rounded-xl border text-left text-sm font-bold cursor-pointer ${
                          done
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60'
                            : selectedEn === p.word
                              ? 'bg-blue-50 border-[#2563EB] text-[#2563EB]'
                              : 'bg-[#F8FAFC] border-slate-200 text-[#172554]'
                        }`}
                      >
                        {p.word}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2.5">
                  {shuffledVi.map((p) => {
                    const done = matchedWords.includes(p.word);
                    return (
                      <button
                        key={p.word}
                        type="button"
                        disabled={done}
                        onClick={() => handleMatchVi(p.word)}
                        className={`w-full p-3 rounded-xl border text-left text-sm cursor-pointer ${
                          done
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 opacity-60'
                            : 'bg-white border-slate-200 hover:border-[#2563EB] text-slate-700'
                        }`}
                      >
                        {p.meaningVi}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {gameMode === 'spelling' && (
            <form onSubmit={handleCheckSpell} className="space-y-5">
              <div className="text-xs font-semibold text-[#2563EB]">
                {currentSpellWord.unitLabel} · Gợi ý nghĩa tiếng Việt &amp; phiên âm
              </div>
              <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                <div className="text-xl font-extrabold text-[#172554]">{currentSpellWord.meaningVi}</div>
                <div className="text-xs font-mono text-slate-500">
                  Phiên âm: {currentSpellWord.ipa} · Độ dài: {currentSpellWord.word.length} ký tự (chữ đầu:{' '}
                  <span className="font-bold text-[#172554]">{currentSpellWord.word[0].toUpperCase()}</span>)
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={spellInput}
                  onChange={(e) => setSpellInput(e.target.value)}
                  placeholder="Gõ chính xác từ tiếng Anh..."
                  className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
                >
                  Kiểm tra
                </button>
              </div>
              {spellFeedback && (
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-[#172554]">
                  {spellFeedback}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setSpellIdx((i) => i + 1);
                  setSpellInput('');
                  setSpellFeedback(null);
                }}
                className="text-xs font-semibold text-[#2563EB] cursor-pointer"
              >
                Đổi từ khác →
              </button>
            </form>
          )}

          {gameMode === 'speed_quiz' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-[#172554]">
                  <Gamepad2 className="w-5 h-5 text-[#8B5CF6]" />
                  Thử thách 45 giây Ngữ pháp Unit 4–6
                </div>
                <div className="flex items-center gap-3 text-sm font-bold tabular-nums">
                  <span className="flex items-center gap-1 text-[#2563EB]">
                    <Timer className="w-4 h-4" /> {quizTime}s
                  </span>
                  <span className="text-[#16A34A]">Điểm: {quizScore}</span>
                </div>
              </div>

              {!quizRunning ? (
                <div className="py-10 text-center space-y-3 bg-[#F8FAFC] rounded-2xl border border-slate-200">
                  <div className="text-lg font-extrabold text-[#172554]">
                    {quizTime === 0 ? `Hết giờ! Em trả lời đúng ${quizScore} câu.` : 'Sẵn sàng thử thách tốc độ?'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizRunning(true);
                      setQuizTime(45);
                      setQuizScore(0);
                      setQuizIdx(0);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
                  >
                    {quizTime === 0 ? 'Chơi lượt mới' : 'Bắt đầu ngay'}
                  </button>
                </div>
              ) : (
                questions[quizIdx % Math.max(1, questions.length)] && (
                  <div className="space-y-4">
                    <div className="text-base font-bold text-[#172554]">
                      {questions[quizIdx % questions.length].promptEn}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {questions[quizIdx % questions.length].options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSpeedAnswer(opt.label)}
                          className="p-3.5 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50 text-left text-sm font-semibold cursor-pointer"
                        >
                          {opt.label}. {opt.text}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {/* Right Column: Badges & Optional Class Leaderboard */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm text-[#172554]">
              <Award className="w-4 h-4 text-amber-500" />
              Huy hiệu của em ({achievements.length})
            </div>
            <div className="space-y-2">
              {achievements.map((ach) => (
                <div key={ach.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <div className="text-xs font-bold text-[#172554]">{ach.titleVi}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{ach.descriptionVi}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm text-[#172554]">
              <Trophy className="w-4 h-4 text-[#2563EB]" />
              Bảng xếp hạng thi đua lớp {profile.className}
            </div>
            <div className="divide-y divide-slate-100">
              {leaderboard.slice(0, 8).map((row, i) => (
                <div key={row.studentId} className="py-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 font-bold text-slate-500 tabular-nums">#{i + 1}</span>
                    <span
                      className={`truncate ${
                        row.studentId === profile.userId ? 'font-extrabold text-[#2563EB]' : 'font-medium text-[#172554]'
                      }`}
                    >
                      {row.name}
                    </span>
                  </div>
                  <span className="font-bold text-[#172554] tabular-nums shrink-0">{row.xp} XP</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
