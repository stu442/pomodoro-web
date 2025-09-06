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
    settings: { work: 25, break: 5 },
    formattedTime: '25:00',
    updateSetting: vi.fn(),
    switchSession: vi.fn(),
    startTimer: vi.fn(),
    pauseTimer: vi.fn(),
    resetTimer: vi.fn(),
    formatTime: vi.fn(),
    pushNotifications: {
      isSupported: true,
      permission: 'granted' as const,
      isSubscribed: false,
      requestPermission: vi.fn(),
      currentSessionId: null,
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockUsePomodoroTimer.mockReturnValue(mockHookReturn)
  })

  it('포맷된 시간으로 타이머 디스플레이를 렌더링해야 한다', () => {
    render(<PomodoroTimer />)
    
    expect(screen.getByText('25:00')).toBeInTheDocument()
    expect(screen.getByText('작업 세션')).toBeInTheDocument()
  })

  it('모든 세션 타입 버튼을 렌더링해야 한다', () => {
    render(<PomodoroTimer />)
    
    expect(screen.getByRole('button', { name: '작업' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '휴식' })).toBeInTheDocument()
  })

  it('현재 세션 버튼을 하이라이트해야 한다', () => {
    render(<PomodoroTimer />)
    
    const workButton = screen.getByRole('button', { name: '작업' })
    expect(workButton).toHaveClass('bg-blue-500', 'text-white')
  })

  it('세션 버튼 클릭 시 switchSession을 호출해야 한다', () => {
    render(<PomodoroTimer />)
    
    const breakButton = screen.getByRole('button', { name: '휴식' })
    fireEvent.click(breakButton)
    
    expect(mockHookReturn.switchSession).toHaveBeenCalledWith('break')
  })

  it('타이머가 실행중이 아닐 때 재생 버튼을 보여줘야 한다', () => {
    render(<PomodoroTimer />)
    
    const playButton = screen.getByRole('button', { name: /play/i })
    expect(playButton).toBeInTheDocument()
  })

  it('타이머가 실행중일 때 일시정지 버튼을 보여줘야 한다', () => {
    mockUsePomodoroTimer.mockReturnValue({
      ...mockHookReturn,
      isRunning: true,
    })
    
    render(<PomodoroTimer />)
    
    const pauseButton = screen.getByRole('button', { name: /pause/i })
    expect(pauseButton).toBeInTheDocument()
  })

  it('재생 버튼 클릭 시 startTimer를 호출해야 한다', () => {
    render(<PomodoroTimer />)
    
    const playButton = screen.getByRole('button', { name: /play/i })
    fireEvent.click(playButton)
    
    expect(mockHookReturn.startTimer).toHaveBeenCalled()
  })

  it('일시정지 버튼 클릭 시 pauseTimer를 호출해야 한다', () => {
    mockUsePomodoroTimer.mockReturnValue({
      ...mockHookReturn,
      isRunning: true,
    })
    
    render(<PomodoroTimer />)
    
    const pauseButton = screen.getByRole('button', { name: /pause/i })
    fireEvent.click(pauseButton)
    
    expect(mockHookReturn.pauseTimer).toHaveBeenCalled()
  })

  it('리셋 버튼 클릭 시 resetTimer를 호출해야 한다', () => {
    render(<PomodoroTimer />)
    
    const resetButton = screen.getByRole('button', { name: /reset/i })
    fireEvent.click(resetButton)
    
    expect(mockHookReturn.resetTimer).toHaveBeenCalled()
  })

  it('현재 세션의 시간 설정을 표시해야 한다', () => {
    render(<PomodoroTimer />)
    
    expect(screen.getByText('작업 세션')).toBeInTheDocument()
    expect(screen.getByText('25:00')).toBeInTheDocument()
  })

  it('증가 버튼 클릭 시 updateSetting을 호출해야 한다', () => {
    render(<PomodoroTimer />)
    
    const plusButton = screen.getByRole('button', { name: /plus/i })
    fireEvent.click(plusButton)
    
    expect(mockHookReturn.updateSetting).toHaveBeenCalledWith('work', 26)
  })

  it('감소 버튼 클릭 시 updateSetting을 호출해야 한다', () => {
    render(<PomodoroTimer />)
    
    const minusButton = screen.getByRole('button', { name: /minus/i })
    fireEvent.click(minusButton)
    
    expect(mockHookReturn.updateSetting).toHaveBeenCalledWith('work', 24)
  })

  it('최소값일 때 감소 버튼을 비활성화해야 한다', () => {
    mockUsePomodoroTimer.mockReturnValue({
      ...mockHookReturn,
      settings: { work: 1, break: 5 },
    })
    
    render(<PomodoroTimer />)
    
    const minusButton = screen.getByRole('button', { name: /minus/i })
    expect(minusButton).toBeDisabled()
  })

  it('최대값일 때 증가 버튼을 비활성화해야 한다', () => {
    mockUsePomodoroTimer.mockReturnValue({
      ...mockHookReturn,
      settings: { work: 999, break: 5 },
    })
    
    render(<PomodoroTimer />)
    
    const plusButton = screen.getByRole('button', { name: /plus/i })
    expect(plusButton).toBeDisabled()
  })
})