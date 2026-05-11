import type { SubjectConfig } from './types'

export const SEMESTER_1_CORE: SubjectConfig[] = [
  { name: 'Oral Communication', type: 'core', semester: 1 },
  { name: 'General Mathematics', type: 'core', semester: 1 },
  { name: 'Earth Science', type: 'core', semester: 1 },
  { name: 'Media and Information Literacy', type: 'core', semester: 1 },
  { name: 'Physical Education and Health I', type: 'core', semester: 1 },
]

export const SEMESTER_1_APPLIED: SubjectConfig[] = [
  { name: 'Entrepreneurship', type: 'applied', semester: 1 },
  { name: 'Practical Research I', type: 'applied', semester: 1 },
  { name: 'General Chemistry I', type: 'applied', semester: 1 },
  { name: 'General Biology I', type: 'applied', semester: 1 },
]

export const SEMESTER_2_CORE: SubjectConfig[] = [
  { name: 'Reading and Writing Skills', type: 'core', semester: 2 },
  { name: 'Komunikasyon at Pananaliksik sa Wika at Kulturang Pilipino', type: 'core', semester: 2 },
  { name: 'Statistics and Probability', type: 'core', semester: 2 },
  { name: 'Disaster Readiness and Risk Reduction', type: 'core', semester: 2 },
  { name: 'Physical Education and Health II', type: 'core', semester: 2 },
]

export const SEMESTER_2_APPLIED: SubjectConfig[] = [
  { name: 'Empowerment Technology', type: 'applied', semester: 2 },
  { name: 'Practical Research II', type: 'applied', semester: 2 },
  { name: 'General Chemistry II', type: 'applied', semester: 2 },
  { name: 'General Biology II', type: 'applied', semester: 2 },
]

export const ALL_SUBJECTS: SubjectConfig[] = [
  ...SEMESTER_1_CORE,
  ...SEMESTER_1_APPLIED,
  ...SEMESTER_2_CORE,
  ...SEMESTER_2_APPLIED,
]

export function getSubjectsBySemester(semester: 1 | 2): SubjectConfig[] {
  return ALL_SUBJECTS.filter(s => s.semester === semester)
}

export function getCoreSubjects(semester: 1 | 2): SubjectConfig[] {
  return ALL_SUBJECTS.filter(s => s.semester === semester && s.type === 'core')
}

export function getAppliedSubjects(semester: 1 | 2): SubjectConfig[] {
  return ALL_SUBJECTS.filter(s => s.semester === semester && s.type === 'applied')
}

// Grade weights
export const CORE_WEIGHTS = {
  writtenWorks: 0.25,
  performanceTasks: 0.50,
  quarterlyAssessment: 0.25,
}

export const APPLIED_WEIGHTS = {
  writtenWorks: 0.25,
  performanceTasks: 0.45,
  quarterlyAssessment: 0.30,
}

export function getWeights(type: 'core' | 'applied') {
  return type === 'core' ? CORE_WEIGHTS : APPLIED_WEIGHTS
}
