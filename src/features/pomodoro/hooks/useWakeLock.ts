import { useState, useEffect, useRef } from 'react'

interface UseWakeLockOptions {
  enabled?: boolean
  onError?: (error: Error) => void
  onStatusChange?: (isActive: boolean) => void
}

export const useWakeLock = ({ 
  enabled = false, 
  onError,
  onStatusChange 
}: UseWakeLockOptions = {}) => {
  const [isSupported, setIsSupported] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)

  // Check if Wake Lock API is supported
  useEffect(() => {
    setIsSupported('wakeLock' in navigator)
  }, [])

  // Handle visibility change - wake lock is released when page becomes hidden
  useEffect(() => {
    if (!isSupported) return

    const handleVisibilityChange = () => {
      if (wakeLockRef.current !== null && document.visibilityState === 'visible') {
        // Try to reacquire wake lock when page becomes visible again
        if (enabled && !wakeLockRef.current) {
          requestWakeLock()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [isSupported, enabled])

  const requestWakeLock = async () => {
    if (!isSupported) {
      const errorMsg = 'Wake Lock API is not supported in this browser'
      setError(errorMsg)
      onError?.(new Error(errorMsg))
      return false
    }

    try {
      wakeLockRef.current = await navigator.wakeLock.request('screen')
      setIsActive(true)
      setError(null)
      onStatusChange?.(true)

      // Handle wake lock release
      wakeLockRef.current.addEventListener('release', () => {
        console.log('Wake lock released')
        setIsActive(false)
        onStatusChange?.(false)
        wakeLockRef.current = null
      })

      console.log('Wake lock acquired')
      return true
    } catch (err) {
      const error = err as Error
      console.error('Failed to acquire wake lock:', error)
      setError(error.message)
      onError?.(error)
      return false
    }
  }

  const releaseWakeLock = async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release()
        wakeLockRef.current = null
        setIsActive(false)
        onStatusChange?.(false)
        console.log('Wake lock released manually')
      } catch (err) {
        console.error('Failed to release wake lock:', err)
      }
    }
  }

  // Handle enabled state changes
  useEffect(() => {
    if (enabled && !isActive && isSupported) {
      requestWakeLock()
    } else if (!enabled && isActive) {
      releaseWakeLock()
    }
  }, [enabled, isActive, isSupported])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release()
        wakeLockRef.current = null
      }
    }
  }, [])

  return {
    isSupported,
    isActive,
    error,
    requestWakeLock,
    releaseWakeLock
  }
}