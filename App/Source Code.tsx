"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getSession } from "@/lib/edumetrics/auth"
import { Sidebar } from "@/components/edumetrics/sidebar"
import { Header } from "@/components/edumetrics/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChevronRight, FileCode, Folder, FolderOpen, Copy, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { User } from "@/lib/edumetrics/types"

interface FileNode {
  name: string
  path: string
  type: "file" | "folder"
  children?: FileNode[]
  content?: string
}

const sourceFiles: FileNode[] = [
  {
    name: "lib",
    path: "lib",
    type: "folder",
    children: [
      {
        name: "edumetrics",
        path: "lib/edumetrics",
        type: "folder",
        children: [
          {
            name: "types.ts",
            path: "lib/edumetrics/types.ts",
            type: "file",
            content: `// Core type definitions for EduMetrics

export type UserRole = "teacher" | "student"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  createdAt: string
}

export interface Class {
  id: string
  name: string
  subjectType: "core" | "applied"
  teacherId: string
  createdAt: string
}

export interface Section {
  id: string
  classId: string
  name: string
  semester: 1 | 2
  quarter: 1 | 2 | 3 | 4
  createdAt: string
}

export interface Enrollment {
  id: string
  sectionId: string
  studentEmail: string
  createdAt: string
}

export interface ScoreEntry {
  id: string
  score: number
  maxScore: number
}

export interface StudentGrade {
  id: string
  sectionId: string
  studentEmail: string
  writtenWorks: ScoreEntry[]
  performanceTasks: ScoreEntry[]
  quarterlyAssessment: ScoreEntry | null
  updatedAt: string
}

export interface GradeWeights {
  writtenWorks: number
  performanceTasks: number
  quarterlyAssessment: number
}

export type SubjectType = "core" | "applied"`
          },
          {
            name: "grades.ts",
            path: "lib/edumetrics/grades.ts",
            type: "file",
            content: `// Grade computation utilities

import type { GradeWeights, ScoreEntry, StudentGrade, SubjectType } from "./types"

// Grade weights based on subject type
export const GRADE_WEIGHTS: Record<SubjectType, GradeWeights> = {
  core: {
    writtenWorks: 0.25,      // 25%
    performanceTasks: 0.50,  // 50%
    quarterlyAssessment: 0.25 // 25%
  },
  applied: {
    writtenWorks: 0.25,       // 25%
    performanceTasks: 0.45,   // 45%
    quarterlyAssessment: 0.30 // 30%
  }
}

// Calculate percentage score from score entries
export function calculatePercentage(entries: ScoreEntry[]): number {
  if (entries.length === 0) return 0
  
  const totalScore = entries.reduce((sum, e) => sum + e.score, 0)
  const totalMax = entries.reduce((sum, e) => sum + e.maxScore, 0)
  
  if (totalMax === 0) return 0
  return (totalScore / totalMax) * 100
}

// Transmute percentage to grade (based on DepEd grading)
export function transmuteToGrade(percentage: number): number {
  if (percentage >= 100) return 100
  if (percentage >= 98.40) return 99
  if (percentage >= 96.80) return 98
  if (percentage >= 95.20) return 97
  if (percentage >= 93.60) return 96
  if (percentage >= 92.00) return 95
  if (percentage >= 90.40) return 94
  if (percentage >= 88.80) return 93
  if (percentage >= 87.20) return 92
  if (percentage >= 85.60) return 91
  if (percentage >= 84.00) return 90
  if (percentage >= 82.40) return 89
  if (percentage >= 80.80) return 88
  if (percentage >= 79.20) return 87
  if (percentage >= 77.60) return 86
  if (percentage >= 76.00) return 85
  if (percentage >= 74.40) return 84
  if (percentage >= 72.80) return 83
  if (percentage >= 71.20) return 82
  if (percentage >= 69.60) return 81
  if (percentage >= 68.00) return 80
  if (percentage >= 66.40) return 79
  if (percentage >= 64.80) return 78
  if (percentage >= 63.20) return 77
  if (percentage >= 61.60) return 76
  if (percentage >= 60.00) return 75
  return 74 // Below passing
}

// Calculate final grade for a student
export function calculateFinalGrade(
  grade: StudentGrade,
  subjectType: SubjectType
): { 
  wwPercentage: number
  ptPercentage: number
  qaPercentage: number
  weightedScore: number
  finalGrade: number
  isPassing: boolean 
} {
  const weights = GRADE_WEIGHTS[subjectType]
  
  const wwPercentage = calculatePercentage(grade.writtenWorks)
  const ptPercentage = calculatePercentage(grade.performanceTasks)
  const qaPercentage = grade.quarterlyAssessment 
    ? (grade.quarterlyAssessment.score / grade.quarterlyAssessment.maxScore) * 100 
    : 0
  
  const weightedScore = 
    (wwPercentage * weights.writtenWorks) +
    (ptPercentage * weights.performanceTasks) +
    (qaPercentage * weights.quarterlyAssessment)
  
  const finalGrade = transmuteToGrade(weightedScore)
  
  return {
    wwPercentage,
    ptPercentage,
    qaPercentage,
    weightedScore,
    finalGrade,
    isPassing: finalGrade >= 75
  }
}

// Get grade description
export function getGradeDescription(grade: number): string {
  if (grade >= 90) return "Outstanding"
  if (grade >= 85) return "Very Satisfactory"
  if (grade >= 80) return "Satisfactory"
  if (grade >= 75) return "Fairly Satisfactory"
  return "Did Not Meet Expectations"
}`
          },
          {
            name: "subjects.ts",
            path: "lib/edumetrics/subjects.ts",
            type: "file",
            content: `// Subject configuration

export interface SubjectInfo {
  code: string
  name: string
  type: "core" | "applied"
  description: string
}

export const CORE_SUBJECTS: SubjectInfo[] = [
  { code: "ORAL-COMM", name: "Oral Communication", type: "core", description: "Development of listening and speaking skills" },
  { code: "READ-WRIT", name: "Reading and Writing", type: "core", description: "Critical reading and academic writing" },
  { code: "KOMUNIKASYON", name: "Komunikasyon at Pananaliksik", type: "core", description: "Filipino communication skills" },
  { code: "21ST-LIT", name: "21st Century Literature", type: "core", description: "Philippine and world literature" },
  { code: "GEN-MATH", name: "General Mathematics", type: "core", description: "Functions, business math, and logic" },
  { code: "STATS-PROB", name: "Statistics and Probability", type: "core", description: "Data analysis and probability" },
  { code: "EARTH-SCI", name: "Earth and Life Science", type: "core", description: "Earth systems and life processes" },
  { code: "PHYS-SCI", name: "Physical Science", type: "core", description: "Matter, energy, and interactions" },
  { code: "PERDEV", name: "Personal Development", type: "core", description: "Self-understanding and growth" },
  { code: "UCSP", name: "Understanding Culture, Society, and Politics", type: "core", description: "Social sciences integration" },
  { code: "CONTEMP-ARTS", name: "Contemporary Philippine Arts", type: "core", description: "Philippine art forms" },
  { code: "PE-HEALTH", name: "Physical Education and Health", type: "core", description: "Fitness and wellness" },
  { code: "MEDIA-INFO", name: "Media and Information Literacy", type: "core", description: "Digital citizenship" },
]

export const APPLIED_SUBJECTS: SubjectInfo[] = [
  { code: "EMP-TECH", name: "Empowerment Technologies", type: "applied", description: "ICT for productivity" },
  { code: "ENTREP", name: "Entrepreneurship", type: "applied", description: "Business concepts and planning" },
  { code: "INQUIRE", name: "Inquiries, Investigations, Immersion", type: "applied", description: "Research methods" },
  { code: "RESEARCH-1", name: "Practical Research 1", type: "applied", description: "Qualitative research" },
  { code: "RESEARCH-2", name: "Practical Research 2", type: "applied", description: "Quantitative research" },
  { code: "WORK-IMMERSION", name: "Work Immersion", type: "applied", description: "Industry exposure" },
]

export const ALL_SUBJECTS = [...CORE_SUBJECTS, ...APPLIED_SUBJECTS]

export function getSubjectByCode(code: string): SubjectInfo | undefined {
  return ALL_SUBJECTS.find(s => s.code === code)
}

export function getSubjectsByType(type: "core" | "applied"): SubjectInfo[] {
  return type === "core" ? CORE_SUBJECTS : APPLIED_SUBJECTS
}`
          },
          {
            name: "auth.ts",
            path: "lib/edumetrics/auth.ts",
            type: "file",
            content: `// Authentication utilities (localStorage-based demo)

import type { User, UserRole } from "./types"

const CURRENT_USER_KEY = "edumetrics_current_user"
const USERS_KEY = "edumetrics_users"

export function getUsers(): User[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(USERS_KEY)
  return stored ? JSON.parse(stored) : []
}

export function saveUsers(users: User[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const stored = localStorage.getItem(CURRENT_USER_KEY)
  return stored ? JSON.parse(stored) : null
}

export function setCurrentUser(user: User | null): void {
  if (typeof window === "undefined") return
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(CURRENT_USER_KEY)
  }
}

export function login(email: string, password: string): User | null {
  const users = getUsers()
  // Simple demo auth - in production use proper hashing
  const user = users.find(u => u.email === email)
  
  // Demo passwords: teacher@edumetrics.com/password123, student/student123
  const validPasswords: Record<string, string> = {
    "teacher@edumetrics.com": "password123",
    "juan.delacruz@student.edu": "student123",
  }
  
  if (user && validPasswords[email] === password) {
    setCurrentUser(user)
    return user
  }
  
  return null
}

export function logout(): void {
  setCurrentUser(null)
}

export function register(
  email: string, 
  name: string, 
  role: UserRole
): User {
  const users = getUsers()
  const newUser: User = {
    id: crypto.randomUUID(),
    email,
    name,
    role,
    createdAt: new Date().toISOString()
  }
  users.push(newUser)
  saveUsers(users)
  return newUser
}`
          },
          {
            name: "storage.ts",
            path: "lib/edumetrics/storage.ts",
            type: "file",
            content: `// LocalStorage-based data management

import type { 
  Class, Section, Enrollment, StudentGrade, ScoreEntry 
} from "./types"

// Storage keys
const CLASSES_KEY = "edumetrics_classes"
const SECTIONS_KEY = "edumetrics_sections"
const ENROLLMENTS_KEY = "edumetrics_enrollments"
const GRADES_KEY = "edumetrics_grades"

// Generic helpers
function getFromStorage<T>(key: string): T[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(key)
  return stored ? JSON.parse(stored) : []
}

function saveToStorage<T>(key: string, data: T[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(data))
}

// Classes
export function getClasses(): Class[] {
  return getFromStorage<Class>(CLASSES_KEY)
}

export function getClassesByTeacher(teacherId: string): Class[] {
  return getClasses().filter(c => c.teacherId === teacherId)
}

export function getClassById(id: string): Class | undefined {
  return getClasses().find(c => c.id === id)
}

export function createClass(data: Omit<Class, "id" | "createdAt">): Class {
  const classes = getClasses()
  const newClass: Class = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  }
  classes.push(newClass)
  saveToStorage(CLASSES_KEY, classes)
  return newClass
}

// Sections
export function getSections(): Section[] {
  return getFromStorage<Section>(SECTIONS_KEY)
}

export function getSectionsByClass(classId: string): Section[] {
  return getSections().filter(s => s.classId === classId)
}

export function getSectionById(id: string): Section | undefined {
  return getSections().find(s => s.id === id)
}

export function createSection(
  data: Omit<Section, "id" | "createdAt">
): Section {
  const sections = getSections()
  const newSection: Section = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  }
  sections.push(newSection)
  saveToStorage(SECTIONS_KEY, sections)
  return newSection
}

// Enrollments
export function getEnrollments(): Enrollment[] {
  return getFromStorage<Enrollment>(ENROLLMENTS_KEY)
}

export function getEnrollmentsBySection(sectionId: string): Enrollment[] {
  return getEnrollments().filter(e => e.sectionId === sectionId)
}

export function enrollStudent(
  sectionId: string, 
  studentEmail: string
): Enrollment {
  const enrollments = getEnrollments()
  const existing = enrollments.find(
    e => e.sectionId === sectionId && e.studentEmail === studentEmail
  )
  if (existing) return existing
  
  const newEnrollment: Enrollment = {
    id: crypto.randomUUID(),
    sectionId,
    studentEmail,
    createdAt: new Date().toISOString()
  }
  enrollments.push(newEnrollment)
  saveToStorage(ENROLLMENTS_KEY, enrollments)
  return newEnrollment
}

// Grades
export function getGrades(): StudentGrade[] {
  return getFromStorage<StudentGrade>(GRADES_KEY)
}

export function getGradeByStudentAndSection(
  studentEmail: string, 
  sectionId: string
): StudentGrade | undefined {
  return getGrades().find(
    g => g.studentEmail === studentEmail && g.sectionId === sectionId
  )
}

export function saveGrade(grade: StudentGrade): StudentGrade {
  const grades = getGrades()
  const index = grades.findIndex(
    g => g.studentEmail === grade.studentEmail && 
         g.sectionId === grade.sectionId
  )
  
  grade.updatedAt = new Date().toISOString()
  
  if (index >= 0) {
    grades[index] = grade
  } else {
    grade.id = crypto.randomUUID()
    grades.push(grade)
  }
  
  saveToStorage(GRADES_KEY, grades)
  return grade
}`
          }
        ]
      }
    ]
  },
  {
    name: "components",
    path: "components",
    type: "folder",
    children: [
      {
        name: "edumetrics",
        path: "components/edumetrics",
        type: "folder",
        children: [
          {
            name: "login-form.tsx",
            path: "components/edumetrics/login-form.tsx",
            type: "file",
            content: `"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { login } from "@/lib/edumetrics/auth"
import { initializeSeedData } from "@/lib/edumetrics/seed"
import { GraduationCap, BookOpen, Users } from "lucide-react"

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // Initialize seed data on first login attempt
    initializeSeedData()

    const user = login(email, password)
    if (user) {
      router.push(user.role === "teacher" ? "/teacher" : "/student")
    } else {
      setError("Invalid email or password")
    }
    setIsLoading(false)
  }

  const fillDemoCredentials = (role: "teacher" | "student") => {
    if (role === "teacher") {
      setEmail("teacher@edumetrics.com")
      setPassword("password123")
    } else {
      setEmail("juan.delacruz@student.edu")
      setPassword("student123")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-4">
            <GraduationCap className="w-6 h-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold">EduMetrics</CardTitle>
          <CardDescription>
            Academic Performance Monitoring System
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          
          <div className="mt-6 pt-6 border-t">
            <p className="text-sm text-muted-foreground text-center mb-3">
              Demo Accounts
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => fillDemoCredentials("teacher")}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Teacher
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => fillDemoCredentials("student")}
              >
                <Users className="w-4 h-4 mr-2" />
                Student
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}`
          },
          {
            name: "grade-entry-form.tsx",
            path: "components/edumetrics/grade-entry-form.tsx",
            type: "file",
            content: `"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Save } from "lucide-react"
import type { StudentGrade, ScoreEntry, SubjectType } from "@/lib/edumetrics/types"
import { calculateFinalGrade, GRADE_WEIGHTS } from "@/lib/edumetrics/grades"

interface GradeEntryFormProps {
  grade: StudentGrade
  subjectType: SubjectType
  onSave: (grade: StudentGrade) => void
}

export function GradeEntryForm({ grade, subjectType, onSave }: GradeEntryFormProps) {
  const [localGrade, setLocalGrade] = useState<StudentGrade>(grade)
  const weights = GRADE_WEIGHTS[subjectType]

  const addScoreEntry = (type: "writtenWorks" | "performanceTasks") => {
    const newEntry: ScoreEntry = {
      id: crypto.randomUUID(),
      score: 0,
      maxScore: 100
    }
    setLocalGrade({
      ...localGrade,
      [type]: [...localGrade[type], newEntry]
    })
  }

  const updateScoreEntry = (
    type: "writtenWorks" | "performanceTasks",
    index: number,
    field: "score" | "maxScore",
    value: number
  ) => {
    const entries = [...localGrade[type]]
    entries[index] = { ...entries[index], [field]: value }
    setLocalGrade({ ...localGrade, [type]: entries })
  }

  const removeScoreEntry = (type: "writtenWorks" | "performanceTasks", index: number) => {
    const entries = localGrade[type].filter((_, i) => i !== index)
    setLocalGrade({ ...localGrade, [type]: entries })
  }

  const updateQA = (field: "score" | "maxScore", value: number) => {
    setLocalGrade({
      ...localGrade,
      quarterlyAssessment: {
        id: localGrade.quarterlyAssessment?.id || crypto.randomUUID(),
        score: field === "score" ? value : (localGrade.quarterlyAssessment?.score || 0),
        maxScore: field === "maxScore" ? value : (localGrade.quarterlyAssessment?.maxScore || 100)
      }
    })
  }

  const computed = calculateFinalGrade(localGrade, subjectType)

  return (
    <div className="space-y-6">
      {/* Written Works */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Written Works ({(weights.writtenWorks * 100).toFixed(0)}%)</span>
            <Button size="sm" onClick={() => addScoreEntry("writtenWorks")}>
              <Plus className="w-4 h-4 mr-1" /> Add
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {localGrade.writtenWorks.map((entry, index) => (
            <div key={entry.id} className="flex items-center gap-4 mb-3">
              <span className="text-sm text-muted-foreground w-16">WW {index + 1}</span>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={entry.score}
                  onChange={(e) => updateScoreEntry("writtenWorks", index, "score", Number(e.target.value))}
                  className="w-20"
                  min={0}
                />
                <span>/</span>
                <Input
                  type="number"
                  value={entry.maxScore}
                  onChange={(e) => updateScoreEntry("writtenWorks", index, "maxScore", Number(e.target.value))}
                  className="w-20"
                  min={1}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeScoreEntry("writtenWorks", index)}
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          ))}
          <p className="text-sm text-muted-foreground mt-2">
            Percentage: {computed.wwPercentage.toFixed(2)}%
          </p>
        </CardContent>
      </Card>

      {/* Performance Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Performance Tasks ({(weights.performanceTasks * 100).toFixed(0)}%)</span>
            <Button size="sm" onClick={() => addScoreEntry("performanceTasks")}>
              <Plus className="w-4 h-4 mr-1" /> Add
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {localGrade.performanceTasks.map((entry, index) => (
            <div key={entry.id} className="flex items-center gap-4 mb-3">
              <span className="text-sm text-muted-foreground w-16">PT {index + 1}</span>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={entry.score}
                  onChange={(e) => updateScoreEntry("performanceTasks", index, "score", Number(e.target.value))}
                  className="w-20"
                  min={0}
                />
                <span>/</span>
                <Input
                  type="number"
                  value={entry.maxScore}
                  onChange={(e) => updateScoreEntry("performanceTasks", index, "maxScore", Number(e.target.value))}
                  className="w-20"
                  min={1}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeScoreEntry("performanceTasks", index)}
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          ))}
          <p className="text-sm text-muted-foreground mt-2">
            Percentage: {computed.ptPercentage.toFixed(2)}%
          </p>
        </CardContent>
      </Card>

      {/* Quarterly Assessment */}
      <Card>
        <CardHeader>
          <CardTitle>Quarterly Assessment ({(weights.quarterlyAssessment * 100).toFixed(0)}%)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground w-16">QA</span>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={localGrade.quarterlyAssessment?.score || 0}
                onChange={(e) => updateQA("score", Number(e.target.value))}
                className="w-20"
                min={0}
              />
              <span>/</span>
              <Input
                type="number"
                value={localGrade.quarterlyAssessment?.maxScore || 100}
                onChange={(e) => updateQA("maxScore", Number(e.target.value))}
                className="w-20"
                min={1}
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Percentage: {computed.qaPercentage.toFixed(2)}%
          </p>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className={computed.isPassing ? "border-primary" : "border-destructive"}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Weighted Score</p>
              <p className="text-2xl font-bold">{computed.weightedScore.toFixed(2)}%</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Final Grade</p>
              <p className={\`text-3xl font-bold \${computed.isPassing ? "text-primary" : "text-destructive"}\`}>
                {computed.finalGrade}
              </p>
            </div>
          </div>
          <Button className="w-full mt-4" onClick={() => onSave(localGrade)}>
            <Save className="w-4 h-4 mr-2" /> Save Grades
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}`
          }
        ]
      }
    ]
  },
  {
    name: "app",
    path: "app",
    type: "folder",
    children: [
      {
        name: "teacher",
        path: "app/teacher",
        type: "folder",
        children: [
          {
            name: "page.tsx",
            path: "app/teacher/page.tsx",
            type: "file",
            content: `"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/edumetrics/auth"
import { getClassesByTeacher, getSectionsByClass, getEnrollmentsBySection, getGrades } from "@/lib/edumetrics/storage"
import { calculateFinalGrade } from "@/lib/edumetrics/grades"
import { Sidebar } from "@/components/edumetrics/sidebar"
import { StatCard } from "@/components/edumetrics/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Users, TrendingUp, Award } from "lucide-react"
import type { User, Class, Section } from "@/lib/edumetrics/types"

export default function TeacherDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [stats, setStats] = useState({
    totalClasses: 0,
    totalSections: 0,
    totalStudents: 0,
    averagePassRate: 0
  })

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser || currentUser.role !== "teacher") {
      router.push("/")
      return
    }
    setUser(currentUser)

    // Calculate statistics
    const classes = getClassesByTeacher(currentUser.id)
    let totalSections = 0
    let totalStudents = 0
    let passingStudents = 0
    let totalGradedStudents = 0

    classes.forEach(cls => {
      const sections = getSectionsByClass(cls.id)
      totalSections += sections.length
      
      sections.forEach(section => {
        const enrollments = getEnrollmentsBySection(section.id)
        totalStudents += enrollments.length
        
        const grades = getGrades()
        enrollments.forEach(enrollment => {
          const grade = grades.find(
            g => g.studentEmail === enrollment.studentEmail && 
                 g.sectionId === section.id
          )
          if (grade && grade.quarterlyAssessment) {
            totalGradedStudents++
            const result = calculateFinalGrade(grade, cls.subjectType)
            if (result.isPassing) passingStudents++
          }
        })
      })
    })

    setStats({
      totalClasses: classes.length,
      totalSections,
      totalStudents,
      averagePassRate: totalGradedStudents > 0 
        ? Math.round((passingStudents / totalGradedStudents) * 100) 
        : 0
    })
  }, [router])

  if (!user) return null

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar userRole="teacher" userName={user.name} />
      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {user.name}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here&apos;s an overview of your classes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Classes"
            value={stats.totalClasses}
            icon={BookOpen}
            description="Active classes"
          />
          <StatCard
            title="Total Sections"
            value={stats.totalSections}
            icon={Users}
            description="Across all classes"
          />
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon={TrendingUp}
            description="Enrolled students"
          />
          <StatCard
            title="Pass Rate"
            value={\`\${stats.averagePassRate}%\`}
            icon={Award}
            description="Average across sections"
          />
        </div>
      </main>
    </div>
  )
}`
          }
        ]
      },
      {
        name: "student",
        path: "app/student",
        type: "folder",
        children: [
          {
            name: "page.tsx",
            path: "app/student/page.tsx",
            type: "file",
            content: `"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/edumetrics/auth"
import { getEnrollments, getSectionById, getClassById, getGradeByStudentAndSection } from "@/lib/edumetrics/storage"
import { calculateFinalGrade, getGradeDescription } from "@/lib/edumetrics/grades"
import { Sidebar } from "@/components/edumetrics/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { GradeDisplayCard } from "@/components/edumetrics/grade-display-card"
import { BookOpen, TrendingUp, Award, Target } from "lucide-react"
import type { User } from "@/lib/edumetrics/types"

export default function StudentDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [enrolledClasses, setEnrolledClasses] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalSubjects: 0,
    averageGrade: 0,
    passingSubjects: 0,
    highestGrade: 0
  })

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser || currentUser.role !== "student") {
      router.push("/")
      return
    }
    setUser(currentUser)

    // Get student enrollments and grades
    const allEnrollments = getEnrollments()
    const myEnrollments = allEnrollments.filter(
      e => e.studentEmail === currentUser.email
    )

    const classData: any[] = []
    let totalGrade = 0
    let gradedCount = 0
    let passingCount = 0
    let highest = 0

    myEnrollments.forEach(enrollment => {
      const section = getSectionById(enrollment.sectionId)
      if (!section) return
      
      const cls = getClassById(section.classId)
      if (!cls) return

      const grade = getGradeByStudentAndSection(currentUser.email, section.id)
      let gradeResult = null

      if (grade && grade.quarterlyAssessment) {
        gradeResult = calculateFinalGrade(grade, cls.subjectType)
        totalGrade += gradeResult.finalGrade
        gradedCount++
        if (gradeResult.isPassing) passingCount++
        if (gradeResult.finalGrade > highest) highest = gradeResult.finalGrade
      }

      classData.push({
        class: cls,
        section,
        grade,
        gradeResult
      })
    })

    setEnrolledClasses(classData)
    setStats({
      totalSubjects: myEnrollments.length,
      averageGrade: gradedCount > 0 ? Math.round(totalGrade / gradedCount) : 0,
      passingSubjects: passingCount,
      highestGrade: highest
    })
  }, [router])

  if (!user) return null

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar userRole="student" userName={user.name} />
      <main className="flex-1 ml-64 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome, {user.name}
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your academic performance
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Subjects</p>
                  <p className="text-2xl font-bold">{stats.totalSubjects}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Average</p>
                  <p className="text-2xl font-bold">{stats.averageGrade}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Passing</p>
                  <p className="text-2xl font-bold">{stats.passingSubjects}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Highest</p>
                  <p className="text-2xl font-bold">{stats.highestGrade}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Grade Cards */}
        <h2 className="text-xl font-semibold mb-4">My Grades</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrolledClasses.map(({ class: cls, section, gradeResult }) => (
            <GradeDisplayCard
              key={section.id}
              className={cls.name}
              section={section.name}
              semester={section.semester}
              quarter={section.quarter}
              finalGrade={gradeResult?.finalGrade}
              isPassing={gradeResult?.isPassing}
              description={gradeResult ? getGradeDescription(gradeResult.finalGrade) : undefined}
            />
          ))}
        </div>
      </main>
    </div>
  )
}`
          }
        ]
      }
    ]
  }
]

