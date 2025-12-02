import { NextResponse } from "next/server"
import CryptoJS from "crypto-js"
import { promises as fs } from "fs"
import path from "path"
import { getEncryptionKey } from "@/lib/env"

const dataDir = path.join(process.cwd(), "data")
const usersFile = path.join(dataDir, "users.json")

const readUsers = async () => {
  try {
    await fs.access(usersFile)
  } catch {
    await fs.mkdir(dataDir, { recursive: true })
    await fs.writeFile(usersFile, JSON.stringify([], null, 2), "utf8")
  }
  const raw = await fs.readFile(usersFile, "utf8")
  return JSON.parse(raw)
}

const writeUsers = async (users: any[]) => {
  await fs.writeFile(usersFile, JSON.stringify(users, null, 2), "utf8")
}

export async function POST(request: Request) {
  const { email, password } = await request.json()
  if (typeof email !== "string" || typeof password !== "string") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
  }

  const users = await readUsers()
  const user = users.find((u: any) => u.email?.toLowerCase() === email.toLowerCase())
  if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })

  const salt = getEncryptionKey()
  const hashed = CryptoJS.SHA256(password + salt).toString()
  if (hashed !== user.password) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
  }

  if (user.isBlocked && user.blockedUntil && user.blockedUntil > Date.now()) {
    return NextResponse.json({ error: "User is blocked" }, { status: 403 })
  }

  if (user.isBlocked && user.blockedUntil && user.blockedUntil <= Date.now()) {
    user.isBlocked = false
    user.blockedUntil = undefined
    const idx = users.findIndex((u: any) => u.id === user.id)
    if (idx !== -1) {
      users[idx] = user
      await writeUsers(users)
    }
  }

  return NextResponse.json(user)
}
