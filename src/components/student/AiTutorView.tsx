import React, { useEffect, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';
import { Question, UnitId } from '../../types/domain';

interface AiTutorViewProps {
  initialPrompt?: string;
  initialUnit?: UnitId;
  contextQuestion?: Question | null;
  onClearContext?: () => void;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const QUICK_ACTIONS = [
  { label: 'Giải thích câu này', prompt: 'Hãy giải thích chi tiết từng bước câu hỏi đang chọn bằng tiếng Việt dễ hiểu.' },
  { label: 'Giải thích quy tắc ngữ pháp', prompt: 'Hãy giải thích quy tắc ngữ pháp SGK Global Success 7 liên quan đến chủ đề này.' },
  { label: 'Cho thêm một ví dụ', prompt: 'Hãy cho thêm 2 ví dụ tiếng Anh lớp 7 đơn giản kèm dịch nghĩa tiếng Việt.' },
  { label: 'Tạo 5 câu hỏi tương tự', prompt: 'Hãy tạo 5 câu hỏi trắc nghiệm tương tự trình độ lớp 7 kèm đáp án và giải thích.' },
  { label: 'Giải thích dễ hiểu hơn', prompt: 'Hãy giải thích lại thật ngắn gọn và dễ hiểu hơn nữa cho học sinh mới bắt đầu.' },
  { label: 'Cho thử thách khó hơn', prompt: 'Hãy cho em 2 câu hỏi nâng cao (Level 3) về chuyên đề này để thử sức điểm 9–10.' },
];

export const AiTutorView: React.FC<AiTutorViewProps> = ({
  initialPrompt,
  initialUnit,
  contextQuestion,
  onClearContext,
}) => {
  const [unitId, setUnitId] = useState<UnitId>(initialUnit || contextQuestion?.unitId || 'unit4');
  const [input, setInput] = useState(initialPrompt || '');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Chào em! Thầy/cô là Gia sư AI Tiếng Anh 7 (Global Success). Em có thể hỏi nghĩa từ vựng, quy tắc phát âm /ʃ/-/ʒ/, /ɒ/-/ɔː/, /tʃ/-/dʒ/, cấu trúc so sánh, lượng từ hay giới từ in/on/at trong Unit 4, 5, 6 nhé!',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialUnit) setUnitId(initialUnit);
  }, [initialUnit]);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
    }
  }, [initialPrompt]);

  const sendMessage = async (textToSend: string, quickAction?: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const res = await api.askTutor({
        message: trimmed,
        history: nextMessages,
        unitId,
        questionId: contextQuestion?.id,
        quickAction,
      });
      setMessages((prev) => [...prev, { role: 'model', text: res.reply }]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối Gia sư AI lúc này.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/tutor_emblem_1796658260296.jpg"
            alt="AI English Tutor"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
          />
          <div>
            <h2 className="text-xl font-extrabold text-[#172554]">Gia sư AI Tiếng Anh 7 (Gemini)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Giải thích từng bước bằng tiếng Việt · Bám sát sách Global Success Unit 4, 5, 6 &amp; tài liệu giáo viên.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs font-semibold text-slate-600">Ngữ cảnh:</label>
          <select
            value={unitId}
            onChange={(e) => setUnitId(e.target.value as UnitId)}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
          >
            <option value="unit4">Unit 4: Music &amp; Arts</option>
            <option value="unit5">Unit 5: Food &amp; Drink</option>
            <option value="unit6">Unit 6: A Visit to a School</option>
          </select>
        </div>
      </div>

      {contextQuestion && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start justify-between gap-4">
          <div className="text-xs text-[#172554]">
            <div className="font-bold text-[#2563EB] mb-0.5">Đang đính kèm câu hỏi luyện tập:</div>
            <div className="font-semibold">{contextQuestion.promptEn}</div>
          </div>
          {onClearContext && (
            <button
              type="button"
              onClick={onClearContext}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer shrink-0"
            >
              Gỡ bỏ
            </button>
          )}
        </div>
      )}

      {/* Quick Action Buttons */}
      <div className="flex flex-wrap gap-2">
        {QUICK_ACTIONS.map((qa) => (
          <button
            key={qa.label}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(qa.prompt, qa.label)}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/40 text-xs font-semibold text-[#172554] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
            {qa.label}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-[480px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F8FAFC] border border-slate-200 text-[#0F172A]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3 text-xs font-medium bg-[#F8FAFC] border border-slate-200 text-slate-500">
                Gia sư AI đang soạn lời giải thích chuẩn lớp 7...
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mx-5 mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 bg-[#F8FAFC] flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi (ví dụ: Phân biệt How much và How many? Nghĩa từ water puppetry?)..."
            className="flex-1 px-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            Gửi
          </button>
        </form>
      </div>
    </div>
  );
};
