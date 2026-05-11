import { AuthProvider } from "@/components/edumetrics/auth-provider"

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AuthProvider requiredRole="student">{children}</AuthProvider>
}
