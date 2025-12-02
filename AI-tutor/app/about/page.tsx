"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { ArrowLeft } from "lucide-react"

export default function AboutPage() {
  const [aboutContent, setAboutContent] = useState<any>(null)

  useEffect(() => {
    const saved = localStorage.getItem("aboutContent")
    if (saved) {
      setAboutContent(JSON.parse(saved))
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
        <Card className="bg-slate-800 border-slate-700 p-12 space-y-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent mb-4">
              {aboutContent?.title || "About Us"}
            </h1>
            {aboutContent?.companyName && <p className="text-lg text-slate-300">{aboutContent.companyName}</p>}
          </div>

          <div className="prose prose-invert max-w-none">
            <p className="text-slate-300 whitespace-pre-wrap text-lg leading-relaxed">
              {aboutContent?.content || "About page content not configured yet."}
            </p>
          </div>

          {aboutContent?.contactEmail && (
            <div className="p-6 bg-slate-700/50 rounded-lg border border-slate-600">
              <p className="text-slate-400 mb-2">Contact us for more information:</p>
              <Link
                href={`mailto:${aboutContent.contactEmail}`}
                className="text-blue-400 hover:text-cyan-300 font-semibold"
              >
                {aboutContent.contactEmail}
              </Link>
            </div>
          )}
        </Card>
      </main>
    </div>
  )
}
