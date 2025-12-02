// Authentication utility functions with security best practices
import CryptoJS from "crypto-js"

export interface User {
  id: string
  email: string
  username: string
  password: string // hashed
  fullName: string
  credits: number
  isAdmin: boolean
  isBlocked: boolean
  blockedUntil?: number // timestamp
  createdAt: number
}

export interface AuthState {
  currentUser: User | null
  isAuthenticated: boolean
}

// Hash password using CryptoJS
// Client no longer performs password verification; handled server-side

// Get all users from localStorage
export const getAllUsers = async (): Promise<User[]> => {
  const res = await fetch("/api/users")
  return await res.json()
}

// Get user by email
export const getUserByEmail = async (email: string): Promise<User | undefined> => {
  const users = await getAllUsers()
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase())
}

// Get user by username
export const getUserByUsername = async (username: string): Promise<User | undefined> => {
  const users = await getAllUsers()
  return users.find((u) => u.username.toLowerCase() === username.toLowerCase())
}

// Get user by ID
export const getUserById = async (id: string): Promise<User | undefined> => {
  const users = await getAllUsers()
  return users.find((u) => u.id === id)
}

// Initialize default admin if no users exist
export const initializeDefaultAdmin = async (): Promise<void> => {
  await fetch("/api/users")
}

// Register new user
export const registerUser = async (email: string, username: string, fullName: string, password: string): Promise<User | null> => {
  const res = await fetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, username, fullName, password }),
  })
  if (!res.ok) return null
  return await res.json()
}

// Login user
export const loginUser = async (email: string, password: string): Promise<User | null> => {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) return null
  const user = await res.json()
  return user
}

// Update user
export const updateUser = async (updatedUser: User): Promise<boolean> => {
  const res = await fetch("/api/users", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedUser),
  })
  return res.ok
}

// Delete user
export const deleteUser = async (userId: string): Promise<boolean> => {
  const res = await fetch("/api/users", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: userId }),
  })
  return res.ok
}

// Update user credits
export const updateUserCredits = async (userId: string, newCredits: number): Promise<boolean> => {
  const user = await getUserById(userId)
  if (!user) return false
  user.credits = newCredits
  return updateUser(user)
}

// Deduct credits for a chat
export const deductChatCredit = async (userId: string, amount = 1): Promise<boolean> => {
  const user = await getUserById(userId)
  if (!user || user.credits < amount) return false
  user.credits -= amount
  return updateUser(user)
}

// Block user for specified duration
export const blockUser = async (userId: string, durationMs: number): Promise<boolean> => {
  const user = await getUserById(userId)
  if (!user) return false
  user.isBlocked = true
  user.blockedUntil = Date.now() + durationMs
  return updateUser(user)
}

// Unblock user
export const unblockUser = async (userId: string): Promise<boolean> => {
  const user = await getUserById(userId)
  if (!user) return false
  user.isBlocked = false
  user.blockedUntil = undefined
  return updateUser(user)
}

// Get current session user
export const getCurrentUser = (): User | null => {
  if (typeof window === "undefined") return null
  const userSession = sessionStorage.getItem("currentUser")
  return userSession ? JSON.parse(userSession) : null
}

// Set current session user
export const setCurrentUser = (user: User | null): void => {
  if (typeof window === "undefined") return
  if (user) {
    sessionStorage.setItem("currentUser", JSON.stringify(user))
  } else {
    sessionStorage.removeItem("currentUser")
  }
}

export const isLoggedIn = (): boolean => {
  if (typeof window === "undefined") return false
  const userSession = sessionStorage.getItem("currentUser")
  return userSession !== null
}

// Logout
export const logout = (): void => {
  setCurrentUser(null)
}
