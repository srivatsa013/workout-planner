// lib/geminiService.ts
import { GoogleGenerativeAI } from "@google/generative-ai"

// Debug: Check if API key is loaded
const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY
console.log("🔑 API Key exists:", !!apiKey)
console.log("🔑 API Key length:", apiKey?.length)
console.log("🔑 API Key prefix:", apiKey?.substring(0, 10))

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(apiKey || "")

interface WorkoutPreferences {
  goal: string
  experience: string
  equipment: string
  timePerDay: string
  workoutStyle: string
}

interface MealPreferences {
  calorieTarget: number
  proteinTarget: number
  carbTarget?: number
  fatTarget?: number
  dietType?: string
  allergies?: string[]
  mealsPerDay: number
}

export async function generateAIWorkoutPlan(preferences: WorkoutPreferences) {
  console.log("🏋️ Starting workout generation...")
  
  if (!apiKey) {
    throw new Error("GEMINI API KEY NOT FOUND! Check your .env.local file")
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" })

    const prompt = `Create a detailed 5-day workout plan for a person with the following preferences:
    
Goal: ${preferences.goal}
Experience Level: ${preferences.experience}
Available Equipment: ${preferences.equipment}
Time per Workout: ${preferences.timePerDay}
Workout Style: ${preferences.workoutStyle}

Please provide a JSON response in this exact format (no markdown, just pure JSON):
{
  "planName": "string",
  "daysPerWeek": 5,
  "duration": 12,
  "workouts": [
    {
      "name": "string (e.g., Upper Body Strength)",
      "duration": number (in minutes),
      "caloriesBurned": number,
      "exercises": [
        {
          "name": "string",
          "sets": number,
          "reps": "string (e.g., 10-12 reps)",
          "restTime": "string (e.g., 60s)",
          "instructions": "string (brief form tips)"
        }
      ]
    }
  ]
}

Make it specific to their ${preferences.goal} goal and ${preferences.experience} level. Include 5 different workouts for the week. Each workout should have 4-6 exercises.`

    console.log("📤 Sending request to Gemini...")
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    console.log("📥 Received response:", text.substring(0, 200))
    
    // Clean the response - remove markdown code blocks if present
    let cleanedText = text.trim()
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/, '').replace(/\n?```$/, '')
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/, '').replace(/\n?```$/, '')
    }
    
    const parsed = JSON.parse(cleanedText)
    console.log("✅ Successfully parsed workout plan")
    return parsed
  } catch (error: any) {
    console.error("❌ Error generating workout plan:", error)
    console.error("❌ Error message:", error.message)
    console.error("❌ Error details:", error.response?.data || error)
    throw error
  }
}

export async function generateAIMealPlan(preferences: MealPreferences) {
  console.log("🍽️ Starting meal plan generation...")
  
  if (!apiKey) {
    throw new Error("GEMINI API KEY NOT FOUND! Check your .env.local file")
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" })

    const prompt = `Create a detailed daily meal plan with the following nutritional targets:

Calories: ${preferences.calorieTarget}
Protein: ${preferences.proteinTarget}g
Carbs: ${preferences.carbTarget || 'balanced'}g
Fats: ${preferences.fatTarget || 'balanced'}g
Diet Type: ${preferences.dietType || 'balanced'}
Number of Meals: ${preferences.mealsPerDay}
${preferences.allergies?.length ? `Allergies/Restrictions: ${preferences.allergies.join(', ')}` : ''}

Please provide a JSON response in this exact format (no markdown, just pure JSON):
{
  "meals": [
    {
      "meal": "string (Breakfast, Lunch, Snack, Dinner)",
      "time": "string (e.g., 7:00 AM)",
      "calories": number,
      "items": [
        {
          "name": "string (food item)",
          "calories": number,
          "protein": number,
          "carbs": number,
          "fats": number,
          "servingSize": "string (e.g., 1 cup, 100g)"
        }
      ]
    }
  ],
  "dailyTotals": {
    "calories": number,
    "protein": number,
    "carbs": number,
    "fats": number
  }
}

Make sure the meals are realistic, delicious, and hit the macro targets closely. Include specific portion sizes.`

    console.log("📤 Sending request to Gemini...")
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    console.log("📥 Received response:", text.substring(0, 200))
    
    // Clean the response
    let cleanedText = text.trim()
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/, '').replace(/\n?```$/, '')
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/, '').replace(/\n?```$/, '')
    }
    
    const parsed = JSON.parse(cleanedText)
    console.log("✅ Successfully parsed meal plan")
    return parsed
  } catch (error: any) {
    console.error("❌ Error generating meal plan:", error)
    console.error("❌ Error message:", error.message)
    console.error("❌ Error details:", error.response?.data || error)
    throw error
  }
}

