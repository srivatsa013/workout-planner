// frontend/app/layout.tsx
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/contexts/AuthContext"
import { WorkoutProvider } from "@/contexts/WorkoutContext"
import { NutritionProvider } from "@/contexts/NutritionContext"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Fitness AI - Your Personal Fitness Companion",
  description: "AI-powered fitness tracking and meal planning",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <WorkoutProvider>
              <NutritionProvider>
                {children}
              </NutritionProvider>
            </WorkoutProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}