"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, updateUser, getUserById } from "@/lib/auth"
import { AuthLayout } from "@/components/auth-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Eye, EyeOff } from "lucide-react"
import Link from "next/link"
import type { User } from "@/lib/auth"

export default function ProfilePage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(getCurrentUser())
  const [tab, setTab] = useState<"info" | "password">("info")

  // Info tab states
  const [fullName, setFullName] = useState(currentUser?.fullName || "")
  const [email, setEmail] = useState(currentUser?.email || "")

  // Password tab states
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  // Messages
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error" | "">("")

  const handleUpdateInfo = () => {
    if (!currentUser) return

    setMessage("")
    setMessageType("")

    if (!fullName.trim()) {
      setMessage("Full name cannot be empty")
      setMessageType("error")
      return
    }

    if (!email.trim()) {
      setMessage("Email cannot be empty")
      setMessageType("error")
      return
    }

    currentUser.fullName = fullName

    updateUser(currentUser)
    setCurrentUser(currentUser)
    sessionStorage.setItem("currentUser", JSON.stringify(currentUser))

    setMessage("Profile updated successfully")
    setMessageType("success")
  }

  const handleUpdatePassword = async () => {
    if (!currentUser) return

    setMessage("")
    setMessageType("")

    if (!oldPassword || !newPassword || !confirmPassword) {
      setMessage("All password fields are required")
      setMessageType("error")
      return
    }

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: currentUser.email, password: oldPassword }),
    })
    if (!res.ok) {
      setMessage("Old password is incorrect")
      setMessageType("error")
      return
    }

    if (newPassword !== confirmPassword) {
      setMessage("New passwords do not match")
      setMessageType("error")
      return
    }

    if (newPassword.length < 6) {
      setMessage("New password must be at least 6 characters")
      setMessageType("error")
      return
    }

    currentUser.password = newPassword
    const ok = await updateUser(currentUser)
    if (!ok) {
      setMessage("Failed to update password")
      setMessageType("error")
      return
    }
    const refreshed = await getUserById(currentUser.id)
    if (refreshed) {
      setCurrentUser(refreshed)
      sessionStorage.setItem("currentUser", JSON.stringify(refreshed))
    }

    setOldPassword("")
    setNewPassword("")
    setConfirmPassword("")

    setMessage("Password updated successfully")
    setMessageType("success")
  }

  if (!currentUser) return null

  return (
    <AuthLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Header */}
        <header className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 backdrop-blur-md sticky top-0 z-40 shadow-lg">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button asChild className="p-2 hover:bg-slate-800 rounded-lg transition bg-transparent">
              <Link href="/dashboard">
                <ArrowLeft className="w-5 h-5 text-slate-400 hover:text-slate-200" />
              </Link>
            </Button>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              User Profile
            </h1>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 py-8">
          {/* User Info Card */}
          <Card className="bg-slate-800 border-slate-700 p-8 mb-8">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-3xl font-bold">
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-100">{currentUser.fullName}</h2>
                <p className="text-slate-400">@{currentUser.username}</p>
                <p className="text-sm text-slate-500 mt-1">
                  Credits: <span className="text-blue-400 font-semibold">{currentUser.credits}</span>
                </p>
              </div>
            </div>
          </Card>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setTab("info")}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                tab === "info"
                  ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700"
              }`}
            >
              Basic Information
            </button>
            <button
              onClick={() => setTab("password")}
              className={`px-6 py-2 rounded-lg font-medium transition ${
                tab === "password"
                  ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700"
              }`}
            >
              Change Password
            </button>
          </div>

          {/* Message */}
          {message && (
            <div
              className={`p-4 rounded-lg mb-6 ${
                messageType === "success"
                  ? "bg-green-500/20 border border-green-500/50 text-green-300"
                  : "bg-red-500/20 border border-red-500/50 text-red-300"
              }`}
            >
              {message}
            </div>
          )}

          {/* Basic Information Tab */}
          {tab === "info" && (
            <Card className="bg-slate-800 border-slate-700 p-8">
              <div className="space-y-6 max-w-md">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Username (Cannot be changed)</label>
                  <input
                    type="text"
                    value={currentUser.username}
                    disabled
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-400 cursor-not-allowed opacity-75"
                  />
                </div>

                <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">Email (Cannot be changed)</label>
              <Input
                type="email"
                value={email}
                disabled
                className="bg-slate-700 border-slate-600 text-slate-400 cursor-not-allowed opacity-75"
              />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Full Name</label>
                  <Input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-slate-100"
                  />
                </div>

                <Button
                  onClick={handleUpdateInfo}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold"
                >
                  Save Changes
                </Button>
              </div>
            </Card>
          )}

          {/* Change Password Tab */}
          {tab === "password" && (
            <Card className="bg-slate-800 border-slate-700 p-8">
              <div className="space-y-6 max-w-md">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Old Password</label>
                  <Input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="bg-slate-700 border-slate-600 text-slate-100"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">New Password</label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="bg-slate-700 border-slate-600 text-slate-100 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Confirm New Password</label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="bg-slate-700 border-slate-600 text-slate-100"
                  />
                </div>

                <Button
                  onClick={handleUpdatePassword}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold"
                >
                  Update Password
                </Button>
              </div>
            </Card>
          )}
        </main>
      </div>
    </AuthLayout>
  )
}
