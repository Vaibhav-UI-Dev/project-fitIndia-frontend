"use client"

// Mock data generator using faker-like functions
// This provides realistic mock data for the FitIndia application

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

const firstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Reyansh', 'Ayaan', 'Krishna',
  'Ishaan', 'Shaurya', 'Ananya', 'Aadhya', 'Diya', 'Pari', 'Saanvi', 'Aanya',
  'Myra', 'Ishita', 'Kiara', 'Avni', 'Priya', 'Neha', 'Rahul', 'Amit', 'Suresh',
  'Pooja', 'Deepa', 'Ravi', 'Sunita', 'Meera', 'Kavya', 'Rohan', 'Tanvi', 'Siddharth'
]

const lastNames = [
  'Sharma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Verma', 'Joshi', 'Reddy',
  'Nair', 'Iyer', 'Menon', 'Desai', 'Shah', 'Mehta', 'Agarwal', 'Bansal',
  'Kapoor', 'Malhotra', 'Rao', 'Choudhary', 'Jain', 'Bhatia', 'Chopra', 'Saxena'
]

const cities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Pune', 'Hyderabad', 'Kolkata',
  'Ahmedabad', 'Jaipur', 'Lucknow', 'Chandigarh', 'Indore', 'Nagpur', 'Surat'
]

const certifications = [
  'Certified Yoga Instructor (CYI)', 'RYT 200', 'RYT 500', 'Zumba Licensed Instructor',
  'ACE Certified Personal Trainer', 'NASM Certified', 'CrossFit Level 1',
  'Pilates Certification', 'ISSA Certified', 'Group Fitness Instructor',
  'Meditation Teacher Certification', 'Pranayama Specialist'
]

const categoryData = [
  { name: 'Yoga', description: 'Traditional and modern yoga practices including Hatha, Vinyasa, and Ashtanga' },
  { name: 'Zumba', description: 'High-energy dance fitness classes combining Latin and international music' },
  { name: 'Calisthenics', description: 'Bodyweight exercises for strength, flexibility, and endurance' },
  { name: 'Stretching', description: 'Flexibility and mobility sessions for improved range of motion' },
  { name: 'Meditation', description: 'Mindfulness and meditation practices for mental wellness' }
]

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function generateName(): string {
  return `${randomElement(firstNames)} ${randomElement(lastNames)}`
}

function generatePhone(): string {
  return `+91 ${randomInt(70000, 99999)} ${randomInt(10000, 99999)}`
}

function generateEmail(name: string): string {
  const emailName = name.toLowerCase().replace(' ', '.').replace(/[^a-z.]/g, '')
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com']
  return `${emailName}${randomInt(1, 99)}@${randomElement(domains)}`
}

function generateAddress(): string {
  const streetNum = randomInt(1, 500)
  const streets = ['MG Road', 'Station Road', 'Park Street', 'Gandhi Nagar', 'Nehru Colony', 'Ashoka Marg']
  return `${streetNum}, ${randomElement(streets)}, ${randomElement(cities)}`
}

// Category generation
export interface MockCategory {
  id: string
  name: string
  description: string
  status: 'Active' | 'Inactive'
  studentCount: number
  batchCount: number
  createdAt: string
  updatedAt: string
}

let mockCategories: MockCategory[] | null = null

export function generateCategories(): MockCategory[] {
  if (mockCategories) return mockCategories
  
  mockCategories = categoryData.map((cat, index) => ({
    id: `cat_${index + 1}`,
    name: cat.name,
    description: cat.description,
    status: 'Active' as const,
    studentCount: randomInt(15, 50),
    batchCount: randomInt(2, 5),
    createdAt: formatDate(randomDate(new Date('2023-01-01'), new Date('2023-06-01'))),
    updatedAt: formatDate(new Date())
  }))
  
  return mockCategories
}

// Instructor generation
export interface MockInstructor {
  id: string
  name: string
  phone: string
  email: string
  address: string
  age: number
  experience: number
  certifications: string[]
  categories: MockCategory[]
  categoryIds: string[]
  joiningDate: string
  status: 'Active' | 'Inactive'
  avatar: string
  createdAt: string
  updatedAt: string
}

