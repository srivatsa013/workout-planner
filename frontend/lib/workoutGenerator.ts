// lib/workoutGenerator.ts

import { Exercise, Workout, WorkoutPlan } from "@/contexts/WorkoutContext"

interface WorkoutPreferences {
  goal: string
  experience: string
  equipment: string
  timePerDay: string
  workoutStyle: string
}

const exerciseDatabase = {
  upperBody: {
    beginner: [
      { name: "Push-ups", sets: 3, reps: "8-10 reps", restTime: "60s" },
      { name: "Dumbbell Rows", sets: 3, reps: "10-12 reps", restTime: "60s" },
      { name: "Shoulder Press", sets: 3, reps: "10-12 reps", restTime: "60s" },
      { name: "Bicep Curls", sets: 3, reps: "12-15 reps", restTime: "45s" },
      { name: "Tricep Dips", sets: 3, reps: "8-10 reps", restTime: "60s" },
    ],
    intermediate: [
      { name: "Bench Press", sets: 4, reps: "8-10 reps", restTime: "90s" },
      { name: "Pull-ups", sets: 3, reps: "6-8 reps", restTime: "90s" },
      { name: "Overhead Press", sets: 4, reps: "8-10 reps", restTime: "90s" },
      { name: "Barbell Rows", sets: 4, reps: "8-10 reps", restTime: "90s" },
      { name: "Cable Flyes", sets: 3, reps: "12-15 reps", restTime: "60s" },
    ],
    advanced: [
      { name: "Weighted Pull-ups", sets: 4, reps: "6-8 reps", restTime: "120s" },
      { name: "Incline Bench Press", sets: 4, reps: "6-8 reps", restTime: "120s" },
      { name: "T-Bar Rows", sets: 4, reps: "8-10 reps", restTime: "90s" },
      { name: "Arnold Press", sets: 4, reps: "8-10 reps", restTime: "90s" },
      { name: "Face Pulls", sets: 3, reps: "15-20 reps", restTime: "60s" },
    ],
  },
  lowerBody: {
    beginner: [
      { name: "Bodyweight Squats", sets: 3, reps: "12-15 reps", restTime: "60s" },
      { name: "Lunges", sets: 3, reps: "10 each leg", restTime: "60s" },
      { name: "Glute Bridges", sets: 3, reps: "12-15 reps", restTime: "45s" },
      { name: "Calf Raises", sets: 3, reps: "15-20 reps", restTime: "45s" },
      { name: "Wall Sit", sets: 3, reps: "30-45 seconds", restTime: "60s" },
    ],
    intermediate: [
      { name: "Barbell Squats", sets: 4, reps: "8-10 reps", restTime: "120s" },
      { name: "Romanian Deadlifts", sets: 4, reps: "8-10 reps", restTime: "120s" },
      { name: "Bulgarian Split Squats", sets: 3, reps: "10 each leg", restTime: "90s" },
      { name: "Leg Press", sets: 4, reps: "10-12 reps", restTime: "90s" },
      { name: "Leg Curls", sets: 3, reps: "12-15 reps", restTime: "60s" },
    ],
    advanced: [
      { name: "Front Squats", sets: 4, reps: "6-8 reps", restTime: "150s" },
      { name: "Deadlifts", sets: 4, reps: "5-6 reps", restTime: "180s" },
      { name: "Walking Lunges", sets: 4, reps: "12 each leg", restTime: "90s" },
      { name: "Box Jumps", sets: 3, reps: "8-10 reps", restTime: "120s" },
      { name: "Single-Leg RDLs", sets: 3, reps: "10 each leg", restTime: "90s" },
    ],
  },
  cardio: {
    beginner: [
      { name: "Jumping Jacks", sets: 3, reps: "30 seconds", restTime: "30s" },
      { name: "High Knees", sets: 3, reps: "30 seconds", restTime: "30s" },
      { name: "Mountain Climbers", sets: 3, reps: "20 seconds", restTime: "40s" },
      { name: "Burpees", sets: 3, reps: "8-10 reps", restTime: "60s" },
    ],
    intermediate: [
      { name: "Sprint Intervals", sets: 5, reps: "30 seconds", restTime: "90s" },
      { name: "Box Jumps", sets: 4, reps: "10-12 reps", restTime: "60s" },
      { name: "Battle Ropes", sets: 4, reps: "30 seconds", restTime: "45s" },
      { name: "Burpees", sets: 4, reps: "12-15 reps", restTime: "60s" },
    ],
    advanced: [
      { name: "Tabata Sprints", sets: 8, reps: "20 seconds", restTime: "10s" },
      { name: "Plyometric Box Jumps", sets: 5, reps: "8-10 reps", restTime: "90s" },
      { name: "Rowing Machine", sets: 5, reps: "500m", restTime: "120s" },
      { name: "Assault Bike", sets: 5, reps: "45 seconds", restTime: "90s" },
    ],
  },
  core: {
    beginner: [
      { name: "Plank", sets: 3, reps: "30-45 seconds", restTime: "45s" },
      { name: "Bicycle Crunches", sets: 3, reps: "15 each side", restTime: "45s" },
      { name: "Dead Bug", sets: 3, reps: "10 each side", restTime: "45s" },
      { name: "Russian Twists", sets: 3, reps: "20 total", restTime: "45s" },
    ],
    intermediate: [
      { name: "Weighted Plank", sets: 3, reps: "45-60 seconds", restTime: "60s" },
      { name: "Hanging Knee Raises", sets: 3, reps: "12-15 reps", restTime: "60s" },
      { name: "Cable Woodchops", sets: 3, reps: "12 each side", restTime: "60s" },
      { name: "Ab Wheel Rollouts", sets: 3, reps: "10-12 reps", restTime: "60s" },
    ],
    advanced: [
      { name: "Dragon Flags", sets: 3, reps: "6-8 reps", restTime: "120s" },
      { name: "Hanging Leg Raises", sets: 4, reps: "12-15 reps", restTime: "90s" },
      { name: "Weighted Russian Twists", sets: 4, reps: "30 total", restTime: "60s" },
      { name: "L-Sit Hold", sets: 4, reps: "20-30 seconds", restTime: "90s" },
    ],
  },
}

