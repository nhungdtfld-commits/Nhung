export type UserRole = 'student' | 'teacher';

export type UnitId = 'unit4' | 'unit5' | 'unit6';

export type TopicId =
  | 'pronunciation'
  | 'word_stress'
  | 'vocabulary'
  | 'grammar'
  | 'written';

export type QuestionDifficulty =
  | 'level1_basic'
  | 'level2_intermediate'
  | 'level3_advanced';

export type QuestionType =
  | 'mcq'
  | 'verb_form'
  | 'word_form'
  | 'error_correction'
  | 'sentence_rewriting'
  | 'sentence_completion'
  | 'word_ordering'
  | 'open_writing';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
  isDemo: boolean;
}

export interface StudentProfile {
  userId: string;
  studentCode: string;
  classId: string;
  className: string;
  xp: number;
  streakDays: number;
  adaptiveLevel: 1 | 2 | 3;
  targetScore: number;
  lastActiveAt: string;
}

export interface TeacherProfile {
  userId: string;
  department: string;
  schoolName: string;
}

export interface Classroom {
  id: string;
  name: string;
  grade: number;
  academicYear: string;
  teacherId: string;
  studentCount?: number;
}

export interface ClassMember {
  id: string;
  classId: string;
  studentId: string;
  joinedAt: string;
}

export interface UnitMeta {
  id: UnitId;
  number: 4 | 5 | 6;
  titleEn: string;
  titleVi: string;
  subtitleVi: string;
  imageUrl: string;
  accentColor: string;
  phonetics: {
    symbol: string;
    descriptionVi: string;
    examples: { word: string; ipa: string; meaningVi: string }[];
  }[];
  wordStressRulesVi: string[];
  vocabularyGroups: {
    groupNameVi: string;
    items: {
      word: string;
      pos: string;
      ipa: string;
      meaningVi: string;
      exampleEn: string;
      exampleVi: string;
    }[];
  }[];
  grammarPoints: {
    id: string;
    titleVi: string;
    formula: string;
    explanationVi: string;
    examples: { en: string; vi: string }[];
    commonTrapVi: string;
  }[];
  communicationPatterns: {
    situationVi: string;
    dialogue: { speaker: string; lineEn: string; lineVi: string }[];
  }[];
}

export interface TopicMeta {
  id: TopicId;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
}

export interface QuestionOption {
  id: string;
  questionId: string;
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
  distractorReasonVi?: string;
}

export interface Question {
  id: string;
  unitId: UnitId;
  topicId: TopicId;
  difficulty: QuestionDifficulty;
  questionType: QuestionType;
  promptEn: string;
  instructionVi: string;
  options: QuestionOption[];
  correctAnswer: string;
  acceptedAnswers: string[];
  markingCriteriaVi?: string;
  explanationVi: string;
  knowledgeRuleVi: string;
  approved: boolean;
  isAiGenerated: boolean;
  createdBy: string;
  createdAt: string;
}

export interface ExamQuestion {
  id: string;
  examId: string;
  questionId: string;
  section: 'A_MC' | 'B_WRITTEN';
  orderIndex: number;
  points: number;
}

export interface Exam {
  id: string;
  title: string;
  descriptionVi: string;
  durationMinutes: number;
  totalPoints: number;
  mcWeightPercent: number;
  writtenWeightPercent: number;
  unitIds: UnitId[];
  createdBy: string;
  isPublished: boolean;
  isDemo: boolean;
  createdAt: string;
  items: ExamQuestion[];
}

export interface Assignment {
  id: string;
  title: string;
  classId: string;
  unitId: UnitId | 'all';
  topicId: TopicId | 'all';
  dueDate: string;
  questionIds: string[];
  createdBy: string;
  createdAt: string;
}

export interface StudentAttempt {
  id: string;
  studentId: string;
  questionId: string;
  unitId: UnitId;
  topicId: TopicId;
  mode: 'instant' | 'practice_test' | 'mock_exam' | 'game';
  submittedAnswer: string;
  isCorrect: boolean;
  scoreEarned: number;
  timeSpentSeconds: number;
  createdAt: string;
}

export interface WrittenResponse {
  id: string;
  examResultId: string;
  questionId: string;
  studentAnswer: string;
  maxPoints: number;
  autoScore: number;
  aiSuggestedScore?: number;
  aiFeedbackVi?: string;
  teacherFinalScore?: number;
  teacherCommentVi?: string;
  status: 'auto_graded' | 'ai_provisional' | 'teacher_finalized';
}

export interface ExamResult {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  mcScore: number;
  mcMaxScore: number;
  writtenScore: number;
  writtenMaxScore: number;
  totalScore: number;
  totalMaxScore: number;
  correctCount: number;
  totalQuestions: number;
  durationUsedSeconds: number;
  answers: Record<string, string>;
  writtenResponses: WrittenResponse[];
  submittedAt: string;
}

export interface MistakeEntry {
  id: string;
  studentId: string;
  questionId: string;
  unitId: UnitId;
  topicId: TopicId;
  lastStudentAnswer: string;
  attemptsCount: number;
  resolved: boolean;
  lastAttemptAt: string;
}

export interface LearningProgress {
  id: string;
  studentId: string;
  unitId: UnitId;
  topicId: TopicId;
  attempts: number;
  correct: number;
  accuracyPercent: number;
  timeSpentSeconds: number;
  updatedAt: string;
}

export interface AIInteraction {
  id: string;
  userId: string;
  role: UserRole;
  contextUnit?: UnitId;
  questionId?: string;
  prompt: string;
  response: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  studentId: string;
  code: string;
  titleVi: string;
  descriptionVi: string;
  xpReward: number;
  earnedAt: string;
}

export interface TeacherMaterial {
  id: string;
  unitId: UnitId;
  title: string;
  summaryVi: string;
  contentText: string;
  fileName?: string;
  uploadedBy: string;
  createdAt: string;
}

export interface StudentDashboardPayload {
  user: User;
  profile: StudentProfile;
  progress: LearningProgress[];
  recentResults: ExamResult[];
  mistakes: MistakeEntry[];
  achievements: Achievement[];
  assignments: Assignment[];
  adaptiveRecommendation: {
    level: 1 | 2 | 3;
    levelLabelVi: string;
    weakestUnit: UnitId;
    weakestTopic: TopicId;
    nextTaskTitleVi: string;
    nextTaskReasonVi: string;
    suggestedQuestionIds: string[];
  };
}

export interface TeacherOverviewPayload {
  classes: Classroom[];
  students: {
    user: User;
    profile: StudentProfile;
    unit4Score: number;
    unit5Score: number;
    unit6Score: number;
    overallScore: number;
    completionRate: number;
    completedExams: number;
    trend: 'up' | 'stable' | 'down';
  }[];
  totalStudents: number;
  activeStudents: number;
  averageScore: number;
  completionRate: number;
  completedAssignments: number;
  completedMockExams: number;
  unitAnalytics: { unitId: UnitId; name: string; avgAccuracy: number }[];
  topicAnalytics: { topicId: TopicId; name: string; avgAccuracy: number }[];
  questionTypeAnalytics: { type: string; avgAccuracy: number; count: number }[];
  difficultyDistribution: { difficulty: string; count: number }[];
  commonMistakes: {
    questionId: string;
    promptEn: string;
    unitId: UnitId;
    topicId: TopicId;
    wrongCount: number;
    knowledgeRuleVi: string;
  }[];
  progressTimeline: { date: string; avgScore: number; attempts: number }[];
}
