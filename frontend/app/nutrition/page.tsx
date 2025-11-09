// app/nutrition/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Navigation } from "@/components/navigation"
import { Target, Clock, Utensils, Plus, RefreshCw, ArrowLeft, Zap, Loader2 } from "lucide-react"
import { generateAIMealPlan, generateAIMealAlternatives, regenerateSingleMeal } from "@/lib/geminiService"
import { useAuth } from "@/contexts/AuthContext"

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
  const { user } = useAuth()
  const [selectedDay, setSelectedDay] = useState("today")
  const [mealPlan, setMealPlan] = useState<Meal[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState<number | null>(null)
  const [alternatives, setAlternatives] = useState<any[]>([])
  const [isLoadingAlternatives, setIsLoadingAlternatives] = useState(false)
  const [showAlternatives, setShowAlternatives] = useState(false)

  const macroData = {
    calories: { current: 1650, target: 2000, percentage: 83 },
    protein: { current: 120, target: 150, percentage: 80 },
    carbs: { current: 180, target: 220, percentage: 82 },
    fats: { current: 55, target: 70, percentage: 79 },
  }

  // Load saved meal plan from localStorage
  useEffect(() => {
    if (user) {
      const savedPlan = localStorage.getItem(`meal_plan_${user.id}`)
      if (savedPlan) {
        setMealPlan(JSON.parse(savedPlan))
      }
    }
  }, [user])

  // Save meal plan to localStorage whenever it changes
  useEffect(() => {
    if (user && mealPlan.length > 0) {
      localStorage.setItem(`meal_plan_${user.id}`, JSON.stringify(mealPlan))
    }
  }, [mealPlan, user])

  const handleGenerateNewPlan = async () => {
    setIsGenerating(true)
    try {
      const response = await generateAIMealPlan({
        calorieTarget: macroData.calories.target,
        proteinTarget: macroData.protein.target,
        carbTarget: macroData.carbs.target,
        fatTarget: macroData.fats.target,
        mealsPerDay: 4,
        dietType: "balanced",
      })

      setMealPlan(response.meals)
    } catch (error) {
      console.error("Error generating meal plan:", error)
      alert("Failed to generate meal plan. Please check your API key and try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleAddFood = (mealIndex: number) => {
    alert(`Add food to ${mealPlan[mealIndex].meal}... (Feature coming soon!)`)
  }

  const handleRegenerateMeal = async (mealIndex: number) => {
    setIsRegenerating(mealIndex)
    try {
      const currentMeal = mealPlan[mealIndex]
      const response = await regenerateSingleMeal(
        currentMeal.meal,
        currentMeal.calories,
        currentMeal.items.reduce((sum, item) => sum + item.protein, 0)
      )

      const updatedMealPlan = [...mealPlan]
      updatedMealPlan[mealIndex] = {
        meal: response.meal,
        time: response.time,
        calories: response.calories,
        items: response.items,
      }
      setMealPlan(updatedMealPlan)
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
    setShowAlternatives(true)
    try {
      const response = await generateAIMealAlternatives(
        "meal",
        500,
        30
      )
      setAlternatives(response.alternatives)
    } catch (error) {
      console.error("Error loading alternatives:", error)
      alert("Failed to load alternatives. Please try again.")
    } finally {
      setIsLoadingAlternatives(false)
    }
  }

  // Calculate current totals from meal plan
  const calculateTotals = () => {
    if (mealPlan.length === 0) return macroData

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
      calories: {
        current: Math.round(totals.calories),
        target: macroData.calories.target,
        percentage: Math.round((totals.calories / macroData.calories.target) * 100),
      },
      protein: {
        current: Math.round(totals.protein),
        target: macroData.protein.target,
        percentage: Math.round((totals.protein / macroData.protein.target) * 100),
      },
      carbs: {
        current: Math.round(totals.carbs),
        target: macroData.carbs.target,
        percentage: Math.round((totals.carbs / macroData.carbs.target) * 100),
      },
      fats: {
        current: Math.round(totals.fats),
        target: macroData.fats.target,
        percentage: Math.round((totals.fats / macroData.fats.target) * 100),
      },
    }
  }

  const currentMacros = calculateTotals()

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
                    {currentMacros.calories.current}/{currentMacros.calories.target}
                  </span>
                </div>
                <Progress value={currentMacros.calories.percentage} className="h-3" />
                <div className="text-xs text-muted-foreground">{currentMacros.calories.percentage}% of goal</div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Protein</span>
                  <span className="text-sm text-muted-foreground">
                    {currentMacros.protein.current}g/{currentMacros.protein.target}g
                  </span>
                </div>
                <Progress value={currentMacros.protein.percentage} className="h-3" />
                <div className="text-xs text-muted-foreground">{currentMacros.protein.percentage}% of goal</div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Carbs</span>
                  <span className="text-sm text-muted-foreground">
                    {currentMacros.carbs.current}g/{currentMacros.carbs.target}g
                  </span>
                </div>
                <Progress value={currentMacros.carbs.percentage} className="h-3" />
                <div className="text-xs text-muted-foreground">{currentMacros.carbs.percentage}% of goal</div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Fats</span>
                  <span className="text-sm text-muted-foreground">
                    {currentMacros.fats.current}g/{currentMacros.fats.target}g
                  </span>
                </div>
                <Progress value={currentMacros.fats.percentage} className="h-3" />
                <div className="text-xs text-muted-foreground">{currentMacros.fats.percentage}% of goal</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Show message if no meal plan */}
        {mealPlan.length === 0 && !isGenerating && (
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
        {mealPlan.length > 0 && (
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
                {mealPlan.map((meal, index) => (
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
                    <span className="font-semibold">{currentMacros.calories.current}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Meals Planned</span>
                    <span className="font-semibold">{mealPlan.length}/{mealPlan.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Protein Goal</span>
                    <span className="font-semibold text-primary">{currentMacros.protein.percentage}%</span>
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