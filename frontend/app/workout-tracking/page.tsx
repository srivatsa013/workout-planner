// app/workout-tracking/page.tsx
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useWorkout } from "@/contexts/WorkoutContext"
import { CheckCircle, Circle, X, Trophy, Timer } from "lucide-react"

export default function WorkoutTrackingPage() {
  const router = useRouter()
  const { currentWorkout, completeExercise, completeWorkout } = useWorkout()
  const [weights, setWeights] = useState<{ [key: number]: number }>({})
  const [elapsedTime, setElapsedTime] = useState(0)

  if (!currentWorkout) {
    router.push("/workouts")
    return null
  }

  const completedCount = currentWorkout.exercises.filter(ex => ex.completed).length
  const totalCount = currentWorkout.exercises.length
  const progress = (completedCount / totalCount) * 100

  const handleCompleteExercise = (index: number) => {
    completeExercise(index, weights[index])
  }

  const handleFinishWorkout = () => {
    if (completedCount === totalCount) {
      completeWorkout()
      router.push("/workout-summary")
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{currentWorkout.name}</h1>
            <p className="text-muted-foreground">
              {completedCount} of {totalCount} exercises completed
            </p>
          </div>
          <Button variant="ghost" onClick={() => router.push("/workouts")}>
            <X className="h-4 w-4 mr-2" />
            Exit
          </Button>
        </div>

        {/* Progress */}
        <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Workout Progress</span>
                <span className="text-sm text-muted-foreground">
                  {Math.round(progress)}%
                </span>
              </div>
              <Progress value={progress} className="h-3" />
              <div className="flex justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Timer className="h-4 w-4" />
                  <span>{currentWorkout.duration} min</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4" />
                  <span>{currentWorkout.caloriesBurned} cal</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Exercises */}
        <div className="space-y-4">
          {currentWorkout.exercises.map((exercise, index) => (
            <Card
              key={index}
              className={
                exercise.completed
                  ? "bg-primary/5 border-primary/20"
                  : "hover:shadow-md transition-shadow"
              }
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {exercise.completed ? (
                      <CheckCircle className="h-6 w-6 text-primary" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg">{exercise.name}</h3>
                      <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                        <span>{exercise.sets} sets</span>
                        <span>{exercise.reps}</span>
                        <span>Rest: {exercise.restTime}</span>
                      </div>
                    </div>

                    {!exercise.completed && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <input
                            type="number"
                            placeholder="Weight (lbs)"
                            value={weights[index] || ""}
                            onChange={(e) =>
                              setWeights({
                                ...weights,
                                [index]: parseFloat(e.target.value) || 0,
                              })
                            }
                            className="w-32 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                          />
                          <Button
                            onClick={() => handleCompleteExercise(index)}
                            size="sm"
                          >
                            Complete Set
                          </Button>
                        </div>
                      </div>
                    )}

                    {exercise.completed && exercise.weight && (
                      <div className="text-sm text-primary font-medium">
                        Completed with {exercise.weight} lbs
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Finish Button */}
        {completedCount === totalCount && (
          <Card className="bg-gradient-to-r from-primary to-accent text-white">
            <CardContent className="p-6 text-center">
              <Trophy className="h-12 w-12 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Workout Complete!</h2>
              <p className="mb-4">Great job! You've completed all exercises.</p>
              <Button
                onClick={handleFinishWorkout}
                size="lg"
                variant="secondary"
                className="bg-white text-primary hover:bg-white/90"
              >
                Finish Workout
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}