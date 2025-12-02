import { type NextRequest, NextResponse } from "next/server"
import Groq from "groq-sdk"
import { getGroqApiKey, getGroqChatModel } from "@/lib/env"

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()

    if (!message) {
      return NextResponse.json({ error: "No message provided" }, { status: 400 })
    }

    // Initialize Groq client
    const groq = new Groq({
      apiKey: getGroqApiKey(),
    })

    // Generate response using Groq
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are an expert English language tutor. Help users improve their English language skills including grammar, vocabulary, pronunciation, writing, and conversation. Provide clear, concise, and encouraging responses. Always provide educational value and practical examples.",
        },
        {
          role: "user",
          content: message,
        },
      ],
      model: getGroqChatModel(),
      max_tokens: 160,
    })

    const tutorResponse = completion.choices[0]?.message?.content || "I apologize, I could not generate a response."

    return NextResponse.json({ tutorResponse })
  } catch (error) {
    console.error("Generation error:", error)
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 })
  }
}
