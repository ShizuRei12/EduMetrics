"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getSession } from "@/lib/edumetrics/auth"
import { seedDemoData } from "@/lib/edumetrics/seed"
import type { User } from "@/lib/edumetrics/types"
import { Sidebar } from "./sidebar"

interface AuthProviderProps {
  children: React.ReactNode
  requiredRole: "teacher" | "student"
}

export function AuthProvider({ children, requiredRole }: AuthProviderProps) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Seed demo data on first load
    seedDemoData()
    
    const currentUser = getSession()
    
    if (!currentUser) {
      router.push("/")
      return
    }
    
    if (currentUser.role !== requiredRole) {
      router.push(currentUser.role === "teacher" ? "/teacher" : "/student")
      return
    }
    
    setUser(currentUser)
    setIsLoading(false)
  }, [router, requiredRole])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar userRole={user.role} userName={user.name} />
      <main className="ml-64">
        {children}
      </main>
    </div>
  )
}
