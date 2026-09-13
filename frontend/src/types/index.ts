export type UserRole =
  | "SUPER_ADMIN"
  | "INSTITUTE_ADMIN"
  | "TEACHER"
  | "STUDENT"
  | "PARENT";

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: number | null;
  tenantName: string | null;
  teacherId?: number | null;
  studentId?: number | null;
  batchId?: number | null;
  linkedStudentIds?: number[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: { code: string; message: string; fields?: Record<string, string> };
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Tenant {
  id: number;
  name: string;
  code: string;
  logoUrl?: string;
  primaryColor?: string;
  email?: string;
  phone?: string;
  address?: string;
  status: string;
  planId?: number;
  planName?: string;
  subscriptionStatus?: string;
  adminEmail?: string;
  createdAt?: string;
}

export interface Plan {
  id: number;
  name: string;
  price: number;
  billingCycle: string;
  maxStudents: number;
  maxTeachers: number;
  features?: Record<string, boolean>;
  status: string;
}

export interface Student {
  id: number;
  name: string;
  mobile?: string;
  parentMobile?: string;
  parentEmail?: string;
  batchId?: number;
  batchName?: string;
  enrolledBatchIds?: number[];
  enrolledBatchNames?: string[];
  admissionDate?: string;
  status: string;
  loginEmail?: string;
  hasLogin?: boolean;
  hasParentLogin?: boolean;
  parentLoginEmail?: string;
  parentFirstName?: string;
  parentLastName?: string;
}

export interface ParentLogin {
  parentUserId?: number;
  email?: string;
  firstName?: string;
  lastName?: string;
  exists: boolean;
}

export interface Teacher {
  id: number;
  name: string;
  email?: string;
  mobile?: string;
  qualification?: string;
  status: string;
  loginEmail?: string;
  hasLogin?: boolean;
}

export interface Course {
  id: number;
  name: string;
  description?: string;
  status: string;
  subjectCount: number;
}

export interface Subject {
  id: number;
  courseId: number;
  name: string;
  description?: string;
  status: string;
}

export interface BatchSubjectTeacher {
  subjectId: number;
  subjectName?: string;
  teacherId?: number | null;
  teacherName?: string;
}

export interface Batch {
  id: number;
  courseId: number;
  courseName?: string;
  teacherId?: number;
  teacherName?: string;
  name: string;
  startDate?: string;
  endDate?: string;
  classStartTime?: string;
  classEndTime?: string;
  status: string;
  studentCount: number;
  createdAt?: string;
  subjectTeachers?: BatchSubjectTeacher[];
}

export interface AdminDashboard {
  studentCount: number;
  teacherCount: number;
  courseCount: number;
  batchCount: number;
  pendingFeeCount?: number;
  pendingFeeAmount?: number;
  feeAlertMessage?: string;
  overdueFeeCount?: number;
  dueSoonFeeCount?: number;
}

export interface TeacherDashboard {
  batchCount: number;
  studentCount: number;
  todayPresentCount: number;
  batches: {
    id: number;
    name: string;
    courseName?: string;
    courseDescription?: string;
    studentCount: number;
    todayPresentCount: number;
  }[];
}

export interface StudentDashboard {
  batchId?: number;
  batchName?: string;
  courseName?: string;
  courseDescription?: string;
  teacherName?: string;
  teacherEmail?: string;
  teacherMobile?: string;
  presentCount: number;
  absentCount: number;
  lateCount?: number;
  classmateCount?: number;
  noticeCount: number;
  pendingFeeCount?: number;
  pendingFeeBalance?: number;
  subjects?: { id: number; name: string; description?: string }[];
  batches?: {
    id: number;
    name?: string;
    courseName?: string;
    teacherName?: string;
    primary?: boolean;
  }[];
  recentNotices: {
    id: number;
    title: string;
    publishedAt?: string;
  }[];
  upcomingExams?: {
    id: number;
    title: string;
    topic?: string;
    batchName?: string;
    scheduledAt?: string;
    maxMarks?: number;
  }[];
}

export interface StudentAttendanceHistory {
  batchId?: number;
  batchName?: string;
  records: { date: string; status: string; batchId?: number; batchName?: string; subjectId?: number; subjectName?: string }[];
  presentCount: number;
  absentCount: number;
  lateCount: number;
  batches?: {
    batchId?: number;
    batchName?: string;
    courseId?: number;
    courseName?: string;
    records: { date: string; status: string; batchId?: number; batchName?: string; subjectId?: number; subjectName?: string }[];
    presentCount: number;
    absentCount: number;
    lateCount: number;
  }[];
}

export interface SuperAdminDashboard {
  tenantCount: number;
  activeTenantCount: number;
  planCount: number;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles: UserRole[];
}

export interface AttendanceRecord {
  studentId: number;
  studentName: string;
  status: string;
  attendanceId?: number;
}

export interface BatchAttendance {
  batchId: number;
  batchName: string;
  subjectId: number;
  subjectName: string;
  date: string;
  records: AttendanceRecord[];
  presentCount: number;
  absentCount: number;
  lateCount: number;
}

export interface AttendanceSubject {
  id: number;
  name: string;
}

export interface Notice {
  id: number;
  title: string;
  content: string;
  batchId?: number;
  batchName?: string;
  status: string;
  publishedAt?: string;
  createdAt?: string;
}

export interface StudyMaterial {
  id: number;
  title: string;
  description?: string;
  courseId?: number;
  courseName?: string;
  subjectId?: number;
  subjectName?: string;
  batchId?: number;
  batchName?: string;
  fileUrl: string;
  createdAt?: string;
}

export interface StudentFee {
  id: number;
  studentId: number;
  studentName?: string;
  title: string;
  amount: number;
  paidAmount: number;
  balanceDue: number;
  dueDate?: string;
  status: string;
  createdAt?: string;
  overdue?: boolean;
  dueSoon?: boolean;
}

export interface FeePayment {
  id: number;
  feeId: number;
  amount: number;
  paymentMethod?: string;
  transactionRef?: string;
  paidAt?: string;
  status: string;
}

export interface RecurringFeePlan {
  id: number;
  studentId: number;
  studentName?: string;
  title: string;
  amount: number;
  dueDayOfMonth: number;
  status: string;
  lastGeneratedPeriod?: string;
  createdAt?: string;
}

export interface GenerateMonthlyFeesResult {
  period: string;
  feesCreated: number;
}

export interface BulkImportResult {
  importedCount: number;
  skippedCount: number;
  errors: string[];
}

export interface Assignment {
  id: number;
  batchId: number;
  batchName?: string;
  subjectId?: number;
  subjectName?: string;
  title: string;
  description?: string;
  dueDate?: string;
  maxMarks?: number;
  status: string;
  createdAt?: string;
  submissionCount?: number;
  mySubmission?: {
    id: number;
    status: string;
    marksObtained?: number;
    submittedAt?: string;
  };
}

export interface AssignmentSubmission {
  id: number;
  assignmentId: number;
  studentId: number;
  studentName?: string;
  content?: string;
  fileUrl?: string;
  submittedAt?: string;
  marksObtained?: number;
  feedback?: string;
  status: string;
}

export interface Exam {
  id: number;
  batchId: number;
  batchName?: string;
  subjectId?: number;
  subjectName?: string;
  title: string;
  description?: string;
  topic?: string;
  scheduledAt?: string;
  maxMarks?: number;
  status: string;
  resultCount?: number;
}

export interface ExamResult {
  id: number;
  testId: number;
  testTitle?: string;
  topic?: string;
  studentId: number;
  studentName?: string;
  marksObtained?: number;
  maxMarks?: number;
  percentage?: number;
  grade?: string;
  remarks?: string;
  status: string;
  outcome?: string;
  publicReportToken?: string;
  answerSheetUrl?: string;
  publicReportUrl?: string;
}

export interface PublicReport {
  instituteName: string;
  studentName: string;
  batchName?: string;
  batchTimeLabel?: string;
  subjectName?: string;
  testTitle: string;
  topic?: string;
  testDate?: string;
  marksObtained?: number;
  maxMarks?: number;
  percentage?: number;
  grade?: string;
  remarks?: string;
  durationMinutes?: number;
  classAverageMarks?: number;
  classAveragePercentage?: number;
  classTopMarks?: number;
  weakTopicCount?: number;
  rank?: number;
  totalStudents?: number;
  percentileLabel?: string;
  answerSheetUrl?: string;
  publicReportUrl?: string;
  topicPerformance: TopicPerformance[];
}

export interface TopicPerformance {
  topic: string;
  attemptCount: number;
  averagePercentage: number;
  weak: boolean;
}

export interface ParentChildDashboard {
  studentId: number;
  studentName: string;
  batchName?: string;
  courseName?: string;
  courseDescription?: string;
  subjects?: { id: number; name: string; description?: string }[];
  attendance: StudentAttendanceHistory;
  pendingFeeCount: number;
  pendingFeeBalance: number;
  recentResults: ExamResult[];
  topicPerformance: TopicPerformance[];
  averageScorePercentage?: number;
  weakTopicCount: number;
}

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  channel: string;
  read: boolean;
  createdAt?: string;
}

export interface NotificationSettings {
  absentSmsEnabled: boolean;
  smsEnabled: boolean;
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  resultNotificationsEnabled: boolean;
  serverEmailConfigured?: boolean;
  serverSmsConfigured?: boolean;
}
