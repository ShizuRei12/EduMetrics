export interface User {
  id: string
  email: string
  name: string
  role: 'teacher' | 'student'
  password: string
}

export interface Class {
  id: string
  name: string
  teacherId: string
  createdAt: string
}

export interface Section {
  id: string
  name: string
  classId: string
  createdAt: string
}

export interface StudentEnrollment {
  id: string
  studentEmail: string
  studentName: string
  sectionId: string
  classId: string
  enrolledAt: string
}

export interface ScoreEntry {
  id: string
  score: number
  totalItems: number
}

export interface GradeRecord {
  id: string
  studentEmail: string
  sectionId: string
  subjectName: string
  subjectType: 'core' | 'applied'
  semester: 1 | 2
  quarter: 1 | 2 | 3 | 4
  writtenWorks: ScoreEntry[]
  performanceTasks: ScoreEntry[]
  quarterlyAssessment: ScoreEntry[]
}

export interface ComputedGrade {
  writtenWorksAverage: number
  performanceTasksAverage: number
  quarterlyAssessmentAverage: number
  writtenWorksWeighted: number
  performanceTasksWeighted: number
  quarterlyAssessmentWeighted: number
  finalGrade: number
  status: 'passed' | 'failed'
}

export interface SubjectConfig {
  name: string
  type: 'core' | 'applied'
  semester: 1 | 2
}

export type Semester = 1 | 2
export type Quarter = 1 | 2 | 3 | 4
