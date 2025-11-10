// backend/src/routes/progress.ts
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

// Get all progress entries
router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body

    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })

    if (error) throw error

    res.json({ progress: data || [] })
  } catch (error: any) {
    console.error('Get progress error:', error)
    res.status(500).json({ error: 'Failed to fetch progress' })
  }
})

// Add progress entry
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId, weight, date, notes } = req.body

    const { data, error } = await supabase
      .from('user_progress')
      .insert([
        {
          user_id: userId,
          weight,
          date: date || new Date().toISOString().split('T')[0],
          notes,
        },
      ])
      .select()
      .single()

    if (error) throw error

    res.status(201).json({ progress: data })
  } catch (error: any) {
    console.error('Add progress error:', error)
    res.status(500).json({ error: 'Failed to add progress entry' })
  }
})

// Get progress by date range
router.get('/range', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.body
    const { startDate, endDate } = req.query

    let query = supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true })

    if (startDate) {
      query = query.gte('date', startDate as string)
    }
    if (endDate) {
      query = query.lte('date', endDate as string)
    }

    const { data, error } = await query

    if (error) throw error

    res.json({ progress: data || [] })
  } catch (error: any) {
    console.error('Get progress range error:', error)
    res.status(500).json({ error: 'Failed to fetch progress range' })
  }
})

export default router