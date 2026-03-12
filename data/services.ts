"use client"

import { getDataMode } from './config'
import { apiRequest } from './api-client'
import * as mockGenerator from './mock-generator'

// Types matching OpenAPI schemas
export type Category = mockGenerator.MockCategory
export type Instructor = mockGenerator.MockInstructor
export type Batch = mockGenerator.MockBatch
export type Student = mockGenerator.MockStudent
export type Payment = mockGenerator.MockPayment
export type AttendanceRecord = mockGenerator.MockAttendanceRecord
export type DashboardStats = mockGenerator.MockDashboardStats
export type Membership = mockGenerator.MockMembership

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ListResponse<T> {
  data: T[]
  meta: PaginationMeta
}

// Helper to simulate pagination on mock data
function paginateMockData<T>(data: T[], page: number = 1, limit: number = 10): ListResponse<T> {
  const total = data.length
  const totalPages = Math.ceil(total / limit)
  const start = (page - 1) * limit
  const paginatedData = data.slice(start, start + limit)
  
  return {
    data: paginatedData,
    meta: { page, limit, total, totalPages }
  }
}

// Helper to filter mock data
function filterMockData<T extends Record<string, unknown>>(
  data: T[],
  filters: Record<string, string | undefined>
): T[] {
  return data.filter(item => {
    return Object.entries(filters).every(([key, value]) => {
      if (!value) return true
      
      const itemValue = item[key]
      if (typeof itemValue === 'string') {
        return itemValue.toLowerCase().includes(value.toLowerCase())
      }
      if (typeof itemValue === 'object' && itemValue !== null && 'id' in itemValue) {
        return (itemValue as { id: string }).id === value
      }
      return String(itemValue) === value
    })
  })
}

// ============ Auth Services ============

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: {
    id: string
    email: string
    name: string
    role: 'Admin' | 'Instructor'
    avatar?: string
  }
}

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  if (getDataMode() === 'mock') {
    // Mock login - accept demo credentials
    if (credentials.email === 'admin@fitindia.com' && credentials.password === 'admin123') {
      return {
        token: 'mock_token_admin_' + Date.now(),
        user: {
          id: 'user_1',
          email: 'admin@fitindia.com',
          name: 'Vaibhav Ghadge',
          role: 'Admin',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya'
        }
      }
    }
    if (credentials.email === 'instructor@fitindia.com' && credentials.password === 'instructor123') {
      return {
        token: 'mock_token_instructor_' + Date.now(),
        user: {
          id: 'user_2',
          email: 'instructor@fitindia.com',
          name: 'Rahul Kumar',
          role: 'Instructor',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul'
        }
      }
    }
    throw new Error('Invalid email or password')
  }
  
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: credentials
  })
}

export async function logout(): Promise<void> {
  if (getDataMode() === 'api') {
    await apiRequest('/auth/logout', { method: 'POST' })
  }
}

// ============ Dashboard Services ============

export async function getDashboardStats(): Promise<DashboardStats> {
  if (getDataMode() === 'mock') {
    return mockGenerator.generateDashboardStats()
  }
  return apiRequest<DashboardStats>('/dashboard/stats')
}

export async function getMonthlyStudentsChart() {
  if (getDataMode() === 'mock') {
    return mockGenerator.generateMonthlyStudentsChart()
  }
  return apiRequest('/dashboard/charts/monthly-students')
}

export async function getCategoryDistribution() {
  if (getDataMode() === 'mock') {
    return mockGenerator.generateCategoryDistribution()
  }
  return apiRequest('/dashboard/charts/category-distribution')
}

export async function getAttendanceOverview(days: number = 7) {
  if (getDataMode() === 'mock') {
    return mockGenerator.generateAttendanceOverview(days)
  }
  return apiRequest('/dashboard/charts/attendance-overview', { params: { days } })
}

// ============ Category Services ============

export interface CategoryFilters {
  search?: string
  status?: 'Active' | 'Inactive'
  page?: number
  limit?: number
}

