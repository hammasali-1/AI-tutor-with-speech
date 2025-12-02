"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, isLoggedIn, initializeDefaultAdmin } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Initialize default admin
    initializeDefaultAdmin()

    // If already logged in, redirect to appropriate page
    if (isLoggedIn()) {
      const currentUser = getCurrentUser()
      if (currentUser?.isAdmin) {
        router.push("/admin/dashboard")
      } else {
        router.push("/tutor")
      }
    }
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 backdrop-blur-md sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">🎓</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                AI Tutor Pro
              </h1>
              <p className="text-xs text-slate-400">Professional English Learning</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-4xl w-full">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="mb-8">
              <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent mb-4">
                Learn English with AI
              </h2>
              <p className="text-xl text-slate-300 max-w-2xl mx-auto">
                Your personal AI tutor for grammar, vocabulary, pronunciation, and writing. Get instant feedback and
                personalized learning.
              </p>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="bg-slate-800/50 border-slate-700 hover:border-blue-500/50 transition p-6 backdrop-blur">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-lg font-semibold text-blue-400 mb-2">Grammar</h3>
              <p className="text-slate-400 text-sm">Learn English rules and structure with detailed explanations</p>
            </Card>
            <Card className="bg-slate-800/50 border-slate-700 hover:border-cyan-500/50 transition p-6 backdrop-blur">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-lg font-semibold text-cyan-400 mb-2">Vocabulary</h3>
              <p className="text-slate-400 text-sm">Expand your word knowledge with practical examples</p>
            </Card>
            <Card className="bg-slate-800/50 border-slate-700 hover:border-purple-500/50 transition p-6 backdrop-blur">
              <div className="text-4xl mb-4">🗣️</div>
              <h3 className="text-lg font-semibold text-purple-400 mb-2">Pronunciation</h3>
              <p className="text-slate-400 text-sm">Perfect your speaking skills with audio feedback</p>
            </Card>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild className="flex-1 sm:flex-none w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold py-6 text-lg">
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="flex-1 sm:flex-none w-full border-slate-700 text-slate-200 hover:bg-slate-800 font-semibold py-6 text-lg bg-transparent"
            >
              <Link href="/auth/signup">Create Account</Link>
            </Button>
          </div>

          {/* Demo Credentials removed */}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/50 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-500">
            Created with ❤️ by HA | Professional English Learning Assistant
          </p>
        </div>
      </footer>
    </div>
  )
}
