// lib/mealGenerator.ts

export interface MealItem {
  name: string
  calories: number
  protein: number
  carbs: number
  fats: number
}

export interface Meal {
  meal: string
  time: string
  calories: number
  items: MealItem[]
}

interface UserPreferences {
  calorieTarget: number
  proteinTarget: number
  dietType?: "balanced" | "high-protein" | "low-carb" | "vegetarian" | "vegan"
  mealsPerDay: number
}

// Database of food items
const foodDatabase = {
  proteins: [
    { name: "Grilled Chicken Breast", calories: 165, protein: 31, carbs: 0, fats: 3.6 },
    { name: "Salmon Fillet", calories: 280, protein: 40, carbs: 0, fats: 13 },
    { name: "Greek Yogurt", calories: 100, protein: 17, carbs: 6, fats: 0.4 },
    { name: "Scrambled Eggs (2)", calories: 140, protein: 12, carbs: 2, fats: 10 },
    { name: "Tuna", calories: 130, protein: 28, carbs: 0, fats: 1 },
    { name: "Turkey Breast", calories: 120, protein: 26, carbs: 0, fats: 1.5 },
    { name: "Tofu", calories: 80, protein: 8, carbs: 2, fats: 5 },
    { name: "Lentils (1 cup)", calories: 230, protein: 18, carbs: 40, fats: 1 },
  ],
  carbs: [
    { name: "Brown Rice (1 cup)", calories: 215, protein: 5, carbs: 45, fats: 2 },
    { name: "Sweet Potato", calories: 150, protein: 3, carbs: 35, fats: 0.2 },
    { name: "Quinoa (1 cup)", calories: 220, protein: 8, carbs: 40, fats: 3.5 },
    { name: "Oatmeal (1 cup)", calories: 150, protein: 5, carbs: 27, fats: 3 },
    { name: "Whole Wheat Bread (2 slices)", calories: 160, protein: 8, carbs: 28, fats: 2 },
    { name: "Banana", calories: 105, protein: 1, carbs: 27, fats: 0.4 },
    { name: "Apple", calories: 95, protein: 0.5, carbs: 25, fats: 0.3 },
  ],
  vegetables: [
    { name: "Steamed Broccoli", calories: 55, protein: 4, carbs: 11, fats: 0.6 },
    { name: "Spinach Salad", calories: 25, protein: 3, carbs: 4, fats: 0.4 },
    { name: "Mixed Vegetables", calories: 80, protein: 3, carbs: 16, fats: 0.5 },
    { name: "Avocado (half)", calories: 120, protein: 1.5, carbs: 6, fats: 11 },
    { name: "Cherry Tomatoes", calories: 30, protein: 1, carbs: 6, fats: 0.3 },
  ],
  snacks: [
    { name: "Protein Shake", calories: 180, protein: 25, carbs: 10, fats: 3 },
    { name: "Almonds (handful)", calories: 160, protein: 6, carbs: 6, fats: 14 },
    { name: "Protein Bar", calories: 200, protein: 20, carbs: 22, fats: 7 },
    { name: "Cottage Cheese", calories: 120, protein: 14, carbs: 6, fats: 5 },
    { name: "Berries with Greek Yogurt", calories: 150, protein: 12, carbs: 20, fats: 2 },
  ],
}

export function generateMealPlan(preferences: UserPreferences): Meal[] {
  const { calorieTarget, proteinTarget, mealsPerDay } = preferences
  const caloriesPerMeal = Math.floor(calorieTarget / mealsPerDay)
  
  const mealTimes = [
    { meal: "Breakfast", time: "7:00 AM" },
    { meal: "Morning Snack", time: "10:00 AM" },
    { meal: "Lunch", time: "12:30 PM" },
    { meal: "Afternoon Snack", time: "3:30 PM" },
    { meal: "Dinner", time: "7:00 PM" },
    { meal: "Evening Snack", time: "9:00 PM" },
  ]

  const meals: Meal[] = []
  let remainingCalories = calorieTarget
  let remainingProtein = proteinTarget

  for (let i = 0; i < mealsPerDay; i++) {
    const isMainMeal = i === 0 || i === 2 || i === 4 // Breakfast, Lunch, Dinner
    const mealInfo = mealTimes[i * (6 / mealsPerDay)]
    
    const targetCalories = isMainMeal 
      ? Math.floor(caloriesPerMeal * 1.2) 
      : Math.floor(caloriesPerMeal * 0.6)
    
    const targetProtein = isMainMeal
      ? Math.floor((proteinTarget / mealsPerDay) * 1.3)
      : Math.floor((proteinTarget / mealsPerDay) * 0.7)

    const mealItems = generateMealItems(targetCalories, targetProtein, isMainMeal)
    const totalCalories = mealItems.reduce((sum, item) => sum + item.calories, 0)

    meals.push({
      meal: mealInfo.meal,
      time: mealInfo.time,
      calories: totalCalories,
      items: mealItems,
    })

    remainingCalories -= totalCalories
    remainingProtein -= mealItems.reduce((sum, item) => sum + item.protein, 0)
  }

  return meals
}

function generateMealItems(
  targetCalories: number,
  targetProtein: number,
  isMainMeal: boolean
): MealItem[] {
  const items: MealItem[] = []
  let currentCalories = 0
  let currentProtein = 0

  if (isMainMeal) {
    // Add protein
    const protein = getRandomItem(foodDatabase.proteins)
    items.push(protein)
    currentCalories += protein.calories
    currentProtein += protein.protein

    // Add carb
    const carb = getRandomItem(foodDatabase.carbs)
    items.push(carb)
    currentCalories += carb.calories
    currentProtein += carb.protein

    // Add vegetable
    const veggie = getRandomItem(foodDatabase.vegetables)
    items.push(veggie)
    currentCalories += veggie.calories
    currentProtein += veggie.protein
  } else {
    // Snack
    const snack = getRandomItem(foodDatabase.snacks)
    items.push(snack)
    currentCalories += snack.calories
    currentProtein += snack.protein

    // Maybe add fruit if calories allow
    if (currentCalories < targetCalories - 100) {
      const fruit = getRandomItem(foodDatabase.carbs.slice(-2))
      items.push(fruit)
    }
  }

  return items
}

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

export function generateAlternatives(mealType: string): MealItem[] {
  switch (mealType.toLowerCase()) {
    case "breakfast":
      return [
        foodDatabase.proteins[2], // Greek Yogurt
        foodDatabase.carbs[3], // Oatmeal
        foodDatabase.carbs[5], // Banana
      ]
    case "lunch":
      return [
        foodDatabase.proteins[5], // Turkey
        foodDatabase.carbs[4], // Whole Wheat Bread
        foodDatabase.vegetables[0], // Broccoli
      ]
    case "snack":
      return foodDatabase.snacks.slice(0, 3)
    case "dinner":
      return [
        foodDatabase.proteins[1], // Salmon
        foodDatabase.carbs[1], // Sweet Potato
        foodDatabase.vegetables[2], // Mixed Vegetables
      ]
    default:
      return foodDatabase.snacks
  }
}