import { type NextRequest, NextResponse } from "next/server"
import Groq from "groq-sdk"
import { getGroqApiKey, getGroqTranscribeModel } from "@/lib/env"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Convert File to Buffer
    const buffer = await file.arrayBuffer()
    const blob = new Blob([buffer], { type: "audio/wav" })

    // Initialize Groq client with API key directly embedded
    const groq = new Groq({
      apiKey: getGroqApiKey(),
    })

    // Transcribe using Groq
    const transcription = await groq.audio.transcriptions.create({
      file: blob as any,
      model: getGroqTranscribeModel(),
      language: "en",
      temperature: 0.0,
    })

    return NextResponse.json({ text: transcription.text })
  } catch (error) {
    console.error("Transcription error:", error)
    return NextResponse.json({ error: "Failed to transcribe audio" }, { status: 500 })
  }
}
