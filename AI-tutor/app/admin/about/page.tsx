"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { AuthLayout } from "@/components/auth-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Save } from "lucide-react"
import Link from "next/link"

export default function AdminAboutPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [aboutTitle, setAboutTitle] = useState("")
  const [aboutContent, setAboutContent] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error" | "">("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const user = getCurrentUser()
    if (!user || !user.isAdmin) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    loadAboutContent()
  }, [router])

  const loadAboutContent = () => {
    const saved = localStorage.getItem("aboutContent")
    if (saved) {
      const data = JSON.parse(saved)
      setAboutTitle(data.title || "")
      setAboutContent(data.content || "")
      setCompanyName(data.companyName || "")
      setContactEmail(data.contactEmail || "")
    }
  }

  const handleSave = () => {
    if (!aboutTitle.trim() || !aboutContent.trim()) {
      setMessage("Title and content cannot be empty")
      setMessageType("error")
      return
    }

    setLoading(true)
    const data = {
      title: aboutTitle,
      content: aboutContent,
      companyName,
      contactEmail,
      lastUpdated: new Date().toISOString(),
    }

    localStorage.setItem("aboutContent", JSON.stringify(data))
    setMessage("About page updated successfully")
    setMessageType("success")
    setLoading(false)
  }

  if (!currentUser) return null

  return (
    <AuthLayout requireAdmin>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <header className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 backdrop-blur-md sticky top-0 z-40 shadow-lg">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button asChild className="p-2 hover:bg-slate-800 rounded-lg transition bg-transparent">
              <Link href="/admin/dashboard">
                <ArrowLeft className="w-5 h-5 text-slate-400 hover:text-slate-200" />
              </Link>
            </Button>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Manage About Page
            </h1>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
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

          <Card className="bg-slate-800 border-slate-700 p-8 space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">Page Title</label>
              <Input
                value={aboutTitle}
                onChange={(e) => setAboutTitle(e.target.value)}
                placeholder="About Our AI Tutor"
                className="bg-slate-700 border-slate-600 text-slate-100"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">Company Name</label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Your Company Name"
                className="bg-slate-700 border-slate-600 text-slate-100"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">Contact Email</label>
              <Input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="contact@example.com"
                className="bg-slate-700 border-slate-600 text-slate-100"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-200">Page Content</label>
              <Textarea
                value={aboutContent}
                onChange={(e) => setAboutContent(e.target.value)}
                placeholder="Write about your AI tutor service..."
                rows={10}
                className="bg-slate-700 border-slate-600 text-slate-100"
              />
            </div>

            <Button
              onClick={handleSave}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </Card>
        </main>
      </div>
    </AuthLayout>
  )
}
