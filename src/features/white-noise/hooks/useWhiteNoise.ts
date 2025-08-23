import { useState, useEffect, useRef } from 'react'

export const useWhiteNoise = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)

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

  const stopWhiteNoise = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop()
      sourceNodeRef.current = null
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
    }
  }, [])

  return {
    isPlaying,
    volume,
    togglePlayback,
    updateVolume,
  }
}