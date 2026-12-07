import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createSeedDatabase, DemoDatabaseState } from '../src/data/seedData.ts';
import {
  Achievement,
  Assignment,
  Classroom,
  Exam,
  ExamResult,
  MistakeEntry,
  Question,
  StudentAttempt,
  StudentDashboardPayload,
  TeacherMaterial,
  TeacherOverviewPayload,
  TopicId,
  UnitId,
  User,
  WrittenResponse,
} from '../src/types/domain.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'demo_store.json');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

let dbState: DemoDatabaseState | null = null;

function ensureStoreLoaded(): DemoDatabaseState {
  if (dbState) return dbState;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as DemoDatabaseState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.questions)) {
        dbState = parsed;
        return dbState;
      }
    }
  } catch (err) {
    console.warn('Could not read persisted store, re-seeding:', err);
  }

  dbState = createSeedDatabase(hashPassword);
  persistStore();
  return dbState;
}

function persistStore(): void {
  if (!dbState) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(dbState, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist demo store:', err);
  }
}

// In-memory bearer sessions (never stored in localStorage on client)
const activeSessions = new Map<string, { userId: string; role: 'student' | 'teacher'; expiresAt: number }>();

export function createSession(userId: string, role: 'student' | 'teacher'): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, {
    userId,
    role,
    expiresAt: Date.now() + 1000 * 60 * 60 * 12,
  });
  return token;
}

export function verifySession(token: string): { userId: string; role: 'student' | 'teacher' } | null {
  const sess = activeSessions.get(token);
  if (!sess) return null;
  if (Date.now() > sess.expiresAt) {
    activeSessions.delete(token);
    return null;
  }
  return { userId: sess.userId, role: sess.role };
}

export function deleteSession(token: string): void {
  activeSessions.delete(token);
}

export function sanitizeUser(user: User & { passwordHash?: string }): User {
  const { passwordHash: _omit, ...rest } = user;
  return rest;
}

export function authenticateUser(email: string, password: string): User | null {
  const store = ensureStoreLoaded();
  const normalized = email.trim().toLowerCase();
  const user = store.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return sanitizeUser(user);
}

export function getUserById(userId: string): User | null {
  const store = ensureStoreLoaded();
  const user = store.users.find((u) => u.id === userId);
  return user ? sanitizeUser(user) : null;
}

export function getQuestions(filters?: {
  unitId?: string;
  topicId?: string;
  difficulty?: string;
  search?: string;
  approvedOnly?: boolean;
}): Question[] {
  const store = ensureStoreLoaded();
  return store.questions.filter((q) => {
    if (filters?.approvedOnly && !q.approved) return false;
    if (filters?.unitId && filters.unitId !== 'all' && q.unitId !== filters.unitId) return false;
    if (filters?.topicId && filters.topicId !== 'all' && q.topicId !== filters.topicId) return false;
    if (filters?.difficulty && filters.difficulty !== 'all' && q.difficulty !== filters.difficulty) return false;
    if (filters?.search) {
      const s = filters.search.toLowerCase();
      if (
        !q.promptEn.toLowerCase().includes(s) &&
        !q.explanationVi.toLowerCase().includes(s) &&
        !q.knowledgeRuleVi.toLowerCase().includes(s)
      ) {
        return false;
      }
    }
    return true;
  });
}

export function upsertQuestion(question: Question): Question {
  const store = ensureStoreLoaded();
  const idx = store.questions.findIndex((q) => q.id === question.id);
  if (idx >= 0) {
    store.questions[idx] = question;
  } else {
    store.questions.unshift(question);
  }
  persistStore();
  return question;
}

export function deleteQuestionById(id: string): boolean {
  const store = ensureStoreLoaded();
  const before = store.questions.length;
  store.questions = store.questions.filter((q) => q.id !== id);
  if (store.questions.length !== before) {
    persistStore();
    return true;
  }
  return false;
}

