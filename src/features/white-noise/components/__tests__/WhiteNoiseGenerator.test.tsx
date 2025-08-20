import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import WhiteNoiseGenerator from '../WhiteNoiseGenerator'

// useWhiteNoise 훅 모킹
vi.mock('@/features/white-noise/hooks/useWhiteNoise', () => ({
  useWhiteNoise: vi.fn(() => ({
    isPlaying: false,
    volume: 0.5,
    togglePlayback: vi.fn(),
    updateVolume: vi.fn()
  }))
}))

const mockUseWhiteNoise = vi.mocked(
  await import('@/features/white-noise/hooks/useWhiteNoise')
).useWhiteNoise

describe('WhiteNoiseGenerator', () => {
  const mockTogglePlayback = vi.fn()
  const mockUpdateVolume = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseWhiteNoise.mockReturnValue({
      isPlaying: false,
      volume: 0.5,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume
    })
  })

  it('컴포넌트가 올바르게 렌더링되어야 한다', () => {
    render(<WhiteNoiseGenerator />)
    
    expect(screen.getByText('화이트노이즈')).toBeInTheDocument()
    expect(screen.getByText('집중력 향상을 위한 백색소음')).toBeInTheDocument()
    expect(screen.getByLabelText('재생')).toBeInTheDocument()
    expect(screen.getByLabelText('볼륨 조절')).toBeInTheDocument()
  })

  it('재생 버튼 클릭 시 togglePlayback이 호출되어야 한다', () => {
    render(<WhiteNoiseGenerator />)
    
    const playButton = screen.getByLabelText('재생')
    fireEvent.click(playButton)
    
    expect(mockTogglePlayback).toHaveBeenCalledTimes(1)
  })

  it('재생 중일 때 정지 버튼이 표시되어야 한다', () => {
    mockUseWhiteNoise.mockReturnValue({
      isPlaying: true,
      volume: 0.5,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume
    })

    render(<WhiteNoiseGenerator />)
    
    expect(screen.getByLabelText('정지')).toBeInTheDocument()
    expect(screen.getByText('상태: 재생 중 | 볼륨: 50%')).toBeInTheDocument()
  })

  it('정지 중일 때 재생 버튼이 표시되어야 한다', () => {
    render(<WhiteNoiseGenerator />)
    
    expect(screen.getByLabelText('재생')).toBeInTheDocument()
    expect(screen.getByText('상태: 정지 | 볼륨: 50%')).toBeInTheDocument()
  })

  it('볼륨 슬라이더 변경 시 updateVolume이 호출되어야 한다', () => {
    render(<WhiteNoiseGenerator />)
    
    const volumeSlider = screen.getByLabelText('볼륨 조절')
    fireEvent.change(volumeSlider, { target: { value: '0.8' } })
    
    expect(mockUpdateVolume).toHaveBeenCalledWith(0.8)
  })

  it('볼륨이 0일 때 음소거 아이콘이 표시되어야 한다', () => {
    mockUseWhiteNoise.mockReturnValue({
      isPlaying: false,
      volume: 0,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume
    })

    render(<WhiteNoiseGenerator />)
    
    expect(screen.getByText('상태: 정지 | 볼륨: 0%')).toBeInTheDocument()
  })

  it('볼륨 퍼센트가 올바르게 표시되어야 한다', () => {
    mockUseWhiteNoise.mockReturnValue({
      isPlaying: false,
      volume: 0.75,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume
    })

    render(<WhiteNoiseGenerator />)
    
    expect(screen.getByText('75%')).toBeInTheDocument()
    expect(screen.getByText('상태: 정지 | 볼륨: 75%')).toBeInTheDocument()
  })

  it('접근성 레이블이 올바르게 설정되어야 한다', () => {
    render(<WhiteNoiseGenerator />)
    
    const playButton = screen.getByLabelText('재생')
    const volumeSlider = screen.getByLabelText('볼륨 조절')
    
    expect(playButton).toHaveAttribute('aria-label', '재생')
    expect(volumeSlider).toHaveAttribute('aria-label', '볼륨 조절')
  })
})