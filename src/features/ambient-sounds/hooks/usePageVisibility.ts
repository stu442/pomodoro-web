import { useState, useEffect, useRef } from 'react'

interface UsePageVisibilityProps {
  onVisibilityChange?: (isVisible: boolean) => void
  onBecomeVisible?: () => void
  onBecomeHidden?: () => void
}

export const usePageVisibility = ({
  onVisibilityChange,
  onBecomeVisible,
  onBecomeHidden
}: UsePageVisibilityProps = {}) => {
  const [isVisible, setIsVisible] = useState(!document.hidden)
  const [hiddenTime, setHiddenTime] = useState<number | null>(null)
  const wasPlayingRef = useRef<boolean>(false)

  useEffect(() => {
    const handleVisibilityChange = () => {
      const visible = !document.hidden
      setIsVisible(visible)

      if (visible) {
        // Page became visible
        const timeHidden = hiddenTime ? Date.now() - hiddenTime : 0
        setHiddenTime(null)
        
        // Notify with time hidden
        onBecomeVisible?.()
        onVisibilityChange?.(true)
        
        console.log(`Page became visible after ${Math.round(timeHidden / 1000)}s hidden`)
      } else {
        // Page became hidden
        setHiddenTime(Date.now())
        onBecomeHidden?.()
        onVisibilityChange?.(false)
        
        console.log('Page became hidden')
      }
    }

    // Listen for visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Also listen for page focus/blur as additional safeguard
    const handleFocus = () => {
      if (document.hidden) return // Don't override visibility API
      setIsVisible(true)
      onVisibilityChange?.(true)
    }

    const handleBlur = () => {
      if (!document.hidden) return // Don't override visibility API
      setIsVisible(false)
      onVisibilityChange?.(false)
    }

    window.addEventListener('focus', handleFocus)
    window.addEventListener('blur', handleBlur)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('blur', handleBlur)
    }
  }, [onVisibilityChange, onBecomeVisible, onBecomeHidden, hiddenTime])

  return {
    isVisible,
    hiddenTime,
    getTimeHidden: () => hiddenTime ? Date.now() - hiddenTime : 0,
    wasPlayingRef
  }
}