export async function generateAIMealAlternatives(
  mealType: string,
  calorieTarget: number,
  proteinTarget: number
) {
  console.log("🔄 Generating meal alternatives...")
  
  if (!apiKey) {
    throw new Error("GEMINI API KEY NOT FOUND! Check your .env.local file")
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" })

    const prompt = `Generate 3 alternative ${mealType} options that fit these nutritional targets:

Target Calories: ${calorieTarget} (±50)
Target Protein: ${proteinTarget}g (±5g)

Please provide a JSON response in this exact format (no markdown, just pure JSON):
{
  "alternatives": [
    {
      "name": "string (meal name)",
      "description": "string (brief description)",
      "calories": number,
      "protein": number,
      "carbs": number,
      "fats": number,
      "items": [
        {
          "name": "string",
          "amount": "string"
        }
      ]
    }
  ]
}

Make them varied and appealing options.`

    console.log("📤 Sending request to Gemini...")
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    console.log("📥 Received response:", text.substring(0, 200))
    
    // Clean the response
    let cleanedText = text.trim()
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/, '').replace(/\n?```$/, '')
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/, '').replace(/\n?```$/, '')
    }
    
    const parsed = JSON.parse(cleanedText)
    console.log("✅ Successfully parsed alternatives")
    return parsed
  } catch (error: any) {
    console.error("❌ Error generating alternatives:", error)
    console.error("❌ Error message:", error.message)
    throw error
  }
}

export async function regenerateSingleMeal(
  mealType: string,
  calorieTarget: number,
  proteinTarget: number,
  dietPreferences?: string
) {
  console.log("🔄 Regenerating single meal:", mealType)
  
  if (!apiKey) {
    throw new Error("GEMINI API KEY NOT FOUND! Check your .env.local file")
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" })

    const prompt = `Generate a single ${mealType} meal with these requirements:

Target Calories: ${calorieTarget} (±30)
Target Protein: ${proteinTarget}g
${dietPreferences ? `Diet Preference: ${dietPreferences}` : ''}

Please provide a JSON response in this exact format (no markdown, just pure JSON):
{
  "meal": "${mealType}",
  "time": "string (appropriate time for ${mealType})",
  "calories": number,
  "items": [
    {
      "name": "string",
      "calories": number,
      "protein": number,
      "carbs": number,
      "fats": number,
      "servingSize": "string"
    }
  ]
}

Make it realistic, balanced, and delicious. Ensure the total calories and protein from all items match the targets closely.`

    console.log("📤 Sending request to Gemini...")
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    console.log("📥 Received response:", text.substring(0, 200))
    
    // Clean the response
    let cleanedText = text.trim()
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/, '').replace(/\n?```$/, '')
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/, '').replace(/\n?```$/, '')
    }
    
    const parsed = JSON.parse(cleanedText)
    console.log("✅ Successfully parsed meal:", parsed)
    return parsed
  } catch (error: any) {
    console.error("❌ Error regenerating meal:", error)
    console.error("❌ Error message:", error.message)
    throw error
  }
}