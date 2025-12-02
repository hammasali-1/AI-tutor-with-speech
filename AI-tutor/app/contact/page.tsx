"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getAllUsers, getCurrentUser } from "@/lib/auth"
import { addContactMessage } from "@/lib/contact-messages"
import { AuthLayout } from "@/components/auth-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, SendIcon } from "lucide-react"
import Link from "next/link"

export default function ContactPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser> | null>(null)
  const [contactType, setContactType] = useState<"email" | "username" | "name">("email")
  const [email, setEmail] = useState(currentUser?.email || "")
  const [username, setUsername] = useState(currentUser?.username || "")
  const [senderName, setSenderName] = useState(currentUser?.fullName || "")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)
    setLoading(true)

    try {
      // Validation
      if (!message.trim()) {
        setError("Message cannot be empty")
        setLoading(false)
        return
      }

      // Validate contact type
      if (contactType === "email" && !email.trim()) {
        setError("Email is required")
        setLoading(false)
        return
      }

      if (contactType === "username") {
        const users = await getAllUsers()
        const userExists = users.some((u) => u.username === username.toLowerCase())
        if (!userExists) {
          setError("Username does not exist in system")
          setLoading(false)
          return
        }
      }

      if (contactType === "name" && !senderName.trim()) {
        setError("Name is required")
        setLoading(false)
        return
      }

      // Add contact message
      addContactMessage({
        senderId: currentUser?.id || email,
        senderName: senderName || "Guest",
        senderEmail: email || "no-email@example.com",
        message: message.trim(),
        messageType: contactType,
      })

      setSuccess(true)
      setMessage("")
      setTimeout(() => {
        setSuccess(false)
      }, 3000)
    } catch (err) {
      setError("Failed to send message. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const user = getCurrentUser()
    setCurrentUser(user)
  }, [])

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
              Contact Support
            </h1>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-2xl mx-auto px-4 py-8">
          <Card className="bg-slate-800 border-slate-700 p-8">
            <p className="text-slate-400 mb-8">
              Send a message to the admin. Choose how you want to be identified in the system.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Contact Type Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-200">How do you want to be identified?</label>
                <div className="space-y-2">
                  {[
                    { value: "email" as const, label: "Email Address" },
                    { value: "username" as const, label: "Username (Must exist in system)" },
                    { value: "name" as const, label: "Full Name" },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="flex items-center gap-3 p-3 rounded-lg border border-slate-600 hover:border-slate-500 cursor-pointer transition"
                    >
                      <input
                        type="radio"
                        name="contactType"
                        value={option.value}
                        checked={contactType === option.value}
                        onChange={(e) => setContactType(e.target.value as any)}
                        className="w-4 h-4"
                      />
                      <span className="text-slate-200">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Contact Fields */}
              {contactType === "email" && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder:text-slate-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
              )}

              {contactType === "username" && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="your username"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder:text-slate-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
              )}

              {contactType === "name" && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-200">Full Name</label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder:text-slate-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
              )}

              {/* Message */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-200">Message</label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue or question in detail..."
                  className="w-full bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 resize-none"
                  rows={6}
                  required
                />
              </div>

              {/* Messages */}
              {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-300 text-sm">
                  Your message has been sent to admin. We'll get back to you soon!
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⟳</span>
                    Sending...
                  </>
                ) : (
                  <>
                    <SendIcon className="w-4 h-4" />
                    Send Message
                  </>
                )}
              </Button>
            </form>
          </Card>
        </main>
      </div>
    </AuthLayout>
  )
}
