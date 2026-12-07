import * as XLSX from 'xlsx';
import { Question } from '../types/domain';

export function exportRowsToExcel(rows: Record<string, unknown>[], sheetName: string, fileName: string) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 30));
  XLSX.writeFile(workbook, fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`);
}

export function exportRowsToCsv(rows: Record<string, unknown>[], fileName: string) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escape).join(','),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function parseQuestionBankSpreadsheet(file: File): Promise<Partial<Question>[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

  return rawRows
    .map((row): Partial<Question> | null => {
      const promptEn = String(row.promptEn || row['Câu hỏi'] || '').trim();
      const correctAnswer = String(row.correctAnswer || row['Đáp án'] || '').trim();
      if (!promptEn || !correctAnswer) return null;

      const unitRaw = String(row.unitId || row.Unit || 'unit4').toLowerCase();
      const unitId = unitRaw.includes('5') ? 'unit5' : unitRaw.includes('6') ? 'unit6' : 'unit4';

      const topicRaw = String(row.topicId || row['Chuyên đề'] || 'grammar').toLowerCase();
      const topicId = topicRaw.includes('pron')
        ? 'pronunciation'
        : topicRaw.includes('stress')
          ? 'word_stress'
          : topicRaw.includes('vocab')
            ? 'vocabulary'
            : topicRaw.includes('writ')
              ? 'written'
              : 'grammar';

      const optA = String(row.optionA || row.A || '').trim();
      const optB = String(row.optionB || row.B || '').trim();
      const optC = String(row.optionC || row.C || '').trim();
      const optD = String(row.optionD || row.D || '').trim();
      const hasMcqOptions = Boolean(optA && optB && optC && optD);

      const options = hasMcqOptions
        ? (['A', 'B', 'C', 'D'] as const).map((lbl, idx) => {
            const text = [optA, optB, optC, optD][idx];
            return {
              id: '',
              questionId: '',
              label: lbl,
              text,
              isCorrect: correctAnswer.toUpperCase() === lbl,
              distractorReasonVi: '',
            };
          })
        : [];

      return {
        unitId,
        topicId,
        difficulty: 'level2_intermediate',
        questionType: hasMcqOptions ? 'mcq' : 'sentence_completion',
        instructionVi: String(row.instructionVi || 'Hoàn thành bài tập sau.'),
        promptEn,
        options,
        correctAnswer: hasMcqOptions ? correctAnswer.toUpperCase() : correctAnswer,
        acceptedAnswers: [correctAnswer.toLowerCase()],
        explanationVi: String(row.explanationVi || row['Giải thích'] || 'Theo chuẩn chương trình Global Success 7.'),
        knowledgeRuleVi: String(row.knowledgeRuleVi || row['Kiến thức'] || 'Ôn tập Unit 4–6.'),
      };
    })
    .filter((item): item is Partial<Question> => item !== null);
}
