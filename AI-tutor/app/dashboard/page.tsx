"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { getUserChats, createChatSession } from "@/lib/chat-storage"
import { AuthLayout } from "@/components/auth-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { LogOut, MessageSquare, Settings, ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { ChatSession } from "@/lib/chat-storage"

export default function DashboardPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser> | null>(null)
  const [chats, setChats] = useState<ChatSession[]>([])
  const [newChatTitle, setNewChatTitle] = useState("")
  const [isCreatingChat, setIsCreatingChat] = useState(false)

  useEffect(() => {
    // Read session user after mount to avoid hydration mismatch
    const user = getCurrentUser()
    setCurrentUser(user)
    if (!user) return
    ;(async () => {
      const list = await getUserChats(user.id)
      setChats(list)
    })()
  }, [])

  const handleCreateNewChat = async () => {
    if (!currentUser) return
    const title = newChatTitle.trim() || "New Conversation"
    await createChatSession(currentUser.id, title)
    const list = await getUserChats(currentUser.id)
    setChats(list)
    setNewChatTitle("")
    setIsCreatingChat(false)
  }

  const handleOpenChat = (chatId: string) => {
    router.push(`/tutor?chatId=${chatId}`)
  }

  const handleLogout = () => {
    sessionStorage.removeItem("currentUser")
    router.push("/auth/login")
  }

  if (!currentUser) return null

  return (
    <AuthLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Header */}
        <header className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 backdrop-blur-md sticky top-0 z-40 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button asChild className="p-2 hover:bg-slate-800 rounded-lg transition bg-transparent">
                <Link href="/tutor">
                  <ArrowLeft className="w-5 h-5 text-slate-400 hover:text-slate-200" />
                </Link>
              </Button>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                AI Tutor Dashboard
              </h1>
              <p className="text-xs text-slate-400 mt-1">Welcome back, {currentUser.fullName}</p>
            </div>
            <div className="flex gap-2">
              {currentUser.isAdmin && (
                <Button asChild className="gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white">
                  <Link href="/admin/dashboard">Admin Panel</Link>
                </Button>
              )}
              <Button
                asChild
                variant="outline"
                className="border-slate-700 text-slate-200 hover:bg-slate-800 bg-transparent"
              >
                <Link href="/profile">
                  <Settings className="w-4 h-4 mr-2" />
                  Profile
                </Link>
              </Button>
              <Button onClick={handleLogout} className="gap-2 bg-red-600 hover:bg-red-700 text-white">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 border-blue-700/50 p-6">
              <p className="text-slate-400 text-sm mb-1">Total Credits</p>
              <p className="text-3xl font-bold text-blue-300">{currentUser.credits}</p>
            </Card>
            <Card className="bg-gradient-to-br from-cyan-900/30 to-cyan-800/20 border-cyan-700/50 p-6">
              <p className="text-slate-400 text-sm mb-1">Chat Sessions</p>
              <p className="text-3xl font-bold text-cyan-300">{chats.length}</p>
            </Card>
            <Card className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 border-purple-700/50 p-6">
              <p className="text-slate-400 text-sm mb-1">Account Status</p>
              <p className="text-lg font-bold text-purple-300">Active</p>
            </Card>
          </div>

          {/* Chat Management */}
          <Card className="bg-slate-800 border-slate-700 p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-blue-400">My Chat Sessions</h2>
              <Button
                onClick={() => setIsCreatingChat(!isCreatingChat)}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                New Chat
              </Button>
            </div>

            {isCreatingChat && (
              <div className="bg-slate-700/50 p-4 rounded-lg mb-6 space-y-3 border border-slate-600">
                <input
                  type="text"
                  placeholder="Enter chat title (optional)..."
                  value={newChatTitle}
                  onChange={(e) => setNewChatTitle(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder:text-slate-500 focus:border-blue-500 outline-none"
                />
                <div className="flex gap-2">
                  <Button onClick={handleCreateNewChat} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                    Create
                  </Button>
                  <Button
                    onClick={() => {
                      setIsCreatingChat(false)
                      setNewChatTitle("")
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {chats.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400 mb-4">No chat sessions yet. Create one to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {chats.map((chat) => (
                  <div
                    key={chat.id}
                    className="bg-slate-700/50 border border-slate-600 rounded-lg p-4 hover:border-blue-500/50 transition cursor-pointer group"
                    onClick={() => handleOpenChat(chat.id)}
                  >
                    <h3 className="font-semibold text-slate-200 mb-2 group-hover:text-blue-300 transition truncate">
                      {chat.title}
                    </h3>
                    <p className="text-xs text-slate-500 mb-3">{chat.messages.length} messages</p>
                    <p className="text-xs text-slate-400">{new Date(chat.updatedAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Quick Start */}
          <Card className="bg-slate-800 border-slate-700 p-6">
            <h2 className="text-xl font-bold text-blue-400 mb-4">Get Started</h2>
            <Button
              asChild
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-6 text-lg"
            >
              <Link href="/tutor">Open AI Tutor</Link>
            </Button>
          </Card>
        </main>
      </div>
    </AuthLayout>
  )
}
