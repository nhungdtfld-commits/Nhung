import {
  Achievement,
  Assignment,
  ClassMember,
  Classroom,
  Exam,
  ExamQuestion,
  ExamResult,
  LearningProgress,
  MistakeEntry,
  Question,
  StudentAttempt,
  StudentProfile,
  TeacherMaterial,
  TeacherProfile,
  TopicId,
  UnitId,
  User,
} from '../types/domain';
import { INITIAL_QUESTIONS } from './questionBank';

export interface DemoDatabaseState {
  users: (User & { passwordHash: string })[];
  studentProfiles: StudentProfile[];
  teacherProfiles: TeacherProfile[];
  classes: Classroom[];
  classMembers: ClassMember[];
  questions: Question[];
  exams: Exam[];
  assignments: Assignment[];
  studentAttempts: StudentAttempt[];
  examResults: ExamResult[];
  mistakeNotebook: MistakeEntry[];
  learningProgress: LearningProgress[];
  achievements: Achievement[];
  teacherMaterials: TeacherMaterial[];
}

const LAST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương'];
const MIDDLE_NAMES = ['Minh', 'Bảo', 'Gia', 'Quốc', 'Thảo', 'Khánh', 'Ngọc', 'Anh', 'Đức', 'Tuấn', 'Phương', 'Thanh'];
const FIRST_NAMES = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Huy', 'Khang', 'Linh', 'Long', 'Mai', 'Nam', 'Ngọc', 'Nhi', 'Phong', 'Phúc', 'Quân', 'Quỳnh', 'Trang', 'Vy'];

