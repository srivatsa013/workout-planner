// components/navigation.tsx
"use client"

import { usePathname, useRouter } from "next/navigation"
import { Home, Dumbbell, Utensils, TrendingUp } from "lucide-react"

export function Navigation() {
  const pathname = usePathname()
  const router = useRouter()

  const navItems = [
    { id: "/dashboard", label: "Dashboard", icon: Home },
    { id: "/workouts", label: "Workouts", icon: Dumbbell },
    { id: "/nutrition", label: "Nutrition", icon: Utensils },
    { id: "/progress", label: "Progress", icon: TrendingUp },
  ]

  const handleNavigate = (path: string) => {
    router.push(path)
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t md:hidden z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.id
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}