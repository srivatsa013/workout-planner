// contexts/WorkoutContext.tsx
"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useAuth } from "./AuthContext"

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
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined)

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null)
  const [workoutHistory, setWorkoutHistory] = useState<Workout[]>([])
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null)

  // Load data from localStorage
  useEffect(() => {
    if (user) {
      const historyKey = `workout_history_${user.id}`
      const planKey = `workout_plan_${user.id}`
      
      const savedHistory = localStorage.getItem(historyKey)
      const savedPlan = localStorage.getItem(planKey)
      
      if (savedHistory) {
        setWorkoutHistory(JSON.parse(savedHistory))
      }
      
      if (savedPlan) {
        setWorkoutPlan(JSON.parse(savedPlan))
      }
    }
  }, [user])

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

  const completeWorkout = () => {
    if (!currentWorkout || !user) return

    const completedWorkout: Workout = {
      ...currentWorkout,
      completed: true,
      date: new Date().toISOString(),
    }

    const updatedHistory = [...workoutHistory, completedWorkout]
    setWorkoutHistory(updatedHistory)

    // Save to localStorage
    const historyKey = `workout_history_${user.id}`
    localStorage.setItem(historyKey, JSON.stringify(updatedHistory))

    setCurrentWorkout(null)
  }

  const saveWorkoutPlan = (plan: WorkoutPlan) => {
    if (!user) return

    setWorkoutPlan(plan)
    
    const planKey = `workout_plan_${user.id}`
    localStorage.setItem(planKey, JSON.stringify(plan))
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