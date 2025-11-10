// backend/src/routes/workouts.ts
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

// Get user's workout plan
router.get('/plan', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body

    const { data, error } = await supabase
      .from('workout_plans')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (error && error.code !== 'PGRST116') throw error

    res.json({ plan: data || null })
  } catch (error: any) {
    console.error('Get workout plan error:', error)
    res.status(500).json({ error: 'Failed to fetch workout plan' })
  }
})

// Save workout plan
router.post('/plan', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId, plan } = req.body

    const { data, error } = await supabase
      .from('workout_plans')
      .insert([
        {
          user_id: userId,
          name: plan.name,
          goal: plan.goal,
          experience: plan.experience,
          days_per_week: plan.daysPerWeek,
          duration: plan.duration,
          workouts: plan.workouts,
        },
      ])
      .select()
      .single()

    if (error) throw error

    res.status(201).json({ plan: data })
  } catch (error: any) {
    console.error('Save workout plan error:', error)
    res.status(500).json({ error: 'Failed to save workout plan' })
  }
})

// Delete workout plan
router.delete('/plan/:planId', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body
    const { planId } = req.params

    const { error } = await supabase
      .from('workout_plans')
      .delete()
      .eq('id', planId)
      .eq('user_id', userId)

    if (error) throw error

    res.json({ success: true })
  } catch (error: any) {
    console.error('Delete workout plan error:', error)
    res.status(500).json({ error: 'Failed to delete workout plan' })
  }
})

// Get workout history
router.get('/history', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body

    const { data, error } = await supabase
      .from('workout_history')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })

    if (error) throw error

    res.json({ history: data || [] })
  } catch (error: any) {
    console.error('Get workout history error:', error)
    res.status(500).json({ error: 'Failed to fetch workout history' })
  }
})

// Save completed workout
router.post('/history', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId, workout } = req.body

    const { data, error } = await supabase
      .from('workout_history')
      .insert([
        {
          user_id: userId,
          workout_id: workout.id,
          name: workout.name,
          date: workout.date,
          duration: workout.duration,
          calories_burned: workout.caloriesBurned,
          exercises: workout.exercises,
          completed: workout.completed,
        },
      ])
      .select()
      .single()

    if (error) throw error

    res.status(201).json({ workout: data })
  } catch (error: any) {
    console.error('Save workout history error:', error)
    res.status(500).json({ error: 'Failed to save workout' })
  }
})

// Get weekly stats
router.get('/stats/weekly', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    const { data, error } = await supabase
      .from('workout_history')
      .select('duration, calories_burned')
      .eq('user_id', userId)
      .eq('completed', true)
      .gte('date', oneWeekAgo.toISOString())

    if (error) throw error

    const stats = {
      workoutsCompleted: data.length,
      totalCalories: data.reduce((sum, w) => sum + (w.calories_burned || 0), 0),
      totalDuration: data.reduce((sum, w) => sum + (w.duration || 0), 0),
    }

    res.json({ stats })
  } catch (error: any) {
    console.error('Get weekly stats error:', error)
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

export default router