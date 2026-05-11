import type { ScoreEntry, GradeRecord, ComputedGrade } from './types'
import { getWeights } from './subjects'

export function calculateComponentAverage(entries: ScoreEntry[]): number {
  if (entries.length === 0) return 0
  
  const percentages = entries.map(entry => {
    if (entry.totalItems === 0) return 0
    return (entry.score / entry.totalItems) * 100
  })
  
  const sum = percentages.reduce((acc, val) => acc + val, 0)
  return sum / entries.length
}

export function computeGrade(record: GradeRecord): ComputedGrade {
  const weights = getWeights(record.subjectType)
  
  const writtenWorksAverage = calculateComponentAverage(record.writtenWorks)
  const performanceTasksAverage = calculateComponentAverage(record.performanceTasks)
  const quarterlyAssessmentAverage = calculateComponentAverage(record.quarterlyAssessment)
  
  const writtenWorksWeighted = writtenWorksAverage * weights.writtenWorks
  const performanceTasksWeighted = performanceTasksAverage * weights.performanceTasks
  const quarterlyAssessmentWeighted = quarterlyAssessmentAverage * weights.quarterlyAssessment
  
  const finalGrade = writtenWorksWeighted + performanceTasksWeighted + quarterlyAssessmentWeighted
  
  return {
    writtenWorksAverage: Math.round(writtenWorksAverage * 100) / 100,
    performanceTasksAverage: Math.round(performanceTasksAverage * 100) / 100,
    quarterlyAssessmentAverage: Math.round(quarterlyAssessmentAverage * 100) / 100,
    writtenWorksWeighted: Math.round(writtenWorksWeighted * 100) / 100,
    performanceTasksWeighted: Math.round(performanceTasksWeighted * 100) / 100,
    quarterlyAssessmentWeighted: Math.round(quarterlyAssessmentWeighted * 100) / 100,
    finalGrade: Math.round(finalGrade * 100) / 100,
    status: finalGrade >= 75 ? 'passed' : 'failed',
  }
}

export function getGradeColor(grade: number): string {
  if (grade >= 90) return 'text-primary'
  if (grade >= 85) return 'text-chart-2'
  if (grade >= 80) return 'text-chart-4'
  if (grade >= 75) return 'text-warning'
  return 'text-destructive'
}

export function getStatusBadgeVariant(status: 'passed' | 'failed'): 'default' | 'destructive' {
  return status === 'passed' ? 'default' : 'destructive'
}

export function calculateSectionStatistics(grades: ComputedGrade[]) {
  if (grades.length === 0) {
    return {
      totalStudents: 0,
      passedCount: 0,
      failedCount: 0,
      passRate: 0,
      averageGrade: 0,
      highestGrade: 0,
      lowestGrade: 0,
    }
  }
  
  const passedCount = grades.filter(g => g.status === 'passed').length
  const failedCount = grades.filter(g => g.status === 'failed').length
  const allGrades = grades.map(g => g.finalGrade)
  
  return {
    totalStudents: grades.length,
    passedCount,
    failedCount,
    passRate: Math.round((passedCount / grades.length) * 100),
    averageGrade: Math.round((allGrades.reduce((a, b) => a + b, 0) / allGrades.length) * 100) / 100,
    highestGrade: Math.max(...allGrades),
    lowestGrade: Math.min(...allGrades),
  }
}
