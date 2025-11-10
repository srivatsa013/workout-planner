// backend/src/routes/meals.ts
import { Router, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { supabase } from '../db/supabase'

const router = Router()

// Auth middleware
const authenticate = (req: Request, res: Response, next: any) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) {
      return res.status(401).json({ error: 'No token provided' })
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    req.body.userId = decoded.userId
    next()
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' })
  }
}

// Get today's meal plan
router.get('/today', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body
    const today = new Date().toISOString().split('T')[0]

    const { data, error } = await supabase
      .from('meal_plans')
      .select('*')
      .eq('user_id', userId)
      .eq('date', today)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (error && error.code !== 'PGRST116') throw error

    res.json({ mealPlan: data || null })
  } catch (error: any) {
    console.error('Get meal plan error:', error)
    res.status(500).json({ error: 'Failed to fetch meal plan' })
  }
})

// Save meal plan
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId, meals, date } = req.body

    const mealDate = date || new Date().toISOString().split('T')[0]

    // Check if plan exists for this date
    const { data: existing } = await supabase
      .from('meal_plans')
      .select('id')
      .eq('user_id', userId)
      .eq('date', mealDate)
      .single()

    let result

    if (existing) {
      // Update existing
      const { data, error } = await supabase
        .from('meal_plans')
        .update({ meals, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select()
        .single()

      if (error) throw error
      result = data
    } else {
      // Create new
      const { data, error } = await supabase
        .from('meal_plans')
        .insert([
          {
            user_id: userId,
            meals,
            date: mealDate,
          },
        ])
        .select()
        .single()

      if (error) throw error
      result = data
    }

    res.status(201).json({ mealPlan: result })
  } catch (error: any) {
    console.error('Save meal plan error:', error)
    res.status(500).json({ error: 'Failed to save meal plan' })
  }
})

// Get meal plan by date
router.get('/date/:date', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body
    const { date } = req.params

    const { data, error } = await supabase
      .from('meal_plans')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .single()

    if (error && error.code !== 'PGRST116') throw error

    res.json({ mealPlan: data || null })
  } catch (error: any) {
    console.error('Get meal plan by date error:', error)
    res.status(500).json({ error: 'Failed to fetch meal plan' })
  }
})

// Get meal history (last 30 days)
router.get('/history', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const { data, error } = await supabase
      .from('meal_plans')
      .select('*')
      .eq('user_id', userId)
      .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
      .order('date', { ascending: false })

    if (error) throw error

    res.json({ history: data || [] })
  } catch (error: any) {
    console.error('Get meal history error:', error)
    res.status(500).json({ error: 'Failed to fetch meal history' })
  }
})

export default router