export function getExams(publishedOnly: boolean): Exam[] {
  const store = ensureStoreLoaded();
  return store.exams.filter((e) => (publishedOnly ? e.isPublished : true));
}

export function saveExam(exam: Exam): Exam {
  const store = ensureStoreLoaded();
  const idx = store.exams.findIndex((e) => e.id === exam.id);
  if (idx >= 0) {
    store.exams[idx] = exam;
  } else {
    store.exams.unshift(exam);
  }
  persistStore();
  return exam;
}

export function getMaterials(unitId?: string): TeacherMaterial[] {
  const store = ensureStoreLoaded();
  return store.teacherMaterials.filter((m) => (!unitId || unitId === 'all' ? true : m.unitId === unitId));
}

export function addMaterial(mat: TeacherMaterial): TeacherMaterial {
  const store = ensureStoreLoaded();
  store.teacherMaterials.unshift(mat);
  persistStore();
  return mat;
}

export function getAssignments(classId?: string): Assignment[] {
  const store = ensureStoreLoaded();
  return store.assignments.filter((a) => (!classId ? true : a.classId === classId));
}

export function addAssignment(assignment: Assignment): Assignment {
  const store = ensureStoreLoaded();
  store.assignments.unshift(assignment);
  persistStore();
  return assignment;
}

