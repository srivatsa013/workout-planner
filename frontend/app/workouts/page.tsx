// app/workouts/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Navigation } from "@/components/navigation"
import { Dumbbell, Clock, Target, Zap, RefreshCw, Play, CheckCircle, ArrowLeft, Loader2 } from "lucide-react"
import { generateAIWorkoutPlan } from "@/lib/geminiService"
import { useWorkout } from "@/contexts/WorkoutContext"
import { useAuth } from "@/contexts/AuthContext"

export default function WorkoutsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { workoutPlan, saveWorkoutPlan, startWorkout } = useWorkout()
  const [showForm, setShowForm] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [formData, setFormData] = useState({
    goal: "",
    equipment: "",
    timePerDay: "",
    workoutStyle: "",
    experience: "",
  })

  // Check if we have a saved plan on mount
  useEffect(() => {
    if (workoutPlan) {
      setShowForm(false)
    }
  }, [workoutPlan])

  const handleGeneratePlan = async () => {
    if (!formData.goal || !formData.experience || !formData.equipment || !formData.timePerDay || !formData.workoutStyle) {
      alert("Please fill in all fields to generate your workout plan")
      return
    }

    setIsGenerating(true)
    try {
      const aiPlan = await generateAIWorkoutPlan(formData)
      
      // Transform AI response to our format
      const newWorkoutPlan = {
        id: `plan_${Date.now()}`,
        name: aiPlan.planName,
        goal: formData.goal,
        experience: formData.experience,
        daysPerWeek: aiPlan.daysPerWeek,
        duration: aiPlan.duration,
        workouts: aiPlan.workouts.map((workout: any, index: number) => ({
          id: `workout_${index + 1}`,
          name: workout.name,
          date: "",
          duration: workout.duration,
          caloriesBurned: workout.caloriesBurned,
          exercises: workout.exercises.map((ex: any) => ({
            name: ex.name,
            sets: ex.sets,
            reps: ex.reps,
            restTime: ex.restTime,
            completed: false,
            instructions: ex.instructions,
          })),
          completed: false,
        })),
      }

      saveWorkoutPlan(newWorkoutPlan)
      setShowForm(false)
    } catch (error) {
      console.error("Error generating plan:", error)
      alert("Failed to generate workout plan. Please check your API key and try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRegeneratePlan = () => {
    setShowForm(true)
  }

  const handleStartWorkout = (workout: any) => {
    startWorkout(workout)
    router.push("/workout-tracking")
  }

  const handleDeletePlan = () => {
    if (confirm("Are you sure you want to delete this workout plan?")) {
      if (user) {
        localStorage.removeItem(`workout_plan_${user.id}`)
        window.location.reload()
      }
    }
  }

  if (showForm) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <header className="bg-card border-b px-6 py-4">
          <div className="max-w-4xl mx-auto flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Create Your AI Workout Plan</h1>
              <p className="text-muted-foreground">Tell us about your goals and preferences</p>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto p-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Workout Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="goal">Fitness Goal</Label>
                  <Select value={formData.goal} onValueChange={(value) => setFormData({ ...formData, goal: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your primary goal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weight-loss">Weight Loss</SelectItem>
                      <SelectItem value="muscle-gain">Muscle Gain</SelectItem>
                      <SelectItem value="strength">Build Strength</SelectItem>
                      <SelectItem value="endurance">Improve Endurance</SelectItem>
                      <SelectItem value="general-fitness">General Fitness</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experience">Experience Level</Label>
                  <Select
                    value={formData.experience}
                    onValueChange={(value) => setFormData({ ...formData, experience: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your experience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="equipment">Available Equipment</Label>
                  <Select
                    value={formData.equipment}
                    onValueChange={(value) => setFormData({ ...formData, equipment: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="What equipment do you have?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-gym">Full Gym Access</SelectItem>
                      <SelectItem value="home-basic">Basic Home Equipment</SelectItem>
                      <SelectItem value="bodyweight">Bodyweight Only</SelectItem>
                      <SelectItem value="dumbbells">Dumbbells Only</SelectItem>
                      <SelectItem value="resistance-bands">Resistance Bands</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time">Time Per Workout</Label>
                  <Select
                    value={formData.timePerDay}
                    onValueChange={(value) => setFormData({ ...formData, timePerDay: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="How long can you workout?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15-30">15-30 minutes</SelectItem>
                      <SelectItem value="30-45">30-45 minutes</SelectItem>
                      <SelectItem value="45-60">45-60 minutes</SelectItem>
                      <SelectItem value="60+">60+ minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="style">Preferred Workout Style</Label>
                <Select
                  value={formData.workoutStyle}
                  onValueChange={(value) => setFormData({ ...formData, workoutStyle: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose your preferred style" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="strength-training">Strength Training</SelectItem>
                    <SelectItem value="hiit">High-Intensity Interval Training (HIIT)</SelectItem>
                    <SelectItem value="cardio">Cardio Focused</SelectItem>
                    <SelectItem value="yoga-pilates">Yoga & Pilates</SelectItem>
                    <SelectItem value="mixed">Mixed Training</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleGeneratePlan} 
                className="w-full" 
                size="lg"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating with AI...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Generate My AI Workout Plan
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Navigation />
      </div>
    )
  }

  if (workoutPlan) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <header className="bg-card border-b px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{workoutPlan.name}</h1>
              <p className="text-muted-foreground">AI-Generated • {workoutPlan.experience} level</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleRegeneratePlan} disabled={isGenerating}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Regenerate
              </Button>
              <Button variant="destructive" onClick={handleDeletePlan}>
                Delete Plan
              </Button>
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto p-6 space-y-6">
          {/* Plan Overview */}
          <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{workoutPlan.daysPerWeek}</div>
                  <div className="text-sm text-muted-foreground">Days per week</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {workoutPlan.workouts[0]?.duration || 45}
                  </div>
                  <div className="text-sm text-muted-foreground">Minutes per session</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{workoutPlan.duration}</div>
                  <div className="text-sm text-muted-foreground">Week program</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {workoutPlan.workouts[0]?.caloriesBurned || 400}+
                  </div>
                  <div className="text-sm text-muted-foreground">Calories per workout</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Schedule */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">This Week's Schedule</h2>
            {workoutPlan.workouts.map((workout: any, index: number) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{workout.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {workout.duration} min
                        </span>
                        <span>{workout.exercises.length} exercises</span>
                        <span>{workout.caloriesBurned} cal</span>
                      </div>
                    </div>
                    <Button onClick={() => handleStartWorkout(workout)}>
                      <Play className="h-4 w-4 mr-1" />
                      Start
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {workout.exercises.map((exercise: any, exIndex: number) => (
                      <div key={exIndex} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                        <span className="font-medium">{exercise.name}</span>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{exercise.sets} sets</span>
                          <span>{exercise.reps}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Navigation />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="bg-card border-b px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Workout Planner</h1>
            <p className="text-muted-foreground">Create personalized workout plans with AI</p>
          </div>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
          <CardContent className="p-8 text-center">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                <Dumbbell className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Ready for a New Challenge?</h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Let our AI create a personalized workout plan tailored to your goals, equipment, and schedule.
                </p>
              </div>
              <Button size="lg" onClick={() => setShowForm(true)}>
                <Zap className="h-4 w-4 mr-2" />
                Create AI Workout Plan
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Navigation />
    </div>
  )
}