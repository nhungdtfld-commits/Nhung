import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { askAiTutor, generateExamDraftWithAi, gradeOpenWritingWithAi } from './server/ai.ts';
import {
  addAssignment,
  addMaterial,
  authenticateUser,
  createClassroom,
  createSession,
  createStudentAccount,
  deleteQuestionById,
  deleteSession,
  getAllExamResultsForTeacher,
  getAssignments,
  getExams,
  getLeaderboard,
  getMaterials,
  getQuestions,
  getStudentDashboard,
  getTeacherOverview,
  getUserById,
  recordPracticeAttempt,
  saveExam,
  submitExamAttempt,
  updateWrittenGradeByTeacher,
  upsertQuestion,
  verifySession,
} from './server/store.ts';
import { Exam, Question, TopicId, UnitId } from './src/types/domain.ts';

interface AuthRequest extends Request {
  auth?: {
    userId: string;
    role: 'student' | 'teacher';
  };
}

function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
  }
  const token = header.slice('Bearer '.length).trim();
  const session = verifySession(token);
  if (!session) {
    return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' });
  }
  req.auth = session;
  next();
}

function requireTeacher(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.auth || req.auth.role !== 'teacher') {
    return res.status(403).json({ error: 'Chỉ tài khoản Giáo viên mới có quyền thực hiện thao tác này.' });
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // ================= AUTH ROUTES =================
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Thiếu email hoặc mật khẩu.' });
    }
    const user = authenticateUser(email, password);
    if (!user) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' });
    }
    const token = createSession(user.id, user.role);
    res.json({ token, user });
  });

  app.post('/api/auth/logout', (req, res) => {
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
      deleteSession(header.slice('Bearer '.length).trim());
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    const user = getUserById(req.auth!.userId);
    if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    res.json({ user });
  });

  // ================= CURRICULUM & QUESTIONS =================
  app.get('/api/questions', requireAuth, (req: AuthRequest, res) => {
    const isTeacher = req.auth!.role === 'teacher';
    const { unitId, topicId, difficulty, search, includeUnapproved } = req.query;
    const questions = getQuestions({
      unitId: typeof unitId === 'string' ? unitId : undefined,
      topicId: typeof topicId === 'string' ? topicId : undefined,
      difficulty: typeof difficulty === 'string' ? difficulty : undefined,
      search: typeof search === 'string' ? search : undefined,
      approvedOnly: !isTeacher || includeUnapproved !== 'true',
    });
    res.json({ questions });
  });

  app.post('/api/questions', requireAuth, requireTeacher, (req: AuthRequest, res) => {
    const body = req.body as Partial<Question>;
    if (!body.promptEn || !body.unitId || !body.topicId || !body.correctAnswer || !body.explanationVi) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc của câu hỏi.' });
    }
    if (body.questionType === 'mcq') {
      if (!Array.isArray(body.options) || body.options.length !== 4) {
        return res.status(400).json({ error: 'Câu hỏi trắc nghiệm phải có đúng 4 đáp án A, B, C, D.' });
      }
      const correctCount = body.options.filter((o) => o.isCorrect).length;
      if (correctCount !== 1) {
        return res.status(400).json({ error: 'Câu hỏi trắc nghiệm phải có duy nhất 1 đáp án đúng.' });
      }
    }

    const qId = body.id || `q_${Date.now()}`;
    const saved = upsertQuestion({
      id: qId,
      unitId: body.unitId as UnitId,
      topicId: body.topicId as TopicId,
      difficulty: body.difficulty || 'level2_intermediate',
      questionType: body.questionType || 'mcq',
      promptEn: body.promptEn.trim(),
      instructionVi: body.instructionVi?.trim() || 'Chọn đáp án đúng nhất.',
      options: (body.options || []).map((o) => ({ ...o, questionId: qId })),
      correctAnswer: body.correctAnswer.trim(),
      acceptedAnswers:
        body.acceptedAnswers && body.acceptedAnswers.length > 0
          ? body.acceptedAnswers
          : [body.correctAnswer.trim().toLowerCase()],
      markingCriteriaVi: body.markingCriteriaVi,
      explanationVi: body.explanationVi.trim(),
      knowledgeRuleVi: body.knowledgeRuleVi?.trim() || 'Kiến thức trọng tâm Global Success 7.',
      approved: body.approved ?? true,
      isAiGenerated: body.isAiGenerated ?? false,
      createdBy: req.auth!.userId,
      createdAt: body.createdAt || new Date().toISOString(),
    });
    res.json({ question: saved });
  });

  app.post('/api/questions/import', requireAuth, requireTeacher, (req: AuthRequest, res) => {
    const { questions } = req.body as { questions?: Partial<Question>[] };
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'Danh sách câu hỏi nhập vào rỗng.' });
    }
    const imported: Question[] = [];
    for (const item of questions) {
      if (!item.promptEn || !item.correctAnswer || !item.unitId || !item.topicId) continue;
      const qId = `q_imp_${Date.now()}_${imported.length}`;
      imported.push(
        upsertQuestion({
          id: qId,
          unitId: item.unitId as UnitId,
          topicId: item.topicId as TopicId,
          difficulty: item.difficulty || 'level2_intermediate',
          questionType: item.questionType || 'mcq',
          promptEn: item.promptEn,
          instructionVi: item.instructionVi || 'Chọn đáp án đúng nhất.',
          options: (item.options || []).map((o) => ({ ...o, questionId: qId })),
          correctAnswer: item.correctAnswer,
          acceptedAnswers: item.acceptedAnswers || [item.correctAnswer.toLowerCase()],
          explanationVi: item.explanationVi || 'Đáp án theo chuẩn Global Success 7.',
          knowledgeRuleVi: item.knowledgeRuleVi || 'Ôn tập Unit 4–6.',
          approved: true,
          isAiGenerated: false,
          createdBy: req.auth!.userId,
          createdAt: new Date().toISOString(),
        })
      );
    }
    res.json({ importedCount: imported.length, questions: imported });
  });

  app.delete('/api/questions/:id', requireAuth, requireTeacher, (req, res) => {
    const ok = deleteQuestionById(String(req.params.id));
    if (!ok) return res.status(404).json({ error: 'Không tìm thấy câu hỏi.' });
    res.json({ ok: true });
  });

  // ================= MATERIALS =================
  app.get('/api/materials', requireAuth, (req, res) => {
    const unitId = typeof req.query.unitId === 'string' ? req.query.unitId : undefined;
    res.json({ materials: getMaterials(unitId) });
  });

  app.post('/api/materials', requireAuth, requireTeacher, (req: AuthRequest, res) => {
    const { unitId, title, summaryVi, contentText, fileName } = req.body || {};
    if (!unitId || !title || !contentText) {
      return res.status(400).json({ error: 'Thiếu tiêu đề, Unit hoặc nội dung tài liệu.' });
    }
    const material = addMaterial({
      id: `mat_${Date.now()}`,
      unitId,
      title: String(title).trim(),
      summaryVi: String(summaryVi || title).trim(),
      contentText: String(contentText).trim(),
      fileName: fileName ? String(fileName) : undefined,
      uploadedBy: req.auth!.userId,
      createdAt: new Date().toISOString(),
    });
    res.json({ material });
  });

  // ================= STUDENT PORTAL ROUTES =================
  app.get('/api/student/dashboard', requireAuth, (req: AuthRequest, res) => {
    if (req.auth!.role !== 'student') {
      return res.status(403).json({ error: 'Tài khoản giáo viên vui lòng truy cập Bảng điều khiển Giáo viên.' });
    }
    const dashboard = getStudentDashboard(req.auth!.userId);
    res.json(dashboard);
  });

  app.post('/api/student/practice-attempt', requireAuth, (req: AuthRequest, res) => {
    if (req.auth!.role !== 'student') {
      return res.status(403).json({ error: 'Chỉ học sinh mới có thể ghi nhận lượt luyện tập.' });
    }
    const { questionId, submittedAnswer, mode, timeSpentSeconds } = req.body || {};
    if (!questionId || typeof submittedAnswer !== 'string') {
      return res.status(400).json({ error: 'Thiếu mã câu hỏi hoặc câu trả lời.' });
    }
    const result = recordPracticeAttempt({
      studentId: req.auth!.userId,
      questionId,
      submittedAnswer,
      mode: mode || 'instant',
      timeSpentSeconds: Number(timeSpentSeconds || 15),
    });
    res.json(result);
  });

  app.get('/api/exams', requireAuth, (req: AuthRequest, res) => {
    const publishedOnly = req.auth!.role !== 'teacher';
    res.json({ exams: getExams(publishedOnly) });
  });

  app.post('/api/exams', requireAuth, requireTeacher, (req: AuthRequest, res) => {
    const body = req.body as Partial<Exam>;
    if (!body.title || !Array.isArray(body.items) || body.items.length === 0) {
      return res.status(400).json({ error: 'Đề thi cần có tiêu đề và ít nhất 1 câu hỏi.' });
    }
    const totalCalculated = Number(
      body.items.reduce((sum, item) => sum + Number(item.points || 0), 0).toFixed(2)
    );
    const exam: Exam = {
      id: body.id || `exam_${Date.now()}`,
      title: body.title.trim(),
      descriptionVi: body.descriptionVi?.trim() || 'Đề kiểm tra Tiếng Anh 7 Global Success.',
      durationMinutes: Number(body.durationMinutes || 45),
      totalPoints: Number(body.totalPoints || totalCalculated),
      mcWeightPercent: Number(body.mcWeightPercent ?? 70),
      writtenWeightPercent: Number(body.writtenWeightPercent ?? 30),
      unitIds: body.unitIds && body.unitIds.length > 0 ? body.unitIds : ['unit4', 'unit5', 'unit6'],
      createdBy: req.auth!.userId,
      isPublished: body.isPublished ?? true,
      isDemo: false,
      createdAt: body.createdAt || new Date().toISOString(),
      items: body.items,
    };
    res.json({ exam: saveExam(exam) });
  });

  app.post('/api/student/submit-exam', requireAuth, async (req: AuthRequest, res) => {
    if (req.auth!.role !== 'student') {
      return res.status(403).json({ error: 'Chỉ học sinh mới có thể nộp bài thi.' });
    }
    const { examId, answers, durationUsedSeconds } = req.body || {};
    if (!examId || !answers || typeof answers !== 'object') {
      return res.status(400).json({ error: 'Dữ liệu bài nộp không hợp lệ.' });
    }
    const examResult = submitExamAttempt({
      studentId: req.auth!.userId,
      examId,
      answers,
      durationUsedSeconds: Number(durationUsedSeconds || 60),
    });

    // For open_writing responses, attempt Gemini provisional feedback if key is configured
    const allQuestions = getQuestions();
    for (const wr of examResult.writtenResponses) {
      if (wr.status === 'ai_provisional' && wr.studentAnswer.trim().length > 0) {
        const q = allQuestions.find((qq) => qq.id === wr.questionId);
        if (q) {
          try {
            const aiReview = await gradeOpenWritingWithAi({
              promptEn: q.promptEn,
              markingCriteriaVi: q.markingCriteriaVi || q.explanationVi,
              studentAnswer: wr.studentAnswer,
              maxPoints: wr.maxPoints,
            });
            wr.aiSuggestedScore = aiReview.suggestedScore;
            wr.aiFeedbackVi = aiReview.feedbackVi;
          } catch {
            wr.aiFeedbackVi = 'Chấm sơ bộ tự động (chưa kết nối Gemini AI hoặc chờ giáo viên duyệt).';
          }
        }
      }
    }

    res.json({ result: examResult });
  });

  app.get('/api/leaderboard', requireAuth, (req, res) => {
    const classId = typeof req.query.classId === 'string' ? req.query.classId : undefined;
    res.json({ leaderboard: getLeaderboard(classId) });
  });

  // ================= TEACHER MANAGEMENT ROUTES =================
  app.get('/api/teacher/overview', requireAuth, requireTeacher, (req, res) => {
    const classId = typeof req.query.classId === 'string' ? req.query.classId : undefined;
    const unitId = typeof req.query.unitId === 'string' ? req.query.unitId : undefined;
    const topicId = typeof req.query.topicId === 'string' ? req.query.topicId : undefined;
    res.json(getTeacherOverview({ classId, unitId, topicId }));
  });

  app.get('/api/teacher/exam-results', requireAuth, requireTeacher, (req, res) => {
    const classId = typeof req.query.classId === 'string' ? req.query.classId : undefined;
    res.json({ results: getAllExamResultsForTeacher(classId) });
  });

  app.post('/api/teacher/grade-written', requireAuth, requireTeacher, (req, res) => {
    const { resultId, writtenResponseId, finalScore, commentVi } = req.body || {};
    if (!resultId || !writtenResponseId || typeof finalScore !== 'number') {
      return res.status(400).json({ error: 'Thiếu thông tin chấm điểm tự luận.' });
    }
    const updated = updateWrittenGradeByTeacher({
      resultId,
      writtenResponseId,
      finalScore,
      commentVi: String(commentVi || ''),
    });
    res.json({ result: updated });
  });

  app.post('/api/teacher/classes', requireAuth, requireTeacher, (req: AuthRequest, res) => {
    const { name } = req.body || {};
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Tên lớp không hợp lệ.' });
    }
    const classroom = createClassroom(name, req.auth!.userId);
    res.json({ classroom });
  });

  app.post('/api/teacher/students', requireAuth, requireTeacher, (req, res) => {
    const { name, email, password, classId } = req.body || {};
    if (!name || !email || !password || !classId) {
      return res.status(400).json({ error: 'Vui lòng điền đầy đủ họ tên, email, mật khẩu và lớp.' });
    }
    try {
      const student = createStudentAccount({ name, email, password, classId });
      res.json({ student });
    } catch (err: unknown) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Không thể tạo tài khoản học sinh.' });
    }
  });

  app.get('/api/assignments', requireAuth, (req, res) => {
    const classId = typeof req.query.classId === 'string' ? req.query.classId : undefined;
    res.json({ assignments: getAssignments(classId) });
  });

  app.post('/api/assignments', requireAuth, requireTeacher, (req: AuthRequest, res) => {
    const { title, classId, unitId, topicId, dueDate, questionIds } = req.body || {};
    if (!title || !classId || !dueDate || !Array.isArray(questionIds) || questionIds.length === 0) {
      return res.status(400).json({ error: 'Thiếu thông tin bài tập giao về nhà.' });
    }
    const assignment = addAssignment({
      id: `assign_${Date.now()}`,
      title: String(title).trim(),
      classId: String(classId),
      unitId: unitId || 'all',
      topicId: topicId || 'all',
      dueDate: String(dueDate),
      questionIds,
      createdBy: req.auth!.userId,
      createdAt: new Date().toISOString(),
    });
    res.json({ assignment });
  });

  // ================= GEMINI AI ROUTES =================
  app.post('/api/ai/tutor', requireAuth, async (req, res) => {
    try {
      const { message, history, unitId, questionId, quickAction } = req.body || {};
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Vui lòng nhập câu hỏi cho Gia sư AI.' });
      }
      const q = questionId ? getQuestions().find((item) => item.id === questionId) || null : null;
      const reply = await askAiTutor({
        message,
        history,
        unitId,
        questionContext: q,
        quickAction,
      });
      res.json({ reply });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối Gemini AI.';
      res.status(503).json({ error: msg });
    }
  });

  app.post('/api/ai/generate-exam', requireAuth, requireTeacher, async (req, res) => {
    try {
      const { title, unitIds, totalPoints, durationMinutes, mcCount, writtenCount, difficultyFocus } = req.body || {};
      const draft = await generateExamDraftWithAi({
        title: title || 'Đề kiểm tra Tiếng Anh 7 Global Success (Bản nháp AI)',
        unitIds: Array.isArray(unitIds) && unitIds.length > 0 ? unitIds : ['unit4', 'unit5', 'unit6'],
        totalPoints: Number(totalPoints || 10),
        durationMinutes: Number(durationMinutes || 45),
        mcCount: Number(mcCount || 7),
        writtenCount: Number(writtenCount || 3),
        difficultyFocus: difficultyFocus || 'balanced',
      });
      res.json({ draft });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi tạo đề bằng Gemini AI.';
      res.status(503).json({ error: msg });
    }
  });

  // ================= VITE / STATIC SERVING =================
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ENGLISH 7 – FINAL EXAM MASTER running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
