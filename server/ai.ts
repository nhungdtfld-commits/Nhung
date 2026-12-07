import { GoogleGenAI, Type } from '@google/genai';
import { getMaterials } from './store.ts';
import { Question, UnitId } from '../src/types/domain.ts';

function getGeminiClient(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY' || key.trim().length < 10) {
    throw new Error(
      'GEMINI_API_KEY chưa được cấu hình. Vui lòng thiết lập khóa API trong bảng Settings > Secrets của AI Studio để sử dụng Gia sư AI và tạo đề bằng AI.'
    );
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function askAiTutor(params: {
  message: string;
  history?: { role: 'user' | 'model'; text: string }[];
  unitId?: UnitId;
  questionContext?: Question | null;
  quickAction?: string;
}): Promise<string> {
  const ai = getGeminiClient();
  const materials = getMaterials(params.unitId || 'all');
  const materialsSummary = materials
    .map((m) => `- [${m.unitId.toUpperCase()}] ${m.title}: ${m.contentText}`)
    .join('\n');

  const systemInstruction = `Bạn là Gia sư Tiếng Anh lớp 7 thân thiện, kiên nhẫn cho học sinh Việt Nam theo bộ sách "English 7 – Global Success" (trọng tâm Unit 4: Music and Arts, Unit 5: Food and Drink, Unit 6: A Visit to a School).

Nguyên tắc bắt buộc:
1. Giải thích bằng tiếng Việt rõ ràng, từng bước, dễ hiểu cho học sinh 12–13 tuổi; ví dụ minh họa bằng tiếng Anh đơn giản.
2. Tuyệt đối bám sát kiến thức SGK Global Success lớp 7 (so sánh like / different from / (not) as...as; danh từ đếm được/không đếm được, a/an/some/any, How much/How many; giới từ in/on/at; phát âm /ʃ/-/ʒ/, /ɒ/-/ɔː/, /tʃ/-/dʒ/). Không đưa ngữ pháp nâng cao vượt cấp (như mệnh đề quan hệ phức tạp, câu điều kiện loại 3...).
3. Phân biệt rõ phần nào là [Kiến thức chuẩn SGK / Giáo viên cung cấp] và phần nào là [Ví dụ mở rộng tham khảo].
4. Nếu học sinh hỏi từ vựng, giải thích nghĩa tiếng Việt, từ loại, phiên âm đơn giản và 1 câu ví dụ lớp 7.

Tài liệu giáo viên đã tải lên:
${materialsSummary}`;

  const qCtx = params.questionContext
    ? `\n\n[Ngữ cảnh câu hỏi hiện tại]\nUnit: ${params.questionContext.unitId.toUpperCase()} | Chuyên đề: ${params.questionContext.topicId}\nĐề bài: ${params.questionContext.promptEn}\nĐáp án đúng: ${params.questionContext.correctAnswer}\nGiải thích gốc: ${params.questionContext.explanationVi}`
    : '';

  const historyLines = (params.history || [])
    .slice(-6)
    .map((h) => `${h.role === 'user' ? 'Học sinh' : 'Gia sư AI'}: ${h.text}`)
    .join('\n');

  const prompt = `${historyLines ? `Lịch sử trò chuyện gần đây:\n${historyLines}\n\n` : ''}Yêu cầu của học sinh (${params.quickAction || 'hỏi tự do'}): ${params.message}${qCtx}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction,
    },
  });

  return response.text || 'Gia sư AI chưa thể tạo phản hồi lúc này. Em hãy thử lại nhé.';
}

export async function gradeOpenWritingWithAi(params: {
  promptEn: string;
  markingCriteriaVi: string;
  studentAnswer: string;
  maxPoints: number;
}): Promise<{ suggestedScore: number; feedbackVi: string }> {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Chấm điểm sơ bộ bài viết ngắn Tiếng Anh lớp 7 (Global Success).
Đề bài: ${params.promptEn}
Tiêu chí chấm: ${params.markingCriteriaVi}
Thang điểm tối đa: ${params.maxPoints}
Bài làm của học sinh: "${params.studentAnswer}"`,
    config: {
      systemInstruction:
        'Bạn là giáo viên Tiếng Anh lớp 7 chấm bài công tâm, khích lệ. Cho điểm gợi ý từ 0 đến maxPoints (làm tròn 0.1) và nhận xét ngắn gọn bằng tiếng Việt chỉ rõ điểm tốt + lỗi cần sửa.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          suggestedScore: {
            type: Type.NUMBER,
            description: 'Suggested numeric score from 0 up to maxPoints.',
          },
          feedbackVi: {
            type: Type.STRING,
            description: 'Concise constructive feedback in Vietnamese.',
          },
        },
        required: ['suggestedScore', 'feedbackVi'],
      },
    },
  });

  const parsed = JSON.parse(response.text || '{}') as { suggestedScore?: number; feedbackVi?: string };
  const clamped = Math.max(0, Math.min(params.maxPoints, Number((parsed.suggestedScore ?? 0).toFixed(2))));
  return {
    suggestedScore: clamped,
    feedbackVi: parsed.feedbackVi || 'Đã hoàn thành chấm sơ bộ.',
  };
}