export function createSeedDatabase(hashPassword: (pwd: string) => string): DemoDatabaseState {
  const teacherPasswordHash = hashPassword('Teacher@123');
  const studentPasswordHash = hashPassword('Student@123');

  const teacherUser: User & { passwordHash: string } = {
    id: 'teacher_huong',
    email: 'teacher@english7.edu.vn',
    name: 'Cô Nguyễn Minh Hương',
    role: 'teacher',
    createdAt: '2026-09-05T08:00:00.000Z',
    isDemo: true,
    passwordHash: teacherPasswordHash,
  };

  const teacherProfiles: TeacherProfile[] = [
    {
      userId: 'teacher_huong',
      department: 'Tổ Ngoại Ngữ - THCS',
      schoolName: 'THCS Chu Văn An (DEMO)',
    },
  ];

  const classes: Classroom[] = [
    { id: 'class_7a1', name: '7A1', grade: 7, academicYear: '2026-2027', teacherId: 'teacher_huong' },
    { id: 'class_7a2', name: '7A2', grade: 7, academicYear: '2026-2027', teacherId: 'teacher_huong' },
  ];

  const users: (User & { passwordHash: string })[] = [teacherUser];
  const studentProfiles: StudentProfile[] = [];
  const classMembers: ClassMember[] = [];
  const studentAttempts: StudentAttempt[] = [];
  const examResults: ExamResult[] = [];
  const mistakeNotebook: MistakeEntry[] = [];
  const learningProgress: LearningProgress[] = [];
  const achievements: Achievement[] = [];

  const mcQuestions = INITIAL_QUESTIONS.filter((q) => q.questionType === 'mcq');
  const wrQuestions = INITIAL_QUESTIONS.filter((q) => q.topicId === 'written');

  // Build 3 realistic exams
  const finalExamMc = mcQuestions.slice(0, 28);
  const finalExamWr = wrQuestions.slice(0, 6);
  const finalExamItems: ExamQuestion[] = [
    ...finalExamMc.map((q, idx) => ({
      id: `eq_final_mc_${idx + 1}`,
      examId: 'exam_final_hk1',
      questionId: q.id,
      section: 'A_MC' as const,
      orderIndex: idx + 1,
      points: 0.25,
    })),
    ...finalExamWr.map((q, idx) => ({
      id: `eq_final_wr_${idx + 1}`,
      examId: 'exam_final_hk1',
      questionId: q.id,
      section: 'B_WRITTEN' as const,
      orderIndex: finalExamMc.length + idx + 1,
      points: 0.5,
    })),
  ];

  const miniU45Mc = mcQuestions.filter((q) => q.unitId === 'unit4' || q.unitId === 'unit5').slice(0, 14);
  const miniU45Wr = wrQuestions.filter((q) => q.unitId === 'unit4' || q.unitId === 'unit5').slice(0, 3);
  const miniU45Items: ExamQuestion[] = [
    ...miniU45Mc.map((q, idx) => ({
      id: `eq_u45_mc_${idx + 1}`,
      examId: 'exam_mid_u45',
      questionId: q.id,
      section: 'A_MC' as const,
      orderIndex: idx + 1,
      points: 0.5,
    })),
    ...miniU45Wr.map((q, idx) => ({
      id: `eq_u45_wr_${idx + 1}`,
      examId: 'exam_mid_u45',
      questionId: q.id,
      section: 'B_WRITTEN' as const,
      orderIndex: miniU45Mc.length + idx + 1,
      points: 1.0,
    })),
  ];

  const u6Mc = mcQuestions.filter((q) => q.unitId === 'unit6').slice(0, 14);
  const u6Wr = wrQuestions.filter((q) => q.unitId === 'unit6').slice(0, 3);
  const u6Items: ExamQuestion[] = [
    ...u6Mc.map((q, idx) => ({
      id: `eq_u6_mc_${idx + 1}`,
      examId: 'exam_focus_u6',
      questionId: q.id,
      section: 'A_MC' as const,
      orderIndex: idx + 1,
      points: 0.5,
    })),
    ...u6Wr.map((q, idx) => ({
      id: `eq_u6_wr_${idx + 1}`,
      examId: 'exam_focus_u6',
      questionId: q.id,
      section: 'B_WRITTEN' as const,
      orderIndex: u6Mc.length + idx + 1,
      points: 1.0,
    })),
  ];

  const exams: Exam[] = [
    {
      id: 'exam_final_hk1',
      title: 'Đề thi thử Học kỳ I – Tiếng Anh 7 Global Success (Chuẩn 70/30)',
      descriptionVi: 'Cấu trúc chuẩn 10 điểm: 28 câu trắc nghiệm (7.0 điểm) + 6 câu tự luận Unit 4, 5, 6 (3.0 điểm).',
      durationMinutes: 45,
      totalPoints: 10,
      mcWeightPercent: 70,
      writtenWeightPercent: 30,
      unitIds: ['unit4', 'unit5', 'unit6'],
      createdBy: 'teacher_huong',
      isPublished: true,
      isDemo: true,
      createdAt: '2026-11-28T08:00:00.000Z',
      items: finalExamItems,
    },
    {
      id: 'exam_mid_u45',
      title: 'Đề kiểm tra tổng hợp Unit 4 & Unit 5 (70/30)',
      descriptionVi: 'Trọng tâm Music & Arts và Food & Drink: 14 câu trắc nghiệm (7.0 điểm) + 3 câu tự luận (3.0 điểm).',
      durationMinutes: 30,
      totalPoints: 10,
      mcWeightPercent: 70,
      writtenWeightPercent: 30,
      unitIds: ['unit4', 'unit5'],
      createdBy: 'teacher_huong',
      isPublished: true,
      isDemo: true,
      createdAt: '2026-11-25T08:00:00.000Z',
      items: miniU45Items,
    },
    {
      id: 'exam_focus_u6',
      title: 'Đề chuyên đề Unit 6 – A Visit to a School',
      descriptionVi: 'Kiểm tra từ vựng trường học, âm /tʃ/-/dʒ/ và giới từ thời gian/nơi chốn in/on/at.',
      durationMinutes: 25,
      totalPoints: 10,
      mcWeightPercent: 70,
      writtenWeightPercent: 30,
      unitIds: ['unit6'],
      createdBy: 'teacher_huong',
      isPublished: true,
      isDemo: true,
      createdAt: '2026-12-01T08:00:00.000Z',
      items: u6Items,
    },
  ];

  const assignments: Assignment[] = [
    {
      id: 'assign_u4_comp',
      title: 'Bài tập cuối tuần: So sánh like / different from / as...as (Unit 4)',
      classId: 'class_7a1',
      unitId: 'unit4',
      topicId: 'grammar',
      dueDate: '2026-12-12',
      questionIds: ['q_u4_gr_1', 'q_u4_gr_2', 'q_u4_gr_3', 'q_u4_gr_4', 'q_u4_wr_1'],
      createdBy: 'teacher_huong',
      createdAt: '2026-12-03T08:00:00.000Z',
    },
    {
      id: 'assign_u5_quant',
      title: 'Ôn tập lượng từ: How much / How many / Some / Any (Unit 5)',
      classId: 'class_7a1',
      unitId: 'unit5',
      topicId: 'grammar',
      dueDate: '2026-12-14',
      questionIds: ['q_u5_gr_1', 'q_u5_gr_2', 'q_u5_gr_3', 'q_u5_gr_4', 'q_u5_wr_1'],
      createdBy: 'teacher_huong',
      createdAt: '2026-12-04T08:00:00.000Z',
    },
    {
      id: 'assign_u6_prep',
      title: 'Luyện tập Giới từ in/on/at và Phát âm /tʃ/-/dʒ/ (Unit 6)',
      classId: 'class_7a2',
      unitId: 'unit6',
      topicId: 'all',
      dueDate: '2026-12-15',
      questionIds: ['q_u6_pr_1', 'q_u6_pr_2', 'q_u6_gr_1', 'q_u6_gr_2', 'q_u6_wr_1'],
      createdBy: 'teacher_huong',
      createdAt: '2026-12-05T08:00:00.000Z',
    },
  ];

  const units: UnitId[] = ['unit4', 'unit5', 'unit6'];
  const topics: TopicId[] = ['pronunciation', 'word_stress', 'vocabulary', 'grammar', 'written'];

  // Create 48 demo students (24 in 7A1, 24 in 7A2)
  for (let i = 1; i <= 48; i++) {
    const classId = i <= 24 ? 'class_7a1' : 'class_7a2';
    const className = i <= 24 ? '7A1' : '7A2';
    const studentId = `student_${i}`;

    let fullName = '';
    if (i === 1) fullName = 'Trần Bảo Ngọc';
    else if (i === 2) fullName = 'Lê Gia Huy';
    else {
      const ln = LAST_NAMES[(i * 3) % LAST_NAMES.length];
      const mn = MIDDLE_NAMES[(i * 5) % MIDDLE_NAMES.length];
      const fn = FIRST_NAMES[(i * 7) % FIRST_NAMES.length];
      fullName = `${ln} ${mn} ${fn}`;
    }

    users.push({
      id: studentId,
      email: `student${i}@english7.edu.vn`,
      name: fullName,
      role: 'student',
      createdAt: '2026-09-06T08:00:00.000Z',
      isDemo: true,
      passwordHash: studentPasswordHash,
    });

    // Deterministic proficiency band so teacher analytics look realistic
    const tier = i % 5 === 0 ? 3 : i % 3 === 0 ? 1 : 2;
    const baseAcc = tier === 3 ? 86 : tier === 2 ? 71 : 47;

    studentProfiles.push({
      userId: studentId,
      studentCode: `HS7${className.slice(1)}${String(i).padStart(2, '0')}`,
      classId,
      className,
      xp: 320 + ((i * 67) % 900),
      streakDays: 2 + (i % 12),
      adaptiveLevel: tier as 1 | 2 | 3,
      targetScore: tier === 3 ? 9.5 : tier === 2 ? 8.5 : 7.5,
      lastActiveAt: `2026-12-0${1 + (i % 6)}T14:20:00.000Z`,
    });

    classMembers.push({
      id: `cm_${i}`,
      classId,
      studentId,
      joinedAt: '2026-09-06T08:00:00.000Z',
    });

    // Learning progress across units and topics
    units.forEach((uId, uIdx) => {
      topics.forEach((tId, tIdx) => {
        const offset = ((i + uIdx * 3 + tIdx * 5) % 19) - 9;
        // Make student_1 slightly weaker on unit5 grammar & unit6 pronunciation so AI recommends clear tasks!
        let acc = Math.max(32, Math.min(98, baseAcc + offset));
        if (i === 1 && uId === 'unit5' && tId === 'grammar') acc = 46;
        if (i === 1 && uId === 'unit6' && tId === 'pronunciation') acc = 58;
        if (i === 1 && uId === 'unit4') acc = 84;

        const attempts = 6 + ((i + uIdx + tIdx) % 8);
        const correct = Math.round((acc / 100) * attempts);
        learningProgress.push({
          id: `lp_${studentId}_${uId}_${tId}`,
          studentId,
          unitId: uId,
          topicId: tId,
          attempts,
          correct,
          accuracyPercent: Math.round((correct / attempts) * 100),
          timeSpentSeconds: attempts * 45,
          updatedAt: '2026-12-06T10:00:00.000Z',
        });
      });
    });

    // Seed sample exam results for 42 of 48 students so dashboard shows realistic completion rate (87.5%)
    if (i <= 42) {
      const mcRatio = Math.min(0.96, Math.max(0.42, (baseAcc + ((i % 7) - 3) * 3) / 100));
      const wrRatio = Math.min(0.95, Math.max(0.35, mcRatio - 0.06));
      const mcCorrect = Math.round(mcRatio * 28);
      const mcScore = Number((mcCorrect * 0.25).toFixed(2));
      const wrScore = Number((Math.round(wrRatio * 6) * 0.5).toFixed(2));
      const totalScore = Number((mcScore + wrScore).toFixed(2));

      examResults.push({
        id: `res_final_${studentId}`,
        examId: 'exam_final_hk1',
        examTitle: exams[0].title,
        studentId,
        mcScore,
        mcMaxScore: 7.0,
        writtenScore: wrScore,
        writtenMaxScore: 3.0,
        totalScore,
        totalMaxScore: 10.0,
        correctCount: mcCorrect + Math.round(wrScore / 0.5),
        totalQuestions: 34,
        durationUsedSeconds: 1850 + (i % 10) * 55,
        answers: {},
        writtenResponses: [],
        submittedAt: `2026-12-0${1 + (i % 6)}T15:30:00.000Z`,
      });

      if (i <= 20) {
        const mScore = Number(Math.min(9.75, Math.max(4.5, totalScore - 0.5 + (i % 3) * 0.4)).toFixed(2));
        examResults.push({
          id: `res_u45_${studentId}`,
          examId: 'exam_mid_u45',
          examTitle: exams[1].title,
          studentId,
          mcScore: Number((mScore * 0.7).toFixed(2)),
          mcMaxScore: 7.0,
          writtenScore: Number((mScore * 0.3).toFixed(2)),
          writtenMaxScore: 3.0,
          totalScore: mScore,
          totalMaxScore: 10.0,
          correctCount: Math.round((mScore / 10) * 17),
          totalQuestions: 17,
          durationUsedSeconds: 1120 + i * 20,
          answers: {},
          writtenResponses: [],
          submittedAt: '2026-11-29T09:15:00.000Z',
        });
      }
    }

    // Seed common mistakes into MistakeNotebook & StudentAttempts so teacher analytics reflect real data
    const sampleWrongIds =
      i % 3 === 0
        ? ['q_u5_gr_3', 'q_u6_gr_4', 'q_u4_pr_3']
        : i % 2 === 0
          ? ['q_u5_gr_4', 'q_u4_gr_4', 'q_u6_pr_2']
          : ['q_u5_gr_3', 'q_u6_gr_2', 'q_u5_pr_1'];

    sampleWrongIds.forEach((qId, idx) => {
      const q = INITIAL_QUESTIONS.find((item) => item.id === qId);
      if (!q) return;
      const wrongOpt = q.options.find((o) => !o.isCorrect)?.label || 'A';
      studentAttempts.push({
        id: `att_${studentId}_${qId}`,
        studentId,
        questionId: qId,
        unitId: q.unitId,
        topicId: q.topicId,
        mode: 'practice_test',
        submittedAnswer: wrongOpt,
        isCorrect: false,
        scoreEarned: 0,
        timeSpentSeconds: 38 + idx * 7,
        createdAt: '2026-12-05T16:10:00.000Z',
      });
      mistakeNotebook.push({
        id: `mistake_${studentId}_${qId}`,
        studentId,
        questionId: qId,
        unitId: q.unitId,
        topicId: q.topicId,
        lastStudentAnswer: wrongOpt,
        attemptsCount: 1 + (i % 2),
        resolved: false,
        lastAttemptAt: '2026-12-05T16:10:00.000Z',
      });
    });

    achievements.push({
      id: `ach_${studentId}_first`,
      studentId,
      code: 'FIRST_STEPS',
      titleVi: 'Khởi động Global Success',
      descriptionVi: 'Hoàn thành bài luyện tập đầu tiên trên hệ thống.',
      xpReward: 50,
      earnedAt: '2026-11-20T10:00:00.000Z',
    });

    if (tier >= 2) {
      achievements.push({
        id: `ach_${studentId}_streak`,
        studentId,
        code: 'CONSISTENT_LEARNER',
        titleVi: 'Chiến binh chăm chỉ',
        descriptionVi: 'Duy trì chuỗi học tập liên tục và cải thiện điểm số.',
        xpReward: 100,
        earnedAt: '2026-12-02T10:00:00.000Z',
      });
    }
  }

  const teacherMaterials: TeacherMaterial[] = [
    {
      id: 'mat_u4_summary',
      unitId: 'unit4',
      title: 'Đề cương ôn tập Unit 4 – Music and Arts (Bản chuẩn Global Success)',
      summaryVi: 'Tổng hợp cấu trúc so sánh like / different from / (not) as...as và bảng từ vựng nhạc cụ, loại hình nghệ thuật.',
      contentText:
        'Trọng tâm Unit 4: (1) Phát âm /ʃ/ (musician, exhibition, delicious) và /ʒ/ (television, pleasure, leisure, usually). (2) Cấu trúc so sánh: S + V + like + N; A + be + different from + B; S + be + (not) as + adj + as + O. Lưu ý không dùng "more" trong cấu trúc as...as.',
      fileName: 'De_cuong_Unit4_Global_Success_7.pdf',
      uploadedBy: 'teacher_huong',
      createdAt: '2026-11-20T08:00:00.000Z',
    },
    {
      id: 'mat_u5_summary',
      unitId: 'unit5',
      title: 'Phiếu học tập Unit 5 – Danh từ đếm được & Lượng từ',
      summaryVi: 'Phân biệt a/an/some/any và How much/How many kèm danh sách đơn vị chứa (carton, bottle, kilo, teaspoon).',
      contentText:
        'Trọng tâm Unit 5: (1) Phát âm /ɒ/ (hot, pot, omelette, bottle) và /ɔː/ (pork, sauce, fork, water). (2) Câu mời "Would you like some...?" luôn dùng some. (3) How many + đơn vị số nhiều (bottles of water, kilos of beef); How much + N không đếm được.',
      fileName: 'Phieu_ngu_phap_Unit5_7A.docx',
      uploadedBy: 'teacher_huong',
      createdAt: '2026-11-22T08:00:00.000Z',
    },
    {
      id: 'mat_u6_summary',
      unitId: 'unit6',
      title: 'Tài liệu Unit 6 – Văn Miếu Quốc Tử Giám & Giới từ in/on/at',
      summaryVi: 'Hệ thống bảng quy tắc giới từ chỉ thời gian, nơi chốn và các cụm từ về cơ sở vật chất trường học.',
      contentText:
        'Trọng tâm Unit 6: (1) Phát âm /tʃ/ (teacher, chicken, century, literature) và /dʒ/ (gym, subject, village, heritage). (2) Giới từ: on + số tầng (on the second floor), on + ngày cụ thể hoặc thứ+buổi (on Sunday morning, on November 20th); in + năm/tháng/phòng (in 1070, in the library); at + giờ/dịp ngắn (at 7:30 a.m., at break time).',
      fileName: 'Unit6_A_Visit_To_A_School_Notes.pdf',
      uploadedBy: 'teacher_huong',
      createdAt: '2026-11-26T08:00:00.000Z',
    },
  ];

  return {
    users,
    studentProfiles,
    teacherProfiles,
    classes,
    classMembers,
    questions: INITIAL_QUESTIONS,
    exams,
    assignments,
    studentAttempts,
    examResults,
    mistakeNotebook,
    learningProgress,
    achievements,
    teacherMaterials,
  };
}
