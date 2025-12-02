// Chat storage and management utilities

export interface ChatMessage {
  id: string
  userMessage: string
  tutorResponse: string
  audioUrl: string
  timestamp: number
  audioError?: string // Added optional audioError field for handling audio synthesis failures
}

export interface ChatSession {
  id: string
  userId: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
}

// Get all chats for a user
export const getUserChats = async (userId: string): Promise<ChatSession[]> => {
  const res = await fetch(`/api/chats?userId=${encodeURIComponent(userId)}`)
  return await res.json()
}

// Create new chat session
export const createChatSession = async (userId: string, title = "New Chat"): Promise<ChatSession> => {
  const res = await fetch("/api/chats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, title }),
  })
  return await res.json()
}

// Get specific chat
export const getChatById = async (userId: string, chatId: string): Promise<ChatSession | undefined> => {
  const list = await getUserChats(userId)
  return list.find((c) => c.id === chatId)
}

// Add message to chat
export const addMessageToChat = async (userId: string, chatId: string, message: ChatMessage): Promise<boolean> => {
  const res = await fetch("/api/chats", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, chatId, message }),
  })
  return res.ok
}

// Update chat title
export const updateChatTitle = async (userId: string, chatId: string, newTitle: string): Promise<boolean> => {
  const res = await fetch("/api/chats", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, chatId, title: newTitle }),
  })
  return res.ok
}

// Delete chat
export const deleteChat = async (userId: string, chatId: string): Promise<boolean> => {
  const res = await fetch("/api/chats", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, chatId }),
  })
  return res.ok
}

// Clear all chats for user
export const clearAllChats = async (userId: string): Promise<boolean> => {
  const res = await fetch("/api/chats", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, clearAll: true }),
  })
  return res.ok
}
