import type { User } from './types'
import { getUserByEmail, setCurrentUser, getCurrentUser, createUser as saveUser } from './storage'

export function login(email: string, password: string): { success: boolean; user?: User; error?: string } {
  const user = getUserByEmail(email)
  
  if (!user) {
    return { success: false, error: 'User not found. Please check your email.' }
  }
  
  if (user.password !== password) {
    return { success: false, error: 'Incorrect password. Please try again.' }
  }
  
  setCurrentUser(user)
  return { success: true, user }
}

export function logout(): void {
  setCurrentUser(null)
}

export function getSession(): User | null {
  return getCurrentUser()
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null
}

export function isTeacher(): boolean {
  const user = getCurrentUser()
  return user?.role === 'teacher'
}

export function isStudent(): boolean {
  const user = getCurrentUser()
  return user?.role === 'student'
}

export function registerUser(
  email: string,
  name: string,
  password: string,
  role: 'teacher' | 'student'
): { success: boolean; user?: User; error?: string } {
  const existingUser = getUserByEmail(email)
  
  if (existingUser) {
    return { success: false, error: 'A user with this email already exists.' }
  }
  
  const newUser: User = {
    id: crypto.randomUUID(),
    email: email.toLowerCase(),
    name,
    password,
    role,
  }
  
  saveUser(newUser)
  return { success: true, user: newUser }
}

export function generateId(): string {
  return crypto.randomUUID()
}