export interface AiGeneratedExamDraft {
  instructionsVi: string;
  markingSchemeVi: string;
  questions: {
    unitId: UnitId;
    topicId: 'pronunciation' | 'word_stress' | 'vocabulary' | 'grammar' | 'written';
    difficulty: 'level1_basic' | 'level2_intermediate' | 'level3_advanced';
    questionType: 'mcq' | 'verb_form' | 'word_form' | 'sentence_rewriting' | 'error_correction' | 'sentence_completion';
    instructionVi: string;
    promptEn: string;
    options?: { label: 'A' | 'B' | 'C' | 'D'; text: string; reasonVi: string }[];
    correctAnswer: string;
    acceptedAnswers: string[];
    explanationVi: string;
    knowledgeRuleVi: string;
  }[];
}

export async function generateExamDraftWithAi(params: {
  title: string;
  unitIds: UnitId[];
  totalPoints: number;
  durationMinutes: number;
  mcCount: number;
  writtenCount: number;
  difficultyFocus: 'balanced' | 'level1_basic' | 'level2_intermediate' | 'level3_advanced';
}): Promise<AiGeneratedExamDraft> {
  const ai = getGeminiClient();

  const prompt = `Hãy soạn bản nháp đề kiểm tra Tiếng Anh lớp 7 (Global Success) theo thông số sau:
- Tiêu đề: ${params.title}
- Phạm vi Unit: ${params.unitIds.join(', ')} (Unit 4: Music and Arts; Unit 5: Food and Drink; Unit 6: A Visit to a School)
- Tổng điểm: ${params.totalPoints} | Thời gian: ${params.durationMinutes} phút
- Số câu Trắc nghiệm (mcq, chính xác 4 phương án A, B, C, D và chỉ 1 đáp án đúng): ${params.mcCount} câu
- Số câu Tự luận (verb_form, word_form, sentence_rewriting, error_correction, sentence_completion): ${params.writtenCount} câu
- Mức độ ưu tiên: ${params.difficultyFocus}

Yêu cầu chất lượng:
1. Bám sát 100% từ vựng, phát âm (/ʃ/-/ʒ/, /ɒ/-/ɔː/, /tʃ/-/dʒ/) và ngữ pháp lớp 7 Global Success.
2. Nếu là câu phát âm, đánh dấu phần gạch chân bằng cặp ngoặc [[...]], ví dụ: mu[[s]]ician.
3. Mỗi câu phải có explanationVi (giải thích chi tiết bằng tiếng Việt) và knowledgeRuleVi (quy tắc kiến thức).
4. Các phương án nhiễu phải hợp lý và có reasonVi giải thích ngắn vì sao đúng/sai.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'Bạn là chuyên gia khảo thí Tiếng Anh THCS Việt Nam (chương trình Global Success 7). Trả về JSON hợp lệ theo đúng schema.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          instructionsVi: { type: Type.STRING },
          markingSchemeVi: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                unitId: { type: Type.STRING },
                topicId: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                questionType: { type: Type.STRING },
                instructionVi: { type: Type.STRING },
                promptEn: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      text: { type: Type.STRING },
                      reasonVi: { type: Type.STRING },
                    },
                    required: ['label', 'text', 'reasonVi'],
                  },
                },
                correctAnswer: { type: Type.STRING },
                acceptedAnswers: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                explanationVi: { type: Type.STRING },
                knowledgeRuleVi: { type: Type.STRING },
              },
              required: [
                'unitId',
                'topicId',
                'difficulty',
                'questionType',
                'instructionVi',
                'promptEn',
                'correctAnswer',
                'acceptedAnswers',
                'explanationVi',
                'knowledgeRuleVi',
              ],
            },
          },
        },
        required: ['instructionsVi', 'markingSchemeVi', 'questions'],
      },
    },
  });

  const text = (response.text || '{}').trim();
  const parsed = JSON.parse(text) as AiGeneratedExamDraft;
  return parsed;
}
