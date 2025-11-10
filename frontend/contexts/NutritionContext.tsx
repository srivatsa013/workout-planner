// frontend/contexts/NutritionContext.tsx
"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useAuth } from "./AuthContext"
import { mealsApi, Meal, MealPlan } from "@/lib/api/meals"

interface NutritionContextType {
  mealPlan: Meal[]
  mealHistory: MealPlan[]
  isLoading: boolean
  loadTodayMealPlan: () => Promise<void>
  saveMealPlan: (meals: Meal[]) => Promise<void>
  loadMealPlanByDate: (date: string) => Promise<void>
  calculateMacros: () => {
    calories: number
    protein: number
    carbs: number
    fats: number
  }
}

const NutritionContext = createContext<NutritionContextType | undefined>(undefined)

export function NutritionProvider({ children }: { children: ReactNode }) {
  const { user, token } = useAuth()
  const [mealPlan, setMealPlan] = useState<Meal[]>([])
  const [mealHistory, setMealHistory] = useState<MealPlan[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Load today's meal plan on mount
  useEffect(() => {
    if (user && token) {
      loadTodayMealPlan()
      loadMealHistory()
    } else {
      setIsLoading(false)
    }
  }, [user, token])

  const loadTodayMealPlan = async () => {
    if (!token) return

    try {
      setIsLoading(true)
      const response = await mealsApi.getTodayMealPlan(token)
      
      if (response.mealPlan) {
        setMealPlan(response.mealPlan.meals)
      } else {
        setMealPlan([])
      }
    } catch (error) {
      console.error("Error loading meal plan:", error)
      setMealPlan([])
    } finally {
      setIsLoading(false)
    }
  }

  const loadMealHistory = async () => {
    if (!token) return

    try {
      const response = await mealsApi.getMealHistory(token)
      setMealHistory(response.history)
    } catch (error) {
      console.error("Error loading meal history:", error)
    }
  }

  const saveMealPlan = async (meals: Meal[]) => {
    if (!token) return

    try {
      const today = new Date().toISOString().split('T')[0]
      await mealsApi.saveMealPlan(meals, today, token)
      setMealPlan(meals)
    } catch (error) {
      console.error("Error saving meal plan:", error)
      // Fallback to local state
      setMealPlan(meals)
      throw error
    }
  }

  const loadMealPlanByDate = async (date: string) => {
    if (!token) return

    try {
      setIsLoading(true)
      const response = await mealsApi.getMealPlanByDate(date, token)
      
      if (response.mealPlan) {
        setMealPlan(response.mealPlan.meals)
      } else {
        setMealPlan([])
      }
    } catch (error) {
      console.error("Error loading meal plan by date:", error)
      setMealPlan([])
    } finally {
      setIsLoading(false)
    }
  }

  const calculateMacros = () => {
    if (mealPlan.length === 0) {
      return { calories: 0, protein: 0, carbs: 0, fats: 0 }
    }

    const totals = mealPlan.reduce(
      (acc, meal) => {
        const mealTotals = meal.items.reduce(
          (mealAcc, item) => ({
            calories: mealAcc.calories + item.calories,
            protein: mealAcc.protein + item.protein,
            carbs: mealAcc.carbs + item.carbs,
            fats: mealAcc.fats + item.fats,
          }),
          { calories: 0, protein: 0, carbs: 0, fats: 0 }
        )
        return {
          calories: acc.calories + mealTotals.calories,
          protein: acc.protein + mealTotals.protein,
          carbs: acc.carbs + mealTotals.carbs,
          fats: acc.fats + mealTotals.fats,
        }
      },
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    )

    return {
      calories: Math.round(totals.calories),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fats: Math.round(totals.fats),
    }
  }

  return (
    <NutritionContext.Provider
      value={{
        mealPlan,
        mealHistory,
        isLoading,
        loadTodayMealPlan,
        saveMealPlan,
        loadMealPlanByDate,
        calculateMacros,
      }}
    >
      {children}
    </NutritionContext.Provider>
  )
}

export function useNutrition() {
  const context = useContext(NutritionContext)
  if (context === undefined) {
    throw new Error("useNutrition must be used within a NutritionProvider")
  }
  return context
}