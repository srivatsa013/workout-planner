# 🏋️ Workout Planner

A full-stack fitness and nutrition planning application with AI-powered workout and meal generation. Built with Next.js, TypeScript, Supabase, and Google Gemini AI.

---

## ✨ Features

- 🤖 **AI-Powered Plans** - Generate personalized workout routines and meal plans using Google Gemini
- 💪 **Workout Tracking** - Log exercises, sets, reps, and track progress over time
- 🍽️ **Nutrition Planning** - Custom meal plans with macro tracking (calories, protein, carbs, fats)
- 📊 **Progress Dashboard** - Visualize your fitness journey with charts and analytics
- 🔐 **Secure Authentication** - User accounts powered by Supabase Auth
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

---

## 🏗️ Tech Stack

**Frontend:**
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- React Context API for state management
- Supabase Client

**Backend:**
- Node.js + Express
- TypeScript
- Supabase (PostgreSQL database + Auth)
- Google Gemini AI API

---

## 📁 Project Structure

```
workout-planner/
├── frontend/               # Next.js application
│   ├── app/               # App router pages
│   ├── components/        # React components
│   ├── contexts/          # React contexts (Auth, etc.)
│   ├── lib/              # Utilities (Supabase client, Gemini service)
│   └── public/           # Static assets
│
└── backend/              # Express API server
    ├── src/
    │   ├── server.ts     # Main server file
    │   ├── db/           # Database configuration
    │   └── routes/       # API routes
    └── package.json
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm
- Supabase account
- Google AI Studio API key

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/workout-planner.git
cd workout-planner
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
cd frontend
pnpm install

# Install backend dependencies
cd ../backend
pnpm install
```

### 3. Environment Setup

**Frontend** - Create `frontend/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_GEMINI_API_KEY=your-gemini-api-key
```

**Backend** - Create `backend/.env`:

```env
SUPABASE_URL=your-supabase-project-url
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=4000
```

### 4. Get Your API Keys

**Supabase:**
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Get your keys from Settings > API

**Google Gemini:**
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Wait 2-3 minutes for activation

### 5. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
pnpm run dev
# Runs on http://localhost:4000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
pnpm run dev
# Runs on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser! 🎉

---

## 📝 Available Scripts

### Frontend

```bash
pnpm dev        # Start development server
pnpm build      # Build for production
pnpm start      # Start production server
pnpm lint       # Run ESLint
```

### Backend

```bash
pnpm dev        # Start development server with hot reload
pnpm build      # Compile TypeScript
pnpm start      # Start production server
```

---

## 🗄️ Database Setup

The application uses Supabase (PostgreSQL). You'll need to create the following tables:

**Tables needed:**
- `users` - User profiles
- `workouts` - Workout plans
- `meals` - Meal plans
- `progress` - User progress tracking

*(Add your schema SQL here or link to a migration file)*

---

## 🔑 API Endpoints

**Backend API** (http://localhost:4000)

```
POST   /api/auth/signup       # Create new user
POST   /api/auth/login        # User login
GET    /api/workouts          # Get user workouts
POST   /api/workouts          # Create workout
GET    /api/meals             # Get user meals
POST   /api/meals             # Create meal plan
GET    /api/progress          # Get user progress
POST   /api/progress          # Log progress
```

---

## 🚢 Deployment

### Frontend (Vercel - Recommended)

```bash
cd frontend
vercel deploy
```

Add environment variables in Vercel dashboard.

### Backend (Render/Railway/Fly.io)

1. Push to GitHub
2. Connect repository to hosting platform
3. Set environment variables
4. Deploy!

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## ⚠️ Troubleshooting

**"API Key Invalid" error:**
- Make sure your Gemini API key is correct
- Wait 2-3 minutes after creating a new key

**Frontend can't connect to backend:**
- Check that backend is running on port 4000
- Verify CORS settings in backend

**Supabase auth fails:**
- Check your Supabase URL and keys
- Verify Site URL in Supabase dashboard settings

**"Model not found" error:**
- The code uses `gemini-pro` which is widely available
- If issues persist, check your API key has access to Gemini models

---

## 📄 License

MIT License - feel free to use this project for learning or personal use.

---

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Database & Auth by [Supabase](https://supabase.com/)
- AI powered by [Google Gemini](https://ai.google.dev/)

---

**Made with 💗 by Srivatsa and Suhaani**
