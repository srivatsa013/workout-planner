// contexts/AuthContext.tsx
"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface User {
  id: string
  email: string
  name: string
  age?: number
  weight?: number
  height?: number
  goal?: string
  experience?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string, name: string) => Promise<boolean>
  logout: () => void
  updateProfile: (updates: Partial<User>) => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("fitness_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
      setIsAuthenticated(true)
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Get stored users
      const usersJson = localStorage.getItem("fitness_users")
      const users = usersJson ? JSON.parse(usersJson) : []

      // Find user
      const foundUser = users.find(
        (u: any) => u.email === email && u.password === password
      )

      if (foundUser) {
        const { password: _, ...userWithoutPassword } = foundUser
        setUser(userWithoutPassword)
        setIsAuthenticated(true)
        localStorage.setItem("fitness_user", JSON.stringify(userWithoutPassword))
        return true
      }

      return false
    } catch (error) {
      console.error("Login error:", error)
      return false
    }
  }

  const signup = async (
    email: string,
    password: string,
    name: string
  ): Promise<boolean> => {
    try {
      // Get existing users
      const usersJson = localStorage.getItem("fitness_users")
      const users = usersJson ? JSON.parse(usersJson) : []

      // Check if user already exists
      if (users.some((u: any) => u.email === email)) {
        return false
      }

      // Create new user
      const newUser = {
        id: `user_${Date.now()}`,
        email,
        password,
        name,
        age: 28,
        weight: 165,
        goal: "weight-loss",
      }

      users.push(newUser)
      localStorage.setItem("fitness_users", JSON.stringify(users))

      // Log in the new user
      const { password: _, ...userWithoutPassword } = newUser
      setUser(userWithoutPassword)
      setIsAuthenticated(true)
      localStorage.setItem("fitness_user", JSON.stringify(userWithoutPassword))

      return true
    } catch (error) {
      console.error("Signup error:", error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem("fitness_user")
  }

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates }
      setUser(updatedUser)
      localStorage.setItem("fitness_user", JSON.stringify(updatedUser))

      // Update in users array
      const usersJson = localStorage.getItem("fitness_users")
      if (usersJson) {
        const users = JSON.parse(usersJson)
        const index = users.findIndex((u: any) => u.id === user.id)
        if (index !== -1) {
          users[index] = { ...users[index], ...updates }
          localStorage.setItem("fitness_users", JSON.stringify(users))
        }
      }
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, login, signup, logout, updateProfile, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}