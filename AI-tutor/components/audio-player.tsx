"use client"

import { useState, useRef, useEffect } from "react"
import { Play, Pause, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AudioPlayerProps {
  audioUrl: string
  isActive?: boolean
}

export function AudioPlayer({ audioUrl, isActive }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)
    const handleEnded = () => setIsPlaying(false)
    const handleLoadedMetadata = () => setDuration(audio.duration)
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime)

    audio.addEventListener("play", handlePlay)
    audio.addEventListener("pause", handlePause)
    audio.addEventListener("ended", handleEnded)
    audio.addEventListener("loadedmetadata", handleLoadedMetadata)
    audio.addEventListener("timeupdate", handleTimeUpdate)

    return () => {
      audio.removeEventListener("play", handlePlay)
      audio.removeEventListener("pause", handlePause)
      audio.removeEventListener("ended", handleEnded)
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata)
      audio.removeEventListener("timeupdate", handleTimeUpdate)
    }
  }, [])

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
    }
  }

  const formatTime = (time: number) => {
    if (!time) return "0:00"
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  const progressPercent = duration ? (currentTime / duration) * 100 : 0

  return (
    <div className="flex items-center gap-3 mt-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-slate-600 transition">
      <audio ref={audioRef} src={audioUrl} preload="metadata" autoPlay={false} />

      <Button
        onClick={togglePlayPause}
        size="sm"
        className="h-8 w-8 rounded-full p-0 bg-blue-600 hover:bg-blue-700 text-white transition"
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </Button>

      <div className="flex-1 flex items-center gap-2">
        <div
          className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden cursor-pointer hover:bg-slate-600 transition"
          onClick={(e) => {
            if (audioRef.current) {
              const bounds = e.currentTarget.getBoundingClientRect()
              const percent = (e.clientX - bounds.left) / bounds.width
              audioRef.current.currentTime = percent * duration
            }
          }}
        >
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <span className="text-xs text-slate-400 whitespace-nowrap font-mono">
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>

      <Volume2 className="w-4 h-4 text-slate-400" />
    </div>
  )
}
