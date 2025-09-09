import { useState, useEffect, useCallback, useRef } from 'react'

export type PushPermission = 'default' | 'granted' | 'denied'

export interface PushSubscriptionState {
  permission: PushPermission
  isSupported: boolean
  isSubscribed: boolean
  subscription: PushSubscription | null
  currentSessionId: string | null
}

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export const usePushSubscription = () => {
  const [state, setState] = useState<PushSubscriptionState>({
    permission: 'default',
    isSupported: false,
    isSubscribed: false,
    subscription: null,
    currentSessionId: null
  })

  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null)

  // Initialize push notification support check
  useEffect(() => {
    const checkSupport = async () => {
      const isSupported = 'serviceWorker' in navigator && 
                         'PushManager' in window && 
                         'Notification' in window

      if (isSupported) {
        try {
          // Get service worker registration
          const registration = await navigator.serviceWorker.ready
          swRegistrationRef.current = registration

          // Check existing subscription
          const existingSubscription = await registration.pushManager.getSubscription()
          
          setState(prev => ({
            ...prev,
            permission: Notification.permission as PushPermission,
            isSupported: true,
            isSubscribed: !!existingSubscription,
            subscription: existingSubscription
          }))
        } catch (error) {
          console.error('Error checking push subscription:', error)
          setState(prev => ({
            ...prev,
            isSupported: false,
            permission: 'denied'
          }))
        }
      } else {
        setState(prev => ({
          ...prev,
          isSupported: false,
          permission: 'denied'
        }))
      }
    }

    checkSupport()
  }, [])

  const requestPermission = useCallback(async (): Promise<PushPermission> => {
    if (!state.isSupported) {
      return 'denied'
    }

    try {
      const permission = await Notification.requestPermission()
      setState(prev => ({
        ...prev,
        permission: permission as PushPermission
      }))
      return permission as PushPermission
    } catch (error) {
      console.error('Failed to request notification permission:', error)
      return 'denied'
    }
  }, [state.isSupported])

  const subscribe = useCallback(async (): Promise<PushSubscription | null> => {
    if (!state.isSupported || !swRegistrationRef.current) {
      console.error('Push notifications not supported or SW not ready')
      return null
    }

    if (state.permission !== 'granted') {
      const permission = await requestPermission()
      if (permission !== 'granted') {
        return null
      }
    }

    try {
      const applicationServerKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      const subscription = await swRegistrationRef.current.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      })

      setState(prev => ({
        ...prev,
        isSubscribed: true,
        subscription: subscription
      }))

      console.debug('Push subscription created')
      return subscription
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error)
      return null
    }
  }, [state.isSupported, state.permission, requestPermission])

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!state.subscription) {
      return true
    }

    try {
      await state.subscription.unsubscribe()
      setState(prev => ({
        ...prev,
        isSubscribed: false,
        subscription: null
      }))
      return true
    } catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error)
      return false
    }
  }, [state.subscription])

  const scheduleNotification = useCallback(async (
    sessionType: 'work' | 'break', 
    durationMinutes: number
  ): Promise<string | null> => {
    try {
      // Ensure we have a subscription
      let subscription = state.subscription
      if (!subscription) {
        subscription = await subscribe()
        if (!subscription) {
          throw new Error('Failed to create push subscription')
        }
      }

      // Send to server
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          sessionType,
          durationMinutes
        })
      })

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const result = await response.json()
      
      if (result.success) {
        setState(prev => ({
          ...prev,
          currentSessionId: result.sessionId
        }))
        console.log('Notification scheduled:', result.sessionId)
        return result.sessionId
      } else {
        throw new Error(result.error || 'Failed to schedule notification')
      }
    } catch (error) {
      console.error('Failed to schedule notification:', error)
      return null
    }
  }, [state.subscription, subscribe])

  const cancelNotification = useCallback(async (sessionId?: string): Promise<boolean> => {
    const targetSessionId = sessionId || state.currentSessionId
    
    if (!targetSessionId) {
      console.warn('No session ID to cancel')
      return true
    }

    try {
      const response = await fetch('/api/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          sessionId: targetSessionId
        })
      })

      if (response.ok) {
        setState(prev => ({
          ...prev,
          currentSessionId: prev.currentSessionId === targetSessionId ? null : prev.currentSessionId
        }))
        console.log('Notification cancelled:', targetSessionId)
        return true
      } else {
        console.error('Failed to cancel notification:', response.status)
        return false
      }
    } catch (error) {
      console.error('Failed to cancel notification:', error)
      return false
    }
  }, [state.currentSessionId])

  return {
    ...state,
    requestPermission,
    subscribe,
    unsubscribe,
    scheduleNotification,
    cancelNotification
  }
}