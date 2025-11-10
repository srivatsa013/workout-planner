// backend/src/server.ts
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

// Import routes
import authRoutes from './routes/auth'
import workoutRoutes from './routes/workouts'
import mealRoutes from './routes/meals'
import progressRoutes from './routes/progress'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // Frontend URL
  credentials: true
}))
app.use(express.json())

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Workout Planner API is running' })
})

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/workouts', workoutRoutes)
app.use('/api/meals', mealRoutes)
app.use('/api/progress', progressRoutes)

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/health`)
  console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth/*`)
  console.log(`💪 Workout endpoints: http://localhost:${PORT}/api/workouts/*`)
  console.log(`🍽️  Meal endpoints: http://localhost:${PORT}/api/meals/*`)
  console.log(`📈 Progress endpoints: http://localhost:${PORT}/api/progress/*`)
})