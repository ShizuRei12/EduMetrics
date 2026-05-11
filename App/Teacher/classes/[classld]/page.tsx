"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/edumetrics/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  getClassById,
  getSectionsByClass,
  getEnrollmentsBySection,
  createSection,
  updateSection,
  deleteSection,
} from "@/lib/edumetrics/storage"
import { generateId } from "@/lib/edumetrics/auth"
import { Plus, GraduationCap, Users, MoreVertical, Pencil, Trash2, ArrowRight, ChevronRight } from "lucide-react"
import type { Class, Section } from "@/lib/edumetrics/types"

export default function ClassDetailPage() {
  const params = useParams()
  const classId = params.classId as string
  
  const [classData, setClassData] = useState<Class | null>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingSection, setEditingSection] = useState<Section | null>(null)
  const [newSectionName, setNewSectionName] = useState("")
  const [editSectionName, setEditSectionName] = useState("")

  const loadData = () => {
    const cls = getClassById(classId)
    if (cls) {
      setClassData(cls)
      setSections(getSectionsByClass(classId))
    }
  }

  useEffect(() => {
    loadData()
  }, [classId])

  const handleCreateSection = () => {
    if (!newSectionName.trim()) return

    createSection({
      id: generateId(),
      name: newSectionName.trim(),
      classId,
      createdAt: new Date().toISOString(),
    })

    setNewSectionName("")
    setIsCreateOpen(false)
    loadData()
  }

  const handleEditSection = () => {
    if (!editingSection || !editSectionName.trim()) return

    updateSection(editingSection.id, { name: editSectionName.trim() })
    setIsEditOpen(false)
    setEditingSection(null)
    setEditSectionName("")
    loadData()
  }

  const handleDeleteSection = (sectionId: string) => {
    deleteSection(sectionId)
    loadData()
  }

  const openEditDialog = (section: Section) => {
    setEditingSection(section)
    setEditSectionName(section.name)
    setIsEditOpen(true)
  }

  if (!classData) {
    return (
      <>
        <Header title="Loading..." />
        <div className="p-6">
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-muted-foreground">Loading class data...</p>
            </CardContent>
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <Header 
        title={classData.name}
        description="Manage sections and enrolled students"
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
              <BreadcrumbPage>{classData.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Create Section Button */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-muted-foreground">
              {sections.length} section{sections.length !== 1 ? "s" : ""} in this class
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Section
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Section</DialogTitle>
                <DialogDescription>
                  Create a new section within {classData.name}.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="section-name">Section Name</Label>
                  <Input
                    id="section-name"
                    placeholder="e.g., Section A - Einstein"
                    value={newSectionName}
                    onChange={(e) => setNewSectionName(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateSection} disabled={!newSectionName.trim()}>
                  Add Section
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Edit Section Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Section</DialogTitle>
              <DialogDescription>
                Update the section name.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-section-name">Section Name</Label>
                <Input
                  id="edit-section-name"
                  value={editSectionName}
                  onChange={(e) => setEditSectionName(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditSection} disabled={!editSectionName.trim()}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Sections Grid */}
        {sections.length === 0 ? (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <GraduationCap className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No sections yet</h3>
                <p className="text-muted-foreground mb-6">
                  Create sections to organize students and manage grades.
                </p>
                <Button onClick={() => setIsCreateOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Section
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sections.map(section => {
              const enrollments = getEnrollmentsBySection(section.id)

              return (
                <Card key={section.id} className="group hover:border-primary transition-colors">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0">
                    <div>
                      <CardTitle className="text-lg">{section.name}</CardTitle>
                      <CardDescription>
                        Created {new Date(section.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(section)}>
                          <Pencil className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem
                              onSelect={(e) => e.preventDefault()}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Section</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete &quot;{section.name}&quot;? This will also remove all student enrollments. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteSection(section.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                      <Users className="w-4 h-4" />
                      {enrollments.length} student{enrollments.length !== 1 ? "s" : ""} enrolled
                    </div>
                    <Button asChild className="w-full">
                      <Link href={`/teacher/classes/${classId}/sections/${section.id}`}>
                        Manage Students
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
