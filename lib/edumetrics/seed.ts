import type { User, Class, Section, StudentEnrollment, GradeRecord, ScoreEntry } from './types'
import { isInitialized, setInitialized } from './storage'
import { ALL_SUBJECTS } from './subjects'

const DEMO_USERS: User[] = [
  {
    id: 'teacher-1',
    email: 'teacher@edumetrics.com',
    name: 'Maria Santos',
    role: 'teacher',
    password: 'password123',
  },
  {
    id: 'student-1',
    email: 'juan.delacruz@student.edu',
    name: 'Juan Dela Cruz',
    role: 'student',
    password: 'student123',
  },
  {
    id: 'student-2',
    email: 'ana.reyes@student.edu',
    name: 'Ana Reyes',
    role: 'student',
    password: 'student123',
  },
  {
    id: 'student-3',
    email: 'pedro.garcia@student.edu',
    name: 'Pedro Garcia',
    role: 'student',
    password: 'student123',
  },
  {
    id: 'student-4',
    email: 'maria.lopez@student.edu',
    name: 'Maria Lopez',
    role: 'student',
    password: 'student123',
  },
  {
    id: 'student-5',
    email: 'jose.mendoza@student.edu',
    name: 'Jose Mendoza',
    role: 'student',
    password: 'student123',
  },
]

const DEMO_CLASSES: Class[] = [
  {
    id: 'class-1',
    name: 'Grade 11 - STEM',
    teacherId: 'teacher-1',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'class-2',
    name: 'Grade 12 - STEM',
    teacherId: 'teacher-1',
    createdAt: new Date().toISOString(),
  },
]

const DEMO_SECTIONS: Section[] = [
  {
    id: 'section-1',
    name: 'Section A - Einstein',
    classId: 'class-1',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'section-2',
    name: 'Section B - Newton',
    classId: 'class-1',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'section-3',
    name: 'Section A - Curie',
    classId: 'class-2',
    createdAt: new Date().toISOString(),
  },
]

const DEMO_ENROLLMENTS: StudentEnrollment[] = [
  {
    id: 'enrollment-1',
    studentEmail: 'juan.delacruz@student.edu',
    studentName: 'Juan Dela Cruz',
    sectionId: 'section-1',
    classId: 'class-1',
    enrolledAt: new Date().toISOString(),
  },
  {
    id: 'enrollment-2',
    studentEmail: 'ana.reyes@student.edu',
    studentName: 'Ana Reyes',
    sectionId: 'section-1',
    classId: 'class-1',
    enrolledAt: new Date().toISOString(),
  },
  {
    id: 'enrollment-3',
    studentEmail: 'pedro.garcia@student.edu',
    studentName: 'Pedro Garcia',
    sectionId: 'section-1',
    classId: 'class-1',
    enrolledAt: new Date().toISOString(),
  },
  {
    id: 'enrollment-4',
    studentEmail: 'maria.lopez@student.edu',
    studentName: 'Maria Lopez',
    sectionId: 'section-2',
    classId: 'class-1',
    enrolledAt: new Date().toISOString(),
  },
  {
    id: 'enrollment-5',
    studentEmail: 'jose.mendoza@student.edu',
    studentName: 'Jose Mendoza',
    sectionId: 'section-2',
    classId: 'class-1',
    enrolledAt: new Date().toISOString(),
  },
]

function generateRandomScores(count: number): ScoreEntry[] {
  const scores: ScoreEntry[] = []
  for (let i = 0; i < count; i++) {
    const totalItems = Math.floor(Math.random() * 30) + 10 // 10-40 items
    const score = Math.floor(Math.random() * (totalItems * 0.4)) + Math.floor(totalItems * 0.6) // 60-100% range
    scores.push({
      id: crypto.randomUUID(),
      score: Math.min(score, totalItems),
      totalItems,
    })
  }
  return scores
}

function generateDemoGrades(): GradeRecord[] {
  const grades: GradeRecord[] = []
  const students = ['juan.delacruz@student.edu', 'ana.reyes@student.edu', 'pedro.garcia@student.edu']
  
  students.forEach(studentEmail => {
    // Generate grades for semester 1 subjects, quarters 1 and 2
    ALL_SUBJECTS.filter(s => s.semester === 1).forEach(subject => {
      [1, 2].forEach(quarter => {
        grades.push({
          id: crypto.randomUUID(),
          studentEmail,
          sectionId: 'section-1',
          subjectName: subject.name,
          subjectType: subject.type,
          semester: 1,
          quarter: quarter as 1 | 2,
          writtenWorks: generateRandomScores(3),
          performanceTasks: generateRandomScores(2),
          quarterlyAssessment: generateRandomScores(1),
        })
      })
    })
  })
  
  return grades
}

export function seedDemoData(): void {
  if (typeof window === 'undefined') return
  
  if (isInitialized()) return
  
  localStorage.setItem('edumetrics_users', JSON.stringify(DEMO_USERS))
  localStorage.setItem('edumetrics_classes', JSON.stringify(DEMO_CLASSES))
  localStorage.setItem('edumetrics_sections', JSON.stringify(DEMO_SECTIONS))
  localStorage.setItem('edumetrics_enrollments', JSON.stringify(DEMO_ENROLLMENTS))
  localStorage.setItem('edumetrics_grades', JSON.stringify(generateDemoGrades()))
  
  setInitialized()
}

export function resetDemoData(): void {
  if (typeof window === 'undefined') return
  
  localStorage.removeItem('edumetrics_initialized')
  localStorage.removeItem('edumetrics_users')
  localStorage.removeItem('edumetrics_classes')
  localStorage.removeItem('edumetrics_sections')
  localStorage.removeItem('edumetrics_enrollments')
  localStorage.removeItem('edumetrics_grades')
  localStorage.removeItem('edumetrics_current_user')
  
  seedDemoData()
}
