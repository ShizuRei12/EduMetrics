import { AuthProvider } from "@/components/edumetrics/auth-provider"

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AuthProvider requiredRole="teacher">{children}</AuthProvider>
}
