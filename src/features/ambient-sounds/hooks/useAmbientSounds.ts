import { useState, useEffect, useRef } from 'react'
import { SoundType, SOUND_CONFIGS } from '@/features/ambient-sounds/types'
import { useMediaSession } from './useMediaSession'
import { usePageVisibility } from './usePageVisibility'

export const useAmbientSounds = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const [currentSound, setCurrentSound] = useState<SoundType>(SoundType.WHITE_NOISE)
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
    const whiteNoiseUrl = SOUND_CONFIGS[SoundType.WHITE_NOISE].audioUrl
    if (whiteNoiseUrl) {
      return startAudioFile(whiteNoiseUrl)
    }
    // Fallback: Web Audio (may stop on lock in mobile browsers)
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

  const startAudioFile = (audioUrl: string) => {
    try {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }

      const audio = new Audio(audioUrl)
      audio.loop = true
      audio.volume = volume
      // Integrate Media Session for better background behavior and controls
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: 'Ambient sound',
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
      
      audio.play()
        .then(() => {
          audioRef.current = audio
          setIsPlaying(true)
        })
        .catch((error) => {
          console.error('오디오 재생 중 오류 발생:', error)
        })
    } catch (error) {
      console.error('오디오 파일 로드 중 오류 발생:', error)
    }
  }

  const stopCurrentSound = () => {
    // Stop white noise if playing
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop()
      sourceNodeRef.current = null
    }
    
    // Stop audio file if playing
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    
    setIsPlaying(false)
  }

  const togglePlayback = () => {
    if (isPlaying) {
      stopCurrentSound()
    } else {
      if (currentSound === SoundType.WHITE_NOISE) {
        startWhiteNoise()
      } else {
        const soundConfig = SOUND_CONFIGS[currentSound]
        if (soundConfig.audioUrl) {
          startAudioFile(soundConfig.audioUrl)
        }
      }
    }
  }

  const updateVolume = (newVolume: number) => {
    setVolume(newVolume)
    
    // Update white noise volume
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = newVolume
    }
    
    // Update audio file volume
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }

  const changeSound = (newSound: SoundType) => {
    const wasPlaying = isPlaying
    stopCurrentSound()
    setCurrentSound(newSound)
    
    if (wasPlaying) {
      setTimeout(() => {
        if (newSound === SoundType.WHITE_NOISE) {
          startWhiteNoise()
        } else {
          const soundConfig = SOUND_CONFIGS[newSound]
          if (soundConfig.audioUrl) {
            startAudioFile(soundConfig.audioUrl)
          }
        }
      }, 100)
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
  const currentConfig = SOUND_CONFIGS[currentSound]
  useMediaSession({
    isPlaying,
    onPlay: () => {
      if (currentSound === SoundType.WHITE_NOISE) {
        startWhiteNoise()
      } else {
        const soundConfig = SOUND_CONFIGS[currentSound]
        if (soundConfig.audioUrl) {
          startAudioFile(soundConfig.audioUrl)
        }
      }
    },
    onPause: () => {
      stopCurrentSound()
    },
    onStop: () => {
      stopCurrentSound()
    },
    metadata: {
      title: currentConfig.name,
      artist: 'pomoSpace',
      album: '포모도로 집중 사운드'
    }
  })

  // Page Visibility API integration for background recovery
  const { wasPlayingRef } = usePageVisibility({
    onBecomeHidden: () => {
      // Store playing state when page becomes hidden
      wasPlayingRef.current = isPlaying
    },
    onBecomeVisible: () => {
      // Attempt to recover audio playback when page becomes visible
      if (wasPlayingRef.current && !isPlaying) {
        console.log('Attempting to recover audio playback after returning to page')
        setTimeout(() => {
          // Try to resume audio that might have been paused/stopped in background
          if (audioRef.current) {
            audioRef.current.play().catch(() => {
              console.log('Could not auto-resume audio, user interaction may be required')
            })
          } else if (sourceNodeRef.current) {
            // Web Audio API nodes can't be resumed once stopped, need to restart
            if (currentSound === SoundType.WHITE_NOISE) {
              startWhiteNoise()
            } else {
              const soundConfig = SOUND_CONFIGS[currentSound]
              if (soundConfig.audioUrl) {
                startAudioFile(soundConfig.audioUrl)
              }
            }
          }
        }, 100)
      }
    }
  })

  return {
    isPlaying,
    volume,
    currentSound,
    togglePlayback,
    updateVolume,
    changeSound,
  }
}
