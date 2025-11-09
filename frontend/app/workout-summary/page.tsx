// app/workout-summary/page.tsx
"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useWorkout } from "@/contexts/WorkoutContext"
import { Trophy, Flame, Clock, Dumbbell, TrendingUp } from "lucide-react"

export default function WorkoutSummaryPage() {
  const router = useRouter()
  const { workoutHistory } = useWorkout()

  const lastWorkout = workoutHistory[workoutHistory.length - 1]

  if (!lastWorkout) {
    router.push("/dashboard")
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl">
        <CardContent className="p-8 space-y-6">
          {/* Success Icon */}
          <div className="text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Workout Complete!</h1>
            <p className="text-muted-foreground">
              Fantastic effort! You've successfully completed {lastWorkout.name}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg text-center">
              <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{lastWorkout.duration}</div>
              <div className="text-sm text-muted-foreground">Minutes</div>
            </div>

            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg text-center">
              <Flame className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{lastWorkout.caloriesBurned}</div>
              <div className="text-sm text-muted-foreground">Calories</div>
            </div>

            <div className="p-4 bg-accent/5 border border-accent/20 rounded-lg text-center">
              <Dumbbell className="h-8 w-8 text-accent mx-auto mb-2" />
              <div className="text-2xl font-bold">{lastWorkout.exercises.length}</div>
              <div className="text-sm text-muted-foreground">Exercises</div>
            </div>
          </div>

          {/* Exercise Summary */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Exercises Completed</h3>
            <div className="space-y-2">
              {lastWorkout.exercises.map((exercise, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                >
                  <div>
                    <div className="font-medium">{exercise.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {exercise.sets} sets • {exercise.reps}
                    </div>
                  </div>
                  {exercise.weight && (
                    <div className="text-sm font-medium text-primary">
                      {exercise.weight} lbs
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Achievement Message */}
          <div className="p-4 bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-lg">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-primary flex-shrink-0" />
              <div>
                <h4 className="font-semibold">Keep Up the Great Work!</h4>
                <p className="text-sm text-muted-foreground">
                  You're {workoutHistory.length} workouts into your fitness journey
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={() => router.push("/dashboard")}
              className="flex-1"
              size="lg"
            >
              Back to Dashboard
            </Button>
            <Button
              onClick={() => router.push("/progress")}
              variant="outline"
              className="flex-1"
              size="lg"
            >
              View Progress
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}