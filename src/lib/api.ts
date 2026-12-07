import {
  Assignment,
  Classroom,
  Exam,
  ExamResult,
  Question,
  StudentDashboardPayload,
  TeacherMaterial,
  TeacherOverviewPayload,
  UnitId,
  User,
} from '../types/domain';
import { AiGeneratedExamDraft } from '../../server/ai';

let memoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Lỗi máy chủ (${res.status})`);
  }
  return data as T;
}

export const api = {
  login: async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    return res.user;
  },

  logout: async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
    }
  },

  getStudentDashboard: () => apiFetch<StudentDashboardPayload>('/api/student/dashboard'),

  getQuestions: (params?: { unitId?: string; topicId?: string; difficulty?: string; search?: string; includeUnapproved?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.unitId) qs.set('unitId', params.unitId);
    if (params?.topicId) qs.set('topicId', params.topicId);
    if (params?.difficulty) qs.set('difficulty', params.difficulty);
    if (params?.search) qs.set('search', params.search);
    if (params?.includeUnapproved) qs.set('includeUnapproved', 'true');
    return apiFetch<{ questions: Question[] }>(`/api/questions?${qs.toString()}`);
  },

  saveQuestion: (question: Partial<Question>) =>
    apiFetch<{ question: Question }>('/api/questions', {
      method: 'POST',
      body: JSON.stringify(question),
    }),

  importQuestions: (questions: Partial<Question>[]) =>
    apiFetch<{ importedCount: number; questions: Question[] }>('/api/questions/import', {
      method: 'POST',
      body: JSON.stringify({ questions }),
    }),

  deleteQuestion: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/questions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getMaterials: (unitId?: string) =>
    apiFetch<{ materials: TeacherMaterial[] }>(`/api/materials${unitId ? `?unitId=${encodeURIComponent(unitId)}` : ''}`),

  addMaterial: (material: { unitId: UnitId; title: string; summaryVi: string; contentText: string; fileName?: string }) =>
    apiFetch<{ material: TeacherMaterial }>('/api/materials', {
      method: 'POST',
      body: JSON.stringify(material),
    }),

  recordAttempt: (payload: {
    questionId: string;
    submittedAnswer: string;
    mode: 'instant' | 'practice_test' | 'game';
    timeSpentSeconds: number;
  }) =>
    apiFetch<{
      isCorrect: boolean;
      xpEarned: number;
      newAchievement?: { titleVi: string; descriptionVi: string };
    }>('/api/student/practice-attempt', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getExams: () => apiFetch<{ exams: Exam[] }>('/api/exams'),

  saveExam: (exam: Partial<Exam>) =>
    apiFetch<{ exam: Exam }>('/api/exams', {
      method: 'POST',
      body: JSON.stringify(exam),
    }),

  submitExam: (payload: { examId: string; answers: Record<string, string>; durationUsedSeconds: number }) =>
    apiFetch<{ result: ExamResult }>('/api/student/submit-exam', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getLeaderboard: (classId?: string) =>
    apiFetch<{
      leaderboard: {
        studentId: string;
        name: string;
        className: string;
        xp: number;
        streakDays: number;
        adaptiveLevel: number;
      }[];
    }>(`/api/leaderboard${classId ? `?classId=${encodeURIComponent(classId)}` : ''}`),

  getTeacherOverview: (filters?: { classId?: string; unitId?: string; topicId?: string }) => {
    const qs = new URLSearchParams();
    if (filters?.classId) qs.set('classId', filters.classId);
    if (filters?.unitId) qs.set('unitId', filters.unitId);
    if (filters?.topicId) qs.set('topicId', filters.topicId);
    return apiFetch<TeacherOverviewPayload>(`/api/teacher/overview?${qs.toString()}`);
  },

  getTeacherExamResults: (classId?: string) =>
    apiFetch<{ results: (ExamResult & { studentName: string; className: string })[] }>(
      `/api/teacher/exam-results${classId ? `?classId=${encodeURIComponent(classId)}` : ''}`
    ),

  gradeWrittenResponse: (payload: { resultId: string; writtenResponseId: string; finalScore: number; commentVi: string }) =>
    apiFetch<{ result: ExamResult }>('/api/teacher/grade-written', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createClass: (name: string) =>
    apiFetch<{ classroom: Classroom }>('/api/teacher/classes', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),

  createStudent: (payload: { name: string; email: string; password: string; classId: string }) =>
    apiFetch<{ student: User }>('/api/teacher/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAssignments: (classId?: string) =>
    apiFetch<{ assignments: Assignment[] }>(`/api/assignments${classId ? `?classId=${encodeURIComponent(classId)}` : ''}`),

  createAssignment: (payload: {
    title: string;
    classId: string;
    unitId: string;
    topicId: string;
    dueDate: string;
    questionIds: string[];
  }) =>
    apiFetch<{ assignment: Assignment }>('/api/assignments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  askTutor: (payload: {
    message: string;
    history?: { role: 'user' | 'model'; text: string }[];
    unitId?: UnitId;
    questionId?: string;
    quickAction?: string;
  }) =>
    apiFetch<{ reply: string }>('/api/ai/tutor', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateAiExam: (payload: {
    title: string;
    unitIds: UnitId[];
    totalPoints: number;
    durationMinutes: number;
    mcCount: number;
    writtenCount: number;
    difficultyFocus: 'balanced' | 'level1_basic' | 'level2_intermediate' | 'level3_advanced';
  }) =>
    apiFetch<{ draft: AiGeneratedExamDraft }>('/api/ai/generate-exam', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
