"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScoreInput } from "./score-input"
import { getGradeRecord, saveGradeRecord } from "@/lib/edumetrics/storage"
import { computeGrade } from "@/lib/edumetrics/grades"
import { getWeights } from "@/lib/edumetrics/subjects"
import { generateId } from "@/lib/edumetrics/auth"
import { Plus, Save, Check } from "lucide-react"
import type { GradeRecord, ScoreEntry, SubjectConfig, Quarter } from "@/lib/edumetrics/types"

interface GradeEntryFormProps {
  studentEmail: string
  sectionId: string
  subject: SubjectConfig
  quarter: Quarter
  onSave?: () => void
}

export function GradeEntryForm({ studentEmail, sectionId, subject, quarter, onSave }: GradeEntryFormProps) {
  const [writtenWorks, setWrittenWorks] = useState<ScoreEntry[]>([])
  const [performanceTasks, setPerformanceTasks] = useState<ScoreEntry[]>([])
  const [quarterlyAssessment, setQuarterlyAssessment] = useState<ScoreEntry[]>([])
  const [isSaved, setIsSaved] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const weights = getWeights(subject.type)

  useEffect(() => {
    // Load existing grade record
    const existingRecord = getGradeRecord(studentEmail, sectionId, subject.name, quarter)
    
    if (existingRecord) {
      setWrittenWorks(existingRecord.writtenWorks.length > 0 ? existingRecord.writtenWorks : [createEmptyScore()])
      setPerformanceTasks(existingRecord.performanceTasks.length > 0 ? existingRecord.performanceTasks : [createEmptyScore()])
      setQuarterlyAssessment(existingRecord.quarterlyAssessment.length > 0 ? existingRecord.quarterlyAssessment : [createEmptyScore()])
    } else {
      setWrittenWorks([createEmptyScore()])
      setPerformanceTasks([createEmptyScore()])
      setQuarterlyAssessment([createEmptyScore()])
    }
    
    setIsLoading(false)
  }, [studentEmail, sectionId, subject.name, quarter])

  const createEmptyScore = (): ScoreEntry => ({
    id: generateId(),
    score: 0,
    totalItems: 10,
  })

  const updateScore = (
    entries: ScoreEntry[],
    setEntries: React.Dispatch<React.SetStateAction<ScoreEntry[]>>,
    id: string,
    field: "score" | "totalItems",
    value: number
  ) => {
    setEntries(entries.map(e => {
      if (e.id === id) {
        const updated = { ...e, [field]: value }
        // Ensure score doesn't exceed totalItems
        if (field === "totalItems" && updated.score > value) {
          updated.score = value
        }
        return updated
      }
      return e
    }))
    setIsSaved(false)
  }

  const addScore = (
    entries: ScoreEntry[],
    setEntries: React.Dispatch<React.SetStateAction<ScoreEntry[]>>
  ) => {
    setEntries([...entries, createEmptyScore()])
    setIsSaved(false)
  }

  const removeScore = (
    entries: ScoreEntry[],
    setEntries: React.Dispatch<React.SetStateAction<ScoreEntry[]>>,
    id: string
  ) => {
    if (entries.length > 1) {
      setEntries(entries.filter(e => e.id !== id))
      setIsSaved(false)
    }
  }

  const handleSave = () => {
    const record: GradeRecord = {
      id: generateId(),
      studentEmail,
      sectionId,
      subjectName: subject.name,
      subjectType: subject.type,
      semester: subject.semester,
      quarter,
      writtenWorks,
      performanceTasks,
      quarterlyAssessment,
    }
    
    saveGradeRecord(record)
    setIsSaved(true)
    onSave?.()
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Loading grades...</p>
        </CardContent>
      </Card>
    )
  }

  // Compute current grade
  const tempRecord: GradeRecord = {
    id: "",
    studentEmail,
    sectionId,
    subjectName: subject.name,
    subjectType: subject.type,
    semester: subject.semester,
    quarter,
    writtenWorks,
    performanceTasks,
    quarterlyAssessment,
  }
  const computed = computeGrade(tempRecord)

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{subject.name}</CardTitle>
            <CardDescription>
              Quarter {quarter} - {subject.type === "core" ? "Core Subject" : "Applied/Specialized"}
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold" style={{ color: computed.finalGrade >= 75 ? "var(--primary)" : "var(--destructive)" }}>
              {computed.finalGrade.toFixed(1)}%
            </div>
            <Badge variant={computed.status === "passed" ? "default" : "destructive"}>
              {computed.status === "passed" ? "Passed" : "Failed"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Written Works */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-sm">Written Works</h4>
              <p className="text-xs text-muted-foreground">
                Weight: {weights.writtenWorks * 100}% | Average: {computed.writtenWorksAverage.toFixed(1)}%
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addScore(writtenWorks, setWrittenWorks)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Add
            </Button>
          </div>
          <div className="space-y-2 pl-2">
            {writtenWorks.map((entry, index) => (
              <ScoreInput
                key={entry.id}
                entry={entry}
                index={index}
                onUpdate={(id, field, value) => updateScore(writtenWorks, setWrittenWorks, id, field, value)}
                onRemove={(id) => removeScore(writtenWorks, setWrittenWorks, id)}
                canRemove={writtenWorks.length > 1}
              />
            ))}
          </div>
        </div>

        {/* Performance Tasks */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-sm">Performance Tasks</h4>
              <p className="text-xs text-muted-foreground">
                Weight: {weights.performanceTasks * 100}% | Average: {computed.performanceTasksAverage.toFixed(1)}%
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addScore(performanceTasks, setPerformanceTasks)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Add
            </Button>
          </div>
          <div className="space-y-2 pl-2">
            {performanceTasks.map((entry, index) => (
              <ScoreInput
                key={entry.id}
                entry={entry}
                index={index}
                onUpdate={(id, field, value) => updateScore(performanceTasks, setPerformanceTasks, id, field, value)}
                onRemove={(id) => removeScore(performanceTasks, setPerformanceTasks, id)}
                canRemove={performanceTasks.length > 1}
              />
            ))}
          </div>
        </div>

        {/* Quarterly Assessment */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-sm">Quarterly Assessment</h4>
              <p className="text-xs text-muted-foreground">
                Weight: {weights.quarterlyAssessment * 100}% | Average: {computed.quarterlyAssessmentAverage.toFixed(1)}%
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addScore(quarterlyAssessment, setQuarterlyAssessment)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Add
            </Button>
          </div>
          <div className="space-y-2 pl-2">
            {quarterlyAssessment.map((entry, index) => (
              <ScoreInput
                key={entry.id}
                entry={entry}
                index={index}
                onUpdate={(id, field, value) => updateScore(quarterlyAssessment, setQuarterlyAssessment, id, field, value)}
                onRemove={(id) => removeScore(quarterlyAssessment, setQuarterlyAssessment, id)}
                canRemove={quarterlyAssessment.length > 1}
              />
            ))}
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-2">
          <Button onClick={handleSave} className="w-full" disabled={isSaved}>
            {isSaved ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Grades
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
