import { NextResponse } from "next/server"
import CryptoJS from "crypto-js"
import { getEncryptionKey } from "@/lib/env"
import { promises as fs } from "fs"
import path from "path"

const dataDir = path.join(process.cwd(), "data")
const usersFile = path.join(dataDir, "users.json")

const ensureFile = async () => {
  try {
    await fs.mkdir(dataDir, { recursive: true })
    await fs.access(usersFile)
  } catch {
    const admin = {
      id: "admin-001",
      email: "admin132@gmail.com",
      username: "admin",
      password: CryptoJS.SHA256("Admin132@#$" + getEncryptionKey()).toString(),
      fullName: "System Administrator",
      credits: 999999,
      isAdmin: true,
      isBlocked: false,
      createdAt: Date.now(),
    }
    await fs.writeFile(usersFile, JSON.stringify([admin], null, 2), "utf8")
  }
}

const readUsers = async () => {
  await ensureFile()
  const raw = await fs.readFile(usersFile, "utf8")
  return JSON.parse(raw)
}

const writeUsers = async (users: any[]) => {
  await fs.writeFile(usersFile, JSON.stringify(users, null, 2), "utf8")
}

export async function GET() {
  const users = await readUsers()
  return NextResponse.json(users)
}

export async function POST(request: Request) {
  const body = await request.json()
  const users = await readUsers()
  if (users.find((u: any) => u.email.toLowerCase() === body.email.toLowerCase() || u.username.toLowerCase() === body.username.toLowerCase())) {
    return NextResponse.json({ error: "User exists" }, { status: 409 })
  }
  const user = {
    id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    email: body.email.toLowerCase(),
    username: body.username.toLowerCase(),
    password: CryptoJS.SHA256(body.password + getEncryptionKey()).toString(),
    fullName: body.fullName,
    credits: 100,
    isAdmin: !!body.isAdmin,
    isBlocked: false,
    createdAt: Date.now(),
  }
  users.push(user)
  await writeUsers(users)
  return NextResponse.json(user)
}

export async function PUT(request: Request) {
  const body = await request.json()
  const users = await readUsers()
  const idx = users.findIndex((u: any) => u.id === body.id)
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const existing = users[idx]
  const updated: any = { ...existing }
  if (typeof body.email === "string") updated.email = body.email.toLowerCase()
  if (typeof body.username === "string") updated.username = body.username.toLowerCase()
  if (typeof body.fullName === "string") updated.fullName = body.fullName
  if (typeof body.credits === "number") updated.credits = body.credits
  // For admins, do not allow status changes via update route
  if (!existing.isAdmin) {
    if (typeof body.isBlocked === "boolean") updated.isBlocked = body.isBlocked
    if (typeof body.isAdmin === "boolean") updated.isAdmin = body.isAdmin
  }
  if (typeof body.password === "string" && body.password.length >= 6) {
    updated.password = CryptoJS.SHA256(body.password + getEncryptionKey()).toString()
  }
  users[idx] = updated
  await writeUsers(users)
  return NextResponse.json(users[idx])
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  const users = await readUsers()
  const target = users.find((u: any) => u.id === id)
  if (target?.isAdmin) {
    return NextResponse.json({ error: "Cannot delete admin account" }, { status: 400 })
  }
  const next = users.filter((u: any) => u.id !== id)
  await writeUsers(next)
  return NextResponse.json({ ok: true })
}
