import type {
  User,
  Category,
  Instructor,
  Student,
  Batch,
  AttendanceRecord,
  Payment,
  DashboardStats,
  MonthlyStudentData,
  CategoryDistribution,
  AttendanceOverview,
  CategoryInput,
  InstructorInput,
  StudentInput,
  BatchInput,
  PaymentInput,
  AttendanceInput,
} from './types';

import {
  mockUsers,
  mockCategories,
  mockInstructors,
  mockStudents,
  mockBatches,
  mockAttendanceRecords,
  mockPayments,
  mockDashboardStats,
  mockMonthlyStudentData,
  mockCategoryDistribution,
  mockAttendanceOverview,
} from './mock-data';

// Simulated delay for API calls
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Data mode - can be 'mock' or 'api'
let dataMode: 'mock' | 'api' = 'mock';

export const setDataMode = (mode: 'mock' | 'api') => {
  dataMode = mode;
  if (typeof window !== 'undefined') {
    localStorage.setItem('fitindia_data_mode', mode);
  }
};

export const getDataMode = (): 'mock' | 'api' => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('fitindia_data_mode');
    if (stored === 'mock' || stored === 'api') {
      dataMode = stored;
    }
  }
  return dataMode;
};

// In-memory data stores (simulating database)
let categories = [...mockCategories];
let instructors = [...mockInstructors];
let students = [...mockStudents];
let batches = [...mockBatches];
let attendanceRecords = [...mockAttendanceRecords];
let payments = [...mockPayments];

// Generate unique IDs
const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// ============ Authentication ============
export const login = async (email: string, password: string): Promise<User | null> => {
  await delay(500);
  const user = mockUsers.find(u => u.email === email);
  if (user && password === 'password123') {
    return user;
  }
  return null;
};

// ============ Dashboard ============
export const getDashboardStats = async (): Promise<DashboardStats> => {
  await delay(300);
  return {
    totalStudents: students.length,
    totalInstructors: instructors.filter(i => i.status === 'active').length,
    activeBatches: batches.filter(b => b.status === 'active').length,
    pendingPayments: payments.filter(p => p.status === 'pending' || p.status === 'partial').length,
    todayAttendance: mockDashboardStats.todayAttendance,
  };
};

export const getMonthlyStudentData = async (): Promise<MonthlyStudentData[]> => {
  await delay(200);
  return mockMonthlyStudentData;
};

export const getCategoryDistribution = async (): Promise<CategoryDistribution[]> => {
  await delay(200);
  return mockCategoryDistribution;
};

export const getAttendanceOverview = async (): Promise<AttendanceOverview[]> => {
  await delay(200);
  return mockAttendanceOverview;
};

// ============ Categories ============
export const getCategories = async (): Promise<Category[]> => {
  await delay(200);
  return [...categories];
};

export const getCategoryById = async (id: string): Promise<Category | null> => {
  await delay(100);
  return categories.find(c => c.id === id) || null;
};

