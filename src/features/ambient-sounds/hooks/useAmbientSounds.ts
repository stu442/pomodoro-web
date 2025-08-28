import { useState, useEffect, useRef } from 'react'
import { type SoundType, SoundType, SOUND_CONFIGS } from '@/features/ambient-sounds/types'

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

  return {
    isPlaying,
    volume,
    currentSound,
    togglePlayback,
    updateVolume,
    changeSound,
  }
}