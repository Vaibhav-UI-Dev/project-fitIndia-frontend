// FitIndia Data Abstraction Layer
// This module provides a unified interface for data operations
// that can switch between mock data and real API calls

export * from './config'
export * from './api-client'
export * from './services'

// Re-export types for convenience
export type {
  Category,
  Instructor,
  Batch,
  Student,
  Payment,
  AttendanceRecord,
  DashboardStats,
  Membership,
  Settings,
  PaginationMeta,
  ListResponse
} from './services'
