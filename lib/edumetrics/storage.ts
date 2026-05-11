import type { User, Class, Section, StudentEnrollment, GradeRecord } from './types'

const STORAGE_KEYS = {
  users: 'edumetrics_users',
  classes: 'edumetrics_classes',
  sections: 'edumetrics_sections',
  enrollments: 'edumetrics_enrollments',
  grades: 'edumetrics_grades',
  currentUser: 'edumetrics_current_user',
  initialized: 'edumetrics_initialized',
}

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  const stored = localStorage.getItem(key)
  if (!stored) return defaultValue
  try {
    return JSON.parse(stored)
  } catch {
    return defaultValue
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

// User operations
export function getUsers(): User[] {
  return getFromStorage(STORAGE_KEYS.users, [])
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase())
}

export function createUser(user: User): void {
  const users = getUsers()
  users.push(user)
  setToStorage(STORAGE_KEYS.users, users)
}

export function getCurrentUser(): User | null {
  return getFromStorage(STORAGE_KEYS.currentUser, null)
}

export function setCurrentUser(user: User | null): void {
  setToStorage(STORAGE_KEYS.currentUser, user)
}

// Class operations
export function getClasses(): Class[] {
  return getFromStorage(STORAGE_KEYS.classes, [])
}

export function getClassesByTeacher(teacherId: string): Class[] {
  return getClasses().filter(c => c.teacherId === teacherId)
}

export function getClassById(id: string): Class | undefined {
  return getClasses().find(c => c.id === id)
}

export function createClass(cls: Class): void {
  const classes = getClasses()
  classes.push(cls)
  setToStorage(STORAGE_KEYS.classes, classes)
}

export function updateClass(id: string, updates: Partial<Class>): void {
  const classes = getClasses()
  const index = classes.findIndex(c => c.id === id)
  if (index !== -1) {
    classes[index] = { ...classes[index], ...updates }
    setToStorage(STORAGE_KEYS.classes, classes)
  }
}

export function deleteClass(id: string): void {
  const classes = getClasses().filter(c => c.id !== id)
  setToStorage(STORAGE_KEYS.classes, classes)
  // Also delete related sections and enrollments
  const sections = getSections().filter(s => s.classId !== id)
  setToStorage(STORAGE_KEYS.sections, sections)
  const enrollments = getEnrollments().filter(e => e.classId !== id)
  setToStorage(STORAGE_KEYS.enrollments, enrollments)
}

// Section operations
export function getSections(): Section[] {
  return getFromStorage(STORAGE_KEYS.sections, [])
}

export function getSectionsByClass(classId: string): Section[] {
  return getSections().filter(s => s.classId === classId)
}

export function getSectionById(id: string): Section | undefined {
  return getSections().find(s => s.id === id)
}

export function createSection(section: Section): void {
  const sections = getSections()
  sections.push(section)
  setToStorage(STORAGE_KEYS.sections, sections)
}

export function updateSection(id: string, updates: Partial<Section>): void {
  const sections = getSections()
  const index = sections.findIndex(s => s.id === id)
  if (index !== -1) {
    sections[index] = { ...sections[index], ...updates }
    setToStorage(STORAGE_KEYS.sections, sections)
  }
}

export function deleteSection(id: string): void {
  const sections = getSections().filter(s => s.id !== id)
  setToStorage(STORAGE_KEYS.sections, sections)
  // Also delete related enrollments
  const enrollments = getEnrollments().filter(e => e.sectionId !== id)
  setToStorage(STORAGE_KEYS.enrollments, enrollments)
}

// Enrollment operations
export function getEnrollments(): StudentEnrollment[] {
  return getFromStorage(STORAGE_KEYS.enrollments, [])
}

export function getEnrollmentsBySection(sectionId: string): StudentEnrollment[] {
  return getEnrollments().filter(e => e.sectionId === sectionId)
}

export function getEnrollmentsByStudent(studentEmail: string): StudentEnrollment[] {
  return getEnrollments().filter(e => e.studentEmail.toLowerCase() === studentEmail.toLowerCase())
}

export function createEnrollment(enrollment: StudentEnrollment): void {
  const enrollments = getEnrollments()
  enrollments.push(enrollment)
  setToStorage(STORAGE_KEYS.enrollments, enrollments)
}

export function deleteEnrollment(id: string): void {
  const enrollments = getEnrollments().filter(e => e.id !== id)
  setToStorage(STORAGE_KEYS.enrollments, enrollments)
}

// Grade operations
export function getGrades(): GradeRecord[] {
  return getFromStorage(STORAGE_KEYS.grades, [])
}

export function getGradesByStudent(studentEmail: string): GradeRecord[] {
  return getGrades().filter(g => g.studentEmail.toLowerCase() === studentEmail.toLowerCase())
}

export function getGradesBySection(sectionId: string): GradeRecord[] {
  return getGrades().filter(g => g.sectionId === sectionId)
}

export function getGradeRecord(
  studentEmail: string,
  sectionId: string,
  subjectName: string,
  quarter: number
): GradeRecord | undefined {
  return getGrades().find(
    g =>
      g.studentEmail.toLowerCase() === studentEmail.toLowerCase() &&
      g.sectionId === sectionId &&
      g.subjectName === subjectName &&
      g.quarter === quarter
  )
}

export function saveGradeRecord(record: GradeRecord): void {
  const grades = getGrades()
  const existingIndex = grades.findIndex(
    g =>
      g.studentEmail.toLowerCase() === record.studentEmail.toLowerCase() &&
      g.sectionId === record.sectionId &&
      g.subjectName === record.subjectName &&
      g.quarter === record.quarter
  )
  
  if (existingIndex !== -1) {
    grades[existingIndex] = record
  } else {
    grades.push(record)
  }
  
  setToStorage(STORAGE_KEYS.grades, grades)
}

export function deleteGradeRecord(id: string): void {
  const grades = getGrades().filter(g => g.id !== id)
  setToStorage(STORAGE_KEYS.grades, grades)
}

// Initialization check
export function isInitialized(): boolean {
  return getFromStorage(STORAGE_KEYS.initialized, false)
}

export function setInitialized(): void {
  setToStorage(STORAGE_KEYS.initialized, true)
}

// Clear all data
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key)
    }
  })
}