let mockInstructors: MockInstructor[] | null = null

export function generateInstructors(count: number = 8): MockInstructor[] {
  if (mockInstructors) return mockInstructors
  
  const categories = generateCategories()
  
  mockInstructors = Array.from({ length: count }, (_, i) => {
    const name = generateName()
    const numCategories = randomInt(1, 3)
    const instructorCategories = [...categories].sort(() => Math.random() - 0.5).slice(0, numCategories)
    
    return {
      id: `inst_${i + 1}`,
      name,
      phone: generatePhone(),
      email: generateEmail(name),
      address: generateAddress(),
      age: randomInt(25, 50),
      experience: randomInt(2, 15),
      certifications: [...certifications].sort(() => Math.random() - 0.5).slice(0, randomInt(2, 4)),
      categories: instructorCategories,
      categoryIds: instructorCategories.map(c => c.id),
      joiningDate: formatDate(randomDate(new Date('2022-01-01'), new Date('2024-06-01'))),
      status: Math.random() > 0.1 ? 'Active' as const : 'Inactive' as const,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      createdAt: formatDate(randomDate(new Date('2022-01-01'), new Date('2024-01-01'))),
      updatedAt: formatDate(new Date())
    }
  })
  
  return mockInstructors
}

// Batch generation
export interface MockBatch {
  id: string
  name: string
  category: MockCategory
  categoryId: string
  instructor: MockInstructor
  instructorId: string
  daysOfWeek: string[]
  startTime: string
  endTime: string
  capacity: number
  enrolledCount: number
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

let mockBatches: MockBatch[] | null = null

export function generateBatches(): MockBatch[] {
  if (mockBatches) return mockBatches
  
  const categories = generateCategories()
  const instructors = generateInstructors()
  
  const batchNames = [
    'Morning Flow', 'Evening Energy', 'Weekend Warriors', 'Early Birds',
    'Sunrise Session', 'Afternoon Active', 'Power Hour', 'Zen Masters',
    'Flex & Flow', 'Core Strength', 'Mindful Movement', 'Cardio Blast'
  ]
  
  const times = ['06:00', '07:00', '08:00', '09:00', '10:00', '17:00', '18:00', '19:00', '20:00']
  
  mockBatches = []
  let batchIndex = 0
  
  categories.forEach(category => {
    const categoryInstructors = instructors.filter(i => i.categoryIds.includes(category.id))
    const numBatches = randomInt(2, 4)
    
    for (let i = 0; i < numBatches; i++) {
      const instructor = randomElement(categoryInstructors.length > 0 ? categoryInstructors : instructors)
      const startTimeIndex = randomInt(0, times.length - 2)
      const numDays = randomInt(3, 6)
      const selectedDays = [...daysOfWeek].sort(() => Math.random() - 0.5).slice(0, numDays)
      
      mockBatches.push({
        id: `batch_${++batchIndex}`,
        name: `${category.name} - ${batchNames[batchIndex % batchNames.length]}`,
        category,
        categoryId: category.id,
        instructor,
        instructorId: instructor.id,
        daysOfWeek: selectedDays.sort((a, b) => daysOfWeek.indexOf(a) - daysOfWeek.indexOf(b)),
        startTime: times[startTimeIndex],
        endTime: times[Math.min(startTimeIndex + 1, times.length - 1)],
        capacity: randomInt(15, 30),
        enrolledCount: randomInt(8, 25),
        status: 'Active' as const,
        createdAt: formatDate(randomDate(new Date('2023-01-01'), new Date('2024-01-01'))),
        updatedAt: formatDate(new Date())
      })
    }
  })
  
  return mockBatches
}

// Student generation
export interface MockMembership {
  id: string
  startDate: string
  endDate: string
  durationMonths: number
  fee: number
  status: 'Active' | 'Expired' | 'Expiring Soon'
}

export interface MockStudent {
  id: string
  name: string
  phone: string
  email: string
  address: string
  age: number
  category: MockCategory
  categoryId: string
  batch: MockBatch | null
  batchId: string | null
  membership: MockMembership
  avatar: string
  joiningDate: string
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

let mockStudents: MockStudent[] | null = null

export function generateStudents(count: number = 50): MockStudent[] {
  if (mockStudents) return mockStudents
  
  const categories = generateCategories()
  const batches = generateBatches()
  
  mockStudents = Array.from({ length: count }, (_, i) => {
    const name = generateName()
    const category = randomElement(categories)
    const categoryBatches = batches.filter(b => b.categoryId === category.id)
    const batch = categoryBatches.length > 0 ? randomElement(categoryBatches) : null
    
    const startDate = randomDate(new Date('2023-06-01'), new Date('2024-09-01'))
    const durationMonths = randomElement([1, 3, 6, 12])
    const endDate = new Date(startDate)
    endDate.setMonth(endDate.getMonth() + durationMonths)
    
    const now = new Date()
    const daysUntilExpiry = Math.floor((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    let membershipStatus: 'Active' | 'Expired' | 'Expiring Soon' = 'Active'
    if (daysUntilExpiry < 0) membershipStatus = 'Expired'
    else if (daysUntilExpiry <= 7) membershipStatus = 'Expiring Soon'
    
    return {
      id: `stu_${i + 1}`,
      name,
      phone: generatePhone(),
      email: generateEmail(name),
      address: generateAddress(),
      age: randomInt(18, 60),
      category,
      categoryId: category.id,
      batch,
      batchId: batch?.id || null,
      membership: {
        id: `mem_${i + 1}`,
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
        durationMonths,
        fee: durationMonths * randomElement([1500, 2000, 2500, 3000]),
        status: membershipStatus
      },
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      joiningDate: formatDate(startDate),
      status: membershipStatus === 'Expired' ? 'Inactive' as const : 'Active' as const,
      createdAt: formatDate(startDate),
      updatedAt: formatDate(new Date())
    }
  })
  
  return mockStudents
}

// Payment generation
export interface MockPayment {
  id: string
  student: MockStudent
  studentId: string
  amount: number
  paymentDate: string
  paymentMonth: string
  status: 'Paid' | 'Pending' | 'Partial'
  paymentMode: 'Cash' | 'UPI' | 'Card' | 'Bank Transfer'
  notes: string
  createdAt: string
  updatedAt: string
}

let mockPayments: MockPayment[] | null = null

export function generatePayments(): MockPayment[] {
  if (mockPayments) return mockPayments
  
  const students = generateStudents()
  const paymentModes: Array<'Cash' | 'UPI' | 'Card' | 'Bank Transfer'> = ['Cash', 'UPI', 'Card', 'Bank Transfer']
  
  mockPayments = []
  let paymentIndex = 0
  
  students.forEach(student => {
    const startDate = new Date(student.membership.startDate)
    const endDate = new Date(student.membership.endDate)
    const monthlyFee = student.membership.fee / student.membership.durationMonths
    
    let currentDate = new Date(startDate)
    while (currentDate <= endDate && currentDate <= new Date()) {
      const month = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`
      const isPast = currentDate < new Date(new Date().setMonth(new Date().getMonth() - 1))
      const status = isPast 
        ? (Math.random() > 0.1 ? 'Paid' : randomElement(['Pending', 'Partial']))
        : randomElement(['Paid', 'Pending', 'Partial'])
      
      mockPayments.push({
        id: `pay_${++paymentIndex}`,
        student,
        studentId: student.id,
        amount: status === 'Partial' ? monthlyFee * 0.5 : monthlyFee,
        paymentDate: status === 'Paid' ? formatDate(randomDate(currentDate, new Date(currentDate.getTime() + 15 * 24 * 60 * 60 * 1000))) : '',
        paymentMonth: month,
        status: status as 'Paid' | 'Pending' | 'Partial',
        paymentMode: randomElement(paymentModes),
        notes: '',
        createdAt: formatDate(currentDate),
        updatedAt: formatDate(new Date())
      })
      
      currentDate.setMonth(currentDate.getMonth() + 1)
    }
  })
  
  return mockPayments
}

// Attendance generation
export interface MockAttendanceRecord {
  id: string
  student: MockStudent
  studentId: string
  batch: MockBatch
  batchId: string
  date: string
  status: 'Present' | 'Absent'
  markedBy: string
  createdAt: string
}

let mockAttendance: MockAttendanceRecord[] | null = null

export function generateAttendance(): MockAttendanceRecord[] {
  if (mockAttendance) return mockAttendance
  
  const students = generateStudents()
  const batches = generateBatches()
  const instructors = generateInstructors()
  
  mockAttendance = []
  let recordIndex = 0
  
  // Generate attendance for last 30 days
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 30)
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dayName = daysOfWeek[d.getDay() === 0 ? 6 : d.getDay() - 1]
    
    batches.forEach(batch => {
      if (batch.daysOfWeek.includes(dayName)) {
        const batchStudents = students.filter(s => s.batchId === batch.id)
        const instructor = instructors.find(i => i.id === batch.instructorId)
        
        batchStudents.forEach(student => {
          mockAttendance!.push({
            id: `att_${++recordIndex}`,
            student,
            studentId: student.id,
            batch,
            batchId: batch.id,
            date: formatDate(new Date(d)),
            status: Math.random() > 0.15 ? 'Present' : 'Absent',
            markedBy: instructor?.name || 'Admin',
            createdAt: formatDate(new Date(d))
          })
        })
      }
    })
  }
  
  return mockAttendance
}

// Dashboard stats
export interface MockDashboardStats {
  totalStudents: number
  totalInstructors: number
  activeBatches: number
  pendingPayments: number
  todayAttendance: {
    present: number
    absent: number
    total: number
  }
  expiringMemberships: number
  revenueThisMonth: number
}

export function generateDashboardStats(): MockDashboardStats {
  const students = generateStudents()
  const instructors = generateInstructors()
  const batches = generateBatches()
  const payments = generatePayments()
  const attendance = generateAttendance()
  
  const today = formatDate(new Date())
  const todayAttendance = attendance.filter(a => a.date === today)
  const pendingPayments = payments.filter(p => p.status === 'Pending' || p.status === 'Partial')
  const expiringMemberships = students.filter(s => s.membership.status === 'Expiring Soon').length
  
  const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
  const monthPayments = payments.filter(p => p.paymentMonth === currentMonth && p.status === 'Paid')
  const revenueThisMonth = monthPayments.reduce((sum, p) => sum + p.amount, 0)
  
  return {
    totalStudents: students.filter(s => s.status === 'Active').length,
    totalInstructors: instructors.filter(i => i.status === 'Active').length,
    activeBatches: batches.filter(b => b.status === 'Active').length,
    pendingPayments: pendingPayments.length,
    todayAttendance: {
      present: todayAttendance.filter(a => a.status === 'Present').length,
      absent: todayAttendance.filter(a => a.status === 'Absent').length,
      total: todayAttendance.length
    },
    expiringMemberships,
    revenueThisMonth
  }
}

// Chart data
export function generateMonthlyStudentsChart() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return {
    data: months.slice(0, new Date().getMonth() + 1).map(month => ({
      month,
      count: randomInt(3, 12)
    }))
  }
}

export function generateCategoryDistribution() {
  const categories = generateCategories()
  const students = generateStudents()
  
  const distribution = categories.map(cat => {
    const count = students.filter(s => s.categoryId === cat.id).length
    return {
      category: cat.name,
      count,
      percentage: Math.round((count / students.length) * 100)
    }
  })
  
  return { data: distribution }
}

export function generateAttendanceOverview(days: number = 7) {
  const data = []
  const endDate = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(endDate.getDate() - i)
    data.push({
      date: formatDate(date),
      present: randomInt(30, 45),
      absent: randomInt(3, 10)
    })
  }
  
  return { data }
}

// Reset mock data (useful for testing)
export function resetMockData(): void {
  mockCategories = null
  mockInstructors = null
  mockBatches = null
  mockStudents = null
  mockPayments = null
  mockAttendance = null
}
