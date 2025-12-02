import { type NextRequest, NextResponse } from "next/server"
import Groq from "groq-sdk"
import { getGroqApiKey, getGroqTTSModel, getGroqTTSVoice } from "@/lib/env"

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json()

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 })
    }

    // Initialize Groq client
    const groq = new Groq({
      apiKey: getGroqApiKey(),
    })

    // Generate speech using Groq
    const response = await groq.audio.speech.create({
      model: getGroqTTSModel(),
      voice: getGroqTTSVoice(),
      input: text,
      response_format: "wav",
    })

    // Convert response to base64 for data URL
    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const base64 = buffer.toString("base64")
    const audioUrl = `data:audio/wav;base64,${base64}`

    return NextResponse.json({ audioUrl })
  } catch (error) {
    console.error("Synthesis error:", error)
    return NextResponse.json({ error: "Failed to synthesize speech" }, { status: 500 })
  }
}
