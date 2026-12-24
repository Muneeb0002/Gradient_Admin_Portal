export interface AdminUser {
  id?: string;
  _id?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email: string;
  createdAt?: string;
}

export interface AdminListResponse{
    success: string;
    total: number;
    data: AdminUser[] 
}

export interface StudentUser {
  id?: string;
  _id?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  createdAt?: string;
}

export interface StudentListResponse{
    success: string;
    total: number;
    data: StudentUser[] 
}


export interface ChatHistoryItem {
  id?: string;
  _id?: string;
  username: string;
  mode: string;
  marks?: number | string | null;
  query: string;
  answer: string;
  createdAt: string;
}

export interface ChatListResponse{
    success: string;
    total: number;
    data: ChatHistoryItem[]
}

export interface CreateAdminPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  createdBy: string;
  createdByPass: string;
}

export interface DeleteAdminPayload {
  createdBy: string;
  createdByPass: string;
  email: string;
}

export interface BroadcastPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface BroadcastResponse {
  savedCount: number;
  successCount: number;
  failureCount: number;
  message?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthAdminUser {
  _id?: string;
  id?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role?: string;
}

export interface LoginResponse {
  success?: boolean | string;
  token?: string;
  message?: string;
  role?: string;
  admin?: {
    _id?: string;
    id?: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role?: string;
  };
  user?: AuthAdminUser;
}

/* ---------------- Quiz Management ---------------- */

export type QuizStatus = 'draft' | 'published';

export interface QuizOption {
  key: string;
  text: string;
}

export interface QuizQuestion {
  _id?: string;
  id?: string;
  prompt: string;
  options: QuizOption[];
  correctOption: string;
  marks: number;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  subject: string;
  topic: string;
  instructions: string;
  durationMinutes: number;
  passingPercentage: number;
  status: QuizStatus;
  totalMarks: number;
  questionCount: number;
  questions: QuizQuestion[];
  createdAt?: string;
  updatedAt?: string;
}

export interface QuizListParams {
  status?: QuizStatus;
  subject?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface QuizListResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  data: Quiz[];
}

export interface QuizDetailResponse {
  success: boolean;
  message?: string;
  data: Quiz;
}

export interface CreateQuizPayload {
  title: string;
  description: string;
  subject: string;
  topic: string;
  instructions: string;
  durationMinutes: number;
  passingPercentage: number;
  status: QuizStatus;
  questions: Array<{
    prompt: string;
    options: QuizOption[];
    correctOption: string;
    marks: number;
  }>;
}

export type UpdateQuizPayload = Partial<CreateQuizPayload>;

/* ---------------- Performance Analytics ---------------- */

export type AnalyticsInterval = 'day' | 'week' | 'month';

export interface AnalyticsFilterParams {
  fromDate?: string;
  toDate?: string;
  subject?: string;
}

export interface AnalyticsOverview {
  totalAttempts: number;
  passedAttempts: number;
  failedAttempts: number;
  ungradedAttempts: number;
  passRate: number;
  averagePercentage: number;
  averageMarks: number | null;
  studentsWithAttempts: number;
}

export interface PerformanceTrendPoint {
  period: string;
  rawPeriod: string;
  attemptCount: number;
  passRate: number;
  averagePercentage: number;
}

export interface SubjectAnalyticsItem {
  subject: string;
  attemptCount: number;
  passedCount: number;
  failedCount: number;
  passRate: number;
  averagePercentage: number;
}

export interface PassRateAnalytics {
  totalAttempts: number;
  passedAttempts: number;
  failedAttempts: number;
  ungradedAttempts: number;
  passRate: number;
}

export interface WeakStudentItem {
  studentId: string;
  studentName: string;
  email: string;
  averagePercentage: number;
  attemptCount: number;
  passedCount?: number;
  failedCount?: number;
}

export interface StudentPerformanceAttempt {
  id: string;
  quizTitle: string;
  subject: string;
  percentage: number;
  marksObtained?: number | null;
  totalMarks?: number | null;
  passed: boolean | null;
  status?: string;
  submittedAt?: string;
}

export interface StudentPerformanceDetail {
  studentId: string;
  studentName: string;
  email: string;
  summary: AnalyticsOverview;
  subjects: SubjectAnalyticsItem[];
  recentAttempts: StudentPerformanceAttempt[];
}

/* ---------------- Issue Management ---------------- */

export type IssueStatus =
  | 'open'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'closed';

export type IssueUpdatableStatus = 'open' | 'in_progress' | 'closed';

export type IssuePriority = 'low' | 'medium' | 'high' | 'urgent';

export type IssueCategory =
  | 'quiz'
  | 'account'
  | 'ai_response'
  | 'technical'
  | 'other'
  | string;

export interface IssuePerson {
  id: string;
  name: string;
  email: string;
}

export interface Issue {
  id: string;
  displayId: string;
  title: string;
  description: string;
  category: string;
  priority: IssuePriority;
  status: IssueStatus;
  student: IssuePerson;
  assignee: IssuePerson | null;
  resolutionNote: string;
  resolvedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IssueListParams {
  status?: IssueStatus;
  priority?: IssuePriority;
  category?: string;
  assigneeId?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface IssueListResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  data: Issue[];
}

export interface AssignIssuePayload {
  assigneeId: string;
}

export interface UpdateIssueStatusPayload {
  status: IssueUpdatableStatus;
}

export interface ResolveIssuePayload {
  resolutionNote: string;
}

/* ---------------- Past Papers ---------------- */

export interface UploadPastPaperPayload {
  file: File;
  subject: string;
  year: string;
  session: string;
  title?: string;
  paperCode?: string;
}

export interface UploadedPastPaper {
  id: string;
  title: string;
  subject: string;
  year: string;
  session: string;
  paperCode?: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt?: string;
}

export interface UploadPastPaperResponse {
  success: boolean;
  message?: string;
  data: UploadedPastPaper;
}
