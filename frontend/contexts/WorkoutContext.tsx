// frontend/contexts/WorkoutContext.tsx
"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useAuth } from "./AuthContext"
import { workoutsApi } from "@/lib/api/workouts"

export interface Exercise {
  name: string
  sets: number
  reps: string
  restTime: string
  completed: boolean
  weight?: number
}

export interface Workout {
  id: string
  name: string
  date: string
  duration: number
  caloriesBurned: number
  exercises: Exercise[]
  completed: boolean
}

export interface WorkoutPlan {
  id: string
  name: string
  goal: string
  experience: string
  daysPerWeek: number
  duration: number
  workouts: Workout[]
}

interface WorkoutContextType {
  currentWorkout: Workout | null
  workoutHistory: Workout[]
  workoutPlan: WorkoutPlan | null
  startWorkout: (workout: Workout) => void
  completeExercise: (exerciseIndex: number, weight?: number) => void
  completeWorkout: () => void
  saveWorkoutPlan: (plan: WorkoutPlan) => void
  getWeeklyStats: () => {
    workoutsCompleted: number
    totalCalories: number
    totalDuration: number
  }
  isLoading: boolean
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined)

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const { user, token } = useAuth()
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null)
  const [workoutHistory, setWorkoutHistory] = useState<Workout[]>([])
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load data from backend
  useEffect(() => {
    if (user && token) {
      loadWorkoutData()
    } else {
      setIsLoading(false)
    }
  }, [user, token])

  const loadWorkoutData = async () => {
    if (!token) return

    try {
      setIsLoading(true)
      
      // Load workout plan
      const planResponse = await workoutsApi.getWorkoutPlan(token)
      if (planResponse.plan) {
        setWorkoutPlan(planResponse.plan)
      }
      
      // Load workout history
      const historyResponse = await workoutsApi.getWorkoutHistory(token)
      setWorkoutHistory(historyResponse.history)
    } catch (error) {
      console.error("Error loading workout data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const startWorkout = (workout: Workout) => {
    setCurrentWorkout({
      ...workout,
      exercises: workout.exercises.map(ex => ({ ...ex, completed: false }))
    })
  }

  const completeExercise = (exerciseIndex: number, weight?: number) => {
    if (!currentWorkout) return

    const updatedExercises = [...currentWorkout.exercises]
    updatedExercises[exerciseIndex] = {
      ...updatedExercises[exerciseIndex],
      completed: true,
      weight,
    }

    setCurrentWorkout({
      ...currentWorkout,
      exercises: updatedExercises,
    })
  }

  const completeWorkout = async () => {
    if (!currentWorkout || !token) return

    const completedWorkout: Workout = {
      ...currentWorkout,
      completed: true,
      date: new Date().toISOString(),
    }

    try {
      // Save to backend
      await workoutsApi.saveCompletedWorkout(completedWorkout, token)
      
      // Update local state
      const updatedHistory = [...workoutHistory, completedWorkout]
      setWorkoutHistory(updatedHistory)
      setCurrentWorkout(null)
    } catch (error) {
      console.error("Error completing workout:", error)
      // Still update local state as fallback
      const updatedHistory = [...workoutHistory, completedWorkout]
      setWorkoutHistory(updatedHistory)
      setCurrentWorkout(null)
    }
  }

  const saveWorkoutPlan = async (plan: WorkoutPlan) => {
    if (!token) return

    try {
      // Save to backend
      await workoutsApi.saveWorkoutPlan(plan, token)
      
      // Update local state
      setWorkoutPlan(plan)
    } catch (error) {
      console.error("Error saving workout plan:", error)
      // Still update local state as fallback
      setWorkoutPlan(plan)
    }
  }

  const getWeeklyStats = () => {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    const weekWorkouts = workoutHistory.filter(
      w => new Date(w.date) >= oneWeekAgo && w.completed
    )

    return {
      workoutsCompleted: weekWorkouts.length,
      totalCalories: weekWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0),
      totalDuration: weekWorkouts.reduce((sum, w) => sum + w.duration, 0),
    }
  }

  return (
    <WorkoutContext.Provider
      value={{
        currentWorkout,
        workoutHistory,
        workoutPlan,
        startWorkout,
        completeExercise,
        completeWorkout,
        saveWorkoutPlan,
        getWeeklyStats,
        isLoading,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  )
}

export function useWorkout() {
  const context = useContext(WorkoutContext)
  if (context === undefined) {
    throw new Error("useWorkout must be used within a WorkoutProvider")
  }
  return context
}