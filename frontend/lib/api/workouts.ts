// frontend/lib/api/workouts.ts
import { apiClient } from './client'
import { WorkoutPlan, Workout } from '@/contexts/WorkoutContext'

export const workoutsApi = {
  async getWorkoutPlan(token: string): Promise<{ plan: WorkoutPlan | null }> {
    const response = await apiClient.get<{ plan: WorkoutPlan | null }>('/workouts/plan', token)
    return response
  },

  async saveWorkoutPlan(plan: WorkoutPlan, token: string): Promise<{ plan: WorkoutPlan }> {
    const response = await apiClient.post<{ plan: WorkoutPlan }>('/workouts/plan', { plan }, token)
    return response
  },

  async deleteWorkoutPlan(planId: string, token: string): Promise<{ success: boolean }> {
    const response = await apiClient.delete<{ success: boolean }>(`/workouts/plan/${planId}`, token)
    return response
  },

  async getWorkoutHistory(token: string): Promise<{ history: Workout[] }> {
    const response = await apiClient.get<{ history: Workout[] }>('/workouts/history', token)
    return response
  },

  async saveCompletedWorkout(workout: Workout, token: string): Promise<{ workout: Workout }> {
    const response = await apiClient.post<{ workout: Workout }>('/workouts/history', { workout }, token)
    return response
  },

  async getWeeklyStats(token: string): Promise<{
    stats: {
      workoutsCompleted: number
      totalCalories: number
      totalDuration: number
    }
  }> {
    const response = await apiClient.get<{
      stats: {
        workoutsCompleted: number
        totalCalories: number
        totalDuration: number
      }
    }>('/workouts/stats/weekly', token)
    return response
  },
}