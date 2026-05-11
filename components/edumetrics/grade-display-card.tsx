"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { computeGrade } from "@/lib/edumetrics/grades"
import { getWeights } from "@/lib/edumetrics/subjects"
import type { GradeRecord } from "@/lib/edumetrics/types"

interface GradeDisplayCardProps {
  record: GradeRecord
}

export function GradeDisplayCard({ record }: GradeDisplayCardProps) {
  const computed = computeGrade(record)
  const weights = getWeights(record.subjectType)

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{record.subjectName}</CardTitle>
            <CardDescription>
              Quarter {record.quarter} - {record.subjectType === "core" ? "Core" : "Applied"}
            </CardDescription>
          </div>
          <div className="text-right">
            <div 
              className="text-2xl font-bold"
              style={{ color: computed.finalGrade >= 75 ? "var(--primary)" : "var(--destructive)" }}
            >
              {computed.finalGrade.toFixed(1)}%
            </div>
            <Badge variant={computed.status === "passed" ? "default" : "destructive"}>
              {computed.status === "passed" ? "Passed" : "Failed"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Written Works */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Written Works ({weights.writtenWorks * 100}%)</span>
            <span className="font-medium">{computed.writtenWorksAverage.toFixed(1)}%</span>
          </div>
          <Progress value={computed.writtenWorksAverage} className="h-2" />
        </div>

        {/* Performance Tasks */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Performance Tasks ({weights.performanceTasks * 100}%)</span>
            <span className="font-medium">{computed.performanceTasksAverage.toFixed(1)}%</span>
          </div>
          <Progress value={computed.performanceTasksAverage} className="h-2" />
        </div>

        {/* Quarterly Assessment */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Quarterly Assessment ({weights.quarterlyAssessment * 100}%)</span>
            <span className="font-medium">{computed.quarterlyAssessmentAverage.toFixed(1)}%</span>
          </div>
          <Progress value={computed.quarterlyAssessmentAverage} className="h-2" />
        </div>

        {/* Breakdown */}
        <div className="pt-2 border-t text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>WW: {record.writtenWorks.length} items</span>
            <span>PT: {record.performanceTasks.length} items</span>
            <span>QA: {record.quarterlyAssessment.length} items</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
