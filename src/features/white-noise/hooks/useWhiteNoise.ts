import { useState, useEffect, useRef } from 'react'
import { useMediaSession } from '@/features/ambient-sounds/hooks/useMediaSession'
import { usePageVisibility } from '@/features/ambient-sounds/hooks/usePageVisibility'

export const useWhiteNoise = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const createWhiteNoise = (audioContext: AudioContext) => {
    const bufferSize = audioContext.sampleRate * 2
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate)
    const output = buffer.getChannelData(0)

    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.3
    }

    return buffer
  }

  const startWhiteNoise = async () => {
    // Prefer <audio> element for background-safe playback
    try {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      const audio = new Audio('/sounds/white-noise.mp3')
      audio.loop = true
      audio.volume = volume
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: 'White noise',
            artist: 'pomoSpace',
            album: 'Focus',
            artwork: []
          })
          navigator.mediaSession.setActionHandler?.('play', async () => {
            await audio.play().catch(() => {})
            setIsPlaying(true)
          })
          navigator.mediaSession.setActionHandler?.('pause', () => {
            audio.pause()
            setIsPlaying(false)
          })
        } catch (error) {
          console.warn('미디어 세션 설정 실패:', error)
        }
      }
      await audio.play()
      audioRef.current = audio
      setIsPlaying(true)
      return
    } catch (error) {
      // Fallback to Web Audio (may stop on lock in mobile browsers)
      console.warn('오디오 재생 실패, Web Audio로 돌버앙:', error)
    }

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext()
      }
      const audioContext = audioContextRef.current
      if (audioContext.state === 'suspended') {
        await audioContext.resume()
      }
      const buffer = createWhiteNoise(audioContext)
      const source = audioContext.createBufferSource()
      const gainNode = audioContext.createGain()
      source.buffer = buffer
      source.loop = true
      gainNode.gain.value = volume
      source.connect(gainNode)
      gainNode.connect(audioContext.destination)
      sourceNodeRef.current = source
      gainNodeRef.current = gainNode
      source.start()
      setIsPlaying(true)
    } catch (error) {
      console.error('화이트노이즈 재생 중 오류 발생:', error)
    }
  }

  const stopWhiteNoise = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop()
      sourceNodeRef.current = null
    }
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    setIsPlaying(false)
  }

  const togglePlayback = () => {
    if (isPlaying) {
      stopWhiteNoise()
    } else {
      startWhiteNoise()
    }
  }

  const updateVolume = (newVolume: number) => {
    setVolume(newVolume)
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = newVolume
    }
  }

  useEffect(() => {
    return () => {
      if (sourceNodeRef.current) {
        sourceNodeRef.current.stop()
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [])

  // Media Session API integration
  const { isSupported } = useMediaSession({
    isPlaying,
    onPlay: () => {
      startWhiteNoise()
    },
    onPause: () => {
      stopWhiteNoise()
    },
    onStop: () => {
      stopWhiteNoise()
    },
    metadata: {
      title: '화이트노이즈',
      artist: 'pomoSpace',
      album: '포모도로 집중 사운드'
    }
  })

  // Page Visibility API integration for background recovery
  const { wasPlayingRef } = usePageVisibility({
    onBecomeHidden: () => {
      wasPlayingRef.current = isPlaying
    },
    onBecomeVisible: () => {
      if (wasPlayingRef.current && !isPlaying) {
        console.log('Attempting to recover white noise playback after returning to page')
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.play().catch(() => {
              console.log('Could not auto-resume white noise, user interaction may be required')
            })
          } else {
            // Restart if using Web Audio API
            startWhiteNoise()
          }
        }, 100)
      }
    }
  })

  return {
    isPlaying,
    volume,
    togglePlayback,
    updateVolume,
    isMediaSessionSupported: isSupported,
  }
}
