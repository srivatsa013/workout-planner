// frontend/lib/api/meals.ts
import { apiClient } from './client'

export interface MealItem {
  name: string
  calories: number
  protein: number
  carbs: number
  fats: number
  servingSize?: string
}

export interface Meal {
  meal: string
  time: string
  calories: number
  items: MealItem[]
}

export interface MealPlan {
  id: string
  user_id: string
  meals: Meal[]
  date: string
  created_at: string
}

export const mealsApi = {
  async getTodayMealPlan(token: string): Promise<{ mealPlan: MealPlan | null }> {
    const response = await apiClient.get<{ mealPlan: MealPlan | null }>('/meals/today', token)
    return response
  },

  async saveMealPlan(meals: Meal[], date: string, token: string): Promise<{ mealPlan: MealPlan }> {
    const response = await apiClient.post<{ mealPlan: MealPlan }>('/meals', { meals, date }, token)
    return response
  },

  async getMealPlanByDate(date: string, token: string): Promise<{ mealPlan: MealPlan | null }> {
    const response = await apiClient.get<{ mealPlan: MealPlan | null }>(`/meals/date/${date}`, token)
    return response
  },

  async getMealHistory(token: string): Promise<{ history: MealPlan[] }> {
    const response = await apiClient.get<{ history: MealPlan[] }>('/meals/history', token)
    return response
  },
}