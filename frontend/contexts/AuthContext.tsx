// frontend/contexts/AuthContext.tsx
"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { authApi, User } from "@/lib/api/auth"
import { ApiError } from "@/lib/api/client"

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateProfile: (updates: Partial<User>) => Promise<void>
  isAuthenticated: boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Load user from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("fitness_token")
    const storedUser = localStorage.getItem("fitness_user")

    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
      setIsAuthenticated(true)
      
      // Verify token with backend
      authApi.getMe(storedToken).catch(() => {
        console.log("Token expired or invalid, logging out")
        localStorage.removeItem("fitness_token")
        localStorage.removeItem("fitness_user")
        setToken(null)
        setUser(null)
        setIsAuthenticated(false)
      })
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login(email, password)
      
      setUser(response.user)
      setToken(response.token)
      setIsAuthenticated(true)
      
      localStorage.setItem("fitness_token", response.token)
      localStorage.setItem("fitness_user", JSON.stringify(response.user))
      
      return { success: true }
    } catch (error: any) {
      console.error("Login error:", error)
      
      // Handle ApiError
      if (error instanceof ApiError) {
        return { success: false, error: error.message }
      }
      
      // Fallback for other errors
      return { success: false, error: error.message || "Login failed" }
    }
  }

  const signup = async (
    email: string,
    password: string,
    name: string
  ) => {
    try {
      const response = await authApi.signup(email, password, name)
      
      setUser(response.user)
      setToken(response.token)
      setIsAuthenticated(true)
      
      localStorage.setItem("fitness_token", response.token)
      localStorage.setItem("fitness_user", JSON.stringify(response.user))
      
      return { success: true }
    } catch (error: any) {
      console.error("Signup error:", error)
      
      // Handle ApiError
      if (error instanceof ApiError) {
        return { success: false, error: error.message }
      }
      
      // Fallback for other errors
      return { success: false, error: error.message || "Signup failed" }
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    setIsAuthenticated(false)
    localStorage.removeItem("fitness_token")
    localStorage.removeItem("fitness_user")
  }

  const updateProfile = async (updates: Partial<User>) => {
    if (!token) return

    try {
      const response = await authApi.updateProfile(updates, token)
      setUser(response.user)
      localStorage.setItem("fitness_user", JSON.stringify(response.user))
    } catch (error) {
      console.error("Update profile error:", error)
      throw error
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, token, login, signup, logout, updateProfile, isAuthenticated, isLoading }}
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