import { type NextRequest, NextResponse } from "next/server"
import { getGroqApiKey, getGroqChatModel } from "@/lib/env"

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json()

    if (!message) {
      return NextResponse.json({ error: "No message provided" }, { status: 400 })
    }

    const apiKey = getGroqApiKey()
    const model = getGroqChatModel()

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content:
              "You are an expert English tutor. Respond concisely with point‑to‑point Markdown. Prefer short lists and brief examples. Avoid long tables and prose unless strictly needed. Use prior chat context when helpful.",
          },
          ...(Array.isArray(history) ? history.slice(-20) : []),
          {
            role: "user",
            content: message,
          },
        ],
        model: model,
        max_tokens: 160,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("Groq API error:", errorData)
      return NextResponse.json({ error: "Failed to generate response" }, { status: 500 })
    }

    const data = await response.json()
    const tutorResponse = data.choices[0]?.message?.content || "I apologize, I could not generate a response."

    return NextResponse.json({ tutorResponse })
  } catch (error) {
    console.error("Generation error:", error)
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 })
  }
}
