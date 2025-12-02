import { type NextRequest, NextResponse } from "next/server"
import { getGroqApiKey, getGroqTTSModel, getGroqTTSVoice } from "@/lib/env"

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json()

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 })
    }

    const maxLength = 1000
    const truncatedText = text.length > maxLength ? text.substring(0, maxLength) + "..." : text

    const apiKey = getGroqApiKey()

    const response = await fetch("https://api.groq.com/openai/v1/audio/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: getGroqTTSModel(),
        voice: getGroqTTSVoice(),
        input: truncatedText,
        response_format: "wav",
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("Synthesis error:", errorData)

      if (errorData.error?.code === "rate_limit_exceeded") {
        return NextResponse.json(
          {
            error: "Audio synthesis temporarily unavailable due to rate limits. Please try again later.",
            audioUnavailable: true,
          },
          { status: 429 },
        )
      }

      return NextResponse.json({ error: "Failed to synthesize speech", audioUnavailable: true }, { status: 500 })
    }

    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const base64 = buffer.toString("base64")
    const audioUrl = `data:audio/wav;base64,${base64}`

    return NextResponse.json({ audioUrl })
  } catch (error) {
    console.error("Synthesis error:", error)
    return NextResponse.json({ error: "Failed to synthesize speech", audioUnavailable: true }, { status: 500 })
  }
}
