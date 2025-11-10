// frontend/lib/geminiService.ts
import { GoogleGenerativeAI } from "@google/generative-ai"

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY
console.log("🔑 API Key exists:", !!apiKey)
console.log("🔑 API Key prefix:", apiKey?.substring(0, 10))

if (!apiKey) {
  console.error("❌ NO API KEY FOUND!")
}

// Use v1beta with gemini-pro (most widely available model)
const API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta"
const MODEL_NAME = "gemini-2.0-flash"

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

async function callGeminiAPI(prompt: string) {
  if (!apiKey) {
    throw new Error("GEMINI API KEY NOT FOUND!")
  }

  const url = `${API_BASE_URL}/models/${MODEL_NAME}:generateContent?key=${apiKey}`
  
  console.log("📤 Calling:", url)

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8192,
      }
    })
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error("❌ API Error:", errorText)
    throw new Error(`API request failed: ${response.status} - ${errorText}`)
  }

  const data = await response.json()
  
  if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
    throw new Error("Invalid response structure from API")
  }

  const text = data.candidates[0].content.parts[0].text
  return text
}

export async function generateAIWorkoutPlan(preferences: WorkoutPreferences) {
  console.log("🏋️ Starting workout generation with model:", MODEL_NAME)
  
  if (!apiKey) {
    throw new Error("GEMINI API KEY NOT FOUND! Check your .env.local file")
  }

  try {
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

    const text = await callGeminiAPI(prompt)
    
    console.log("📄 Response received, length:", text.length)
    
    // Clean the response
    let cleanedText = text.trim()
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/, '').replace(/\n?```$/, '')
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/, '').replace(/\n?```$/, '')
    }
    
    console.log("🧹 Parsing JSON...")
    
    const parsed = JSON.parse(cleanedText)
    console.log("✅ Successfully parsed workout plan")
    return parsed
  } catch (error: any) {
    console.error("❌ FULL ERROR:", error)
    console.error("❌ Error message:", error.message)
    
    // Specific error handling
    if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('invalid') || error.message?.includes('403')) {
      throw new Error("Invalid API key. Go to https://aistudio.google.com/app/apikey to get a new one")
    }
    
    if (error.message?.includes('429') || error.message?.includes('quota') || error.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error("Rate limit exceeded. Wait 60 seconds and try again.")
    }
    
    if (error.message?.includes('404') || error.message?.includes('not found')) {
      throw new Error("Model not available. Your API key might not have access to Gemini models yet.")
    }
    
    throw new Error(`Error: ${error.message || 'Failed to generate workout plan'}`)
  }
}

export async function generateAIMealPlan(preferences: MealPreferences) {
  console.log("🍽️ Starting meal plan generation with model:", MODEL_NAME)
  
  if (!apiKey) {
    throw new Error("GEMINI API KEY NOT FOUND!")
  }

  try {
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

    const text = await callGeminiAPI(prompt)
    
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
    console.error("❌ Error:", error.message)
    throw new Error(`Error: ${error.message || 'Failed to generate meal plan'}`)
  }
}

export async function generateAIMealAlternatives(
  mealType: string,
  calorieTarget: number,
  proteinTarget: number
) {
  if (!apiKey) throw new Error("API KEY NOT FOUND!")

  try {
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

    const text = await callGeminiAPI(prompt)
    
    let cleanedText = text.trim()
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/, '').replace(/\n?```$/, '')
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/, '').replace(/\n?```$/, '')
    }
    
    return JSON.parse(cleanedText)
  } catch (error: any) {
    console.error("❌ Error:", error.message)
    throw new Error(`Error: ${error.message || 'Failed to generate alternatives'}`)
  }
}

export async function regenerateSingleMeal(
  mealType: string,
  calorieTarget: number,
  proteinTarget: number,
  dietPreferences?: string
) {
  if (!apiKey) throw new Error("API KEY NOT FOUND!")

  try {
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

Make it realistic, balanced, and delicious.`

    const text = await callGeminiAPI(prompt)
    
    let cleanedText = text.trim()
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/, '').replace(/\n?```$/, '')
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/, '').replace(/\n?```$/, '')
    }
    
    return JSON.parse(cleanedText)
  } catch (error: any) {
    console.error("❌ Error:", error.message)
    throw new Error(`Error: ${error.message || 'Failed to regenerate meal'}`)
  }
}