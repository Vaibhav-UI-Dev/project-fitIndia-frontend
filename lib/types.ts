// User and Authentication Types
export type UserRole = 'admin' | 'instructor';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
}

// Category Types
export type CategoryStatus = 'active' | 'inactive';

export interface Category {
  id: string;
  name: string;
  description: string;
  status: CategoryStatus;
  createdAt: string;
  updatedAt: string;
}

// Instructor Types
export interface Instructor {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  age: number;
  experience: number;
  certifications: string[];
  categories: string[];
  joiningDate: string;
  avatarUrl?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

// Student Types
export type MembershipStatus = 'active' | 'expired' | 'pending';

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  age: number;
  categoryId: string;
  batchId: string;
  membershipStartDate: string;
  membershipEndDate: string;
  membershipDuration: number;
  membershipStatus: MembershipStatus;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// Batch Types
export interface Batch {
  id: string;
  name: string;
  categoryId: string;
  instructorId: string;
  daysOfWeek: string[];
  startTime: string;
  endTime: string;
  capacity: number;
  currentStrength: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

// Attendance Types
export type AttendanceStatus = 'present' | 'absent';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  batchId: string;
  date: string;
  status: AttendanceStatus;
  markedBy: string;
  createdAt: string;
}

// Payment Types
export type PaymentStatus = 'paid' | 'pending' | 'partial';

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  paymentMonth: string;
  paymentDate: string;
  status: PaymentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Dashboard Analytics Types
export interface DashboardStats {
  totalStudents: number;
  totalInstructors: number;
  activeBatches: number;
  pendingPayments: number;
  todayAttendance: {
    present: number;
    absent: number;
    total: number;
  };
}

export interface MonthlyStudentData {
  month: string;
  count: number;
}

export interface CategoryDistribution {
  category: string;
  count: number;
}

export interface AttendanceOverview {
  date: string;
  present: number;
  absent: number;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Form Input Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface CategoryInput {
  name: string;
  description: string;
  status: CategoryStatus;
}

export interface InstructorInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  age: number;
  experience: number;
  certifications: string[];
  categories: string[];
  joiningDate: string;
}

export interface StudentInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  age: number;
  categoryId: string;
  batchId: string;
  membershipStartDate: string;
  membershipEndDate: string;
}

export interface BatchInput {
  name: string;
  categoryId: string;
  instructorId: string;
  daysOfWeek: string[];
  startTime: string;
  endTime: string;
  capacity: number;
}

export interface PaymentInput {
  studentId: string;
  amount: number;
  paymentMonth: string;
  paymentDate: string;
  status: PaymentStatus;
  notes?: string;
}

export interface AttendanceInput {
  studentId: string;
  batchId: string;
  date: string;
  status: AttendanceStatus;
}
