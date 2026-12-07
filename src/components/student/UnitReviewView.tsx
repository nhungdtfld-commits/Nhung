import React, { useEffect, useState } from 'react';
import { BookOpen, FileText, MessageCircle, Volume2, ArrowRight } from 'lucide-react';
import { UNITS } from '../../data/curriculum';
import { api } from '../../lib/api';
import { TeacherMaterial, TopicId, UnitId } from '../../types/domain';

interface UnitReviewViewProps {
  initialUnit?: UnitId;
  onPracticeUnit: (unitId: UnitId, topicId?: TopicId) => void;
  onAskTutor: (unitId: UnitId, prompt: string) => void;
}

export const UnitReviewView: React.FC<UnitReviewViewProps> = ({
  initialUnit,
  onPracticeUnit,
  onAskTutor,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<UnitId>(initialUnit || 'unit4');
  const [sectionTab, setSectionTab] = useState<'vocab' | 'phonetics' | 'grammar' | 'comm' | 'materials'>('vocab');
  const [materials, setMaterials] = useState<TeacherMaterial[]>([]);

  useEffect(() => {
    if (initialUnit) setSelectedUnit(initialUnit);
  }, [initialUnit]);

  useEffect(() => {
    api.getMaterials(selectedUnit).then((res) => setMaterials(res.materials)).catch(() => {});
  }, [selectedUnit]);

  const unit = UNITS.find((u) => u.id === selectedUnit) || UNITS[0];

  const speakWord = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-GB';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unit Selector Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {UNITS.map((u) => {
          const active = u.id === selectedUnit;
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => setSelectedUnit(u.id)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-4 ${
                active
                  ? 'bg-[#172554] text-white border-[#172554]'
                  : 'bg-white text-[#172554] border-slate-200 hover:border-[#2563EB]'
              }`}
            >
              <img
                src={u.imageUrl}
                alt={u.titleEn}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className={`text-xs font-bold ${active ? 'text-blue-300' : 'text-[#2563EB]'}`}>
                  UNIT {u.number}
                </div>
                <div className="text-base font-extrabold truncate">{u.titleEn}</div>
                <div className={`text-xs truncate ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                  {u.titleVi}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Unit Content Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#2563EB]">
              Global Success 7 · Unit {unit.number}
            </div>
            <h2 className="text-2xl font-extrabold text-[#172554]">
              {unit.titleEn} — {unit.titleVi}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{unit.subtitleVi}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onAskTutor(unit.id, `Hãy tóm tắt ngắn gọn trọng tâm cần nhớ để đi thi của Unit ${unit.number} (${unit.titleEn}).`)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#172554] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#8B5CF6]" />
              Hỏi Gia sư AI về Unit {unit.number}
            </button>
            <button
              type="button"
              onClick={() => onPracticeUnit(unit.id)}
              className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              Làm bài tập Unit {unit.number}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="px-6 pt-4 border-b border-slate-200 flex flex-wrap gap-2">
          {[
            { id: 'vocab' as const, label: 'Từ vựng trọng tâm' },
            { id: 'phonetics' as const, label: 'Phát âm & Trọng âm' },
            { id: 'grammar' as const, label: 'Ngữ pháp chuẩn SGK' },
            { id: 'comm' as const, label: 'Giao tiếp' },
            { id: 'materials' as const, label: `Tài liệu giáo viên (${materials.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSectionTab(t.id)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                sectionTab === t.id
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-slate-600 hover:text-[#172554]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {sectionTab === 'vocab' && (
            <div className="space-y-8">
              {unit.vocabularyGroups.map((group) => (
                <div key={group.groupNameVi}>
                  <h3 className="text-base font-bold text-[#172554] mb-3">{group.groupNameVi}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {group.items.map((item) => (
                      <div
                        key={item.word}
                        className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-base font-extrabold text-[#172554]">{item.word}</span>
                              <span className="text-xs font-mono text-slate-500">({item.pos})</span>
                              <span className="text-xs font-mono text-[#2563EB]">{item.ipa}</span>
                            </div>
                            <div className="text-sm font-semibold text-[#16A34A] mt-0.5">{item.meaningVi}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakWord(item.word)}
                            title="Nghe phát âm"
                            className="p-2 rounded-lg bg-white border border-slate-200 hover:border-[#2563EB] text-slate-700 cursor-pointer shrink-0"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="text-xs text-slate-600 pt-2 border-t border-slate-200/70">
                          <div className="font-medium text-slate-800">{item.exampleEn}</div>
                          <div className="text-slate-500 mt-0.5">{item.exampleVi}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {sectionTab === 'phonetics' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {unit.phonetics.map((ph) => (
                  <div key={ph.symbol} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                    <div className="text-2xl font-extrabold font-mono text-[#2563EB] mb-2">{ph.symbol}</div>
                    <p className="text-sm text-slate-700 mb-4 leading-relaxed">{ph.descriptionVi}</p>
                    <div className="space-y-2">
                      {ph.examples.map((ex) => (
                        <div
                          key={ex.word}
                          className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-slate-200"
                        >
                          <div>
                            <span className="font-bold text-sm text-[#172554]">{ex.word}</span>
                            <span className="text-xs font-mono text-slate-500 ml-2">{ex.ipa}</span>
                            <span className="text-xs text-slate-600 ml-2">· {ex.meaningVi}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakWord(ex.word)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                            title="Nghe phát âm"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200">
                <h4 className="font-bold text-[#172554] mb-2">Quy tắc Trọng âm từ (Word Stress) Unit {unit.number}</h4>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {unit.wordStressRulesVi.map((rule, i) => (
                    <li key={i}>{rule}</li>
                  ))}
                </ul>
                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => onPracticeUnit(unit.id, 'pronunciation')}
                    className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
                  >
                    Luyện Phát âm Unit {unit.number}
                  </button>
                  <button
                    type="button"
                    onClick={() => onPracticeUnit(unit.id, 'word_stress')}
                    className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-[#172554] text-xs font-semibold cursor-pointer"
                  >
                    Luyện Trọng âm Unit {unit.number}
                  </button>
                </div>
              </div>
            </div>
          )}

          {sectionTab === 'grammar' && (
            <div className="space-y-6">
              {unit.grammarPoints.map((gp) => (
                <div key={gp.id} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                  <h3 className="text-base font-extrabold text-[#172554]">{gp.titleVi}</h3>
                  <div className="p-3 rounded-xl bg-white border border-slate-200 font-mono text-sm font-semibold text-[#2563EB]">
                    {gp.formula}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{gp.explanationVi}</p>
                  <div className="space-y-1.5">
                    {gp.examples.map((ex, i) => (
                      <div key={i} className="text-sm bg-white px-3.5 py-2.5 rounded-xl border border-slate-200">
                        <div className="font-semibold text-[#172554]">{ex.en}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{ex.vi}</div>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">
                    Lưu ý bẫy đề thi: {gp.commonTrapVi}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => onPracticeUnit(unit.id, 'grammar')}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
              >
                Luyện Ngữ pháp Unit {unit.number} ngay
              </button>
            </div>
          )}

          {sectionTab === 'comm' && (
            <div className="space-y-5">
              {unit.communicationPatterns.map((cp, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                  <h3 className="font-bold text-[#172554]">{cp.situationVi}</h3>
                  <div className="space-y-2.5">
                    {cp.dialogue.map((line, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#2563EB]">{line.speaker}</div>
                          <div className="text-sm font-semibold text-[#172554] mt-0.5">{line.lineEn}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{line.lineVi}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakWord(line.lineEn)}
                          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {sectionTab === 'materials' && (
            <div className="space-y-4">
              {materials.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Giáo viên chưa tải thêm tài liệu bổ sung nào cho Unit {unit.number}.
                </div>
              ) : (
                materials.map((mat) => (
                  <div key={mat.id} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-5 h-5 text-[#2563EB] shrink-0" />
                        <div>
                          <h4 className="font-bold text-[#172554]">{mat.title}</h4>
                          <div className="text-xs text-slate-500">
                            {mat.fileName ? `${mat.fileName} · ` : ''}Tải lên ngày {mat.createdAt.slice(0, 10)}
                          </div>
                        </div>
                      </div>
                      <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed pt-2">{mat.contentText}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