export const createCategory = async (input: CategoryInput): Promise<Category> => {
  await delay(300);
  const newCategory: Category = {
    id: generateId('cat'),
    ...input,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  categories.push(newCategory);
  return newCategory;
};

export const updateCategory = async (id: string, input: Partial<CategoryInput>): Promise<Category | null> => {
  await delay(300);
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  categories[index] = {
    ...categories[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  return categories[index];
};

export const deleteCategory = async (id: string): Promise<boolean> => {
  await delay(300);
  const index = categories.findIndex(c => c.id === id);
  if (index === -1) return false;
  categories.splice(index, 1);
  return true;
};

// ============ Instructors ============
export const getInstructors = async (): Promise<Instructor[]> => {
  await delay(200);
  return [...instructors];
};

export const getInstructorById = async (id: string): Promise<Instructor | null> => {
  await delay(100);
  return instructors.find(i => i.id === id) || null;
};

export const createInstructor = async (input: InstructorInput): Promise<Instructor> => {
  await delay(300);
  const newInstructor: Instructor = {
    id: generateId('inst'),
    userId: generateId('user'),
    ...input,
    avatarUrl: '/placeholder-user.jpg',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  instructors.push(newInstructor);
  return newInstructor;
};

export const updateInstructor = async (id: string, input: Partial<InstructorInput>): Promise<Instructor | null> => {
  await delay(300);
  const index = instructors.findIndex(i => i.id === id);
  if (index === -1) return null;
  
  instructors[index] = {
    ...instructors[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  return instructors[index];
};

export const deleteInstructor = async (id: string): Promise<boolean> => {
  await delay(300);
  // Check if instructor is assigned to any active batch
  const assignedBatches = batches.filter(b => b.instructorId === id && b.status === 'active');
  if (assignedBatches.length > 0) {
    throw new Error('Cannot delete instructor assigned to active batches');
  }
  
  const index = instructors.findIndex(i => i.id === id);
  if (index === -1) return false;
  instructors.splice(index, 1);
  return true;
};

// ============ Students ============
export const getStudents = async (): Promise<Student[]> => {
  await delay(200);
  return [...students];
};

export const getStudentById = async (id: string): Promise<Student | null> => {
  await delay(100);
  return students.find(s => s.id === id) || null;
};

export const createStudent = async (input: StudentInput): Promise<Student> => {
  await delay(300);
  
  // Check batch capacity
  const batch = batches.find(b => b.id === input.batchId);
  if (batch && batch.currentStrength >= batch.capacity) {
    throw new Error('Batch is at full capacity');
  }
  
  const startDate = new Date(input.membershipStartDate);
  const endDate = new Date(input.membershipEndDate);
  const months = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30));
  
  const newStudent: Student = {
    id: generateId('stu'),
    ...input,
    membershipDuration: months,
    membershipStatus: endDate > new Date() ? 'active' : 'expired',
    avatarUrl: '/placeholder-user.jpg',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  students.push(newStudent);
  
  // Update batch strength
  if (batch) {
    const batchIndex = batches.findIndex(b => b.id === input.batchId);
    batches[batchIndex].currentStrength += 1;
  }
  
  return newStudent;
};

export const updateStudent = async (id: string, input: Partial<StudentInput>): Promise<Student | null> => {
  await delay(300);
  const index = students.findIndex(s => s.id === id);
  if (index === -1) return null;
  
  students[index] = {
    ...students[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  return students[index];
};

export const deleteStudent = async (id: string): Promise<boolean> => {
  await delay(300);
  const student = students.find(s => s.id === id);
  if (!student) return false;
  
  // Update batch strength
  const batchIndex = batches.findIndex(b => b.id === student.batchId);
  if (batchIndex !== -1) {
    batches[batchIndex].currentStrength = Math.max(0, batches[batchIndex].currentStrength - 1);
  }
  
  const index = students.findIndex(s => s.id === id);
  students.splice(index, 1);
  return true;
};

export const getStudentPayments = async (studentId: string): Promise<Payment[]> => {
  await delay(200);
  return payments.filter(p => p.studentId === studentId);
};

export const getStudentAttendance = async (studentId: string): Promise<AttendanceRecord[]> => {
  await delay(200);
  return attendanceRecords.filter(a => a.studentId === studentId);
};

// ============ Batches ============
export const getBatches = async (): Promise<Batch[]> => {
  await delay(200);
  return [...batches];
};

export const getBatchById = async (id: string): Promise<Batch | null> => {
  await delay(100);
  return batches.find(b => b.id === id) || null;
};

export const createBatch = async (input: BatchInput): Promise<Batch> => {
  await delay(300);
  const newBatch: Batch = {
    id: generateId('batch'),
    ...input,
    currentStrength: 0,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  batches.push(newBatch);
  return newBatch;
};

export const updateBatch = async (id: string, input: Partial<BatchInput>): Promise<Batch | null> => {
  await delay(300);
  const index = batches.findIndex(b => b.id === id);
  if (index === -1) return null;
  
  batches[index] = {
    ...batches[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  return batches[index];
};

export const deleteBatch = async (id: string): Promise<boolean> => {
  await delay(300);
  const index = batches.findIndex(b => b.id === id);
  if (index === -1) return false;
  batches.splice(index, 1);
  return true;
};

export const getBatchStudents = async (batchId: string): Promise<Student[]> => {
  await delay(200);
  return students.filter(s => s.batchId === batchId);
};

// ============ Attendance ============
export const getAttendanceRecords = async (batchId?: string, date?: string): Promise<AttendanceRecord[]> => {
  await delay(200);
  let records = [...attendanceRecords];
  if (batchId) {
    records = records.filter(a => a.batchId === batchId);
  }
  if (date) {
    records = records.filter(a => a.date === date);
  }
  return records;
};

export const markAttendance = async (input: AttendanceInput, markedBy: string): Promise<AttendanceRecord> => {
  await delay(300);
  
  // Check for duplicate
  const existing = attendanceRecords.find(
    a => a.studentId === input.studentId && a.batchId === input.batchId && a.date === input.date
  );
  
  if (existing) {
    // Update existing record
    const index = attendanceRecords.findIndex(a => a.id === existing.id);
    attendanceRecords[index] = {
      ...existing,
      status: input.status,
    };
    return attendanceRecords[index];
  }
  
  const newRecord: AttendanceRecord = {
    id: generateId('att'),
    ...input,
    markedBy,
    createdAt: new Date().toISOString(),
  };
  attendanceRecords.push(newRecord);
  return newRecord;
};

export const bulkMarkAttendance = async (
  batchId: string,
  date: string,
  attendanceData: { studentId: string; status: 'present' | 'absent' }[],
  markedBy: string
): Promise<AttendanceRecord[]> => {
  await delay(500);
  
  const results: AttendanceRecord[] = [];
  for (const item of attendanceData) {
    const record = await markAttendance(
      { studentId: item.studentId, batchId, date, status: item.status },
      markedBy
    );
    results.push(record);
  }
  
  return results;
};

// ============ Payments ============
export const getPayments = async (): Promise<Payment[]> => {
  await delay(200);
  return [...payments];
};

export const getPaymentById = async (id: string): Promise<Payment | null> => {
  await delay(100);
  return payments.find(p => p.id === id) || null;
};

export const createPayment = async (input: PaymentInput): Promise<Payment> => {
  await delay(300);
  const newPayment: Payment = {
    id: generateId('pay'),
    ...input,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  payments.push(newPayment);
  return newPayment;
};

export const updatePayment = async (id: string, input: Partial<PaymentInput>): Promise<Payment | null> => {
  await delay(300);
  const index = payments.findIndex(p => p.id === id);
  if (index === -1) return null;
  
  payments[index] = {
    ...payments[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  return payments[index];
};

export const getPendingPayments = async (): Promise<Payment[]> => {
  await delay(200);
  return payments.filter(p => p.status === 'pending' || p.status === 'partial');
};

// ============ Utility Functions ============
export const getCategoryName = (categoryId: string): string => {
  const category = categories.find(c => c.id === categoryId);
  return category?.name || 'Unknown';
};

export const getInstructorName = (instructorId: string): string => {
  const instructor = instructors.find(i => i.id === instructorId);
  return instructor?.name || 'Unknown';
};

export const getBatchName = (batchId: string): string => {
  const batch = batches.find(b => b.id === batchId);
  return batch?.name || 'Unknown';
};

export const getStudentName = (studentId: string): string => {
  const student = students.find(s => s.id === studentId);
  return student?.name || 'Unknown';
};
