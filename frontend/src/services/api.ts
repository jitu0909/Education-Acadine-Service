import type {
  AdminDashboard,
  ApiResponse,
  Assignment,
  AssignmentSubmission,
  AppNotification,
  Exam,
  ExamResult,
  NotificationSettings,
  ParentChildDashboard,
  ParentLogin,
  TopicPerformance,
  AuthResponse,
  Batch,
  BatchAttendance,
  AttendanceSubject,
  Course,
  FeePayment,
  GenerateMonthlyFeesResult,
  BulkImportResult,
  RecurringFeePlan,
  Notice,
  PageResponse,
  Plan,
  Student,
  StudentAttendanceHistory,
  StudentDashboard,
  StudentFee,
  StudyMaterial,
  Subject,
  SuperAdminDashboard,
  Teacher,
  TeacherDashboard,
  Tenant,
  User,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const REQUEST_TIMEOUT_MS = 30000;

class ApiClient {
  private getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("accessToken");
  }

  private clearSessionAndRedirect() {
    if (typeof window === "undefined") return;
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    if (!window.location.pathname.startsWith("/login")) {
      window.location.href = "/login?session=expired";
    }
  }

  /**
   * Only clear the browser session for true auth failures (missing/expired/disabled token).
   * Permission denials (403, ACCESS_DENIED) must keep the user signed in — otherwise visiting
   * an admin-only URL briefly fires a forbidden API and logs TEACHER/STUDENT/PARENT out.
   */
  private handleAuthFailure(
    status: number,
    hadToken: boolean,
    errorCode?: string | null
  ) {
    if (!hadToken) return;
    if (status === 403) return;
    if (errorCode === "ACCESS_DENIED" || errorCode === "INSTITUTE_INACTIVE") return;
    if (status === 401) {
      this.clearSessionAndRedirect();
    }
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string> | undefined),
    };
    if (options.body != null && options.body !== "") {
      headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
        signal: controller.signal,
      });
    } catch (error) {
      if (
        (error instanceof DOMException && error.name === "AbortError") ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        throw new Error("Request timed out. The server may be waking up — please try again.");
      }
      if (error instanceof TypeError) {
        throw new Error(
          "Cannot reach the server. It may be waking up or blocked by the network — wait a few seconds and try again."
        );
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
    let data: ApiResponse<T>;
    try {
      data = await response.json();
    } catch {
      // Empty 401 from Spring entry-point on role mismatch — do not wipe session.
      // Real expired tokens still clear via /auth/me boot or a later JSON 401.
      if (response.status === 401 && !!token) {
        throw new Error("Request failed (401)");
      }
      this.handleAuthFailure(response.status, !!token);
      throw new Error(
        response.ok ? "Invalid server response" : `Request failed (${response.status})`
      );
    }

    if (!response.ok || !data.success) {
      this.handleAuthFailure(response.status, !!token, data.error?.code);
      const error = new Error(data.error?.message || "Request failed") as Error & {
        code?: string;
        fields?: Record<string, string>;
      };
      error.code = data.error?.code;
      error.fields = data.error?.fields;
      throw error;
    }

    return data.data;
  }

  // Auth
  login(email: string, password: string) {
    return this.request<AuthResponse>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  getMe() {
    return this.request<AuthResponse["user"]>("/api/v1/auth/me");
  }

  updateProfile(data: Record<string, unknown>) {
    return this.request<User>("/api/v1/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  forgotPassword(email: string) {
    return this.request<{ message: string }>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  resetPassword(token: string, password: string) {
    return this.request<{ message: string }>("/api/v1/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });
  }

  // Super Admin
  getTenants() {
    return this.request<Tenant[]>("/api/v1/admin/tenants");
  }

  createTenant(data: Record<string, unknown>) {
    return this.request<Tenant>("/api/v1/admin/tenants", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateTenantStatus(id: number, status: string) {
    return this.request<Tenant>(`/api/v1/admin/tenants/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  getPlans() {
    return this.request<Plan[]>("/api/v1/admin/plans");
  }

  createPlan(data: Record<string, unknown>) {
    return this.request<Plan>("/api/v1/admin/plans", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  getInstituteProfile() {
    return this.request<Tenant>("/api/v1/institute/profile");
  }

  getInstituteContact() {
    return this.request<{ name: string; phone?: string; email?: string }>(
      "/api/v1/institute/contact"
    );
  }

  updateInstituteProfile(data: Record<string, unknown>) {
    return this.request<Tenant>("/api/v1/institute/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  updateSubject(id: number, data: Record<string, unknown>) {
    return this.request<Subject>(`/api/v1/subjects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  getSuperAdminDashboard() {
    return this.request<SuperAdminDashboard>("/api/v1/dashboard/super-admin");
  }

  // Institute Admin
  getAdminDashboard() {
    return this.request<AdminDashboard>("/api/v1/dashboard/admin");
  }

  getTeacherDashboard() {
    return this.request<TeacherDashboard>("/api/v1/dashboard/teacher");
  }

  getStudentDashboard() {
    return this.request<StudentDashboard>("/api/v1/dashboard/student");
  }

  getStudents(page = 0, search?: string, batchId?: number, size = 20) {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (search) params.set("search", search);
    if (batchId) params.set("batchId", String(batchId));
    return this.request<PageResponse<Student>>(`/api/v1/students?${params}`);
  }

  async getAllStudents(search?: string, batchId?: number) {
    const pageSize = 100;
    let page = 0;
    let all: Student[] = [];
    let totalPages = 1;
    while (page < totalPages) {
      const response = await this.getStudents(page, search, batchId, pageSize);
      all = all.concat(response.content);
      totalPages = response.totalPages;
      page += 1;
    }
    return all;
  }

  getMyProfile() {
    return this.request<Student>("/api/v1/students/me");
  }

  updateMyProfile(data: { mobile?: string }) {
    return this.request<Student>("/api/v1/students/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  getMyAttendance(from?: string, to?: string) {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const qs = params.toString();
    return this.request<StudentAttendanceHistory>(
      `/api/v1/students/me/attendance${qs ? `?${qs}` : ""}`
    );
  }

  createStudent(data: Record<string, unknown>) {
    return this.request<Student>("/api/v1/students", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateStudent(id: number, data: Record<string, unknown>) {
    return this.request<Student>(`/api/v1/students/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  deactivateStudent(id: number) {
    return this.request<void>(`/api/v1/students/${id}/deactivate`, { method: "POST" });
  }

  activateStudent(id: number) {
    return this.request<void>(`/api/v1/students/${id}/activate`, { method: "POST" });
  }

  permanentDeleteStudent(id: number) {
    return this.request<void>(`/api/v1/students/${id}`, { method: "DELETE" });
  }

  deleteStudent(id: number) {
    return this.deactivateStudent(id);
  }

  getParentLogin(studentId: number) {
    return this.request<ParentLogin>(`/api/v1/students/${studentId}/parent-login`);
  }

  updateParentLogin(studentId: number, data: Record<string, unknown>) {
    return this.request<ParentLogin>(`/api/v1/students/${studentId}/parent-login`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  getTeachers(search?: string, status?: string) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    const qs = params.toString();
    return this.request<Teacher[]>(`/api/v1/teachers${qs ? `?${qs}` : ""}`);
  }

  createTeacher(data: Record<string, unknown>) {
    return this.request<Teacher>("/api/v1/teachers", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateTeacher(id: number, data: Record<string, unknown>) {
    return this.request<Teacher>(`/api/v1/teachers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  deactivateTeacher(id: number) {
    return this.request<void>(`/api/v1/teachers/${id}/deactivate`, { method: "POST" });
  }

  activateTeacher(id: number) {
    return this.request<void>(`/api/v1/teachers/${id}/activate`, { method: "POST" });
  }

  deleteTeacher(id: number) {
    return this.request<void>(`/api/v1/teachers/${id}`, { method: "DELETE" });
  }

  getCourses() {
    return this.request<Course[]>("/api/v1/courses");
  }

  createCourse(data: Record<string, unknown>) {
    return this.request<Course>("/api/v1/courses", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateCourse(id: number, data: Record<string, unknown>) {
    return this.request<Course>(`/api/v1/courses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  deleteCourse(id: number) {
    return this.request<void>(`/api/v1/courses/${id}`, { method: "DELETE" });
  }

  getSubjects(courseId: number) {
    return this.request<Subject[]>(`/api/v1/courses/${courseId}/subjects`);
  }

  createSubject(courseId: number, data: Record<string, unknown>) {
    return this.request<Subject>(`/api/v1/courses/${courseId}/subjects`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  deleteSubject(id: number) {
    return this.request<void>(`/api/v1/subjects/${id}`, { method: "DELETE" });
  }

  getBatches() {
    return this.request<Batch[]>("/api/v1/batches");
  }

  createBatch(data: Record<string, unknown>) {
    return this.request<Batch>("/api/v1/batches", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateBatch(id: number, data: Record<string, unknown>) {
    return this.request<Batch>(`/api/v1/batches/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  deleteBatch(id: number) {
    return this.request<void>(`/api/v1/batches/${id}`, { method: "DELETE" });
  }

  assignStudentsToBatch(batchId: number, studentIds: number[]) {
    return this.request<Batch>(`/api/v1/batches/${batchId}/students`, {
      method: "POST",
      body: JSON.stringify({ studentIds }),
    });
  }

  // Attendance
  getAttendanceSubjects(batchId: number) {
    return this.request<AttendanceSubject[]>(`/api/v1/batches/${batchId}/attendance/subjects`);
  }

  getBatchAttendance(batchId: number, subjectId: number, date: string) {
    return this.request<BatchAttendance>(
      `/api/v1/batches/${batchId}/attendance?subjectId=${subjectId}&date=${date}`
    );
  }

  saveBatchAttendance(
    batchId: number,
    subjectId: number,
    date: string,
    records: { studentId: number; status: string }[]
  ) {
    return this.request<BatchAttendance>(`/api/v1/batches/${batchId}/attendance`, {
      method: "POST",
      body: JSON.stringify({ date, subjectId, records }),
    });
  }

  // Notices
  getNotices() {
    return this.request<Notice[]>("/api/v1/notices");
  }

  createNotice(data: Record<string, unknown>) {
    return this.request<Notice>("/api/v1/notices", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateNotice(id: number, data: Record<string, unknown>) {
    return this.request<Notice>(`/api/v1/notices/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  publishNotice(id: number) {
    return this.request<Notice>(`/api/v1/notices/${id}/publish`, { method: "POST" });
  }

  deleteNotice(id: number) {
    return this.request<void>(`/api/v1/notices/${id}`, { method: "DELETE" });
  }

  // Study Material
  getMaterials(courseId?: number, batchId?: number) {
    const params = new URLSearchParams();
    if (courseId) params.set("courseId", String(courseId));
    if (batchId) params.set("batchId", String(batchId));
    const qs = params.toString();
    return this.request<StudyMaterial[]>(`/api/v1/materials${qs ? `?${qs}` : ""}`);
  }

  createMaterial(data: Record<string, unknown>) {
    return this.request<StudyMaterial>("/api/v1/materials", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateMaterial(id: number, data: Record<string, unknown>) {
    return this.request<StudyMaterial>(`/api/v1/materials/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async uploadFile(file: File): Promise<{ url: string; fileName: string }> {
    const token = this.getToken();
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE}/api/v1/files/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    let data: ApiResponse<{ url: string; fileName: string }>;
    try {
      data = await response.json();
    } catch {
      throw new Error(
        response.ok ? "Invalid server response" : `Upload failed (${response.status})`
      );
    }

    if (!response.ok || !data.success) {
      throw new Error(data.error?.message || "Upload failed");
    }

    return data.data;
  }

  deleteMaterial(id: number) {
    return this.request<void>(`/api/v1/materials/${id}`, { method: "DELETE" });
  }

  private async uploadMultipart<T>(path: string, file: File): Promise<T> {
    const token = this.getToken();
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    let data: ApiResponse<T>;
    try {
      data = await response.json();
    } catch {
      this.handleAuthFailure(response.status, !!token);
      throw new Error(response.ok ? "Invalid server response" : `Upload failed (${response.status})`);
    }

    if (!response.ok || !data.success) {
      this.handleAuthFailure(response.status, !!token);
      throw new Error(data.error?.message || "Upload failed");
    }

    return data.data;
  }

  importStudents(file: File) {
    return this.uploadMultipart<BulkImportResult>("/api/v1/import/students", file);
  }

  importTeachers(file: File) {
    return this.uploadMultipart<BulkImportResult>("/api/v1/import/teachers", file);
  }

  private async readDownloadError(response: Response, fallback: string): Promise<string> {
    try {
      const payload = (await response.json()) as ApiResponse<unknown>;
      return payload?.error?.message || fallback;
    } catch {
      return fallback;
    }
  }

  async downloadStudentsExcel(search?: string, status?: string) {
    const token = this.getToken();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    const qs = params.toString();
    const response = await fetch(`${API_BASE}/api/v1/students/export${qs ? `?${qs}` : ""}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      this.handleAuthFailure(response.status, !!token);
      throw new Error(await this.readDownloadError(response, `Could not download students (${response.status})`));
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "students-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async downloadTeachersExcel(search?: string, status?: string) {
    const token = this.getToken();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    const qs = params.toString();
    const response = await fetch(`${API_BASE}/api/v1/teachers/export${qs ? `?${qs}` : ""}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      this.handleAuthFailure(response.status, !!token);
      throw new Error(await this.readDownloadError(response, `Could not download teachers (${response.status})`));
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "teachers-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async downloadImportTemplate(kind: "students" | "teachers") {
    const token = this.getToken();
    const response = await fetch(`${API_BASE}/api/v1/import/${kind}/template`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      this.handleAuthFailure(response.status, !!token);
      throw new Error(`Could not download template (${response.status})`);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = kind === "students" ? "student-import-template.csv" : "teacher-import-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  // Fees
  getFees(studentId?: number, status?: string) {
    const params = new URLSearchParams();
    if (studentId) params.set("studentId", String(studentId));
    if (status) params.set("status", status);
    const qs = params.toString();
    return this.request<StudentFee[]>(`/api/v1/fees${qs ? `?${qs}` : ""}`);
  }

  createFee(data: Record<string, unknown>) {
    return this.request<StudentFee>("/api/v1/fees", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateFee(id: number, data: Record<string, unknown>) {
    return this.request<StudentFee>(`/api/v1/fees/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  recordFeePayment(feeId: number, data: Record<string, unknown>) {
    return this.request<StudentFee>(`/api/v1/fees/${feeId}/payments`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  getFeePayments(feeId: number) {
    return this.request<FeePayment[]>(`/api/v1/fees/${feeId}/payments`);
  }

  getRecurringFeePlans() {
    return this.request<RecurringFeePlan[]>("/api/v1/fees/recurring-plans");
  }

  createRecurringFeePlan(data: Record<string, unknown>) {
    return this.request<RecurringFeePlan[]>("/api/v1/fees/recurring-plans", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  generateMonthlyFees() {
    return this.request<GenerateMonthlyFeesResult>("/api/v1/fees/recurring-plans/generate", {
      method: "POST",
    });
  }

  // Assignments
  getAssignments(batchId?: number) {
    const qs = batchId ? `?batchId=${batchId}` : "";
    return this.request<Assignment[]>(`/api/v1/assignments${qs}`);
  }

  createAssignment(data: Record<string, unknown>) {
    return this.request<Assignment>("/api/v1/assignments", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  publishAssignment(id: number) {
    return this.request<Assignment>(`/api/v1/assignments/${id}/publish`, { method: "POST" });
  }

  deleteAssignment(id: number) {
    return this.request<void>(`/api/v1/assignments/${id}`, { method: "DELETE" });
  }

  getAssignmentSubmissions(assignmentId: number) {
    return this.request<AssignmentSubmission[]>(`/api/v1/assignments/${assignmentId}/submissions`);
  }

  submitAssignment(assignmentId: number, data: Record<string, unknown>) {
    return this.request<AssignmentSubmission>(`/api/v1/assignments/${assignmentId}/submissions`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  evaluateSubmission(assignmentId: number, submissionId: number, data: Record<string, unknown>) {
    return this.request<AssignmentSubmission>(
      `/api/v1/assignments/${assignmentId}/submissions/${submissionId}/evaluate`,
      { method: "POST", body: JSON.stringify(data) }
    );
  }

  // Tests & Results
  getExams(batchId?: number) {
    const qs = batchId ? `?batchId=${batchId}` : "";
    return this.request<Exam[]>(`/api/v1/exams${qs}`);
  }

  createExam(data: Record<string, unknown>) {
    return this.request<Exam>("/api/v1/exams", { method: "POST", body: JSON.stringify(data) });
  }

  updateExam(id: number, data: Record<string, unknown>) {
    return this.request<Exam>(`/api/v1/exams/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  publishExam(id: number) {
    return this.request<Exam>(`/api/v1/exams/${id}/publish`, { method: "POST" });
  }

  deleteExam(id: number) {
    return this.request<void>(`/api/v1/exams/${id}`, { method: "DELETE" });
  }

  saveExamResults(examId: number, results: Record<string, unknown>[]) {
    return this.request<ExamResult[]>(`/api/v1/exams/${examId}/results`, {
      method: "POST",
      body: JSON.stringify({ results }),
    });
  }

  getExamResults(examId: number) {
    return this.request<ExamResult[]>(`/api/v1/exams/${examId}/results`);
  }

  getStudentResults(studentId: number) {
    return this.request<ExamResult[]>(`/api/v1/exams/students/${studentId}/results`);
  }

  getWeakTopics(studentId: number) {
    return this.request<TopicPerformance[]>(`/api/v1/exams/students/${studentId}/weak-topics`);
  }

  // Parent portal
  getParentChildren() {
    return this.request<{ studentId: number; studentName: string; batchName?: string }[]>(
      "/api/v1/parent/children"
    );
  }

  getParentChildDashboard(studentId: number) {
    return this.request<ParentChildDashboard>(`/api/v1/parent/children/${studentId}/dashboard`);
  }

  createParentLogin(studentId: number, data: Record<string, unknown>) {
    return this.request<{ studentId: number; studentName: string }>(
      `/api/v1/students/${studentId}/parent-login`,
      { method: "POST", body: JSON.stringify(data) }
    );
  }

  // Notifications
  getNotifications() {
    return this.request<AppNotification[]>("/api/v1/notifications");
  }

  getUnreadNotificationCount() {
    return this.request<{ count: number }>("/api/v1/notifications/unread-count");
  }

  markNotificationRead(id: number) {
    return this.request<void>(`/api/v1/notifications/${id}/read`, { method: "PATCH" });
  }

  getNotificationSettings() {
    return this.request<NotificationSettings>("/api/v1/notifications/settings");
  }

  updateNotificationSettings(data: Record<string, unknown>) {
    return this.request<NotificationSettings>("/api/v1/notifications/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiClient();
