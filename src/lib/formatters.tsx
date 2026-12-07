import React from 'react';
import { QuestionDifficulty, QuestionType, TopicId, UnitId } from '../types/domain';

export function renderHighlightedText(text: string): React.ReactNode {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('[[') && part.endsWith(']]')) {
      const inner = part.slice(2, -2);
      return (
        <span
          key={idx}
          className="underline decoration-2 underline-offset-4 decoration-[#2563EB] font-bold text-[#172554]"
        >
          {inner}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function formatUnitLabel(unitId: UnitId): string {
  if (unitId === 'unit4') return 'Unit 4: Music & Arts';
  if (unitId === 'unit5') return 'Unit 5: Food & Drink';
  return 'Unit 6: A Visit to a School';
}

export function formatTopicLabel(topicId: TopicId): string {
  const map: Record<TopicId, string> = {
    pronunciation: 'Phát âm',
    word_stress: 'Trọng âm',
    vocabulary: 'Từ vựng',
    grammar: 'Ngữ pháp',
    written: 'Tự luận',
  };
  return map[topicId];
}

export function formatDifficultyLabel(diff: QuestionDifficulty): string {
  if (diff === 'level1_basic') return 'Level 1 · Cơ bản';
  if (diff === 'level2_intermediate') return 'Level 2 · Trung bình';
  return 'Level 3 · Nâng cao';
}

export function formatQuestionTypeLabel(qType: QuestionType): string {
  const map: Record<QuestionType, string> = {
    mcq: 'Trắc nghiệm (A/B/C/D)',
    verb_form: 'Chia động từ',
    word_form: 'Từ loại (Word form)',
    error_correction: 'Sửa lỗi sai',
    sentence_rewriting: 'Viết lại câu',
    sentence_completion: 'Hoàn thành câu',
    word_ordering: 'Sắp xếp câu',
    open_writing: 'Viết đoạn ngắn',
  };
  return map[qType];
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
