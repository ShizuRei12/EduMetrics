"use client"

import { useEffect, useState } from "react"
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
import { getClassesByTeacher, getSectionsByClass, getEnrollments, createClass, updateClass, deleteClass } from "@/lib/edumetrics/storage"
import { getSession } from "@/lib/edumetrics/auth"
import { generateId } from "@/lib/edumetrics/auth"
import { Plus, BookOpen, GraduationCap, Users, MoreVertical, Pencil, Trash2, ArrowRight } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Class } from "@/lib/edumetrics/types"

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([])
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingClass, setEditingClass] = useState<Class | null>(null)
  const [newClassName, setNewClassName] = useState("")
  const [editClassName, setEditClassName] = useState("")

  const loadClasses = () => {
    const user = getSession()
    if (user) {
      setClasses(getClassesByTeacher(user.id))
    }
  }

  useEffect(() => {
    loadClasses()
  }, [])

  const handleCreateClass = () => {
    const user = getSession()
    if (!user || !newClassName.trim()) return

    createClass({
      id: generateId(),
      name: newClassName.trim(),
      teacherId: user.id,
      createdAt: new Date().toISOString(),
    })

    setNewClassName("")
    setIsCreateOpen(false)
    loadClasses()
  }

  const handleEditClass = () => {
    if (!editingClass || !editClassName.trim()) return

    updateClass(editingClass.id, { name: editClassName.trim() })
    setIsEditOpen(false)
    setEditingClass(null)
    setEditClassName("")
    loadClasses()
  }

  const handleDeleteClass = (classId: string) => {
    deleteClass(classId)
    loadClasses()
  }

  const openEditDialog = (cls: Class) => {
    setEditingClass(cls)
    setEditClassName(cls.name)
    setIsEditOpen(true)
  }

  return (
    <>
      <Header 
        title="Classes" 
        description="Manage your classes and sections"
      />
      
      <div className="p-6 space-y-6">
        {/* Create Class Button */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-muted-foreground">
              You have {classes.length} class{classes.length !== 1 ? "es" : ""}
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Class
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Class</DialogTitle>
                <DialogDescription>
                  Add a new class to manage your students and sections.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="class-name">Class Name</Label>
                  <Input
                    id="class-name"
                    placeholder="e.g., Grade 11 - STEM"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateClass} disabled={!newClassName.trim()}>
                  Create Class
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Edit Class Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Class</DialogTitle>
              <DialogDescription>
                Update the class name.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-class-name">Class Name</Label>
                <Input
                  id="edit-class-name"
                  value={editClassName}
                  onChange={(e) => setEditClassName(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditClass} disabled={!editClassName.trim()}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Classes Grid */}
        {classes.length === 0 ? (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No classes yet</h3>
                <p className="text-muted-foreground mb-6">
                  Create your first class to start managing students and grades.
                </p>
                <Button onClick={() => setIsCreateOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Class
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map(cls => {
              const sections = getSectionsByClass(cls.id)
              const enrollments = getEnrollments().filter(e => e.classId === cls.id)

              return (
                <Card key={cls.id} className="group hover:border-primary transition-colors">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0">
                    <div>
                      <CardTitle className="text-lg">{cls.name}</CardTitle>
                      <CardDescription>
                        Created {new Date(cls.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(cls)}>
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
                              <AlertDialogTitle>Delete Class</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete &quot;{cls.name}&quot;? This will also delete all sections and student enrollments. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteClass(cls.id)}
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
                    <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
                      <span className="flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4" />
                        {sections.length} section{sections.length !== 1 ? "s" : ""}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="w-4 h-4" />
                        {enrollments.length} student{enrollments.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <Button asChild className="w-full">
                      <Link href={`/teacher/classes/${cls.id}`}>
                        Manage Sections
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
