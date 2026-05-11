"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/edumetrics/header"
import { StatCard } from "@/components/edumetrics/stat-card"
import { GradeDisplayCard } from "@/components/edumetrics/grade-display-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  getEnrollmentsByStudent,
  getGradesByStudent,
  getSectionById,
  getClassById,
} from "@/lib/edumetrics/storage"
import { getSession } from "@/lib/edumetrics/auth"
import { computeGrade } from "@/lib/edumetrics/grades"
import { getCoreSubjects, getAppliedSubjects } from "@/lib/edumetrics/subjects"
import { BookOpen, TrendingUp, Award, AlertTriangle } from "lucide-react"
import type { GradeRecord, StudentEnrollment, Quarter, Semester } from "@/lib/edumetrics/types"

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState<(StudentEnrollment & { className: string; sectionName: string })[]>([])
  const [grades, setGrades] = useState<GradeRecord[]>([])
  const [selectedEnrollment, setSelectedEnrollment] = useState<string>("")
  const [selectedSemester, setSelectedSemester] = useState<Semester>(1)
  const [selectedQuarter, setSelectedQuarter] = useState<Quarter>(1)

  useEffect(() => {
    const user = getSession()
    if (!user) return

    const userEnrollments = getEnrollmentsByStudent(user.email)
    const enrichedEnrollments = userEnrollments.map(e => {
      const section = getSectionById(e.sectionId)
      const cls = section ? getClassById(section.classId) : null
      return {
        ...e,
        className: cls?.name || "Unknown Class",
        sectionName: section?.name || "Unknown Section",
      }
    })
    setEnrollments(enrichedEnrollments)

    if (enrichedEnrollments.length > 0) {
      setSelectedEnrollment(enrichedEnrollments[0].sectionId)
    }

    setGrades(getGradesByStudent(user.email))
  }, [])

  // Filter grades by selected enrollment
  const filteredGrades = grades.filter(g => g.sectionId === selectedEnrollment)

  // Calculate statistics
  const computedGrades = filteredGrades.map(g => computeGrade(g))
  const totalSubjects = computedGrades.length
  const passedSubjects = computedGrades.filter(g => g.status === "passed").length
  const failedSubjects = computedGrades.filter(g => g.status === "failed").length
  const overallAverage = totalSubjects > 0
    ? computedGrades.reduce((sum, g) => sum + g.finalGrade, 0) / totalSubjects
    : 0

  // Filter grades for selected semester and quarter
  const semesterQuarterGrades = filteredGrades.filter(
    g => g.semester === selectedSemester && g.quarter === selectedQuarter
  )

  const coreGrades = semesterQuarterGrades.filter(g => g.subjectType === "core")
  const appliedGrades = semesterQuarterGrades.filter(g => g.subjectType === "applied")

  const quartersForSemester = selectedSemester === 1 ? [1, 2] : [3, 4]

  const selectedEnrollmentData = enrollments.find(e => e.sectionId === selectedEnrollment)

  return (
    <>
      <Header 
        title="Student Dashboard" 
        description="View your academic performance"
      />
      
      <div className="p-6 space-y-6">
        {/* Enrollment Selector */}
        {enrollments.length > 0 && (
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Viewing grades for:</span>
            <Select value={selectedEnrollment} onValueChange={setSelectedEnrollment}>
              <SelectTrigger className="w-80">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {enrollments.map(e => (
                  <SelectItem key={e.sectionId} value={e.sectionId}>
                    {e.className} - {e.sectionName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {enrollments.length === 0 ? (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Not Enrolled</h3>
                <p className="text-muted-foreground">
                  You are not currently enrolled in any classes. Please contact your teacher.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Overall Average"
                value={`${overallAverage.toFixed(1)}%`}
                description={selectedEnrollmentData ? `${selectedEnrollmentData.className}` : "All enrolled classes"}
                icon={TrendingUp}
              />
              <StatCard
                title="Subjects Graded"
                value={totalSubjects}
                description="Across all quarters"
                icon={BookOpen}
              />
              <StatCard
                title="Passed"
                value={passedSubjects}
                description={`${totalSubjects > 0 ? Math.round((passedSubjects / totalSubjects) * 100) : 0}% of graded subjects`}
                icon={Award}
              />
              {failedSubjects > 0 ? (
                <StatCard
                  title="Needs Improvement"
                  value={failedSubjects}
                  description="Below passing grade"
                  icon={AlertTriangle}
                  className="border-destructive/50"
                />
              ) : (
                <StatCard
                  title="Status"
                  value="On Track"
                  description="All subjects passing"
                  icon={Award}
                />
              )}
            </div>

            {/* Semester and Quarter Selection */}
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <CardTitle>My Grades</CardTitle>
                    <CardDescription>
                      View your grades by semester and quarter
                    </CardDescription>
                  </div>
                  <div className="flex gap-4">
                    <Select
                      value={String(selectedSemester)}
                      onValueChange={(v) => {
                        const sem = Number(v) as Semester
                        setSelectedSemester(sem)
                        setSelectedQuarter(sem === 1 ? 1 : 3)
                      }}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Semester 1</SelectItem>
                        <SelectItem value="2">Semester 2</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={String(selectedQuarter)}
                      onValueChange={(v) => setSelectedQuarter(Number(v) as Quarter)}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {quartersForSemester.map(q => (
                          <SelectItem key={q} value={String(q)}>Quarter {q}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {semesterQuarterGrades.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">
                      No grades recorded for Semester {selectedSemester}, Quarter {selectedQuarter} yet.
                    </p>
                  </div>
                ) : (
                  <Tabs defaultValue="core">
                    <TabsList className="mb-4">
                      <TabsTrigger value="core">
                        Core Subjects ({coreGrades.length})
                      </TabsTrigger>
                      <TabsTrigger value="applied">
                        Applied ({appliedGrades.length})
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="core">
                      {coreGrades.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                          No core subject grades recorded yet.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {coreGrades.map(record => (
                            <GradeDisplayCard key={record.id} record={record} />
                          ))}
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="applied">
                      {appliedGrades.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                          No applied subject grades recorded yet.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {appliedGrades.map(record => (
                            <GradeDisplayCard key={record.id} record={record} />
                          ))}
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                )}
              </CardContent>
            </Card>

            {/* Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
                <CardDescription>
                  Overview of your academic standing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2].map(semester => {
                    const semGrades = filteredGrades.filter(g => g.semester === semester)
                    const semComputed = semGrades.map(g => computeGrade(g))
                    const semAvg = semComputed.length > 0
                      ? semComputed.reduce((s, g) => s + g.finalGrade, 0) / semComputed.length
                      : 0
                    const semPassed = semComputed.filter(g => g.status === "passed").length
                    const semFailed = semComputed.filter(g => g.status === "failed").length

                    return (
                      <div key={semester} className="p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold">Semester {semester}</h4>
                          {semGrades.length > 0 && (
                            <span 
                              className="text-lg font-bold"
                              style={{ color: semAvg >= 75 ? "var(--primary)" : "var(--destructive)" }}
                            >
                              {semAvg.toFixed(1)}% Average
                            </span>
                          )}
                        </div>
                        {semGrades.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No grades recorded</p>
                        ) : (
                          <div className="flex gap-2">
                            <Badge className="bg-primary text-primary-foreground">
                              {semPassed} Passed
                            </Badge>
                            {semFailed > 0 && (
                              <Badge variant="destructive">{semFailed} Failed</Badge>
                            )}
                            <Badge variant="secondary">{semGrades.length} Total</Badge>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </>
  )
}
