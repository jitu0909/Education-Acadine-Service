export type UserRole =
  | "SUPER_ADMIN"
  | "INSTITUTE_ADMIN"
  | "TEACHER"
  | "STUDENT";

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: number | null;
  tenantName: string | null;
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
  error?: { code: string; message: string };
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
  batchId?: number;
  batchName?: string;
  admissionDate?: string;
  status: string;
}

export interface Teacher {
  id: number;
  name: string;
  email?: string;
  mobile?: string;
  qualification?: string;
  status: string;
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

export interface Batch {
  id: number;
  courseId: number;
  courseName?: string;
  teacherId?: number;
  teacherName?: string;
  name: string;
  startDate?: string;
  endDate?: string;
  status: string;
  studentCount: number;
}

export interface AdminDashboard {
  studentCount: number;
  teacherCount: number;
  courseCount: number;
  batchCount: number;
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
  date: string;
  records: AttendanceRecord[];
  presentCount: number;
  absentCount: number;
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
