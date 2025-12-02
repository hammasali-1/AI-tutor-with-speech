"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { getCurrentUser, initializeDefaultAdmin, isLoggedIn } from "@/lib/auth"
import type { ReactNode } from "react"

interface AuthLayoutProps {
  children: ReactNode
  requireAdmin?: boolean
}

export function AuthLayout({ children, requireAdmin = false }: AuthLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    // Initialize default admin
    initializeDefaultAdmin()

    const checkAuthAndStatus = () => {
      const currentUser = getCurrentUser()

      if (!currentUser || !isLoggedIn()) {
        router.push("/auth/login")
        return
      }

      if (currentUser.isBlocked) {
        if (currentUser.blockedUntil && currentUser.blockedUntil > Date.now()) {
          sessionStorage.removeItem("currentUser")
          router.push("/auth/login")
          return
        }
      }

      if (requireAdmin && !currentUser.isAdmin) {
        router.push("/tutor")
        return
      }

      setIsAuthorized(true)
      setIsLoading(false)
    }

    checkAuthAndStatus()

    const statusCheckInterval = setInterval(checkAuthAndStatus, 10000)

    return () => clearInterval(statusCheckInterval)
  }, [router, requireAdmin])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="animate-spin">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-500 rounded-full"></div>
        </div>
      </div>
    )
  }

  if (!isAuthorized) {
    return null
  }

  return <>{children}</>
}
