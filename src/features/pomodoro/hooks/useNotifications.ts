import { useState, useEffect, useCallback } from 'react'
import { type SessionType } from './usePomodoroTimer'

interface UseNotificationsOptions {
  enabled?: boolean
}

export const useNotifications = ({ enabled = true }: UseNotificationsOptions = {}) => {
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [isSupported, setIsSupported] = useState(false)

  // Check if Notification API is supported
  useEffect(() => {
    setIsSupported('Notification' in window)
    if ('Notification' in window) {
      setPermission(Notification.permission)
    }
  }, [])

  // Request notification permission
  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      console.warn('Notifications are not supported in this browser')
      return false
    }

    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      return result === 'granted'
    } catch (error) {
      console.error('Failed to request notification permission:', error)
      return false
    }
  }, [isSupported])

  // Send notification
  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!enabled || !isSupported || permission !== 'granted') {
      return null
    }

    try {
      const notification = new Notification(title, {
        icon: '/favicon/favicon-32x32.png',
        badge: '/favicon/favicon-16x16.png',
        tag: 'pomodoro-timer',
        requireInteraction: false,
        ...options
      })

      // Auto close after 5 seconds
      setTimeout(() => {
        if (notification && typeof notification.close === 'function') {
          notification.close()
        }
      }, 5000)

      return notification
    } catch (error) {
      console.error('Failed to send notification:', error)
      return null
    }
  }, [enabled, isSupported, permission])

  // Session completion notification
  const notifySessionComplete = useCallback((sessionType: SessionType, nextSession?: SessionType) => {
    const sessionLabels = {
      work: '작업',
      break: '휴식'
    }

    const title = `${sessionLabels[sessionType]} 시간이 끝났습니다!`
    const body = nextSession 
      ? `이제 ${sessionLabels[nextSession]} 시간입니다.`
      : '새로운 세션을 시작하세요.'

    return sendNotification(title, {
      body,
      icon: sessionType === 'work' ? '/favicon/favicon-32x32.png' : '/favicon/apple-icon-60x60.png'
    })
  }, [sendNotification])

  // Session start notification
  const notifySessionStart = useCallback((sessionType: SessionType, duration: number) => {
    const sessionLabels = {
      work: '작업',
      break: '휴식'
    }

    const title = `${sessionLabels[sessionType]} 시간 시작!`
    const body = `${duration}분 동안 집중하세요.`

    return sendNotification(title, {
      body,
      icon: sessionType === 'work' ? '/favicon/favicon-32x32.png' : '/favicon/apple-icon-60x60.png'
    })
  }, [sendNotification])

  // Auto request permission on first use
  useEffect(() => {
    if (enabled && isSupported && permission === 'default') {
      requestPermission()
    }
  }, [enabled, isSupported, permission, requestPermission])

  return {
    isSupported,
    permission,
    requestPermission,
    sendNotification,
    notifySessionComplete,
    notifySessionStart,
    canNotify: permission === 'granted' && enabled && isSupported
  }
}