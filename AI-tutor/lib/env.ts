export function getGroqApiKey(): string {
  const key = process.env.GROQ_API_KEY
  if (!key) throw new Error("Missing GROQ_API_KEY")
  return key
}

export function getEncryptionKey(): string {
  const key = process.env.ENCRYPTION_KEY
  return key || "ai-tutor-secret-2024"
}

export function getGroqChatModel(): string {
  return process.env.GROQ_CHAT_MODEL || "openai/gpt-oss-20b"
}

export function getGroqTTSModel(): string {
  return process.env.GROQ_TTS_MODEL || "playai-tts"
}

export function getGroqTTSVoice(): string {
  return process.env.GROQ_TTS_VOICE || "Fritz-PlayAI"
}

export function getGroqTranscribeModel(): string {
  return process.env.GROQ_TRANSCRIBE_MODEL || "whisper-large-v3-turbo"
}
