// frontend/lib/api/progress.ts
import { apiClient } from './client'

export interface ProgressEntry {
  id: string
  user_id: string
  weight: number
  date: string
  notes?: string
  created_at: string
}

export const progressApi = {
  async getProgress(token: string): Promise<{ progress: ProgressEntry[] }> {
    const response = await apiClient.get<{ progress: ProgressEntry[] }>('/progress', token)
    return response
  },

  async addProgress(
    weight: number,
    date: string,
    notes: string | undefined,
    token: string
  ): Promise<{ progress: ProgressEntry }> {
    const response = await apiClient.post<{ progress: ProgressEntry }>(
      '/progress',
      { weight, date, notes },
      token
    )
    return response
  },

  async getProgressRange(
    startDate: string,
    endDate: string,
    token: string
  ): Promise<{ progress: ProgressEntry[] }> {
    const response = await apiClient.get<{ progress: ProgressEntry[] }>(
      `/progress/range?startDate=${startDate}&endDate=${endDate}`,
      token
    )
    return response
  },
}