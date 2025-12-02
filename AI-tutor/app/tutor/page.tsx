"use client"

import { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { getCurrentUser, deductChatCredit } from "@/lib/auth"
import {
  getUserChats,
  addMessageToChat,
  getChatById,
  createChatSession,
  updateChatTitle,
  deleteChat,
  clearAllChats,
} from "@/lib/chat-storage"
import { AuthLayout } from "@/components/auth-layout"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { AudioPlayer } from "@/components/audio-player"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"
import {
  MicroscopeIcon as MicrophoneIcon,
  SendIcon,
  Volume2Icon,
  Loader,
  Plus,
  Edit2,
  Trash2,
  X,
  Home,
  Menu,
  ChevronLeft,
  Trash,
  AlertCircle,
} from "lucide-react"
import ReactMarkdown from "react-markdown"
import Link from "next/link"
import type { User } from "@/lib/auth"
import type { ChatSession, ChatMessage } from "@/lib/chat-storage"
import jsPDF from "jspdf"

export default function TutorPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [chats, setChats] = useState<ChatSession[]>([])
  const [currentChat, setCurrentChat] = useState<ChatSession | null>(null)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [showCreditsWarning, setShowCreditsWarning] = useState(false)
  const [audioUnavailableMessage, setAudioUnavailableMessage] = useState("")
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [confirmDeleteChatId, setConfirmDeleteChatId] = useState<string | null>(null)
  const [confirmClearAllOpen, setConfirmClearAllOpen] = useState(false)
  const [confirmDownloadOpen, setConfirmDownloadOpen] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
  }, [router])

  const chatIdFromParams = useMemo(() => {
    return searchParams.get("chatId")
  }, [searchParams])

  useEffect(() => {
    if (!currentUser) return
    ;(async () => {
      const allChats = await getUserChats(currentUser.id)
      const emptyNew = allChats.find((c) => c.title === "New Conversation" && c.messages.length === 0)
      if (emptyNew) {
        setChats(allChats)
        setCurrentChat(emptyNew)
        setNewTitle(emptyNew.title)
      } else if (allChats.length > 0) {
        setChats(allChats)
        const first = allChats[0]
        setCurrentChat(first)
        setNewTitle(first.title)
      } else {
        const newChat = await createChatSession(currentUser.id, "New Conversation")
        setChats([newChat])
        setCurrentChat(newChat)
        setNewTitle(newChat.title)
      }
    })()
  }, [currentUser])

  useEffect(() => {
    if (!currentUser || !chatIdFromParams) return
    ;(async () => {
      const allChats = await getUserChats(currentUser.id)
      const chat = allChats.find((c) => c.id === chatIdFromParams)
      if (chat) {
        setCurrentChat(chat)
        setNewTitle(chat.title)
      }
    })()
  }, [chatIdFromParams, currentUser])

  useEffect(() => {
    if (!currentUser || currentChat) return
    ;(async () => {
      const allChats = await getUserChats(currentUser.id)
      if (allChats.length > 0) {
        setCurrentChat(allChats[0])
        setNewTitle(allChats[0].title)
      }
    })()
  }, [currentUser, currentChat])

  const scrollToBottom = () => {
    const el = messagesContainerRef.current
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [currentChat?.messages])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" })
        await transcribeAudio(audioBlob)
        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      alert("Unable to access microphone. Please check permissions.")
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const downloadPdfForChat = async (chat: ChatSession) => {
    const mdToPlain = (src: string) => {
      let s = src
      s = s.replace(/```([\s\S]*?)```/g, (m, code) => `\n[code]\n${code.replace(/\t/g, '  ')}\n[/code]\n`)
      s = s.replace(/^###\s+/gm, '')
      s = s.replace(/^##\s+/gm, '')
      s = s.replace(/^#\s+/gm, '')
      s = s.replace(/\*\*(.*?)\*\*/g, '$1')
      s = s.replace(/\*(.*?)\*/g, '$1')
      s = s.replace(/`([^`]+)`/g, '$1')
      s = s.replace(/^\s*---\s*$/gm, '––––––––––––––––––––')
      s = s.replace(/^\s*-\s+/gm, '• ')
      s = s.replace(/^\s*\d+\.\s+/gm, (m) => m)
      s = s.replace(/&nbsp;/g, ' ')
      return s
    }
    const doc = new jsPDF("p", "mm", "a4")
    const margin = 12
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const contentWidth = pageWidth - margin * 2
    let y = margin

    doc.setFont("helvetica", "normal")

    const title = (chat.title || "New Conversation").slice(0, 80)
    doc.setFillColor(15, 23, 42)
    doc.rect(margin, y, contentWidth, 16, "F")
    doc.setTextColor(96, 165, 250)
    doc.setFontSize(14)
    doc.text(title, margin + 4, y + 6)
    doc.setTextColor(148, 163, 184)
    doc.setFontSize(10)
    doc.text(`Generated on ${new Date().toLocaleString()}`, margin + 4, y + 11)
    y += 22

    const addBlock = (label: string, bg: [number, number, number], textColor: [number, number, number], text: string) => {
      const pad = 4
      doc.setFillColor(...bg)
      doc.rect(margin, y, contentWidth, 8, "F")
      doc.setTextColor(...textColor)
      doc.setFontSize(11)
      doc.text(label, margin + pad, y + 5)
      y += 10
      const plain = mdToPlain(text)
      const lines = doc.splitTextToSize(plain, contentWidth - pad * 2)
      const blockHeight = lines.length * 5 + pad * 2
      doc.setFillColor(17, 24, 39)
      doc.rect(margin, y, contentWidth, blockHeight, "F")
      doc.setTextColor(229, 231, 235)
      doc.setFontSize(11)
      doc.text(lines, margin + pad, y + 6)
      y += blockHeight + 6
      if (y > pageHeight - margin - 20) {
        doc.addPage()
        y = margin
      }
    }

    for (const m of chat.messages) {
      addBlock("User", [11, 78, 120], [186, 230, 253], m.userMessage)
      addBlock("Tutor", [31, 41, 55], [199, 210, 254], m.tutorResponse)
    }

    doc.save(`${title.replace(/\s+/g, "-")}.pdf`)
  }

  const transcribeAudio = async (audioBlob: Blob) => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("file", audioBlob, "audio.wav")

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      if (data.text) {
        setInput(data.text)
      }
    } catch (error) {
      alert("Failed to transcribe audio")
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = useCallback(async () => {
    if (!input.trim() || !currentUser || !currentChat) return

    // Check credits
    if (currentUser.credits <= 0) {
      setShowCreditsWarning(true)
      return
    }

    const userMessage = input
    setInput("")
    setLoading(true)
    setAudioUnavailableMessage("")

    try {
      // Deduct credit
      const creditDeducted = await deductChatCredit(currentUser.id, 1)
      if (!creditDeducted) {
        alert("Unable to deduct credits")
        setLoading(false)
        return
      }

      // Update current user
      currentUser.credits -= 1
      sessionStorage.setItem("currentUser", JSON.stringify(currentUser))
      setCurrentUser({ ...currentUser })

      // Build chat history for context (last 10 exchanges)
      const history = currentChat.messages
        .slice(-10)
        .flatMap((m) => [
          { role: "user", content: m.userMessage },
          { role: "assistant", content: m.tutorResponse },
        ])

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, history }),
      })

      const data = await response.json()

      if (data.tutorResponse) {
        let audioUrl = ""
        let audioErrorMessage = ""

        try {
          const speechResponse = await fetch("/api/synthesize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: data.tutorResponse }),
          })

          if (speechResponse.ok) {
            const speechData = await speechResponse.json()
            audioUrl = speechData.audioUrl || ""
          } else {
            const errorData = await speechResponse.json()
            if (speechResponse.status === 429) {
              audioErrorMessage = "Audio synthesis temporarily unavailable. Please try again later."
              setAudioUnavailableMessage("Audio synthesis rate limit reached. Text-to-speech is temporarily disabled.")
            } else {
              audioErrorMessage = "Could not generate audio for this response"
            }
          }
        } catch (audioError) {
          audioErrorMessage = "Failed to generate audio. Displaying text response only."
        }

        const newMessage: ChatMessage = {
          id: Date.now().toString(),
          userMessage,
          tutorResponse: data.tutorResponse,
          audioUrl: audioUrl,
          timestamp: Date.now(),
          audioError: audioErrorMessage,
        }

        // Add to current chat
        await addMessageToChat(currentUser.id, currentChat.id, newMessage)

        // Reload current chat
        const updatedChat = await getChatById(currentUser.id, currentChat.id)
        if (updatedChat) {
          setCurrentChat(updatedChat)
        }

        // Reload chats list
        setChats(await getUserChats(currentUser.id))
      }
    } catch (error) {
      // Restore credit on error
      currentUser.credits += 1
      sessionStorage.setItem("currentUser", JSON.stringify(currentUser))
      setCurrentUser({ ...currentUser })
    } finally {
      setLoading(false)
    }
  }, [input, currentUser, currentChat])

  const handleCreateNewChat = async () => {
    if (!currentUser) return
    const latest = await getUserChats(currentUser.id)
    const emptyNew = latest.find((c) => c.title === "New Conversation" && c.messages.length === 0)
    if (emptyNew) {
      setChats(latest)
      setCurrentChat(emptyNew)
      setNewTitle(emptyNew.title)
      router.replace(`/tutor?chatId=${emptyNew.id}`)
      return
    }
    const newChat = await createChatSession(currentUser.id, "New Conversation")
    const refreshed = await getUserChats(currentUser.id)
    setChats(refreshed)
    setCurrentChat(newChat)
    setNewTitle(newChat.title)
    router.replace(`/tutor?chatId=${newChat.id}`)
  }

  const handleUpdateTitle = async () => {
    if (!currentChat || !newTitle.trim()) return
    await updateChatTitle(currentUser!.id, currentChat.id, newTitle)
    setCurrentChat({ ...currentChat, title: newTitle })
    setChats(chats.map((c) => (c.id === currentChat.id ? { ...c, title: newTitle } : c)))
    setEditingTitle(false)
  }

  const handleDeleteChat = async (chatId: string) => {
    await deleteChat(currentUser!.id, chatId)
    // Refresh list from server to ensure consistency
    const latest = await getUserChats(currentUser!.id)
    setChats(latest)
    if (currentChat?.id === chatId) {
      if (latest.length > 0) {
        setCurrentChat(latest[0])
        setNewTitle(latest[0].title)
        router.replace(`/tutor?chatId=${latest[0].id}`)
      } else {
        await handleCreateNewChat()
      }
    }
  }

  const handleDeleteAllChats = async () => {
    await clearAllChats(currentUser!.id)
    setChats([])
    await handleCreateNewChat()
  }

  const handleSwitchChat = (chat: ChatSession) => {
    setCurrentChat(chat)
    setNewTitle(chat.title)
    setEditingTitle(false)
    router.replace(`/tutor?chatId=${chat.id}`)
  }

  if (!currentUser || !currentChat) {
    return null
  }

  return (
    <AuthLayout>
      <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
        {/* Header */}
        <header className="border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 backdrop-blur-md sticky top-0 z-40 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-slate-800 rounded-lg transition"
                title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
              >
                {sidebarOpen ? (
                  <ChevronLeft className="w-5 h-5 text-slate-400 hover:text-slate-200" />
                ) : (
                  <Menu className="w-5 h-5 text-slate-400 hover:text-slate-200" />
                )}
              </button>
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg">
                <span className="text-white font-bold">🎓</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                  AI Tutor
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg">
                <span className="text-sm text-slate-400">Credits:</span>
                <span
                  className={`font-bold ${currentUser.credits > 10 ? "text-green-400" : currentUser.credits > 0 ? "text-yellow-400" : "text-red-400"}`}
                >
                  {currentUser.credits}
                </span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg flex items-center gap-2 hover:bg-slate-700">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-white flex items-center justify-center text-xs font-bold">
                      {currentUser.username.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-slate-200 text-sm">{currentUser.username}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-slate-800 border-slate-700 text-slate-200">
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile">Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      sessionStorage.removeItem("currentUser")
                      router.push("/auth/login")
                    }}
                  >
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar with Chats */}
            <div className={`${
              sidebarOpen ? "w-64" : "w-0"
            } border-r border-slate-800 bg-slate-900/50 flex flex-col overflow-hidden transition-all duration-300`}>
            <div className="p-4 space-y-2 flex-1 overflow-y-auto scrollbar-modern">
              <h3 className="text-xs font-semibold text-slate-400 uppercase mb-3">Chats</h3>
                {chats.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => handleSwitchChat(chat)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition group ${
                    currentChat.id === chat.id
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="truncate text-sm font-medium">{chat.title || "New Conversation"}</span>
                    {currentChat.id === chat.id && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation()
                          setConfirmDeleteChatId(chat.id)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            e.stopPropagation()
                            handleDeleteChat(chat.id)
                          }
                        }}
                        className="opacity-0 group-hover:opacity-100 transition p-1 hover:bg-slate-700 rounded cursor-pointer"
                        aria-label="Delete chat"
                      >
                        <Trash2 className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </button>
                ))}
            </div>
            <div className="p-4 border-t border-slate-800 space-y-2">
              <Button
                onClick={handleCreateNewChat}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white gap-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                New Chat
              </Button>
              <Button
                onClick={() => setConfirmClearAllOpen(true)}
                variant="outline"
                className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10 gap-2 text-sm bg-transparent"
              >
                <Trash className="w-4 h-4" />
                Delete All
              </Button>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col">
            {/* Chat Title */}
            <div className="border-b border-slate-800 bg-slate-800/30 p-4">
              {editingTitle ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="flex-1 px-3 py-1 bg-slate-700 border border-slate-600 rounded text-slate-100"
                    autoFocus
                  />
                  <Button onClick={handleUpdateTitle} size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                    Save
                  </Button>
                  <Button onClick={() => setEditingTitle(false)} size="sm" variant="outline">
                    Cancel
                  </Button>
                </div>
              ) : (
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-100">{currentChat.title}</h2>
              <div className="flex items-center gap-2">
                <button onClick={() => setEditingTitle(true)} className="p-1 hover:bg-slate-700 rounded transition" title="Rename">
                  <Edit2 className="w-4 h-4 text-slate-400 hover:text-slate-200" />
                </button>
                <Button
                  onClick={() => setConfirmDownloadOpen(true)}
                  size="sm"
                  variant="outline"
                  className="border-slate-700 text-slate-200 hover:bg-slate-800"
                >
                  Download PDF
                </Button>
              </div>
            </div>
              )}
            </div>

            {/* Messages Area */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-modern">
              {audioUnavailableMessage && (
                <div className="p-4 bg-amber-500/20 border border-amber-500/50 rounded-lg text-amber-300 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{audioUnavailableMessage}</span>
                </div>
              )}

              {currentChat.messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-400/20 flex items-center justify-center mb-8 border border-blue-500/30">
                    <Volume2Icon className="w-10 h-10 text-blue-400" />
                  </div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent mb-3">
                    Start Your Learning
                  </h2>
                  <p className="text-slate-400 max-w-md">
                    Ask me anything about English language, grammar, vocabulary, or writing.
                  </p>
                </div>
              ) : (
                currentChat.messages.map((msg) => (
                  <div key={msg.id} className="space-y-4">
                    {/* User Message */}
                    <div className="flex justify-end">
                      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-3xl rounded-tr-lg px-6 py-4 max-w-[75%] break-words shadow-lg">
                        <p className="text-sm font-medium">{msg.userMessage}</p>
                      </div>
                    </div>

                    {/* Tutor Response */}
                    <div className="flex justify-start">
                      <Card className="bg-slate-800/80 border-slate-700 max-w-[85%] p-6 space-y-4 shadow-lg hover:shadow-xl transition">
                        <div className="prose prose-invert prose-sm max-w-none">
                          <ReactMarkdown
                            components={{
                              h1: ({ node, ...props }) => (
                                <h1
                                  className="text-xl font-bold text-blue-400 mt-4 mb-3 border-b border-slate-700 pb-2"
                                  {...props}
                                />
                              ),
                              h2: ({ node, ...props }) => (
                                <h2 className="text-lg font-bold text-cyan-400 mt-3 mb-2" {...props} />
                              ),
                              h3: ({ node, ...props }) => (
                                <h3 className="text-base font-semibold text-blue-300 mt-2 mb-1" {...props} />
                              ),
                              p: ({ node, ...props }) => (
                                <p className="text-slate-200 leading-relaxed mb-3" {...props} />
                              ),
                              ul: ({ node, ...props }) => (
                                <ul className="list-disc list-inside space-y-1 mb-3 text-slate-200" {...props} />
                              ),
                              ol: ({ node, ...props }) => (
                                <ol className="list-decimal list-inside space-y-1 mb-3 text-slate-200" {...props} />
                              ),
                              li: ({ node, ...props }) => <li className="ml-2" {...props} />,
                              blockquote: ({ node, ...props }) => (
                                <blockquote
                                  className="border-l-4 border-blue-500 pl-4 italic text-slate-300 my-3"
                                  {...props}
                                />
                              ),
                              code: ({ node, inline, ...props }: any) =>
                                inline ? (

                                  <code
                                    className="bg-slate-900 text-cyan-300 px-2 py-1 rounded text-xs font-mono"
                                    {...props}
                                  />
                                ) : (
                                  <code
                                    className="bg-slate-900 text-cyan-300 p-3 rounded block font-mono text-xs overflow-x-auto"
                                    {...props}
                                  />
                                ),
                              a: ({ node, ...props }) => (
                                <a className="text-blue-400 hover:text-cyan-300 underline" {...props} />
                              ),
                              strong: ({ node, ...props }) => (
                                <strong className="text-blue-300 font-semibold" {...props} />
                              ),
                              em: ({ node, ...props }) => <em className="text-cyan-300 italic" {...props} />,
                              table: ({ node, ...props }) => (
                                <table className="border-collapse border border-slate-700 w-full my-3" {...props} />
                              ),
                              th: ({ node, ...props }) => (
                                <th
                                  className="border border-slate-700 bg-slate-900 px-3 py-2 text-blue-300 font-semibold text-left"
                                  {...props}
                                />
                              ),
                              td: ({ node, ...props }) => (
                                <td className="border border-slate-700 px-3 py-2 text-slate-200" {...props} />
                              ),
                            }}
                          >
                            {msg.tutorResponse}
                          </ReactMarkdown>
                        </div>
                        {msg.audioUrl && (
                          <div className="pt-4 border-t border-slate-700">
                            <AudioPlayer audioUrl={msg.audioUrl} isActive={false} />
                          </div>
                        )}
                        {(msg as any).audioError && (
                          <div className="pt-4 border-t border-slate-700">
                            <p className="text-xs text-amber-400 flex items-center gap-2">
                              <AlertCircle className="w-3 h-3" />
                              {(msg as any).audioError}
                            </p>
                          </div>
                        )}
                      </Card>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-slate-800 bg-gradient-to-t from-slate-900 to-slate-800/50 backdrop-blur-md shadow-lg p-6 space-y-4">
              {showCreditsWarning && (
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm flex items-center justify-between">
                  <span>You've run out of credits. Please contact admin or upgrade your account.</span>
                  <button onClick={() => setShowCreditsWarning(false)} className="text-red-300 hover:text-red-200">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex gap-3">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      handleSendMessage()
                    }
                  }}
                  placeholder="Ask your question... (Shift+Enter for new line)"
                  className="resize-none bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 justify-end">
                <Button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`gap-2 ${
                    isRecording
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  }`}
                  disabled={loading}
                >
                  <MicrophoneIcon className="w-4 h-4" />
                  {isRecording ? "Stop Recording" : "Record Audio"}
                </Button>

                <Button
                  onClick={handleSendMessage}
                  disabled={!input.trim() || loading}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <SendIcon className="w-4 h-4" />
                      Send
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Delete Single Chat */}
      <AlertDialog open={!!confirmDeleteChatId} onOpenChange={(open) => !open && setConfirmDeleteChatId(null)}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-blue-400">Delete chat?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the selected conversation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmDeleteChatId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={async () => {
                if (confirmDeleteChatId) {
                  await handleDeleteChat(confirmDeleteChatId)
                  setConfirmDeleteChatId(null)
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Clear All Chats */}
      <AlertDialog open={confirmClearAllOpen} onOpenChange={setConfirmClearAllOpen}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-blue-400">Delete all chats?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All conversations will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={async () => {
                await handleDeleteAllChats()
                setConfirmClearAllOpen(false)
              }}
            >
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Download PDF */}
      <AlertDialog open={confirmDownloadOpen} onOpenChange={setConfirmDownloadOpen}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-blue-400">Download chat as PDF?</AlertDialogTitle>
            <AlertDialogDescription>
              The PDF will include all questions and responses with professional formatting.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                setConfirmDownloadOpen(false)
                if (currentChat) {
                  downloadPdfForChat(currentChat)
                }
              }}
            >
              Download
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AuthLayout>
  )
}
