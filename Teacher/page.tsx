"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Header } from "@/components/edumetrics/header"
import { StatCard } from "@/components/edumetrics/stat-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getClassesByTeacher, getSectionsByClass, getEnrollments, getGrades } from "@/lib/edumetrics/storage"
import { getSession } from "@/lib/edumetrics/auth"
import { computeGrade } from "@/lib/edumetrics/grades"
import { BookOpen, Users, GraduationCap, TrendingUp, Plus, ArrowRight } from "lucide-react"
import type { Class, Section } from "@/lib/edumetrics/types"

export default function TeacherDashboard() {
  const [classes, setClasses] = useState<Class[]>([])
  const [totalSections, setTotalSections] = useState(0)
  const [totalStudents, setTotalStudents] = useState(0)
  const [averagePassRate, setAveragePassRate] = useState(0)
  const [recentSections, setRecentSections] = useState<(Section & { className: string })[]>([])

  useEffect(() => {
    const user = getSession()
    if (!user) return

    const userClasses = getClassesByTeacher(user.id)
    setClasses(userClasses)

    let sectionsCount = 0
    const allSections: (Section & { className: string })[] = []
    
    userClasses.forEach(cls => {
      const sections = getSectionsByClass(cls.id)
      sectionsCount += sections.length
      sections.forEach(section => {
        allSections.push({ ...section, className: cls.name })
      })
    })
    
    setTotalSections(sectionsCount)
    setRecentSections(allSections.slice(0, 5))

    const enrollments = getEnrollments()
    const relevantEnrollments = enrollments.filter(e => 
      userClasses.some(c => c.id === e.classId)
    )
    setTotalStudents(relevantEnrollments.length)

    // Calculate average pass rate
    const grades = getGrades()
    if (grades.length > 0) {
      const computedGrades = grades.map(g => computeGrade(g))
      const passedCount = computedGrades.filter(g => g.status === "passed").length
      setAveragePassRate(Math.round((passedCount / computedGrades.length) * 100))
    }
  }, [])

  return (
    <>
      <Header 
        title="Teacher Dashboard" 
        description="Welcome back! Here's an overview of your classes."
      />
      
      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Classes"
            value={classes.length}
            description="Active classes"
            icon={BookOpen}
          />
          <StatCard
            title="Total Sections"
            value={totalSections}
            description="Across all classes"
            icon={GraduationCap}
          />
          <StatCard
            title="Total Students"
            value={totalStudents}
            description="Enrolled students"
            icon={Users}
          />
          <StatCard
            title="Pass Rate"
            value={`${averagePassRate}%`}
            description="Average across all subjects"
            icon={TrendingUp}
            trend={averagePassRate > 0 ? { value: 5, isPositive: true } : undefined}
          />
        </div>

        {/* Quick Actions & Recent Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full justify-start">
                <Link href="/teacher/classes">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Class
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/teacher/students">
                  <Users className="w-4 h-4 mr-2" />
                  Manage Students
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link href="/teacher/reports">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Reports
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Sections */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Recent Sections</CardTitle>
                <CardDescription>Your active class sections</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/teacher/classes">
                  View All
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentSections.length === 0 ? (
                <div className="text-center py-8">
                  <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No sections yet</p>
                  <Button asChild className="mt-4" size="sm">
                    <Link href="/teacher/classes">Create Your First Class</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentSections.map(section => (
                    <Link
                      key={section.id}
                      href={`/teacher/classes/${section.classId}/sections/${section.id}`}
                      className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent transition-colors"
                    >
                      <div>
                        <p className="font-medium text-foreground">{section.name}</p>
                        <p className="text-sm text-muted-foreground">{section.className}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Classes Overview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Your Classes</CardTitle>
              <CardDescription>Manage your class roster</CardDescription>
            </div>
            <Button asChild>
              <Link href="/teacher/classes">
                <Plus className="w-4 h-4 mr-2" />
                Add Class
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {classes.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">You haven&apos;t created any classes yet</p>
                <Button asChild>
                  <Link href="/teacher/classes">Create Your First Class</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {classes.map(cls => {
                  const sections = getSectionsByClass(cls.id)
                  const enrollments = getEnrollments().filter(e => e.classId === cls.id)
                  
                  return (
                    <Link
                      key={cls.id}
                      href={`/teacher/classes/${cls.id}`}
                      className="p-4 rounded-lg border border-border hover:border-primary hover:bg-accent/50 transition-colors"
                    >
                      <h3 className="font-semibold text-foreground mb-2">{cls.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <GraduationCap className="w-4 h-4" />
                          {sections.length} sections
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {enrollments.length} students
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
