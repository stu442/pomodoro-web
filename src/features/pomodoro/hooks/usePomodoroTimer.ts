import { useState, useEffect, useCallback, useRef } from 'react'
import { usePageVisibility } from './usePageVisibility'
import { usePushSubscription } from './usePushSubscription'
import { type TimerWorkerMessage, type TimerWorkerResponse } from '../workers/timer.worker'

export type SessionType = 'work' | 'break'

export interface TimerSettings {
  work: number
  break: number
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
}

export const usePomodoroTimer = () => {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS)
  const [currentSession, setCurrentSession] = useState<SessionType>('work')
  const [timeLeft, setTimeLeft] = useState(settings.work * 60)
  const [isRunning, setIsRunning] = useState(false)
  
  // Web Worker ref
  const workerRef = useRef<Worker | null>(null)
  
  // Push notifications
  const pushSubscription = usePushSubscription()

  const formatTime = useCallback((seconds: number): string => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }, [])

  // Initialize Web Worker
  useEffect(() => {
    workerRef.current = new Worker(
      new URL('../workers/timer.worker.ts', import.meta.url),
      { type: 'module' }
    )

    workerRef.current.onmessage = (event: MessageEvent<TimerWorkerResponse>) => {
      const { type, payload } = event.data
      
      switch (type) {
        case 'TICK':
          setTimeLeft(payload.timeLeft)
          setIsRunning(payload.isRunning)
          break
        case 'COMPLETE':
          setTimeLeft(0)
          setIsRunning(false)
          break
        case 'STATUS':
          setTimeLeft(payload.timeLeft)
          setIsRunning(payload.isRunning)
          break
      }
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate()
      }
    }
  }, [currentSession])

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

  const startTimer = useCallback(async () => {
    if (workerRef.current) {
      workerRef.current.postMessage({
        type: 'START',
        payload: { duration: timeLeft }
      } as TimerWorkerMessage)
      
      // Schedule push notification
      const durationMinutes = Math.ceil(timeLeft / 60)
      await pushSubscription.scheduleNotification(currentSession, durationMinutes)
    }
  }, [timeLeft, currentSession, pushSubscription])

  const pauseTimer = useCallback(async () => {
    if (workerRef.current) {
      workerRef.current.postMessage({
        type: 'PAUSE'
      } as TimerWorkerMessage)
      
      // Cancel scheduled notification when pausing
      await pushSubscription.cancelNotification()
    }
  }, [pushSubscription])

  const resetTimer = useCallback(async () => {
    if (workerRef.current) {
      workerRef.current.postMessage({
        type: 'RESET'
      } as TimerWorkerMessage)
    }
    setTimeLeft(settings[currentSession] * 60)
    
    // Cancel any scheduled notification when resetting
    await pushSubscription.cancelNotification()
  }, [settings, currentSession, pushSubscription])

  // Page Visibility API integration
  usePageVisibility({
    onVisibilityChange: (isVisible) => {
      if (isVisible && isRunning && workerRef.current) {
        // Sync timer when page becomes visible
        workerRef.current.postMessage({
          type: 'SYNC'
        } as TimerWorkerMessage)
      }
    }
  })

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
    // Push notification states
    pushNotifications: {
      isSupported: pushSubscription.isSupported,
      permission: pushSubscription.permission,
      isSubscribed: pushSubscription.isSubscribed,
      requestPermission: pushSubscription.requestPermission,
      currentSessionId: pushSubscription.currentSessionId
    }
  }
}