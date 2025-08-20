import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { usePomodoroTimer } from '../usePomodoroTimer'

describe('usePomodoroTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should initialize with default values', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    expect(result.current.currentSession).toBe('work')
    expect(result.current.timeLeft).toBe(25 * 60) // 25 minutes in seconds
    expect(result.current.isRunning).toBe(false)
    expect(result.current.settings).toEqual({
      work: 25,
      break: 5,
      longBreak: 15,
    })
  })

  it('should format time correctly', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    expect(result.current.formatTime(0)).toBe('00:00')
    expect(result.current.formatTime(59)).toBe('00:59')
    expect(result.current.formatTime(60)).toBe('01:00')
    expect(result.current.formatTime(1500)).toBe('25:00')
  })

  it('should start and pause timer', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    act(() => {
      result.current.startTimer()
    })
    expect(result.current.isRunning).toBe(true)

    act(() => {
      result.current.pauseTimer()
    })
    expect(result.current.isRunning).toBe(false)
  })

  it('should reset timer to current session time', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    act(() => {
      result.current.startTimer()
    })

    act(() => {
      vi.advanceTimersByTime(5000) // 5 seconds
    })

    expect(result.current.timeLeft).toBe(25 * 60 - 5)

    act(() => {
      result.current.resetTimer()
    })

    expect(result.current.timeLeft).toBe(25 * 60)
    expect(result.current.isRunning).toBe(false)
  })

  it('should switch sessions correctly', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    act(() => {
      result.current.switchSession('break')
    })

    expect(result.current.currentSession).toBe('break')
    expect(result.current.timeLeft).toBe(5 * 60)
    expect(result.current.isRunning).toBe(false)

    act(() => {
      result.current.switchSession('longBreak')
    })

    expect(result.current.currentSession).toBe('longBreak')
    expect(result.current.timeLeft).toBe(15 * 60)
  })

  it('should update settings correctly', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    act(() => {
      result.current.updateSetting('work', 30)
    })

    expect(result.current.settings.work).toBe(30)
    expect(result.current.timeLeft).toBe(30 * 60) // Should update current time if not running

    act(() => {
      result.current.startTimer()
      result.current.updateSetting('work', 35)
    })

    expect(result.current.settings.work).toBe(35)
    expect(result.current.timeLeft).toBe(35 * 60) // Time remains as 35 * 60 because settings were updated
  })

  it('should not allow invalid time settings', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    act(() => {
      result.current.updateSetting('work', 0) // Too low
    })
    expect(result.current.settings.work).toBe(25) // Should remain unchanged

    act(() => {
      result.current.updateSetting('work', 1000) // Too high
    })
    expect(result.current.settings.work).toBe(25) // Should remain unchanged

    act(() => {
      result.current.updateSetting('work', 1) // Valid minimum
    })
    expect(result.current.settings.work).toBe(1)

    act(() => {
      result.current.updateSetting('work', 999) // Valid maximum
    })
    expect(result.current.settings.work).toBe(999)
  })

  it('should countdown timer when running', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    act(() => {
      result.current.startTimer()
    })

    expect(result.current.timeLeft).toBe(25 * 60)

    act(() => {
      vi.advanceTimersByTime(1000) // 1 second
    })

    expect(result.current.timeLeft).toBe(25 * 60 - 1)

    act(() => {
      vi.advanceTimersByTime(5000) // 5 more seconds
    })

    expect(result.current.timeLeft).toBe(25 * 60 - 6)
  })

  it('should stop timer when reaching zero', () => {
    const { result } = renderHook(() => usePomodoroTimer())

    act(() => {
      result.current.updateSetting('work', 1) // 1 minute
    })

    act(() => {
      result.current.switchSession('work')
    })

    expect(result.current.timeLeft).toBe(60)

    act(() => {
      result.current.startTimer()
    })

    expect(result.current.isRunning).toBe(true)

    act(() => {
      vi.advanceTimersByTime(60000) // 60 seconds
    })

    expect(result.current.timeLeft).toBe(0)
    expect(result.current.isRunning).toBe(false)
  })
})