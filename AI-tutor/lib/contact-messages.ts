// Contact message storage

export interface ContactMessage {
  id: string
  senderId: string // user ID or email if anonymous
  senderName: string
  senderEmail: string
  message: string
  messageType: "email" | "username" | "name" // how sender identified themselves
  isRead: boolean
  createdAt: number
}

// Get all contact messages (admin only)
export const getAllContactMessages = (): ContactMessage[] => {
  if (typeof window === "undefined") return []
  const messages = localStorage.getItem("contact-messages")
  return messages ? JSON.parse(messages) : []
}

// Add contact message
export const addContactMessage = (message: Omit<ContactMessage, "id" | "isRead" | "createdAt">): ContactMessage => {
  const newMessage: ContactMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...message,
    isRead: false,
    createdAt: Date.now(),
  }

  const messages = getAllContactMessages()
  messages.push(newMessage)
  localStorage.setItem("contact-messages", JSON.stringify(messages))

  return newMessage
}

// Mark message as read
export const markMessageAsRead = (messageId: string): boolean => {
  const messages = getAllContactMessages()
  const message = messages.find((m) => m.id === messageId)

  if (!message) return false

  message.isRead = true
  localStorage.setItem("contact-messages", JSON.stringify(messages))
  return true
}

// Delete contact message
export const deleteContactMessage = (messageId: string): boolean => {
  const messages = getAllContactMessages().filter((m) => m.id !== messageId)
  localStorage.setItem("contact-messages", JSON.stringify(messages))
  return true
}
