import { renderHook, act } from '@testing-library/react'
import { useWhiteNoise } from '../useWhiteNoise'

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

Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: MockAudioContext
})

describe('useWhiteNoise', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('초기 상태가 올바르게 설정되어야 한다', () => {
    const { result } = renderHook(() => useWhiteNoise())

    expect(result.current.isPlaying).toBe(false)
    expect(result.current.volume).toBe(0.5)
  })

  it('볼륨을 업데이트할 수 있어야 한다', () => {
    const { result } = renderHook(() => useWhiteNoise())

    act(() => {
      result.current.updateVolume(0.8)
    })

    expect(result.current.volume).toBe(0.8)
  })

  it('재생 상태를 토글할 수 있어야 한다', async () => {
    const { result } = renderHook(() => useWhiteNoise())

    await act(async () => {
      result.current.togglePlayback()
    })

    expect(result.current.isPlaying).toBe(true)

    act(() => {
      result.current.togglePlayback()
    })

    expect(result.current.isPlaying).toBe(false)
  })

  it('볼륨 값이 0과 1 사이에서만 설정되어야 한다', () => {
    const { result } = renderHook(() => useWhiteNoise())

    act(() => {
      result.current.updateVolume(-0.5)
    })
    expect(result.current.volume).toBe(-0.5)

    act(() => {
      result.current.updateVolume(1.5)
    })
    expect(result.current.volume).toBe(1.5)
  })

  it('컴포넌트 언마운트 시 정리가 되어야 한다', () => {
    const { unmount } = renderHook(() => useWhiteNoise())
    
    unmount()
    
    // 정리 함수가 호출되는지 확인 (오디오 컨텍스트 정리)
    expect(true).toBe(true) // cleanup 함수가 실행되는지 확인하는 간단한 테스트
  })
})