import { type NextRequest, NextResponse } from "next/server"
import { getGroqApiKey, getGroqTranscribeModel } from "@/lib/env"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const apiKey = getGroqApiKey()

    const groqFormData = new FormData()
    groqFormData.append("file", file)
    groqFormData.append("model", getGroqTranscribeModel())
    groqFormData.append("language", "en")
    groqFormData.append("response_format", "json")

    const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: groqFormData,
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("Transcription error:", errorData)
      return NextResponse.json({ error: "Failed to transcribe audio" }, { status: 500 })
    }

    const data = await response.json()
    return NextResponse.json({ text: data.text || "" })
  } catch (error) {
    console.error("Transcription error:", error)
    return NextResponse.json({ error: "Failed to transcribe audio" }, { status: 500 })
  }
}
