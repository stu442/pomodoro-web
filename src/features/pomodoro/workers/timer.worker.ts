export interface TimerWorkerMessage {
  type: 'START' | 'PAUSE' | 'RESET' | 'SYNC'
  payload?: {
    duration?: number
    startTime?: number
    pausedTime?: number
  }
}

export interface TimerWorkerResponse {
  type: 'TICK' | 'COMPLETE' | 'STATUS'
  payload: {
    timeLeft: number
    isRunning: boolean
    actualElapsed?: number
  }
}

let timerId: ReturnType<typeof setInterval> | null = null
let startTime = 0
let duration = 0
let pausedTime = 0
let isRunning = false

self.onmessage = (event: MessageEvent<TimerWorkerMessage>) => {
  const { type, payload } = event.data

  switch (type) {
    case 'START':
      if (payload?.duration) {
        duration = payload.duration * 1000 // Convert to milliseconds
        startTime = Date.now() - (pausedTime || 0)
        isRunning = true
        pausedTime = 0
        
        // Start the timer
        if (timerId) clearInterval(timerId)
        timerId = setInterval(() => {
          const now = Date.now()
          const elapsed = now - startTime
          const timeLeft = Math.max(0, duration - elapsed)
          
          if (timeLeft <= 0) {
            isRunning = false
            if (timerId) clearInterval(timerId)
            self.postMessage({
              type: 'COMPLETE',
              payload: { timeLeft: 0, isRunning: false }
            } as TimerWorkerResponse)
          } else {
            self.postMessage({
              type: 'TICK',
              payload: { timeLeft: Math.ceil(timeLeft / 1000), isRunning: true }
            } as TimerWorkerResponse)
          }
        }, 100) // Check every 100ms for smooth updates
      } else if (isRunning && timerId) {
        // Resume from pause
        startTime = Date.now() - pausedTime
        isRunning = true
        pausedTime = 0
      }
      break

    case 'PAUSE':
      if (isRunning && timerId) {
        const now = Date.now()
        pausedTime = now - startTime
        isRunning = false
        if (timerId) clearInterval(timerId)
        timerId = null
        
        self.postMessage({
          type: 'STATUS',
          payload: { 
            timeLeft: Math.ceil(Math.max(0, duration - pausedTime) / 1000), 
            isRunning: false 
          }
        } as TimerWorkerResponse)
      }
      break

    case 'RESET':
      isRunning = false
      startTime = 0
      pausedTime = 0
      if (timerId) {
        clearInterval(timerId)
        timerId = null
      }
      
      self.postMessage({
        type: 'STATUS',
        payload: { timeLeft: duration / 1000, isRunning: false }
      } as TimerWorkerResponse)
      break

    case 'SYNC':
      // Handle sync when page becomes visible again
      if (isRunning && startTime > 0) {
        const now = Date.now()
        const elapsed = now - startTime
        const timeLeft = Math.max(0, duration - elapsed)
        
        if (timeLeft <= 0) {
          isRunning = false
          if (timerId) clearInterval(timerId)
          self.postMessage({
            type: 'COMPLETE',
            payload: { timeLeft: 0, isRunning: false, actualElapsed: elapsed }
          } as TimerWorkerResponse)
        } else {
          self.postMessage({
            type: 'STATUS',
            payload: { 
              timeLeft: Math.ceil(timeLeft / 1000), 
              isRunning: true,
              actualElapsed: elapsed
            }
          } as TimerWorkerResponse)
        }
      }
      break
  }
}