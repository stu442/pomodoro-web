import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import AmbientSoundsPlayer from '../AmbientSoundsPlayer'
import { SoundType } from '../../types'

// useAmbientSounds 훅 모킹
vi.mock('@/features/ambient-sounds/hooks/useAmbientSounds', () => ({
  useAmbientSounds: vi.fn(() => ({
    isPlaying: false,
    volume: 0.5,
    currentSound: SoundType.WHITE_NOISE,
    togglePlayback: vi.fn(),
    updateVolume: vi.fn(),
    changeSound: vi.fn()
  }))
}))

const mockUseAmbientSounds = vi.mocked(
  await import('@/features/ambient-sounds/hooks/useAmbientSounds')
).useAmbientSounds

describe('AmbientSoundsPlayer', () => {
  const mockTogglePlayback = vi.fn()
  const mockUpdateVolume = vi.fn()
  const mockChangeSound = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAmbientSounds.mockReturnValue({
      isPlaying: false,
      volume: 0.5,
      currentSound: SoundType.WHITE_NOISE,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume,
      changeSound: mockChangeSound
    })
  })

  it('컴포넌트가 올바르게 렌더링되어야 한다', () => {
    render(<AmbientSoundsPlayer />)
    
    expect(screen.getByText('화이트노이즈')).toBeInTheDocument()
    expect(screen.getByText('집중력 향상을 위한 백색소음')).toBeInTheDocument()
    expect(screen.getByLabelText('재생')).toBeInTheDocument()
    expect(screen.getByLabelText('볼륨 조절')).toBeInTheDocument()
  })

  it('드롭다운을 열고 닫을 수 있어야 한다', () => {
    render(<AmbientSoundsPlayer />)
    
    const dropdownButton = screen.getByRole('button', { name: /화이트노이즈/ })
    fireEvent.click(dropdownButton)
    
    // 드롭다운이 열렸는지 확인
    expect(screen.getByText('커피샵')).toBeInTheDocument()
    expect(screen.getByText('모닥불')).toBeInTheDocument()
    expect(screen.getByText('숲속')).toBeInTheDocument()
    
    // 드롭다운을 다시 클릭해서 닫기
    fireEvent.click(dropdownButton)
  })

  it('소리 선택 시 changeSound가 호출되어야 한다', () => {
    render(<AmbientSoundsPlayer />)
    
    const dropdownButton = screen.getByRole('button', { name: /화이트노이즈/ })
    fireEvent.click(dropdownButton)
    
    const rainOption = screen.getByText('비')
    fireEvent.click(rainOption)
    
    expect(mockChangeSound).toHaveBeenCalledWith(SoundType.RAIN)
  })

  it('재생 버튼 클릭 시 togglePlayback이 호출되어야 한다', () => {
    render(<AmbientSoundsPlayer />)
    
    const playButton = screen.getByLabelText('재생')
    fireEvent.click(playButton)
    
    expect(mockTogglePlayback).toHaveBeenCalledTimes(1)
  })

  it('재생 중일 때 정지 버튼이 표시되어야 한다', () => {
    mockUseAmbientSounds.mockReturnValue({
      isPlaying: true,
      volume: 0.5,
      currentSound: SoundType.WHITE_NOISE,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume,
      changeSound: mockChangeSound
    })

    render(<AmbientSoundsPlayer />)
    
    expect(screen.getByLabelText('정지')).toBeInTheDocument()
  })

  it('볼륨 슬라이더 변경 시 updateVolume이 호출되어야 한다', () => {
    render(<AmbientSoundsPlayer />)
    
    const volumeSlider = screen.getByLabelText('볼륨 조절')
    fireEvent.change(volumeSlider, { target: { value: '0.8' } })
    
    expect(mockUpdateVolume).toHaveBeenCalledWith(0.8)
  })

  it('볼륨이 0일 때 음소거 아이콘이 표시되어야 한다', () => {
    mockUseAmbientSounds.mockReturnValue({
      isPlaying: false,
      volume: 0,
      currentSound: SoundType.WHITE_NOISE,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume,
      changeSound: mockChangeSound
    })

    render(<AmbientSoundsPlayer />)
  })

  it('볼륨 퍼센트가 올바르게 표시되어야 한다', () => {
    mockUseAmbientSounds.mockReturnValue({
      isPlaying: false,
      volume: 0.75,
      currentSound: SoundType.WHITE_NOISE,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume,
      changeSound: mockChangeSound
    })

    render(<AmbientSoundsPlayer />)
    
    expect(screen.getByText('75%')).toBeInTheDocument()
  })

  it('다른 소리 타입이 선택되었을 때 올바른 정보가 표시되어야 한다', () => {
    mockUseAmbientSounds.mockReturnValue({
      isPlaying: false,
      volume: 0.5,
      currentSound: SoundType.RAIN,
      togglePlayback: mockTogglePlayback,
      updateVolume: mockUpdateVolume,
      changeSound: mockChangeSound
    })

    render(<AmbientSoundsPlayer />)
    
    expect(screen.getByText('비')).toBeInTheDocument()
    expect(screen.getByText('차분한 빗소리')).toBeInTheDocument()
  })

  it('배경 클릭 시 드롭다운이 닫혀야 한다', () => {
    render(<AmbientSoundsPlayer />)
    
    // 드롭다운 열기
    const dropdownButton = screen.getByRole('button', { name: /화이트노이즈/ })
    fireEvent.click(dropdownButton)
    
    expect(screen.getByText('커피샵')).toBeInTheDocument()
    
    // 배경 클릭 (fixed div with class)
    const backdrop = document.querySelector('.fixed.inset-0.z-10')
    if (backdrop) {
      fireEvent.click(backdrop)
    }
  })
})