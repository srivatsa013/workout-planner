// frontend/app/nutrition/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Navigation } from "@/components/navigation"
import { Target, Clock, Utensils, Plus, RefreshCw, ArrowLeft, Zap, Loader2 } from "lucide-react"
import { generateAIMealPlan, generateAIMealAlternatives, regenerateSingleMeal } from "@/lib/geminiService"
import { useNutrition } from "@/contexts/NutritionContext"

interface MealItem {
  name: string
  calories: number
  protein: number
  carbs: number
  fats: number
  servingSize?: string
}

interface Meal {
  meal: string
  time: string
  calories: number
  items: MealItem[]
}

export default function NutritionPage() {
  const router = useRouter()
  const { mealPlan, saveMealPlan, calculateMacros, isLoading: contextLoading } = useNutrition()
  const [selectedDay, setSelectedDay] = useState("today")
  const [localMealPlan, setLocalMealPlan] = useState<Meal[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState<number | null>(null)
  const [alternatives, setAlternatives] = useState<any[]>([])
  const [isLoadingAlternatives, setIsLoadingAlternatives] = useState(false)

  const macroTargets = {
    calories: 2000,
    protein: 150,
    carbs: 220,
    fats: 70,
  }

  // Load meal plan from context
  useEffect(() => {
    if (mealPlan && mealPlan.length > 0) {
      setLocalMealPlan(mealPlan)
    }
  }, [mealPlan])

  const handleGenerateNewPlan = async () => {
    setIsGenerating(true)
    try {
      const response = await generateAIMealPlan({
        calorieTarget: macroTargets.calories,
        proteinTarget: macroTargets.protein,
        carbTarget: macroTargets.carbs,
        fatTarget: macroTargets.fats,
        mealsPerDay: 4,
        dietType: "balanced",
      })

      setLocalMealPlan(response.meals)
      await saveMealPlan(response.meals)
    } catch (error) {
      console.error("Error generating meal plan:", error)
      alert("Failed to generate meal plan. Please check your API key and try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleAddFood = (mealIndex: number) => {
    alert(`Add food to ${localMealPlan[mealIndex].meal}... (Feature coming soon!)`)
  }

  const handleRegenerateMeal = async (mealIndex: number) => {
    setIsRegenerating(mealIndex)
    try {
      const currentMeal = localMealPlan[mealIndex]
      const response = await regenerateSingleMeal(
        currentMeal.meal,
        currentMeal.calories,
        currentMeal.items.reduce((sum, item) => sum + item.protein, 0)
      )

      const updatedMealPlan = [...localMealPlan]
      updatedMealPlan[mealIndex] = {
        meal: response.meal,
        time: response.time,
        calories: response.calories,
        items: response.items,
      }
      setLocalMealPlan(updatedMealPlan)
      await saveMealPlan(updatedMealPlan)
    } catch (error) {
      console.error("Error regenerating meal:", error)
      alert("Failed to regenerate meal. Please try again.")
    } finally {
      setIsRegenerating(null)
    }
  }

  const handleDayChange = (day: string) => {
    setSelectedDay(day)
    alert(`Switching to ${day}'s meal plan... (Feature coming soon!)`)
  }

  const handleGetMoreSuggestions = async () => {
    setIsLoadingAlternatives(true)
    try {
      const response = await generateAIMealAlternatives("meal", 500, 30)
      setAlternatives(response.alternatives)
    } catch (error) {
      console.error("Error loading alternatives:", error)
      alert("Failed to load alternatives. Please try again.")
    } finally {
      setIsLoadingAlternatives(false)
    }
  }

  // Calculate current macros
  const currentMacros = calculateMacros()
  const macroData = {
    calories: {
      current: currentMacros.calories,
      target: macroTargets.calories,
      percentage: Math.round((currentMacros.calories / macroTargets.calories) * 100),
    },
    protein: {
      current: currentMacros.protein,
      target: macroTargets.protein,
      percentage: Math.round((currentMacros.protein / macroTargets.protein) * 100),
    },
    carbs: {
      current: currentMacros.carbs,
      target: macroTargets.carbs,
      percentage: Math.round((currentMacros.carbs / macroTargets.carbs) * 100),
    },
    fats: {
      current: currentMacros.fats,
      target: macroTargets.fats,
      percentage: Math.round((currentMacros.fats / macroTargets.fats) * 100),
    },
  }

  if (contextLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="bg-card border-b px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Nutrition Planner</h1>
            <p className="text-muted-foreground">AI-powered meal suggestions for your fitness goals</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleGenerateNewPlan} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Generate New Plan
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => router.push("/dashboard")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Daily Macros Overview */}
        <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Today's Nutrition Goals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Calories</span>
                  <span className="text-sm text-muted-foreground">
                    {macroData.calories.current}/{macroData.calories.target}
                  </span>
                </div>
                <Progress value={macroData.calories.percentage} className="h-3" />
                <div className="text-xs text-muted-foreground">{macroData.calories.percentage}% of goal</div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Protein</span>
                  <span className="text-sm text-muted-foreground">
                    {macroData.protein.current}g/{macroData.protein.target}g
                  </span>
                </div>
                <Progress value={macroData.protein.percentage} className="h-3" />
                <div className="text-xs text-muted-foreground">{macroData.protein.percentage}% of goal</div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Carbs</span>
                  <span className="text-sm text-muted-foreground">
                    {macroData.carbs.current}g/{macroData.carbs.target}g
                  </span>
                </div>
                <Progress value={macroData.carbs.percentage} className="h-3" />
                <div className="text-xs text-muted-foreground">{macroData.carbs.percentage}% of goal</div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Fats</span>
                  <span className="text-sm text-muted-foreground">
                    {macroData.fats.current}g/{macroData.fats.target}g
                  </span>
                </div>
                <Progress value={macroData.fats.percentage} className="h-3" />
                <div className="text-xs text-muted-foreground">{macroData.fats.percentage}% of goal</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Show message if no meal plan */}
        {localMealPlan.length === 0 && !isGenerating && (
          <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
            <CardContent className="p-8 text-center">
              <div className="space-y-4">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                  <Utensils className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">No Meal Plan Yet</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Generate your first AI-powered meal plan tailored to your nutrition goals
                  </p>
                </div>
                <Button size="lg" onClick={handleGenerateNewPlan}>
                  <Zap className="h-4 w-4 mr-2" />
                  Generate Meal Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Meal Plan */}
        {localMealPlan.length > 0 && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Today's Meal Plan</h2>
                <div className="flex gap-2">
                  <Button 
                    variant={selectedDay === "yesterday" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => handleDayChange("yesterday")}
                  >
                    Yesterday
                  </Button>
                  <Button 
                    variant={selectedDay === "today" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => handleDayChange("today")}
                  >
                    Today
                  </Button>
                  <Button 
                    variant={selectedDay === "tomorrow" ? "default" : "outline"} 
                    size="sm"
                    onClick={() => handleDayChange("tomorrow")}
                  >
                    Tomorrow
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {localMealPlan.map((meal, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Utensils className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{meal.meal}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {meal.time}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-primary">{meal.calories}</div>
                          <div className="text-xs text-muted-foreground">calories</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {meal.items.map((item, itemIndex) => (
                          <div key={itemIndex} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
                            <div>
                              <span className="font-medium">{item.name}</span>
                              {item.servingSize && (
                                <span className="text-xs text-muted-foreground ml-2">({item.servingSize})</span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{item.calories} cal</span>
                              <span>{item.protein}g protein</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2 mt-4">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleAddFood(index)}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add Food
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => handleRegenerateMeal(index)}
                          disabled={isRegenerating === index}
                        >
                          {isRegenerating === index ? (
                            <>
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="h-3 w-3 mr-1" />
                              Regenerate
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total Calories</span>
                    <span className="font-semibold">{macroData.calories.current}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Meals Planned</span>
                    <span className="font-semibold">{localMealPlan.length}/{localMealPlan.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Protein Goal</span>
                    <span className="font-semibold text-primary">{macroData.protein.percentage}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Water Intake</span>
                    <span className="font-semibold">6/8 glasses</span>
                  </div>
                </CardContent>
              </Card>

              {/* Meal Suggestions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Suggested Alternatives</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {isLoadingAlternatives ? (
                    <div className="text-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      <p className="text-sm text-muted-foreground mt-2">Loading suggestions...</p>
                    </div>
                  ) : alternatives.length > 0 ? (
                    alternatives.map((alt, index) => (
                      <div 
                        key={index}
                        className="p-3 bg-accent/5 border border-accent/20 rounded-lg cursor-pointer hover:bg-accent/10 transition-colors"
                      >
                        <div className="font-medium text-sm">{alt.name}</div>
                        <div className="text-xs text-muted-foreground">{alt.description}</div>
                        <div className="text-xs text-accent font-medium mt-1">
                          {alt.calories} cal • {alt.protein}g protein
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-sm text-muted-foreground">
                      Click below to load AI suggestions
                    </div>
                  )}

                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full" 
                    onClick={handleGetMoreSuggestions}
                    disabled={isLoadingAlternatives}
                  >
                    <Zap className="h-3 w-3 mr-1" />
                    Get More Suggestions
                  </Button>
                </CardContent>
              </Card>

              {/* Nutrition Tips */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Today's Tip</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                      <Target className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Pre-Workout Fuel</h3>
                      <p className="text-sm text-muted-foreground">
                        Eat a small snack with carbs and protein 30-60 minutes before your workout for optimal energy.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      <Navigation />
    </div>
  )
}