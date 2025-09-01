import { useState, useEffect, useCallback } from 'react'

interface UsePageVisibilityOptions {
  onVisibilityChange?: (isVisible: boolean, hiddenTime?: number) => void
}

export const usePageVisibility = ({ onVisibilityChange }: UsePageVisibilityOptions = {}) => {
  const [isVisible, setIsVisible] = useState(!document.hidden)
  const [hiddenTimestamp, setHiddenTimestamp] = useState<number | null>(null)

  const handleVisibilityChange = useCallback(() => {
    const visible = !document.hidden

    if (!visible) {
      // Page is becoming hidden
      const timestamp = Date.now()
      setHiddenTimestamp(timestamp)
      setIsVisible(false)
      onVisibilityChange?.(false)
    } else {
      // Page is becoming visible
      const hiddenDuration = hiddenTimestamp ? Date.now() - hiddenTimestamp : 0
      setHiddenTimestamp(null)
      setIsVisible(true)
      onVisibilityChange?.(true, hiddenDuration)
    }
  }, [hiddenTimestamp, onVisibilityChange])

  useEffect(() => {
    // Check if Page Visibility API is supported
    if (typeof document.hidden === 'undefined') {
      console.warn('Page Visibility API is not supported in this browser')
      return
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [handleVisibilityChange])

  // Handle focus/blur events as fallback for older browsers
  useEffect(() => {
    const handleFocus = () => {
      if (!isVisible) {
        const hiddenDuration = hiddenTimestamp ? Date.now() - hiddenTimestamp : 0
        setHiddenTimestamp(null)
        setIsVisible(true)
        onVisibilityChange?.(true, hiddenDuration)
      }
    }

    const handleBlur = () => {
      if (isVisible) {
        const timestamp = Date.now()
        setHiddenTimestamp(timestamp)
        setIsVisible(false)
        onVisibilityChange?.(false)
      }
    }

    window.addEventListener('focus', handleFocus)
    window.addEventListener('blur', handleBlur)

    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('blur', handleBlur)
    }
  }, [isVisible, hiddenTimestamp, onVisibilityChange])

  return {
    isVisible,
    hiddenTimestamp
  }
}