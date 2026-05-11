"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/edumetrics/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  getClassById,
  getSectionById,
  getEnrollmentsBySection,
  getGradesBySection,
  createEnrollment,
  deleteEnrollment,
  getUserByEmail,
} from "@/lib/edumetrics/storage"
import { generateId } from "@/lib/edumetrics/auth"
import { computeGrade } from "@/lib/edumetrics/grades"
import { Plus, Users, ChevronRight, Trash2, FileEdit, UserPlus, BarChart3 } from "lucide-react"
import type { Class, Section, StudentEnrollment } from "@/lib/edumetrics/types"

export default function SectionDetailPage() {
  const params = useParams()
  const classId = params.classId as string
  const sectionId = params.sectionId as string
  
  const [classData, setClassData] = useState<Class | null>(null)
  const [section, setSection] = useState<Section | null>(null)
  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>([])
  const [isEnrollOpen, setIsEnrollOpen] = useState(false)
  const [studentEmail, setStudentEmail] = useState("")
  const [studentName, setStudentName] = useState("")
  const [enrollError, setEnrollError] = useState<string | null>(null)

  const loadData = () => {
    const cls = getClassById(classId)
    const sec = getSectionById(sectionId)
    if (cls && sec) {
      setClassData(cls)
      setSection(sec)
      setEnrollments(getEnrollmentsBySection(sectionId))
    }
  }

  useEffect(() => {
    loadData()
  }, [classId, sectionId])

  const handleEnrollStudent = () => {
    if (!studentEmail.trim() || !studentName.trim()) {
      setEnrollError("Please fill in all fields")
      return
    }

    // Check if already enrolled
    const existingEnrollment = enrollments.find(
      e => e.studentEmail.toLowerCase() === studentEmail.toLowerCase()
    )
    if (existingEnrollment) {
      setEnrollError("This student is already enrolled in this section")
      return
    }

    createEnrollment({
      id: generateId(),
      studentEmail: studentEmail.toLowerCase().trim(),
      studentName: studentName.trim(),
      sectionId,
      classId,
      enrolledAt: new Date().toISOString(),
    })

    setStudentEmail("")
    setStudentName("")
    setEnrollError(null)
    setIsEnrollOpen(false)
    loadData()
  }

  const handleRemoveStudent = (enrollmentId: string) => {
    deleteEnrollment(enrollmentId)
    loadData()
  }

  const getStudentGradeStatus = (studentEmail: string) => {
    const grades = getGradesBySection(sectionId).filter(
      g => g.studentEmail.toLowerCase() === studentEmail.toLowerCase()
    )
    
    if (grades.length === 0) return { hasGrades: false, average: 0, status: "no-grades" }
    
    const computedGrades = grades.map(g => computeGrade(g))
    const average = computedGrades.reduce((sum, g) => sum + g.finalGrade, 0) / computedGrades.length
    const allPassed = computedGrades.every(g => g.status === "passed")
    
    return {
      hasGrades: true,
      average: Math.round(average * 100) / 100,
      status: allPassed ? "passed" : "at-risk",
    }
  }

  if (!classData || !section) {
    return (
      <>
        <Header title="Loading..." />
        <div className="p-6">
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-muted-foreground">Loading section data...</p>
            </CardContent>
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <Header 
        title={section.name}
        description={`${classData.name} - Manage students and grades`}
      />
      
      <div className="p-6 space-y-6">
        {/* Breadcrumb */}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/teacher/classes">Classes</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronRight className="w-4 h-4" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink href={`/teacher/classes/${classId}`}>{classData.name}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>
              <ChevronRight className="w-4 h-4" />
            </BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage>{section.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Actions Bar */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-muted-foreground" />
            <span className="text-muted-foreground">
              {enrollments.length} student{enrollments.length !== 1 ? "s" : ""} enrolled
            </span>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href={`/teacher/summary/${sectionId}`}>
                <BarChart3 className="w-4 h-4 mr-2" />
                Section Summary
              </Link>
            </Button>
            <Dialog open={isEnrollOpen} onOpenChange={(open) => {
              setIsEnrollOpen(open)
              if (!open) {
                setEnrollError(null)
                setStudentEmail("")
                setStudentName("")
              }
            }}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Enroll Student
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Enroll Student</DialogTitle>
                  <DialogDescription>
                    Add a student to {section.name}.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {enrollError && (
                    <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                      {enrollError}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="student-name">Student Name</Label>
                    <Input
                      id="student-name"
                      placeholder="e.g., Juan Dela Cruz"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="student-email">Student Email</Label>
                    <Input
                      id="student-email"
                      type="email"
                      placeholder="e.g., juan.delacruz@student.edu"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEnrollOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleEnrollStudent}>
                    Enroll Student
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Students Table */}
        <Card>
          <CardHeader>
            <CardTitle>Enrolled Students</CardTitle>
            <CardDescription>
              View and manage student grades
            </CardDescription>
          </CardHeader>
          <CardContent>
            {enrollments.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No students enrolled</h3>
                <p className="text-muted-foreground mb-6">
                  Enroll students to start managing their grades.
                </p>
                <Button onClick={() => setIsEnrollOpen(true)}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Enroll First Student
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Average</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrollments.map(enrollment => {
                    const gradeStatus = getStudentGradeStatus(enrollment.studentEmail)
                    
                    return (
                      <TableRow key={enrollment.id}>
                        <TableCell className="font-medium">
                          {enrollment.studentName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {enrollment.studentEmail}
                        </TableCell>
                        <TableCell>
                          {gradeStatus.status === "no-grades" ? (
                            <Badge variant="secondary">No Grades</Badge>
                          ) : gradeStatus.status === "passed" ? (
                            <Badge className="bg-primary text-primary-foreground">Passed</Badge>
                          ) : (
                            <Badge variant="destructive">At Risk</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {gradeStatus.hasGrades ? (
                            <span className={gradeStatus.average >= 75 ? "text-primary font-medium" : "text-destructive font-medium"}>
                              {gradeStatus.average}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/teacher/grades/${encodeURIComponent(enrollment.studentEmail)}?sectionId=${sectionId}`}>
                                <FileEdit className="w-4 h-4 mr-1" />
                                Grades
                              </Link>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Remove Student</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to remove {enrollment.studentName} from this section? Their grades will be preserved but they will no longer be enrolled.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleRemoveStudent(enrollment.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Remove
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
