import { NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const dataDir = path.join(process.cwd(), "data")
const chatsFile = path.join(dataDir, "chats.json")

const ensureFile = async () => {
  try {
    await fs.mkdir(dataDir, { recursive: true })
    await fs.access(chatsFile)
  } catch {
    await fs.writeFile(chatsFile, JSON.stringify({}, null, 2), "utf8")
  }
}

const readChats = async () => {
  await ensureFile()
  const raw = await fs.readFile(chatsFile, "utf8")
  return JSON.parse(raw)
}

const writeChats = async (data: any) => {
  await fs.writeFile(chatsFile, JSON.stringify(data, null, 2), "utf8")
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const userId = url.searchParams.get("userId")
  const all = await readChats()
  const list = userId ? all[userId] || [] : all
  return NextResponse.json(list)
}

export async function POST(request: Request) {
  const body = await request.json()
  const all = await readChats()
  const arr = all[body.userId] || []
  const chat = {
    id: `chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId: body.userId,
    title: body.title || "New Chat",
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
  arr.push(chat)
  all[body.userId] = arr
  await writeChats(all)
  return NextResponse.json(chat)
}

export async function PUT(request: Request) {
  const body = await request.json()
  const all = await readChats()
  const arr = all[body.userId] || []
  const idx = arr.findIndex((c: any) => c.id === body.chatId)
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (body.message) {
    arr[idx].messages.push(body.message)
  }
  if (body.title) {
    arr[idx].title = body.title
  }
  arr[idx].updatedAt = Date.now()
  all[body.userId] = arr
  await writeChats(all)
  return NextResponse.json(arr[idx])
}

export async function DELETE(request: Request) {
  const body = await request.json()
  const all = await readChats()
  if (body.clearAll) {
    all[body.userId] = []
    await writeChats(all)
    return NextResponse.json({ ok: true })
  }
  const arr = all[body.userId] || []
  all[body.userId] = arr.filter((c: any) => c.id !== body.chatId)
  await writeChats(all)
  return NextResponse.json({ ok: true })
}