export async function listCategories(filters: CategoryFilters = {}): Promise<ListResponse<Category>> {
  if (getDataMode() === 'mock') {
    let data = mockGenerator.generateCategories()
    
    if (filters.search) {
      data = data.filter(c => 
        c.name.toLowerCase().includes(filters.search!.toLowerCase()) ||
        c.description.toLowerCase().includes(filters.search!.toLowerCase())
      )
    }
    if (filters.status) {
      data = data.filter(c => c.status === filters.status)
    }
    
    return paginateMockData(data, filters.page, filters.limit)
  }
  
  return apiRequest<ListResponse<Category>>('/categories', { params: filters as Record<string, string | number | undefined> })
}

export async function getCategory(id: string): Promise<Category> {
  if (getDataMode() === 'mock') {
    const categories = mockGenerator.generateCategories()
    const category = categories.find(c => c.id === id)
    if (!category) throw new Error('Category not found')
    return category
  }
  return apiRequest<Category>(`/categories/${id}`)
}

export async function createCategory(data: Partial<Category>): Promise<Category> {
  if (getDataMode() === 'mock') {
    const newCategory: Category = {
      id: `cat_${Date.now()}`,
      name: data.name || '',
      description: data.description || '',
      status: data.status || 'Active',
      studentCount: 0,
      batchCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    return newCategory
  }
  return apiRequest<Category>('/categories', { method: 'POST', body: data })
}

export async function updateCategory(id: string, data: Partial<Category>): Promise<Category> {
  if (getDataMode() === 'mock') {
    const categories = mockGenerator.generateCategories()
    const category = categories.find(c => c.id === id)
    if (!category) throw new Error('Category not found')
    return { ...category, ...data, updatedAt: new Date().toISOString() }
  }
  return apiRequest<Category>(`/categories/${id}`, { method: 'PUT', body: data })
}

export async function deleteCategory(id: string): Promise<void> {
  if (getDataMode() === 'api') {
    await apiRequest(`/categories/${id}`, { method: 'DELETE' })
  }
}

// ============ Instructor Services ============

export interface InstructorFilters {
  search?: string
  category?: string
  status?: 'Active' | 'Inactive'
  page?: number
  limit?: number
}

export async function listInstructors(filters: InstructorFilters = {}): Promise<ListResponse<Instructor>> {
  if (getDataMode() === 'mock') {
    let data = mockGenerator.generateInstructors()
    
    if (filters.search) {
      data = data.filter(i => 
        i.name.toLowerCase().includes(filters.search!.toLowerCase()) ||
        i.phone.includes(filters.search!) ||
        i.email.toLowerCase().includes(filters.search!.toLowerCase())
      )
    }
    if (filters.category) {
      data = data.filter(i => i.categoryIds.includes(filters.category!))
    }
    if (filters.status) {
      data = data.filter(i => i.status === filters.status)
    }
    
    return paginateMockData(data, filters.page, filters.limit)
  }
  
  return apiRequest<ListResponse<Instructor>>('/instructors', { params: filters as Record<string, string | number | undefined> })
}

export async function getInstructor(id: string): Promise<Instructor & { batches: Batch[]; totalStudents: number }> {
  if (getDataMode() === 'mock') {
    const instructors = mockGenerator.generateInstructors()
    const instructor = instructors.find(i => i.id === id)
    if (!instructor) throw new Error('Instructor not found')
    
    const batches = mockGenerator.generateBatches().filter(b => b.instructorId === id)
    const students = mockGenerator.generateStudents()
    const totalStudents = students.filter(s => batches.some(b => b.id === s.batchId)).length
    
    return { ...instructor, batches, totalStudents }
  }
  return apiRequest(`/instructors/${id}`)
}

export async function createInstructor(data: Partial<Instructor>): Promise<Instructor> {
  if (getDataMode() === 'mock') {
    const categories = mockGenerator.generateCategories()
    const newInstructor: Instructor = {
      id: `inst_${Date.now()}`,
      name: data.name || '',
      phone: data.phone || '',
      email: data.email || '',
      address: data.address || '',
      age: data.age || 0,
      experience: data.experience || 0,
      certifications: data.certifications || [],
      categories: categories.filter(c => data.categoryIds?.includes(c.id)),
      categoryIds: data.categoryIds || [],
      joiningDate: data.joiningDate || new Date().toISOString().split('T')[0],
      status: data.status || 'Active',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    return newInstructor
  }
  return apiRequest<Instructor>('/instructors', { method: 'POST', body: data })
}

export async function updateInstructor(id: string, data: Partial<Instructor>): Promise<Instructor> {
  if (getDataMode() === 'mock') {
    const instructors = mockGenerator.generateInstructors()
    const instructor = instructors.find(i => i.id === id)
    if (!instructor) throw new Error('Instructor not found')
    return { ...instructor, ...data, updatedAt: new Date().toISOString() }
  }
  return apiRequest<Instructor>(`/instructors/${id}`, { method: 'PUT', body: data })
}

export async function deleteInstructor(id: string): Promise<void> {
  if (getDataMode() === 'mock') {
    const batches = mockGenerator.generateBatches()
    const hasActiveBatches = batches.some(b => b.instructorId === id && b.status === 'Active')
    if (hasActiveBatches) {
      throw new Error('Cannot delete instructor with active batches')
    }
    return
  }
  await apiRequest(`/instructors/${id}`, { method: 'DELETE' })
}

// ============ Student Services ============

export interface StudentFilters {
  search?: string
  category?: string
  batch?: string
  membershipStatus?: 'Active' | 'Expired' | 'Expiring Soon'
  paymentStatus?: 'Paid' | 'Pending' | 'Partial'
  page?: number
  limit?: number
}

export async function listStudents(filters: StudentFilters = {}): Promise<ListResponse<Student>> {
  if (getDataMode() === 'mock') {
    let data = mockGenerator.generateStudents()
    
    if (filters.search) {
      data = data.filter(s => 
        s.name.toLowerCase().includes(filters.search!.toLowerCase()) ||
        s.phone.includes(filters.search!) ||
        s.email.toLowerCase().includes(filters.search!.toLowerCase())
      )
    }
    if (filters.category) {
      data = data.filter(s => s.categoryId === filters.category)
    }
    if (filters.batch) {
      data = data.filter(s => s.batchId === filters.batch)
    }
    if (filters.membershipStatus) {
      data = data.filter(s => s.membership.status === filters.membershipStatus)
    }
    
    return paginateMockData(data, filters.page, filters.limit)
  }
  
  return apiRequest<ListResponse<Student>>('/students', { params: filters as Record<string, string | number | undefined> })
}

export async function getStudent(id: string): Promise<Student & { payments: Payment[]; attendanceRecords: AttendanceRecord[] }> {
  if (getDataMode() === 'mock') {
    const students = mockGenerator.generateStudents()
    const student = students.find(s => s.id === id)
    if (!student) throw new Error('Student not found')
    
    const payments = mockGenerator.generatePayments().filter(p => p.studentId === id)
    const attendanceRecords = mockGenerator.generateAttendance().filter(a => a.studentId === id)
    
    return { ...student, payments, attendanceRecords }
  }
  return apiRequest(`/students/${id}`)
}

export async function createStudent(data: Partial<Student>): Promise<Student> {
  if (getDataMode() === 'mock') {
    // Check batch capacity
    if (data.batchId) {
      const batches = mockGenerator.generateBatches()
      const batch = batches.find(b => b.id === data.batchId)
      if (batch && batch.enrolledCount >= batch.capacity) {
        throw new Error('Batch is at full capacity')
      }
    }
    
    const categories = mockGenerator.generateCategories()
    const batches = mockGenerator.generateBatches()
    
    const newStudent: Student = {
      id: `stu_${Date.now()}`,
      name: data.name || '',
      phone: data.phone || '',
      email: data.email || '',
      address: data.address || '',
      age: data.age || 0,
      category: categories.find(c => c.id === data.categoryId) || categories[0],
      categoryId: data.categoryId || '',
      batch: batches.find(b => b.id === data.batchId) || null,
      batchId: data.batchId || null,
      membership: data.membership || {
        id: `mem_${Date.now()}`,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        durationMonths: 1,
        fee: 2000,
        status: 'Active'
      },
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.name}`,
      joiningDate: new Date().toISOString().split('T')[0],
      status: 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    return newStudent
  }
  return apiRequest<Student>('/students', { method: 'POST', body: data })
}

export async function updateStudent(id: string, data: Partial<Student>): Promise<Student> {
  if (getDataMode() === 'mock') {
    const students = mockGenerator.generateStudents()
    const student = students.find(s => s.id === id)
    if (!student) throw new Error('Student not found')
    return { ...student, ...data, updatedAt: new Date().toISOString() }
  }
  return apiRequest<Student>(`/students/${id}`, { method: 'PUT', body: data })
}

export async function deleteStudent(id: string): Promise<void> {
  if (getDataMode() === 'api') {
    await apiRequest(`/students/${id}`, { method: 'DELETE' })
  }
}

// ============ Batch Services ============

export interface BatchFilters {
  search?: string
  category?: string
  instructor?: string
  status?: 'Active' | 'Inactive'
  page?: number
  limit?: number
}

export async function listBatches(filters: BatchFilters = {}): Promise<ListResponse<Batch>> {
  if (getDataMode() === 'mock') {
    let data = mockGenerator.generateBatches()
    
    if (filters.search) {
      data = data.filter(b => b.name.toLowerCase().includes(filters.search!.toLowerCase()))
    }
    if (filters.category) {
      data = data.filter(b => b.categoryId === filters.category)
    }
    if (filters.instructor) {
      data = data.filter(b => b.instructorId === filters.instructor)
    }
    if (filters.status) {
      data = data.filter(b => b.status === filters.status)
    }
    
    return paginateMockData(data, filters.page, filters.limit)
  }
  
  return apiRequest<ListResponse<Batch>>('/batches', { params: filters as Record<string, string | number | undefined> })
}

export async function getBatch(id: string): Promise<Batch & { students: Student[] }> {
  if (getDataMode() === 'mock') {
    const batches = mockGenerator.generateBatches()
    const batch = batches.find(b => b.id === id)
    if (!batch) throw new Error('Batch not found')
    
    const students = mockGenerator.generateStudents().filter(s => s.batchId === id)
    return { ...batch, students }
  }
  return apiRequest(`/batches/${id}`)
}

export async function createBatch(data: Partial<Batch>): Promise<Batch> {
  if (getDataMode() === 'mock') {
    const categories = mockGenerator.generateCategories()
    const instructors = mockGenerator.generateInstructors()
    
    const newBatch: Batch = {
      id: `batch_${Date.now()}`,
      name: data.name || '',
      category: categories.find(c => c.id === data.categoryId) || categories[0],
      categoryId: data.categoryId || '',
      instructor: instructors.find(i => i.id === data.instructorId) || instructors[0],
      instructorId: data.instructorId || '',
      daysOfWeek: data.daysOfWeek || [],
      startTime: data.startTime || '06:00',
      endTime: data.endTime || '07:00',
      capacity: data.capacity || 20,
      enrolledCount: 0,
      status: data.status || 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    return newBatch
  }
  return apiRequest<Batch>('/batches', { method: 'POST', body: data })
}

export async function updateBatch(id: string, data: Partial<Batch>): Promise<Batch> {
  if (getDataMode() === 'mock') {
    const batches = mockGenerator.generateBatches()
    const batch = batches.find(b => b.id === id)
    if (!batch) throw new Error('Batch not found')
    return { ...batch, ...data, updatedAt: new Date().toISOString() }
  }
  return apiRequest<Batch>(`/batches/${id}`, { method: 'PUT', body: data })
}

export async function deleteBatch(id: string): Promise<void> {
  if (getDataMode() === 'api') {
    await apiRequest(`/batches/${id}`, { method: 'DELETE' })
  }
}

// ============ Attendance Services ============

export interface AttendanceFilters {
  batchId?: string
  studentId?: string
  date?: string
  startDate?: string
  endDate?: string
  status?: 'Present' | 'Absent'
  page?: number
  limit?: number
}

export async function listAttendance(filters: AttendanceFilters = {}): Promise<ListResponse<AttendanceRecord>> {
  if (getDataMode() === 'mock') {
    let data = mockGenerator.generateAttendance()
    
    if (filters.batchId) {
      data = data.filter(a => a.batchId === filters.batchId)
    }
    if (filters.studentId) {
      data = data.filter(a => a.studentId === filters.studentId)
    }
    if (filters.date) {
      data = data.filter(a => a.date === filters.date)
    }
    if (filters.startDate) {
      data = data.filter(a => a.date >= filters.startDate!)
    }
    if (filters.endDate) {
      data = data.filter(a => a.date <= filters.endDate!)
    }
    if (filters.status) {
      data = data.filter(a => a.status === filters.status)
    }
    
    return paginateMockData(data, filters.page, filters.limit || 50)
  }
  
  return apiRequest<ListResponse<AttendanceRecord>>('/attendance', { params: filters as Record<string, string | number | undefined> })
}

export async function markAttendance(data: { studentId: string; batchId: string; date: string; status: 'Present' | 'Absent' }): Promise<AttendanceRecord> {
  if (getDataMode() === 'mock') {
    const attendance = mockGenerator.generateAttendance()
    const existing = attendance.find(a => a.studentId === data.studentId && a.batchId === data.batchId && a.date === data.date)
    if (existing) {
      throw new Error('Attendance already marked for this student on this date')
    }
    
    const students = mockGenerator.generateStudents()
    const batches = mockGenerator.generateBatches()
    
    const newRecord: AttendanceRecord = {
      id: `att_${Date.now()}`,
      student: students.find(s => s.id === data.studentId)!,
      studentId: data.studentId,
      batch: batches.find(b => b.id === data.batchId)!,
      batchId: data.batchId,
      date: data.date,
      status: data.status,
      markedBy: 'Admin',
      createdAt: new Date().toISOString()
    }
    return newRecord
  }
  return apiRequest<AttendanceRecord>('/attendance', { method: 'POST', body: data })
}

export async function bulkMarkAttendance(data: { batchId: string; date: string; records: Array<{ studentId: string; status: 'Present' | 'Absent' }> }): Promise<{ success: boolean; recordsCreated: number; recordsUpdated: number }> {
  if (getDataMode() === 'mock') {
    return {
      success: true,
      recordsCreated: data.records.length,
      recordsUpdated: 0
    }
  }
  return apiRequest('/attendance/bulk', { method: 'POST', body: data })
}

// ============ Payment Services ============

export interface PaymentFilters {
  studentId?: string
  status?: 'Paid' | 'Pending' | 'Partial'
  month?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
}

export async function listPayments(filters: PaymentFilters = {}): Promise<ListResponse<Payment>> {
  if (getDataMode() === 'mock') {
    let data = mockGenerator.generatePayments()
    
    if (filters.studentId) {
      data = data.filter(p => p.studentId === filters.studentId)
    }
    if (filters.status) {
      data = data.filter(p => p.status === filters.status)
    }
    if (filters.month) {
      data = data.filter(p => p.paymentMonth === filters.month)
    }
    
    // Sort by date descending
    data = data.sort((a, b) => b.paymentMonth.localeCompare(a.paymentMonth))
    
    return paginateMockData(data, filters.page, filters.limit)
  }
  
  return apiRequest<ListResponse<Payment>>('/payments', { params: filters as Record<string, string | number | undefined> })
}

export async function createPayment(data: Partial<Payment>): Promise<Payment> {
  if (getDataMode() === 'mock') {
    const students = mockGenerator.generateStudents()
    
    const newPayment: Payment = {
      id: `pay_${Date.now()}`,
      student: students.find(s => s.id === data.studentId)!,
      studentId: data.studentId || '',
      amount: data.amount || 0,
      paymentDate: data.paymentDate || new Date().toISOString().split('T')[0],
      paymentMonth: data.paymentMonth || '',
      status: data.status || 'Pending',
      paymentMode: data.paymentMode || 'Cash',
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    return newPayment
  }
  return apiRequest<Payment>('/payments', { method: 'POST', body: data })
}

export async function updatePayment(id: string, data: Partial<Payment>): Promise<Payment> {
  if (getDataMode() === 'mock') {
    const payments = mockGenerator.generatePayments()
    const payment = payments.find(p => p.id === id)
    if (!payment) throw new Error('Payment not found')
    return { ...payment, ...data, updatedAt: new Date().toISOString() }
  }
  return apiRequest<Payment>(`/payments/${id}`, { method: 'PUT', body: data })
}

export async function deletePayment(id: string): Promise<void> {
  if (getDataMode() === 'api') {
    await apiRequest(`/payments/${id}`, { method: 'DELETE' })
  }
}

export async function getPendingPaymentsSummary() {
  if (getDataMode() === 'mock') {
    const payments = mockGenerator.generatePayments()
    const pendingPayments = payments.filter(p => p.status === 'Pending' || p.status === 'Partial')
    
    const studentPayments = new Map<string, { student: Student; pendingAmount: number; pendingMonths: number }>()
    
    pendingPayments.forEach(p => {
      const existing = studentPayments.get(p.studentId)
      if (existing) {
        existing.pendingAmount += p.amount
        existing.pendingMonths += 1
      } else {
        studentPayments.set(p.studentId, {
          student: p.student,
          pendingAmount: p.amount,
          pendingMonths: 1
        })
      }
    })
    
    return {
      totalPending: pendingPayments.length,
      totalAmount: pendingPayments.reduce((sum, p) => sum + p.amount, 0),
      students: Array.from(studentPayments.values())
    }
  }
  return apiRequest('/payments/pending')
}

// ============ Settings Services ============

export interface Settings {
  studioName: string
  studioAddress: string
  studioPhone: string
  studioEmail: string
  currency: string
  timezone: string
  dataMode: 'mock' | 'api'
  apiBaseUrl: string
  notifications: {
    paymentReminders: boolean
    membershipExpiry: boolean
    attendanceAlerts: boolean
  }
  theme: 'light' | 'dark' | 'system'
}

const defaultSettings: Settings = {
  studioName: 'FitIndia Studio',
  studioAddress: 'MG Road, Pune, Maharashtra',
  studioPhone: '+91 98765 43210',
  studioEmail: 'info@fitindia.com',
  currency: 'INR',
  timezone: 'Asia/Kolkata',
  dataMode: 'mock',
  apiBaseUrl: 'http://localhost:8000/api/v1',
  notifications: {
    paymentReminders: true,
    membershipExpiry: true,
    attendanceAlerts: true
  },
  theme: 'system'
}

export async function getSettings(): Promise<Settings> {
  if (getDataMode() === 'mock') {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('fitindia_settings')
      if (stored) {
        return { ...defaultSettings, ...JSON.parse(stored) }
      }
    }
    return defaultSettings
  }
  return apiRequest<Settings>('/settings')
}

export async function updateSettings(data: Partial<Settings>): Promise<Settings> {
  if (getDataMode() === 'mock') {
    const current = await getSettings()
    const updated = { ...current, ...data }
    if (typeof window !== 'undefined') {
      localStorage.setItem('fitindia_settings', JSON.stringify(updated))
    }
    return updated
  }
  return apiRequest<Settings>('/settings', { method: 'PUT', body: data })
}
