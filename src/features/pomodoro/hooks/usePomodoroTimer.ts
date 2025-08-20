import { useState, useEffect, useCallback } from 'react'

export type SessionType = 'work' | 'break' | 'longBreak'

export interface TimerSettings {
  work: number
  break: number
  longBreak: number
}

export interface PomodoroTimerState {
  currentSession: SessionType
  timeLeft: number
  isRunning: boolean
  settings: TimerSettings
}

const DEFAULT_SETTINGS: TimerSettings = {
  work: 25,
  break: 5,
  longBreak: 15,
}

export const usePomodoroTimer = () => {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS)
  const [currentSession, setCurrentSession] = useState<SessionType>('work')
  const [timeLeft, setTimeLeft] = useState(settings.work * 60)
  const [isRunning, setIsRunning] = useState(false)

  const formatTime = useCallback((seconds: number): string => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }, [])

  const updateSetting = useCallback((sessionType: SessionType, minutes: number) => {
    if (minutes < 1 || minutes > 999) return
    
    setSettings(prev => ({
      ...prev,
      [sessionType]: minutes
    }))
    
    if (sessionType === currentSession && !isRunning) {
      setTimeLeft(minutes * 60)
    }
  }, [currentSession, isRunning])

  const switchSession = useCallback((sessionType: SessionType) => {
    setCurrentSession(sessionType)
    setTimeLeft(settings[sessionType] * 60)
    setIsRunning(false)
  }, [settings])

  const startTimer = useCallback(() => {
    setIsRunning(true)
  }, [])

  const pauseTimer = useCallback(() => {
    setIsRunning(false)
  }, [])

  const resetTimer = useCallback(() => {
    setIsRunning(false)
    setTimeLeft(settings[currentSession] * 60)
  }, [settings, currentSession])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft])

  // Update document title with timer
  useEffect(() => {
    const formattedTime = formatTime(timeLeft)
    
    if (isRunning) {
      document.title = `[${formattedTime}] pomoSpace`
    } else {
      document.title = 'pomoSpace'
    }

    // Cleanup on unmount
    return () => {
      document.title = 'pomoSpace'
    }
  }, [timeLeft, isRunning, formatTime])

  const state: PomodoroTimerState = {
    currentSession,
    timeLeft,
    isRunning,
    settings,
  }

  return {
    ...state,
    formatTime,
    updateSetting,
    switchSession,
    startTimer,
    pauseTimer,
    resetTimer,
    formattedTime: formatTime(timeLeft),
  }
}