export function createClassroom(name: string, teacherId: string): Classroom {
  const store = ensureStoreLoaded();
  const cls: Classroom = {
    id: `class_${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim(),
    grade: 7,
    academicYear: '2026-2027',
    teacherId,
  };
  store.classes.push(cls);
  persistStore();
  return cls;
}

export function createStudentAccount(input: {
  name: string;
  email: string;
  password: string;
  classId: string;
}): User {
  const store = ensureStoreLoaded();
  const normalized = input.email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('Email học sinh đã tồn tại trong hệ thống.');
  }
  const cls = store.classes.find((c) => c.id === input.classId);
  if (!cls) {
    throw new Error('Không tìm thấy lớp học được chọn.');
  }

  const userId = `student_${crypto.randomUUID().slice(0, 8)}`;
  const newUser: User & { passwordHash: string } = {
    id: userId,
    email: normalized,
    name: input.name.trim(),
    role: 'student',
    createdAt: new Date().toISOString(),
    isDemo: false,
    passwordHash: hashPassword(input.password),
  };

  store.users.push(newUser);
  store.studentProfiles.push({
    userId,
    studentCode: `HS7${cls.name.replace(/\D/g, '')}${String(store.studentProfiles.length + 1).padStart(2, '0')}`,
    classId: cls.id,
    className: cls.name,
    xp: 0,
    streakDays: 1,
    adaptiveLevel: 1,
    targetScore: 8.5,
    lastActiveAt: new Date().toISOString(),
  });
  store.classMembers.push({
    id: `cm_${crypto.randomUUID().slice(0, 8)}`,
    classId: cls.id,
    studentId: userId,
    joinedAt: new Date().toISOString(),
  });
  persistStore();
  return sanitizeUser(newUser);
}

function normalizeAnswer(ans: string): string {
  return ans
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ');
}

export function gradeQuestionAnswer(question: Question, submitted: string): { isCorrect: boolean; ratio: number } {
  const normSub = normalizeAnswer(submitted);
  if (!normSub) return { isCorrect: false, ratio: 0 };

  if (question.questionType === 'mcq') {
    const correctOpt = question.options.find((o) => o.isCorrect);
    const isCorrect =
      normSub === normalizeAnswer(question.correctAnswer) ||
      (correctOpt ? normSub === normalizeAnswer(correctOpt.label) : false);
    return { isCorrect, ratio: isCorrect ? 1 : 0 };
  }

  if (question.questionType === 'open_writing') {
    // Provisional heuristic before optional Gemini review or teacher grading
    const wordCount = normSub.split(' ').filter(Boolean).length;
    const hasPrep = /\b(in|on|at)\b/.test(normSub);
    if (wordCount >= 8 && hasPrep) return { isCorrect: true, ratio: 0.9 };
    if (wordCount >= 5) return { isCorrect: false, ratio: 0.5 };
    return { isCorrect: false, ratio: 0.2 };
  }

  const matches = question.acceptedAnswers.some((acc) => normalizeAnswer(acc) === normSub);
  const directMatch = normalizeAnswer(question.correctAnswer) === normSub;
  const isCorrect = matches || directMatch;
  return { isCorrect, ratio: isCorrect ? 1 : 0 };
}

export function recordPracticeAttempt(params: {
  studentId: string;
  questionId: string;
  submittedAnswer: string;
  mode: 'instant' | 'practice_test' | 'game';
  timeSpentSeconds: number;
}): {
  attempt: StudentAttempt;
  isCorrect: boolean;
  xpEarned: number;
  newAchievement?: Achievement;
} {
  const store = ensureStoreLoaded();
  const q = store.questions.find((item) => item.id === params.questionId);
  if (!q) throw new Error('Không tìm thấy câu hỏi.');

  const { isCorrect, ratio } = gradeQuestionAnswer(q, params.submittedAnswer);
  const attempt: StudentAttempt = {
    id: `att_${crypto.randomUUID().slice(0, 8)}`,
    studentId: params.studentId,
    questionId: q.id,
    unitId: q.unitId,
    topicId: q.topicId,
    mode: params.mode,
    submittedAnswer: params.submittedAnswer,
    isCorrect,
    scoreEarned: ratio,
    timeSpentSeconds: Math.max(1, params.timeSpentSeconds || 15),
    createdAt: new Date().toISOString(),
  };
  store.studentAttempts.push(attempt);

  // Update LearningProgress
  let lp = store.learningProgress.find(
    (item) => item.studentId === params.studentId && item.unitId === q.unitId && item.topicId === q.topicId
  );
  if (!lp) {
    lp = {
      id: `lp_${params.studentId}_${q.unitId}_${q.topicId}`,
      studentId: params.studentId,
      unitId: q.unitId,
      topicId: q.topicId,
      attempts: 0,
      correct: 0,
      accuracyPercent: 0,
      timeSpentSeconds: 0,
      updatedAt: new Date().toISOString(),
    };
    store.learningProgress.push(lp);
  }
  lp.attempts += 1;
  if (isCorrect) lp.correct += 1;
  lp.accuracyPercent = Math.round((lp.correct / lp.attempts) * 100);
  lp.timeSpentSeconds += attempt.timeSpentSeconds;
  lp.updatedAt = new Date().toISOString();

  // Update MistakeNotebook
  const existingMistake = store.mistakeNotebook.find(
    (m) => m.studentId === params.studentId && m.questionId === q.id
  );
  if (!isCorrect) {
    if (existingMistake) {
      existingMistake.attemptsCount += 1;
      existingMistake.lastStudentAnswer = params.submittedAnswer;
      existingMistake.resolved = false;
      existingMistake.lastAttemptAt = new Date().toISOString();
    } else {
      const entry: MistakeEntry = {
        id: `mistake_${crypto.randomUUID().slice(0, 8)}`,
        studentId: params.studentId,
        questionId: q.id,
        unitId: q.unitId,
        topicId: q.topicId,
        lastStudentAnswer: params.submittedAnswer,
        attemptsCount: 1,
        resolved: false,
        lastAttemptAt: new Date().toISOString(),
      };
      store.mistakeNotebook.unshift(entry);
    }
  } else if (existingMistake && !existingMistake.resolved) {
    existingMistake.resolved = true;
    existingMistake.lastAttemptAt = new Date().toISOString();
  }

  // Update XP & Adaptive Level
  const profile = store.studentProfiles.find((p) => p.userId === params.studentId);
  const xpEarned = isCorrect ? (params.mode === 'game' ? 20 : 15) : 5; // Reward effort too!
  let newAchievement: Achievement | undefined;

  if (profile) {
    profile.xp += xpEarned;
    profile.lastActiveAt = new Date().toISOString();
    const myProgress = store.learningProgress.filter((p) => p.studentId === params.studentId);
    const totalAttempts = myProgress.reduce((s, p) => s + p.attempts, 0);
    const totalCorrect = myProgress.reduce((s, p) => s + p.correct, 0);
    const overallAcc = totalAttempts > 0 ? (totalCorrect / totalAttempts) * 100 : 50;
    if (totalAttempts >= 5) {
      profile.adaptiveLevel = overallAcc < 50 ? 1 : overallAcc <= 80 ? 2 : 3;
    }

    const hasResolvedMistake = existingMistake?.resolved;
    if (
      hasResolvedMistake &&
      !store.achievements.some((a) => a.studentId === params.studentId && a.code === 'MISTAKE_CONQUEROR')
    ) {
      newAchievement = {
        id: `ach_${crypto.randomUUID().slice(0, 8)}`,
        studentId: params.studentId,
        code: 'MISTAKE_CONQUEROR',
        titleVi: 'Chinh phục lỗi sai',
        descriptionVi: 'Làm đúng lại một câu hỏi từng mắc lỗi trong Sổ tay lỗi sai.',
        xpReward: 75,
        earnedAt: new Date().toISOString(),
      };
      store.achievements.push(newAchievement);
      profile.xp += 75;
    }
  }

  persistStore();
  return { attempt, isCorrect, xpEarned, newAchievement };
}

export function submitExamAttempt(params: {
  studentId: string;
  examId: string;
  answers: Record<string, string>;
  durationUsedSeconds: number;
}): ExamResult {
  const store = ensureStoreLoaded();
  const exam = store.exams.find((e) => e.id === params.examId);
  if (!exam) throw new Error('Không tìm thấy đề thi.');

  let mcScore = 0;
  let mcMaxScore = 0;
  let writtenScore = 0;
  let writtenMaxScore = 0;
  let correctCount = 0;
  const writtenResponses: WrittenResponse[] = [];
  const resultId = `res_${crypto.randomUUID().slice(0, 8)}`;

  for (const item of exam.items) {
    const q = store.questions.find((qq) => qq.id === item.questionId);
    if (!q) continue;

    const studentAns = params.answers[q.id] ?? '';
    const { isCorrect, ratio } = gradeQuestionAnswer(q, studentAns);
    const earned = Number((item.points * ratio).toFixed(2));

    if (item.section === 'A_MC') {
      mcMaxScore += item.points;
      mcScore += earned;
    } else {
      writtenMaxScore += item.points;
      writtenScore += earned;
      writtenResponses.push({
        id: `wr_${crypto.randomUUID().slice(0, 8)}`,
        examResultId: resultId,
        questionId: q.id,
        studentAnswer: studentAns,
        maxPoints: item.points,
        autoScore: earned,
        status: q.questionType === 'open_writing' ? 'ai_provisional' : 'auto_graded',
      });
    }

    if (isCorrect) correctCount += 1;

    // Also record attempt & update progress/mistake notebook
    recordPracticeAttempt({
      studentId: params.studentId,
      questionId: q.id,
      submittedAnswer: studentAns,
      mode: 'practice_test',
      timeSpentSeconds: Math.max(10, Math.round(params.durationUsedSeconds / Math.max(1, exam.items.length))),
    });
  }

  const result: ExamResult = {
    id: resultId,
    examId: exam.id,
    examTitle: exam.title,
    studentId: params.studentId,
    mcScore: Number(mcScore.toFixed(2)),
    mcMaxScore: Number(mcMaxScore.toFixed(2)),
    writtenScore: Number(writtenScore.toFixed(2)),
    writtenMaxScore: Number(writtenMaxScore.toFixed(2)),
    totalScore: Number((mcScore + writtenScore).toFixed(2)),
    totalMaxScore: Number((mcMaxScore + writtenMaxScore).toFixed(2)),
    correctCount,
    totalQuestions: exam.items.length,
    durationUsedSeconds: params.durationUsedSeconds,
    answers: params.answers,
    writtenResponses,
    submittedAt: new Date().toISOString(),
  };

  store.examResults.unshift(result);

  const profile = store.studentProfiles.find((p) => p.userId === params.studentId);
  if (profile) {
    profile.xp += 50;
  }

  persistStore();
  return result;
}

export function updateWrittenGradeByTeacher(params: {
  resultId: string;
  writtenResponseId: string;
  finalScore: number;
  commentVi: string;
}): ExamResult {
  const store = ensureStoreLoaded();
  const res = store.examResults.find((r) => r.id === params.resultId);
  if (!res) throw new Error('Không tìm thấy kết quả bài thi.');
  const wr = res.writtenResponses.find((w) => w.id === params.writtenResponseId);
  if (!wr) throw new Error('Không tìm thấy câu trả lời tự luận.');

  wr.teacherFinalScore = Math.max(0, Math.min(wr.maxPoints, params.finalScore));
  wr.teacherCommentVi = params.commentVi;
  wr.status = 'teacher_finalized';

  res.writtenScore = Number(
    res.writtenResponses
      .reduce((sum, item) => sum + (item.teacherFinalScore ?? item.autoScore), 0)
      .toFixed(2)
  );
  res.totalScore = Number((res.mcScore + res.writtenScore).toFixed(2));
  persistStore();
  return res;
}

export function getStudentDashboard(studentId: string): StudentDashboardPayload {
  const store = ensureStoreLoaded();
  const userRaw = store.users.find((u) => u.id === studentId);
  if (!userRaw) throw new Error('Không tìm thấy tài khoản học sinh.');
  const profile = store.studentProfiles.find((p) => p.userId === studentId);
  if (!profile) throw new Error('Không tìm thấy hồ sơ học sinh.');

  const progress = store.learningProgress.filter((p) => p.studentId === studentId);
  const recentResults = store.examResults
    .filter((r) => r.studentId === studentId)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const mistakes = store.mistakeNotebook
    .filter((m) => m.studentId === studentId)
    .sort((a, b) => b.lastAttemptAt.localeCompare(a.lastAttemptAt));
  const achievements = store.achievements.filter((a) => a.studentId === studentId);
  const assignments = store.assignments.filter((a) => a.classId === profile.classId);

  // Adaptive Engine calculation
  const unitStats: Record<UnitId, { attempts: number; correct: number }> = {
    unit4: { attempts: 0, correct: 0 },
    unit5: { attempts: 0, correct: 0 },
    unit6: { attempts: 0, correct: 0 },
  };
  const topicStats: Record<TopicId, { attempts: number; correct: number }> = {
    pronunciation: { attempts: 0, correct: 0 },
    word_stress: { attempts: 0, correct: 0 },
    vocabulary: { attempts: 0, correct: 0 },
    grammar: { attempts: 0, correct: 0 },
    written: { attempts: 0, correct: 0 },
  };

  for (const p of progress) {
    unitStats[p.unitId].attempts += p.attempts;
    unitStats[p.unitId].correct += p.correct;
    topicStats[p.topicId].attempts += p.attempts;
    topicStats[p.topicId].correct += p.correct;
  }

  let weakestUnit: UnitId = 'unit5';
  let minUnitAcc = 101;
  for (const u of Object.keys(unitStats) as UnitId[]) {
    const st = unitStats[u];
    const acc = st.attempts > 0 ? (st.correct / st.attempts) * 100 : 50;
    if (acc < minUnitAcc) {
      minUnitAcc = acc;
      weakestUnit = u;
    }
  }

  let weakestTopic: TopicId = 'grammar';
  let minTopicAcc = 101;
  for (const t of Object.keys(topicStats) as TopicId[]) {
    const st = topicStats[t];
    const acc = st.attempts > 0 ? (st.correct / st.attempts) * 100 : 50;
    if (acc < minTopicAcc) {
      minTopicAcc = acc;
      weakestTopic = t;
    }
  }

  const level = profile.adaptiveLevel;
  const levelLabelVi =
    level === 1
      ? 'LEVEL 1 – CƠ BẢN (Củng cố nền tảng)'
      : level === 2
        ? 'LEVEL 2 – TRUNG BÌNH (Luyện tập chuẩn đề)'
        : 'LEVEL 3 – NÂNG CAO (Thử thách điểm 9–10)';

  const unitLabel = weakestUnit === 'unit4' ? 'Unit 4 (Music & Arts)' : weakestUnit === 'unit5' ? 'Unit 5 (Food & Drink)' : 'Unit 6 (A Visit to a School)';
  const topicLabelMap: Record<TopicId, string> = {
    pronunciation: 'Phát âm',
    word_stress: 'Trọng âm',
    vocabulary: 'Từ vựng',
    grammar: 'Ngữ pháp',
    written: 'Tự luận',
  };

  const targetDiff = level === 1 ? 'level1_basic' : level === 2 ? 'level2_intermediate' : 'level3_advanced';
  const suggestedQuestions = store.questions
    .filter((q) => q.approved && q.unitId === weakestUnit && (q.topicId === weakestTopic || q.difficulty === targetDiff))
    .slice(0, 5)
    .map((q) => q.id);

  const nextTaskTitleVi =
    minTopicAcc < 50
      ? `Ôn lại kiến thức nền ${topicLabelMap[weakestTopic]} – ${unitLabel}`
      : minTopicAcc <= 80
        ? `Luyện tập trọng tâm ${topicLabelMap[weakestTopic]} – ${unitLabel}`
        : `Thử sức bộ câu hỏi nâng cao ${unitLabel}`;

  const nextTaskReasonVi =
    `Dựa trên ${progress.reduce((s, p) => s + p.attempts, 0)} lượt làm bài gần nhất, độ chính xác ở ${unitLabel} (${Math.round(minUnitAcc)}%) và chuyên đề ${topicLabelMap[weakestTopic]} (${Math.round(minTopicAcc)}%) cần được ưu tiên củng cố để tối ưu điểm thi học kỳ.`;

  return {
    user: sanitizeUser(userRaw),
    profile,
    progress,
    recentResults,
    mistakes,
    achievements,
    assignments,
    adaptiveRecommendation: {
      level,
      levelLabelVi,
      weakestUnit,
      weakestTopic,
      nextTaskTitleVi,
      nextTaskReasonVi,
      suggestedQuestionIds: suggestedQuestions,
    },
  };
}

export function getTeacherOverview(filters?: { classId?: string; unitId?: string; topicId?: string }): TeacherOverviewPayload {
  const store = ensureStoreLoaded();
  const classes = store.classes.map((cls) => ({
    ...cls,
    studentCount: store.studentProfiles.filter((sp) => sp.classId === cls.id).length,
  }));

  const filteredProfiles = store.studentProfiles.filter((sp) =>
    !filters?.classId || filters.classId === 'all' ? true : sp.classId === filters.classId
  );

  const students = filteredProfiles.map((profile) => {
    const userRaw = store.users.find((u) => u.id === profile.userId)!;
    const myProgress = store.learningProgress.filter((p) => p.studentId === profile.userId);
    const calcUnitScore = (uId: UnitId) => {
      const items = myProgress.filter((p) => p.unitId === uId);
      const att = items.reduce((s, i) => s + i.attempts, 0);
      const cor = items.reduce((s, i) => s + i.correct, 0);
      return att > 0 ? Number(((cor / att) * 10).toFixed(1)) : 0;
    };
    const myResults = store.examResults.filter((r) => r.studentId === profile.userId);
    const unit4Score = calcUnitScore('unit4');
    const unit5Score = calcUnitScore('unit5');
    const unit6Score = calcUnitScore('unit6');
    const overallScore =
      myResults.length > 0
        ? Number((myResults.reduce((s, r) => s + r.totalScore, 0) / myResults.length).toFixed(2))
        : Number(((unit4Score + unit5Score + unit6Score) / 3).toFixed(2));
    const totalAttempts = myProgress.reduce((s, i) => s + i.attempts, 0);
    const completionRate = Math.min(100, Math.round((totalAttempts / 90) * 100));
    const trend: 'up' | 'stable' | 'down' =
      overallScore >= 8 ? 'up' : overallScore >= 6 ? 'stable' : 'down';

    return {
      user: sanitizeUser(userRaw),
      profile,
      unit4Score,
      unit5Score,
      unit6Score,
      overallScore,
      completionRate,
      completedExams: myResults.length,
      trend,
    };
  });

  const studentIdsSet = new Set(filteredProfiles.map((p) => p.userId));
  const filteredResults = store.examResults.filter((r) => studentIdsSet.has(r.studentId));
  const filteredProgress = store.learningProgress.filter((p) => {
    if (!studentIdsSet.has(p.studentId)) return false;
    if (filters?.unitId && filters.unitId !== 'all' && p.unitId !== filters.unitId) return false;
    if (filters?.topicId && filters.topicId !== 'all' && p.topicId !== filters.topicId) return false;
    return true;
  });

  const averageScore =
    students.length > 0
      ? Number((students.reduce((s, st) => s + st.overallScore, 0) / students.length).toFixed(2))
      : 0;

  const completionRate =
    students.length > 0
      ? Math.round((students.filter((st) => st.completedExams > 0).length / students.length) * 100)
      : 0;

  const activeStudents = students.filter((st) => st.completionRate > 40).length;

  const unitAnalytics: { unitId: UnitId; name: string; avgAccuracy: number }[] = (
    [
      { unitId: 'unit4', name: 'Unit 4: Music & Arts' },
      { unitId: 'unit5', name: 'Unit 5: Food & Drink' },
      { unitId: 'unit6', name: 'Unit 6: School Visit' },
    ] as const
  ).map((u) => {
    const items = filteredProgress.filter((p) => p.unitId === u.unitId);
    const att = items.reduce((s, i) => s + i.attempts, 0);
    const cor = items.reduce((s, i) => s + i.correct, 0);
    return {
      unitId: u.unitId,
      name: u.name,
      avgAccuracy: att > 0 ? Math.round((cor / att) * 100) : 0,
    };
  });

  const topicLabels: Record<TopicId, string> = {
    pronunciation: 'Phát âm',
    word_stress: 'Trọng âm',
    vocabulary: 'Từ vựng',
    grammar: 'Ngữ pháp',
    written: 'Tự luận',
  };

  const topicAnalytics = (Object.keys(topicLabels) as TopicId[]).map((t) => {
    const items = filteredProgress.filter((p) => p.topicId === t);
    const att = items.reduce((s, i) => s + i.attempts, 0);
    const cor = items.reduce((s, i) => s + i.correct, 0);
    return {
      topicId: t,
      name: topicLabels[t],
      avgAccuracy: att > 0 ? Math.round((cor / att) * 100) : 0,
    };
  });

  const mcItems = filteredProgress.filter((p) => p.topicId !== 'written');
  const wrItems = filteredProgress.filter((p) => p.topicId === 'written');
  const calcAcc = (arr: typeof filteredProgress) => {
    const att = arr.reduce((s, i) => s + i.attempts, 0);
    const cor = arr.reduce((s, i) => s + i.correct, 0);
    return att > 0 ? Math.round((cor / att) * 100) : 0;
  };

  const questionTypeAnalytics = [
    { type: 'Trắc nghiệm (MC)', avgAccuracy: calcAcc(mcItems), count: mcItems.reduce((s, i) => s + i.attempts, 0) },
    { type: 'Tự luận (Written)', avgAccuracy: calcAcc(wrItems), count: wrItems.reduce((s, i) => s + i.attempts, 0) },
  ];

  const difficultyDistribution = [
    { difficulty: 'Level 1 (Cơ bản)', count: store.questions.filter((q) => q.difficulty === 'level1_basic').length },
    { difficulty: 'Level 2 (Trung bình)', count: store.questions.filter((q) => q.difficulty === 'level2_intermediate').length },
    { difficulty: 'Level 3 (Nâng cao)', count: store.questions.filter((q) => q.difficulty === 'level3_advanced').length },
  ];

  // Aggregate common mistakes from actual MistakeNotebook records
  const mistakeCounts = new Map<string, number>();
  store.mistakeNotebook
    .filter((m) => studentIdsSet.has(m.studentId))
    .forEach((m) => {
      if (filters?.unitId && filters.unitId !== 'all' && m.unitId !== filters.unitId) return;
      if (filters?.topicId && filters.topicId !== 'all' && m.topicId !== filters.topicId) return;
      mistakeCounts.set(m.questionId, (mistakeCounts.get(m.questionId) || 0) + m.attemptsCount);
    });

  const commonMistakes = Array.from(mistakeCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([questionId, wrongCount]) => {
      const q = store.questions.find((item) => item.id === questionId);
      return {
        questionId,
        promptEn: q?.promptEn || questionId,
        unitId: q?.unitId || 'unit5',
        topicId: q?.topicId || 'grammar',
        wrongCount,
        knowledgeRuleVi: q?.knowledgeRuleVi || '',
      };
    });

  // Group exam results by submission date
  const timelineMap = new Map<string, { total: number; count: number }>();
  filteredResults.forEach((r) => {
    const day = r.submittedAt.slice(0, 10);
    const cur = timelineMap.get(day) || { total: 0, count: 0 };
    cur.total += r.totalScore;
    cur.count += 1;
    timelineMap.set(day, cur);
  });
  const progressTimeline = Array.from(timelineMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, val]) => ({
      date: date.slice(5),
      avgScore: Number((val.total / val.count).toFixed(2)),
      attempts: val.count,
    }));

  return {
    classes,
    students,
    totalStudents: students.length,
    activeStudents,
    averageScore,
    completionRate,
    completedAssignments: store.assignments.length * Math.max(1, Math.round(students.length * 0.75)),
    completedMockExams: filteredResults.length,
    unitAnalytics,
    topicAnalytics,
    questionTypeAnalytics,
    difficultyDistribution,
    commonMistakes,
    progressTimeline,
  };
}

export function getLeaderboard(classId?: string) {
  const store = ensureStoreLoaded();
  return store.studentProfiles
    .filter((sp) => (!classId || classId === 'all' ? true : sp.classId === classId))
    .map((sp) => {
      const u = store.users.find((item) => item.id === sp.userId);
      return {
        studentId: sp.userId,
        name: u?.name || sp.studentCode,
        className: sp.className,
        xp: sp.xp,
        streakDays: sp.streakDays,
        adaptiveLevel: sp.adaptiveLevel,
      };
    })
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 15);
}

export function getAllExamResultsForTeacher(classId?: string): (ExamResult & { studentName: string; className: string })[] {
  const store = ensureStoreLoaded();
  return store.examResults
    .map((r) => {
      const u = store.users.find((uu) => uu.id === r.studentId);
      const sp = store.studentProfiles.find((pp) => pp.userId === r.studentId);
      return {
        ...r,
        studentName: u?.name || r.studentId,
        className: sp?.className || '',
        classId: sp?.classId || '',
      };
    })
    .filter((r) => (!classId || classId === 'all' ? true : r.classId === classId))
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}
