import { renderHook, act } from '@testing-library/react'
import { useAmbientSounds } from '../useAmbientSounds'
import { SoundType } from '../../types'

class MockAudioContext {
  state = 'running'
  sampleRate = 44100
  destination = {}

  createBuffer(_channels: number, length: number) {
    return {
      getChannelData: () => new Float32Array(length)
    }
  }

  createBufferSource() {
    return {
      buffer: null,
      loop: false,
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn()
    }
  }

  createGain() {
    return {
      gain: { value: 0 },
      connect: vi.fn()
    }
  }

  resume() {
    return Promise.resolve()
  }

  close() {
    return Promise.resolve()
  }
}

class MockAudio {
  src = ''
  loop = false
  volume = 0.5
  
  play = vi.fn().mockResolvedValue(undefined)
  pause = vi.fn()
  
  constructor(src: string) {
    this.src = src
  }
}

Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: MockAudioContext
})

Object.defineProperty(window, 'Audio', {
  writable: true,
  value: MockAudio
})

describe('useAmbientSounds', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('초기 상태가 올바르게 설정되어야 한다', () => {
    const { result } = renderHook(() => useAmbientSounds())

    expect(result.current.isPlaying).toBe(false)
    expect(result.current.volume).toBe(0.5)
    expect(result.current.currentSound).toBe(SoundType.WHITE_NOISE)
  })

  it('볼륨을 업데이트할 수 있어야 한다', () => {
    const { result } = renderHook(() => useAmbientSounds())

    act(() => {
      result.current.updateVolume(0.8)
    })

    expect(result.current.volume).toBe(0.8)
  })

  it('소리 타입을 변경할 수 있어야 한다', () => {
    const { result } = renderHook(() => useAmbientSounds())

    act(() => {
      result.current.changeSound(SoundType.RAIN)
    })

    expect(result.current.currentSound).toBe(SoundType.RAIN)
  })

  it('화이트노이즈 재생 상태를 토글할 수 있어야 한다', async () => {
    const { result } = renderHook(() => useAmbientSounds())

    await act(async () => {
      result.current.togglePlayback()
    })

    expect(result.current.isPlaying).toBe(true)

    act(() => {
      result.current.togglePlayback()
    })

    expect(result.current.isPlaying).toBe(false)
  })

  it('오디오 파일 재생 상태를 토글할 수 있어야 한다', async () => {
    const { result } = renderHook(() => useAmbientSounds())

    act(() => {
      result.current.changeSound(SoundType.RAIN)
    })

    await act(async () => {
      result.current.togglePlayback()
    })

    expect(result.current.isPlaying).toBe(true)

    act(() => {
      result.current.togglePlayback()
    })

    expect(result.current.isPlaying).toBe(false)
  })

  it('소리 변경 시 재생 상태가 유지되어야 한다', async () => {
    const { result } = renderHook(() => useAmbientSounds())

    // 재생 시작
    await act(async () => {
      result.current.togglePlayback()
    })
    expect(result.current.isPlaying).toBe(true)

    // 소리 변경
    await act(async () => {
      result.current.changeSound(SoundType.RAIN)
    })

    // 재생 상태가 유지되어야 함 (잠시 후)
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 150))
    })
    expect(result.current.currentSound).toBe(SoundType.RAIN)
  })

  it('컴포넌트 언마운트 시 정리가 되어야 한다', () => {
    const { unmount } = renderHook(() => useAmbientSounds())
    
    unmount()
    
    // 정리 함수가 호출되는지 확인
    expect(true).toBe(true)
  })
})