"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { login, registerUser } from "@/lib/edumetrics/auth"
import { seedDemoData } from "@/lib/edumetrics/seed"
import { GraduationCap, AlertCircle, User, BookOpen } from "lucide-react"

export function LoginForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"login" | "register">("login")

  // Login form state
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  // Register form state
  const [registerEmail, setRegisterEmail] = useState("")
  const [registerName, setRegisterName] = useState("")
  const [registerPassword, setRegisterPassword] = useState("")
  const [registerRole, setRegisterRole] = useState<"teacher" | "student">("student")

  // Initialize demo data on mount
  useState(() => {
    seedDemoData()
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    // Small delay to show loading state
    await new Promise(resolve => setTimeout(resolve, 300))

    const result = login(loginEmail, loginPassword)

    if (result.success && result.user) {
      if (result.user.role === "teacher") {
        router.push("/Teacher")
      } else {
        router.push("/Student")
      }
    } else {
      setError(result.error || "Login failed")
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    await new Promise(resolve => setTimeout(resolve, 300))

    const result = registerUser(registerEmail, registerName, registerPassword, registerRole)

    if (result.success) {
      // Auto login after registration
      const loginResult = login(registerEmail, registerPassword)
      if (loginResult.success && loginResult.user) {
        if (loginResult.user.role === "teacher") {
          router.push("/Teacher")
        } else {
          router.push("/Student")
        }
      }
    } else {
      setError(result.error || "Registration failed")
      setIsLoading(false)
    }
  }

  const fillDemoCredentials = (role: "teacher" | "student") => {
    if (role === "teacher") {
      setLoginEmail("teacher@edumetrics.com")
      setLoginPassword("password123")
    } else {
      setLoginEmail("juan.delacruz@student.edu")
      setLoginPassword("student123")
    }
    setActiveTab("login")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary mb-4">
            <GraduationCap className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">EduMetrics</h1>
          <p className="text-muted-foreground mt-2">Academic Performance Monitoring System</p>
        </div>

        <Card className="border-border shadow-lg">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "login" | "register")}>
            <CardHeader className="pb-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Sign In</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
            </CardHeader>

            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <TabsContent value="login" className="mt-0">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="Enter your email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="mt-0">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name">Full Name</Label>
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="Enter your full name"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="Enter your email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-password">Password</Label>
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="Create a password"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant={registerRole === "student" ? "default" : "outline"}
                        className="w-full"
                        onClick={() => setRegisterRole("student")}
                        disabled={isLoading}
                      >
                        <BookOpen className="w-4 h-4 mr-2" />
                        Student
                      </Button>
                      <Button
                        type="button"
                        variant={registerRole === "teacher" ? "default" : "outline"}
                        className="w-full"
                        onClick={() => setRegisterRole("teacher")}
                        disabled={isLoading}
                      >
                        <User className="w-4 h-4 mr-2" />
                        Teacher
                      </Button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Creating account..." : "Create Account"}
                  </Button>
                </form>
              </TabsContent>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 border-t pt-6">
              <div className="text-center w-full">
                <p className="text-sm text-muted-foreground mb-3">Try demo accounts:</p>
                <div className="flex gap-2 justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemoCredentials("teacher")}
                    disabled={isLoading}
                  >
                    <User className="w-3 h-3 mr-1" />
                    Teacher Demo
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemoCredentials("student")}
                    disabled={isLoading}
                  >
                    <BookOpen className="w-3 h-3 mr-1" />
                    Student Demo
                  </Button>
                </div>
              </div>
            </CardFooter>
          </Tabs>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Academic Performance Monitoring for Senior High School
        </p>
      </div>
    </div>
  )
}
