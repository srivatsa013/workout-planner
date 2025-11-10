// frontend/lib/api/auth.ts
import { apiClient } from './client'

export interface User {
  id: string
  email: string
  name: string
  age?: number
  weight?: number
  height?: number
  goal?: string
  experience?: string
}

export interface AuthResponse {
  user: User
  token: string
}

export const authApi = {
  async signup(email: string, password: string, name: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/signup', {
      email,
      password,
      name,
    })
    return response
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', {
      email,
      password,
    })
    return response
  },

  async getMe(token: string): Promise<{ user: User }> {
    const response = await apiClient.get<{ user: User }>('/auth/me', token)
    return response
  },

  async updateProfile(updates: Partial<User>, token: string): Promise<{ user: User }> {
    const response = await apiClient.put<{ user: User }>('/auth/profile', updates, token)
    return response
  },
}