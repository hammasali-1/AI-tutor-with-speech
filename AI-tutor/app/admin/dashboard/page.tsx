"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  getCurrentUser,
  getAllUsers,
  updateUserCredits,
  blockUser,
  unblockUser,
  deleteUser,
  updateUser,
  registerUser,
} from "@/lib/auth"
import { AuthLayout } from "@/components/auth-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { X, LogOut, Settings, Users, MessageSquare, Edit2, Trash2, Lock, Unlock, BookOpen, ArrowLeft } from "lucide-react"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"
import Link from "next/link"
import type { User } from "@/lib/auth"
import { getAllContactMessages, markMessageAsRead, deleteContactMessage } from "@/lib/contact-messages"

interface BlockModalState {
  isOpen: boolean
  userId: string
  days: number
  hours: number
  minutes: number
}

function AdminDashboard() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [activeTab, setActiveTab] = useState<"users" | "credits" | "messages" | "settings" | "about" | "contact">(
    "users",
  )
  const [blockModal, setBlockModal] = useState<BlockModalState>({
    isOpen: false,
    userId: "",
    days: 0,
    hours: 1,
    minutes: 0,
  })
  const [createUserModal, setCreateUserModal] = useState(false)
  const [newUserEmail, setNewUserEmail] = useState("")
  const [newUserUsername, setNewUserUsername] = useState("")
  const [newUserName, setNewUserFullName] = useState("")
  const [newUserPassword, setNewUserPassword] = useState("")
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editEmail, setEditEmail] = useState("")
  const [editFullName, setEditFullName] = useState("")
  const [editUsername, setEditUsername] = useState("")
  const [editPassword, setEditPassword] = useState("")
  const [credits, setCredits] = useState("")
  const [bulkCredits, setBulkCredits] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [contactMessages, setContactMessages] = useState<any[]>([])
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null)
  const [editUserModalOpen, setEditUserModalOpen] = useState(false)

  useEffect(() => {
    const user = getCurrentUser()
    if (!user || !user.isAdmin) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadUsers()
    loadContactMessages()
  }, [router])

  const loadUsers = async () => {
    const allUsers = await getAllUsers()
    setUsers(allUsers)
  }

  const loadContactMessages = () => {
    const allMessages = getAllContactMessages()
    setContactMessages(allMessages)
  }

  const handleLogout = () => {
    sessionStorage.removeItem("currentUser")
    router.push("/auth/login")
  }

  const handleCreateUser = async () => {
    if (!newUserEmail || !newUserUsername || !newUserName || !newUserPassword) {
      alert("All fields are required")
      return
    }

    if (newUserPassword.length < 6) {
      alert("Password must be at least 6 characters")
      return
    }

    const result = await registerUser(newUserEmail, newUserUsername, newUserName, newUserPassword)
    if (result) {
      alert("User created successfully")
      setCreateUserModal(false)
      setNewUserEmail("")
      setNewUserUsername("")
      setNewUserFullName("")
      setNewUserPassword("")
      await loadUsers()
    } else {
      alert("Email or username already exists")
    }
  }

  const handleBlockUser = async (duration: number) => {
    if (blockModal.userId) {
      await blockUser(blockModal.userId, duration)
      const blockedUser = users.find((u) => u.id === blockModal.userId)
      if (blockedUser) {
        const currentSession = getCurrentUser()
        if (currentSession?.id === blockedUser.id) {
          sessionStorage.removeItem("currentUser")
        }
      }
      await loadUsers()
      setBlockModal({ isOpen: false, userId: "", days: 0, hours: 1, minutes: 0 })
    }
  }

  const handleUnblockUser = async (userId: string) => {
    await unblockUser(userId)
    await loadUsers()
  }

  const handleDeleteUser = async (userId: string) => {
    if (userId === currentUser?.id) {
      alert("You cannot delete your own admin account")
      return
    }
    await deleteUser(userId)
    await loadUsers()
  }

  const handleUpdateCredits = async (userId: string) => {
    const creditAmount = Number.parseInt(credits)
    if (isNaN(creditAmount) || creditAmount < 0) {
      alert("Invalid credit amount")
      return
    }
    await updateUserCredits(userId, creditAmount)
    setCredits("")
    setEditingUser(null)
    await loadUsers()
  }

  const handleBulkUpdateCredits = async () => {
    const creditAmount = Number.parseInt(bulkCredits)
    if (isNaN(creditAmount) || creditAmount < 0) {
      alert("Invalid credit amount")
      return
    }
    for (const user of users) {
      if (!user.isAdmin) {
        await updateUserCredits(user.id, creditAmount)
      }
    }
    setBulkCredits("")
    await loadUsers()
  }

  const handleUpdateAdminCredentials = async () => {
    if (!currentUser) return
    if (editEmail && editEmail !== currentUser.email) {
      const exists = users.some((u) => u.email === editEmail && u.id !== currentUser.id)
      if (exists) {
        alert("Email already in use")
        return
      }
      currentUser.email = editEmail
    }
    if (editFullName && editFullName !== currentUser.fullName) {
      currentUser.fullName = editFullName
    }
    await updateUser(currentUser)
    setCurrentUser(currentUser)
    sessionStorage.setItem("currentUser", JSON.stringify(currentUser))
    alert("Admin credentials updated successfully")
    setEditEmail("")
    setEditFullName("")
    await loadUsers()
  }

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.fullName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  if (!currentUser) {
    return null
  }

  return (
    <AuthLayout requireAdmin>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Header */}
        <header className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 backdrop-blur-md sticky top-0 z-40 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div>
              <button onClick={() => router.back()} className="p-2 hover:bg-slate-800 rounded-lg transition mr-2" title="Back">
                <ArrowLeft className="w-5 h-5 text-slate-400 hover:text-slate-200" />
              </button>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-xs text-slate-400 mt-1">Welcome, {currentUser.fullName}</p>
            </div>
            <div className="flex gap-2">
              <Button asChild className="gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white">
                <Link href="/tutor">
                  <BookOpen className="w-4 h-4" />
                  Open Tutor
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
          {/* Tabs */}
          <div className="flex gap-2 mb-8 flex-wrap">
            {[
              { id: "users", label: "User Management", icon: Users },
              { id: "credits", label: "Credit Management", icon: Users },
              { id: "messages", label: "Support Messages", icon: MessageSquare },
              { id: "about", label: "Manage About", icon: Settings },
              { id: "contact", label: "Manage Contact", icon: Settings },
              { id: "settings", label: "Settings", icon: Settings },
            ].map((tab) => {
              const IconComponent = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white"
                      : "bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700"
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* User Management Tab */}
          {activeTab === "users" && (
            <div className="space-y-6">
              <Card className="bg-slate-800 border-slate-700 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-blue-400">Manage Users</h2>
                  <Button
                    onClick={() => setCreateUserModal(true)}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white gap-2"
                  >
                    + Create User
                  </Button>
                </div>

                <Input
                  type="text"
                  placeholder="Search by email, username, or name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="mb-4 bg-slate-700 border-slate-600 text-slate-100"
                />

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left py-3 px-4 text-slate-300">Email</th>
                        <th className="text-left py-3 px-4 text-slate-300">Username</th>
                        <th className="text-left py-3 px-4 text-slate-300">Name</th>
                        <th className="text-left py-3 px-4 text-slate-300">Credits</th>
                        <th className="text-left py-3 px-4 text-slate-300">Status</th>
                        <th className="text-left py-3 px-4 text-slate-300">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="border-b border-slate-700 hover:bg-slate-700/50 transition">
                          <td className="py-3 px-4 text-slate-200">{user.email}</td>
                          <td className="py-3 px-4 text-slate-200">{user.username}</td>
                          <td className="py-3 px-4 text-slate-200">{user.fullName}</td>
                          <td className="py-3 px-4 text-slate-200">{user.credits}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                user.isBlocked
                                  ? "bg-red-500/20 text-red-300"
                                  : user.isAdmin
                                    ? "bg-blue-500/20 text-blue-300"
                                    : "bg-green-500/20 text-green-300"
                              }`}
                            >
                              {user.isBlocked ? "Blocked" : user.isAdmin ? "Admin" : "Active"}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              {user.isAdmin ? (
                                // For admin row: allow editing own profile, but no block/unblock or delete
                                user.id === currentUser.id ? (
                                  <button
                                    onClick={() => {
                                      setEditingUser(user)
                                      setEditEmail(user.email)
                                      setEditFullName(user.fullName)
                                      setEditUsername(user.username)
                                      setCredits(user.credits.toString())
                                      setEditPassword("")
                                      setEditUserModalOpen(true)
                                    }}
                                    className="p-1 hover:bg-slate-600 rounded transition"
                                    title="Edit admin profile"
                                  >
                                    <Edit2 className="w-4 h-4 text-blue-400" />
                                  </button>
                                ) : null
                              ) : (
                                <>
                                  {user.isBlocked ? (
                                    <button
                                      onClick={() => handleUnblockUser(user.id)}
                                      className="p-1 hover:bg-slate-600 rounded transition"
                                      title="Unblock user"
                                    >
                                      <Unlock className="w-4 h-4 text-green-400" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() =>
                                        setBlockModal({ isOpen: true, userId: user.id, days: 0, hours: 1, minutes: 0 })
                                      }
                                      className="p-1 hover:bg-slate-600 rounded transition"
                                      title="Block user"
                                    >
                                      <Lock className="w-4 h-4 text-yellow-400" />
                                    </button>
                                  )}
                                  <button
                                    onClick={() => {
                                      setEditingUser(user)
                                      setCredits(user.credits.toString())
                                      setEditEmail(user.email)
                                      setEditFullName(user.fullName)
                                      setEditUsername(user.username)
                                      setEditPassword("")
                                      setEditUserModalOpen(true)
                                    }}
                                    className="p-1 hover:bg-slate-600 rounded transition"
                                    title="Edit user"
                                  >
                                    <Edit2 className="w-4 h-4 text-blue-400" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteUserId(user.id)}
                                    className="p-1 hover:bg-slate-600 rounded transition"
                                    title="Delete user"
                                  >
                                    <Trash2 className="w-4 h-4 text-red-400" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* Credit Management Tab */}
          {activeTab === "credits" && (
            <div className="space-y-6">
              <Card className="bg-slate-800 border-slate-700 p-6">
                <h2 className="text-xl font-bold text-blue-400 mb-4">Manage User Credits</h2>

                <div className="space-y-4">
                  <div className="bg-slate-700/50 p-4 rounded-lg border border-slate-600">
                    <h3 className="text-lg font-semibold text-cyan-300 mb-3">Bulk Update Credits</h3>
                    <div className="flex gap-3">
                      <Input
                        type="number"
                        placeholder="Enter credits amount"
                        value={bulkCredits}
                        onChange={(e) => setBulkCredits(e.target.value)}
                        min="0"
                        className="flex-1 bg-slate-700 border-slate-600 text-slate-100"
                      />
                      <Button
                        onClick={handleBulkUpdateCredits}
                        className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white"
                      >
                        Apply to All Users
                      </Button>
                    </div>
                  </div>
                </div>

                {editingUser && (
                  <div className="mt-6 bg-slate-700/50 p-4 rounded-lg border border-slate-600">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-cyan-300">Edit {editingUser.fullName}'s Credits</h3>
                      <button
                        onClick={() => {
                          setEditingUser(null)
                          setCredits("")
                        }}
                        className="text-slate-400 hover:text-slate-200"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex gap-3">
                      <Input
                        type="number"
                        placeholder="Credits"
                        value={credits}
                        onChange={(e) => setCredits(e.target.value)}
                        min="0"
                        className="flex-1 bg-slate-700 border-slate-600 text-slate-100"
                      />
                      <Button
                        onClick={() => handleUpdateCredits(editingUser.id)}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                      >
                        Update
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* Support Messages Tab */}
          {activeTab === "messages" && (
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h2 className="text-xl font-bold text-blue-400 mb-4">Support Messages</h2>
              <div className="space-y-4">
                {contactMessages.length === 0 ? (
                  <p className="text-slate-400">No messages yet</p>
                ) : (
                  <div className="space-y-4">
                    {contactMessages.map((msg: any) => (
                      <div
                        key={msg.id}
                        className={`p-4 rounded-lg border ${msg.isRead ? "border-slate-700 bg-slate-700/30" : "border-blue-500/50 bg-blue-500/10"}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold text-slate-200">{msg.senderName}</p>
                            <p className="text-xs text-slate-500">{msg.senderEmail}</p>
                          </div>
                          <span className="text-xs text-slate-400">{new Date(msg.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-300 text-sm mb-3 whitespace-pre-wrap">{msg.message}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              markMessageAsRead(msg.id)
                              loadContactMessages()
                            }}
                            className="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded transition"
                          >
                            Mark as Read
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("Delete this message?")) {
                                deleteContactMessage(msg.id)
                                loadContactMessages()
                              }
                            }}
                            className="text-xs px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded transition"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* About Management Tab */}
          {activeTab === "about" && (
            <Button asChild className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white">
              <Link href="/admin/about">Manage About Page</Link>
            </Button>
          )}

          {/* Contact Management Tab */}
          {activeTab === "contact" && (
            <Button asChild className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white">
              <Link href="/admin/contact">Manage Contact Page</Link>
            </Button>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h2 className="text-xl font-bold text-blue-400 mb-4">Admin Settings</h2>
              <div className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Email</label>
                  <Input
                    type="email"
                    value={editEmail || currentUser.email}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Full Name</label>
                  <Input
                    type="text"
                    value={editFullName || currentUser.fullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-slate-100"
                  />
                </div>
                <Button
                  onClick={handleUpdateAdminCredentials}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white"
                >
                  Update Settings
                </Button>
              </div>
            </Card>
          )}
        </main>

        {/* Create User Modal */}
        {createUserModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <Card className="bg-slate-800 border-slate-700 max-w-md w-full">
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-blue-400">Create New User</h3>
                  <button onClick={() => setCreateUserModal(false)} className="text-slate-400 hover:text-slate-200">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-200">Email</label>
                    <Input
                      type="email"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="user@example.com"
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-200">Username</label>
                    <Input
                      type="text"
                      value={newUserUsername}
                      onChange={(e) => setNewUserUsername(e.target.value)}
                      placeholder="username"
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-200">Full Name</label>
                    <Input
                      type="text"
                      value={newUserName}
                      onChange={(e) => setNewUserFullName(e.target.value)}
                      placeholder="Full Name"
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-200">Password</label>
                    <Input
                      type="password"
                      value={newUserPassword}
                      onChange={(e) => setNewUserPassword(e.target.value)}
                      placeholder="Password (min 6 chars)"
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button onClick={handleCreateUser} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                    Create User
                  </Button>
                  <Button onClick={() => setCreateUserModal(false)} variant="outline" className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Block Modal */}
        {blockModal.isOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <Card className="bg-slate-800 border-slate-700 max-w-md w-full">
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-blue-400">Block User</h3>
                  <button
                    onClick={() => setBlockModal({ isOpen: false, userId: "", days: 0, hours: 1, minutes: 0 })}
                    className="text-slate-400 hover:text-slate-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-200">Days</label>
                    <Input
                      type="number"
                      min="0"
                      value={blockModal.days}
                      onChange={(e) => setBlockModal({ ...blockModal, days: Number.parseInt(e.target.value) || 0 })}
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-200">Hours</label>
                    <Input
                      type="number"
                      min="0"
                      max="23"
                      value={blockModal.hours}
                      onChange={(e) => setBlockModal({ ...blockModal, hours: Number.parseInt(e.target.value) || 0 })}
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-200">Minutes</label>
                    <Input
                      type="number"
                      min="0"
                      max="59"
                      value={blockModal.minutes}
                      onChange={(e) => setBlockModal({ ...blockModal, minutes: Number.parseInt(e.target.value) || 0 })}
                      className="bg-slate-700 border-slate-600 text-slate-100"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={() => {
                      const durationMs =
                        (blockModal.days * 24 * 60 + blockModal.hours * 60 + blockModal.minutes) * 60 * 1000
                      handleBlockUser(durationMs)
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                  >
                    Block User
                  </Button>
                  <Button
                    onClick={() => setBlockModal({ isOpen: false, userId: "", days: 0, hours: 1, minutes: 0 })}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      {/* Delete User Confirmation */}
      <AlertDialog open={!!deleteUserId} onOpenChange={(open) => !open && setDeleteUserId(null)}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-blue-400">Delete user?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the user and their access. This action can be reverted only by recreating the user.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteUserId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={async () => {
                if (deleteUserId) {
                  await handleDeleteUser(deleteUserId)
                  setDeleteUserId(null)
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit User Modal */}
      <AlertDialog open={editUserModalOpen} onOpenChange={setEditUserModalOpen}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-blue-400">Edit user details</AlertDialogTitle>
            <AlertDialogDescription>Update profile and credits.</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3">
            <Input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="Email" className="bg-slate-700 border-slate-600 text-slate-100" />
            <Input type="text" value={editUsername} onChange={(e) => setEditUsername(e.target.value)} placeholder="Username" className="bg-slate-700 border-slate-600 text-slate-100" />
            <Input type="text" value={editFullName} onChange={(e) => setEditFullName(e.target.value)} placeholder="Full Name" className="bg-slate-700 border-slate-600 text-slate-100" />
          <Input type="number" value={credits} onChange={(e) => setCredits(e.target.value)} placeholder="Credits" className="bg-slate-700 border-slate-600 text-slate-100" />
          <Input type="password" value={editPassword} onChange={(e) => setEditPassword(e.target.value)} placeholder="New Password (optional)" className="bg-slate-700 border-slate-600 text-slate-100" />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setEditUserModalOpen(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
            onClick={async () => {
              if (!editingUser) return
              const payload: any = {
                id: editingUser.id,
                email: editEmail,
                username: editUsername,
                fullName: editFullName,
                credits: Number.parseInt(credits || editingUser.credits.toString()),
              }
              if (editPassword && editPassword.length >= 6) {
                payload.password = editPassword
              }
              await updateUser(payload as any)
              await loadUsers()
              setEditUserModalOpen(false)
            }}
              className="bg-green-600 hover:bg-green-700"
            >
              Save
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Page wrapper end */}
      </div>
    </AuthLayout>
  );
}

export default AdminDashboard
