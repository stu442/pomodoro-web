import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import PomodoroTimer from '../PomodoroTimer'

// Mock the hook
vi.mock('@/features/pomodoro/hooks/usePomodoroTimer', () => ({
  usePomodoroTimer: vi.fn(),
}))

const mockUsePomodoroTimer = vi.mocked(
  await import('@/features/pomodoro/hooks/usePomodoroTimer')
).usePomodoroTimer

describe('PomodoroTimer', () => {
  const mockHookReturn = {
    currentSession: 'work' as const,
    timeLeft: 1500,
    isRunning: false,
    settings: { work: 25, break: 5, longBreak: 15 },
    formattedTime: '25:00',
    updateSetting: vi.fn(),
    switchSession: vi.fn(),
    startTimer: vi.fn(),
    pauseTimer: vi.fn(),
    resetTimer: vi.fn(),
    formatTime: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockUsePomodoroTimer.mockReturnValue(mockHookReturn)
  })

  it('should render timer display with formatted time', () => {
    render(<PomodoroTimer />)
    
    expect(screen.getByText('25:00')).toBeInTheDocument()
    expect(screen.getByText('작업 세션')).toBeInTheDocument()
  })

  it('should render all session type buttons', () => {
    render(<PomodoroTimer />)
    
    expect(screen.getByRole('button', { name: '작업' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '휴식' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '긴 휴식' })).toBeInTheDocument()
  })

  it('should highlight current session button', () => {
    render(<PomodoroTimer />)
    
    const workButton = screen.getByRole('button', { name: '작업' })
    expect(workButton).toHaveClass('bg-blue-500', 'text-white')
  })

  it('should call switchSession when session button is clicked', () => {
    render(<PomodoroTimer />)
    
    const breakButton = screen.getByRole('button', { name: '휴식' })
    fireEvent.click(breakButton)
    
    expect(mockHookReturn.switchSession).toHaveBeenCalledWith('break')
  })

  it('should show play button when timer is not running', () => {
    render(<PomodoroTimer />)
    
    const playButton = screen.getByRole('button', { name: /play/i })
    expect(playButton).toBeInTheDocument()
  })

  it('should show pause button when timer is running', () => {
    mockUsePomodoroTimer.mockReturnValue({
      ...mockHookReturn,
      isRunning: true,
    })
    
    render(<PomodoroTimer />)
    
    const pauseButton = screen.getByRole('button', { name: /pause/i })
    expect(pauseButton).toBeInTheDocument()
  })

  it('should call startTimer when play button is clicked', () => {
    render(<PomodoroTimer />)
    
    const playButton = screen.getByRole('button', { name: /play/i })
    fireEvent.click(playButton)
    
    expect(mockHookReturn.startTimer).toHaveBeenCalled()
  })

  it('should call pauseTimer when pause button is clicked', () => {
    mockUsePomodoroTimer.mockReturnValue({
      ...mockHookReturn,
      isRunning: true,
    })
    
    render(<PomodoroTimer />)
    
    const pauseButton = screen.getByRole('button', { name: /pause/i })
    fireEvent.click(pauseButton)
    
    expect(mockHookReturn.pauseTimer).toHaveBeenCalled()
  })

  it('should call resetTimer when reset button is clicked', () => {
    render(<PomodoroTimer />)
    
    const resetButton = screen.getByRole('button', { name: /reset/i })
    fireEvent.click(resetButton)
    
    expect(mockHookReturn.resetTimer).toHaveBeenCalled()
  })

  it('should display time setting for current session', () => {
    render(<PomodoroTimer />)
    
    expect(screen.getByText('작업 시간')).toBeInTheDocument()
    expect(screen.getByText('25분')).toBeInTheDocument()
  })

  it('should call updateSetting when increment button is clicked', () => {
    render(<PomodoroTimer />)
    
    const plusButton = screen.getByRole('button', { name: /plus/i })
    fireEvent.click(plusButton)
    
    expect(mockHookReturn.updateSetting).toHaveBeenCalledWith('work', 26)
  })

  it('should call updateSetting when decrement button is clicked', () => {
    render(<PomodoroTimer />)
    
    const minusButton = screen.getByRole('button', { name: /minus/i })
    fireEvent.click(minusButton)
    
    expect(mockHookReturn.updateSetting).toHaveBeenCalledWith('work', 24)
  })

  it('should disable decrement button when at minimum value', () => {
    mockUsePomodoroTimer.mockReturnValue({
      ...mockHookReturn,
      settings: { work: 1, break: 5, longBreak: 15 },
    })
    
    render(<PomodoroTimer />)
    
    const minusButton = screen.getByRole('button', { name: /minus/i })
    expect(minusButton).toBeDisabled()
  })

  it('should disable increment button when at maximum value', () => {
    mockUsePomodoroTimer.mockReturnValue({
      ...mockHookReturn,
      settings: { work: 999, break: 5, longBreak: 15 },
    })
    
    render(<PomodoroTimer />)
    
    const plusButton = screen.getByRole('button', { name: /plus/i })
    expect(plusButton).toBeDisabled()
  })
})