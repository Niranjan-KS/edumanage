export type Role = 'ADMIN' | 'FACULTY' | 'STUDENT';
export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  student?: string;
  faculty?: string;
}
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
export interface Paginated<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  success: boolean;
  message: string;
}
export type Entity = Record<string, any> & { _id: string };
export interface DashboardData {
  totalStudents: number;
  activeCourses: number;
  faculty: number;
  pendingFees: number;
  attendanceToday: number;
  attendance: Record<string, number>;
  upcomingExams: Entity[];
  announcements: Entity[];
  todaysClasses: Entity[];
  latestResults: Entity[];
}