export function generateWorkoutPlan(preferences: WorkoutPreferences): WorkoutPlan {
  const { goal, experience, timePerDay } = preferences
  
  const daysPerWeek = 5
  const duration = 12 // weeks
  
  const workouts: Workout[] = []
  const schedule = [
    { name: "Upper Body Strength", type: "upperBody" },
    { name: "HIIT Cardio", type: "cardio" },
    { name: "Lower Body Strength", type: "lowerBody" },
    { name: "Active Recovery & Core", type: "core" },
    { name: "Full Body Circuit", type: "upperBody" },
  ]

  schedule.forEach((day, index) => {
    const exercises = generateExercises(day.type, experience)
    const estimatedDuration = calculateDuration(exercises)
    const caloriesBurned = estimateCalories(estimatedDuration, day.type)

    workouts.push({
      id: `workout_${index + 1}`,
      name: day.name,
      date: "",
      duration: estimatedDuration,
      caloriesBurned,
      exercises,
      completed: false,
    })
  })

  return {
    id: `plan_${Date.now()}`,
    name: `${goal} - ${experience} Plan`,
    goal,
    experience,
    daysPerWeek,
    duration,
    workouts,
  }
}

function generateExercises(type: string, experience: string): Exercise[] {
  const expLevel = experience as "beginner" | "intermediate" | "advanced"
  
  let exerciseList: any[] = []
  
  if (type === "upperBody") {
    exerciseList = exerciseDatabase.upperBody[expLevel]
  } else if (type === "lowerBody") {
    exerciseList = exerciseDatabase.lowerBody[expLevel]
  } else if (type === "cardio") {
    exerciseList = exerciseDatabase.cardio[expLevel]
  } else if (type === "core") {
    exerciseList = exerciseDatabase.core[expLevel]
  }

  return exerciseList.map(ex => ({
    ...ex,
    completed: false,
  }))
}

function calculateDuration(exercises: Exercise[]): number {
  // Estimate: 2 minutes per set + rest time
  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets, 0)
  return totalSets * 2 + 5 // Add 5 min warmup
}

function estimateCalories(duration: number, type: string): number {
  const rates: { [key: string]: number } = {
    upperBody: 8,
    lowerBody: 10,
    cardio: 12,
    core: 6,
  }
  
  const rate = rates[type] || 8
  return Math.floor(duration * rate)
}

export function getQuickWorkout(
  type: "upper" | "cardio" | "core",
  duration: number
): Workout {
  let exercises: Exercise[] = []
  
  switch (type) {
    case "upper":
      exercises = [
        { name: "Push-ups", sets: 3, reps: "12-15 reps", restTime: "45s", completed: false },
        { name: "Dumbbell Rows", sets: 3, reps: "10-12 reps", restTime: "60s", completed: false },
        { name: "Shoulder Press", sets: 3, reps: "10-12 reps", restTime: "60s", completed: false },
        { name: "Bicep Curls", sets: 3, reps: "12-15 reps", restTime: "45s", completed: false },
      ]
      break
    case "cardio":
      exercises = [
        { name: "Jumping Jacks", sets: 3, reps: "45 seconds", restTime: "30s", completed: false },
        { name: "Burpees", sets: 3, reps: "10-12 reps", restTime: "60s", completed: false },
        { name: "High Knees", sets: 3, reps: "30 seconds", restTime: "30s", completed: false },
        { name: "Mountain Climbers", sets: 3, reps: "30 seconds", restTime: "45s", completed: false },
      ]
      break
    case "core":
      exercises = [
        { name: "Plank", sets: 3, reps: "45 seconds", restTime: "45s", completed: false },
        { name: "Bicycle Crunches", sets: 3, reps: "20 total", restTime: "45s", completed: false },
        { name: "Russian Twists", sets: 3, reps: "30 total", restTime: "45s", completed: false },
        { name: "Leg Raises", sets: 3, reps: "12-15 reps", restTime: "60s", completed: false },
      ]
      break
  }

  return {
    id: `quick_${type}_${Date.now()}`,
    name: `Quick ${type.charAt(0).toUpperCase() + type.slice(1)} Workout`,
    date: new Date().toISOString(),
    duration,
    caloriesBurned: duration * 8,
    exercises,
    completed: false,
  }
}