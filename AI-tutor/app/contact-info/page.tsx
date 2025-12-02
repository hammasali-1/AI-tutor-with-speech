"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { ArrowLeft, Mail, Phone, MapPin } from "lucide-react"

export default function ContactInfoPage() {
  const [contactContent, setContactContent] = useState<any>(null)

  useEffect(() => {
    const saved = localStorage.getItem("contactContent")
    if (saved) {
      setContactContent(JSON.parse(saved))
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 backdrop-blur-md sticky top-0 z-40 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button asChild className="p-2 hover:bg-slate-800 rounded-lg transition flex items-center gap-2 bg-transparent">
            <Link href="/">
              <ArrowLeft className="w-5 h-5 text-slate-400 hover:text-slate-200" />
              <span className="text-slate-400 hover:text-slate-200">Home</span>
            </Link>
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="space-y-8">
          <Card className="bg-slate-800 border-slate-700 p-12 space-y-8">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent mb-4">
                {contactContent?.title || "Contact Information"}
              </h1>
            </div>

            <div className="prose prose-invert max-w-none">
              <p className="text-slate-300 whitespace-pre-wrap text-lg leading-relaxed">
                {contactContent?.content || "Contact information not configured yet."}
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {contactContent?.address && (
              <Card className="bg-slate-800 border-slate-700 p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin className="w-6 h-6 text-blue-400" />
                  <h3 className="text-lg font-semibold text-slate-200">Address</h3>
                </div>
                <p className="text-slate-300">{contactContent.address}</p>
              </Card>
            )}

            {contactContent?.phone && (
              <Card className="bg-slate-800 border-slate-700 p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <Phone className="w-6 h-6 text-cyan-400" />
                  <h3 className="text-lg font-semibold text-slate-200">Phone</h3>
                </div>
                <a href={`tel:${contactContent.phone}`} className="text-blue-400 hover:text-cyan-300">
                  {contactContent.phone}
                </a>
              </Card>
            )}

            {contactContent?.email && (
              <Card className="bg-slate-800 border-slate-700 p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="w-6 h-6 text-purple-400" />
                  <h3 className="text-lg font-semibold text-slate-200">Email</h3>
                </div>
                <a href={`mailto:${contactContent.email}`} className="text-blue-400 hover:text-cyan-300 break-all">
                  {contactContent.email}
                </a>
              </Card>
            )}
          </div>

          {/* Link to contact form */}
          <Card className="bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/50 p-8 text-center space-y-4">
            <h2 className="text-2xl font-bold text-blue-400">Have a Question?</h2>
            <p className="text-slate-300">Send us a message and we'll get back to you as soon as possible.</p>
            <Button asChild className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </Card>
        </div>
      </main>
    </div>
  )
}