function FileTreeNode({ 
  node, 
  depth = 0, 
  selectedPath, 
  onSelect,
  expandedFolders,
  onToggleFolder
}: { 
  node: FileNode
  depth?: number
  selectedPath: string | null
  onSelect: (node: FileNode) => void
  expandedFolders: Set<string>
  onToggleFolder: (path: string) => void
}) {
  const isExpanded = expandedFolders.has(node.path)
  const isSelected = selectedPath === node.path

  if (node.type === "folder") {
    return (
      <div>
        <button
          onClick={() => onToggleFolder(node.path)}
          className={cn(
            "flex items-center gap-2 w-full px-2 py-1.5 text-sm rounded-md hover:bg-accent transition-colors",
            isSelected && "bg-accent"
          )}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          {isExpanded ? (
            <FolderOpen className="w-4 h-4 text-primary" />
          ) : (
            <Folder className="w-4 h-4 text-muted-foreground" />
          )}
          <span className="font-medium">{node.name}</span>
          <ChevronRight className={cn(
            "w-4 h-4 ml-auto transition-transform",
            isExpanded && "rotate-90"
          )} />
        </button>
        {isExpanded && node.children && (
          <div>
            {node.children.map((child) => (
              <FileTreeNode
                key={child.path}
                node={child}
                depth={depth + 1}
                selectedPath={selectedPath}
                onSelect={onSelect}
                expandedFolders={expandedFolders}
                onToggleFolder={onToggleFolder}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <button
      onClick={() => onSelect(node)}
      className={cn(
        "flex items-center gap-2 w-full px-2 py-1.5 text-sm rounded-md hover:bg-accent transition-colors",
        isSelected && "bg-primary/10 text-primary"
      )}
      style={{ paddingLeft: `${depth * 16 + 8}px` }}
    >
      <FileCode className="w-4 h-4 text-muted-foreground" />
      <span>{node.name}</span>
    </button>
  )
}

export default function SourceCodePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null)
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["lib", "lib/edumetrics", "components", "components/edumetrics", "app", "app/teacher", "app/student"])
  )
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const currentUser = getSession()
    if (!currentUser) {
      router.push("/")
      return
    }
    setUser(currentUser)
  }, [router])

  const handleToggleFolder = (path: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return next
    })
  }

  const handleCopy = async () => {
    if (selectedFile?.content) {
      await navigator.clipboard.writeText(selectedFile.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!user) return null

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar userRole={user.role} userName={user.name} />
      <main className="flex-1 ml-64 p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Source Code</h1>
          <p className="text-muted-foreground mt-1">
            Browse the application source code and implementation details
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
          {/* File Tree */}
          <Card className="lg:col-span-1 overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Files</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-300px)]">
                <div className="p-2">
                  {sourceFiles.map((node) => (
                    <FileTreeNode
                      key={node.path}
                      node={node}
                      selectedPath={selectedFile?.path || null}
                      onSelect={setSelectedFile}
                      expandedFolders={expandedFolders}
                      onToggleFolder={handleToggleFolder}
                    />
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Code Viewer */}
          <Card className="lg:col-span-3 overflow-hidden">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-medium">
                  {selectedFile ? selectedFile.path : "Select a file"}
                </CardTitle>
                {selectedFile && (
                  <CardDescription className="text-xs mt-1">
                    {selectedFile.name}
                  </CardDescription>
                )}
              </div>
              {selectedFile?.content && (
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </>
                  )}
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-300px)]">
                {selectedFile?.content ? (
                  <pre className="p-4 text-sm font-mono bg-muted/50 overflow-x-auto">
                    <code>{selectedFile.content}</code>
                  </pre>
                ) : (
                  <div className="flex items-center justify-center h-64 text-muted-foreground">
                    <p>Select a file from the tree to view its source code</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
