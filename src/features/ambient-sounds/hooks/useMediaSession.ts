import { useEffect, useRef } from 'react'

interface MediaSessionMetadata {
  title: string
  artist: string
  album?: string
  artwork?: MediaImage[]
}

interface UseMediaSessionProps {
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onStop?: () => void
  metadata: MediaSessionMetadata
}

export const useMediaSession = ({
  isPlaying,
  onPlay,
  onPause,
  onStop,
  metadata
}: UseMediaSessionProps) => {
  const isInitialized = useRef(false)

  useEffect(() => {
    if (!('mediaSession' in navigator)) {
      console.warn('Media Session API not supported')
      return
    }

    // Set metadata
    navigator.mediaSession.metadata = new MediaMetadata({
      title: metadata.title,
      artist: metadata.artist,
      album: metadata.album || 'pomoSpace',
      artwork: metadata.artwork || [
        {
          src: '/favicon/android-icon-192x192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: '/favicon/android-icon-144x144.png',
          sizes: '144x144',
          type: 'image/png'
        }
      ]
    })

    // Set action handlers
    navigator.mediaSession.setActionHandler('play', () => {
      onPlay()
    })

    navigator.mediaSession.setActionHandler('pause', () => {
      onPause()
    })

    if (onStop) {
      navigator.mediaSession.setActionHandler('stop', () => {
        onStop()
      })
    }

    // Set playback state
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'

    isInitialized.current = true

    return () => {
      if ('mediaSession' in navigator) {
        navigator.mediaSession.setActionHandler('play', null)
        navigator.mediaSession.setActionHandler('pause', null)
        navigator.mediaSession.setActionHandler('stop', null)
        navigator.mediaSession.metadata = null
        navigator.mediaSession.playbackState = 'none'
      }
    }
  }, [isPlaying, onPlay, onPause, onStop, metadata])

  // Update playback state when isPlaying changes
  useEffect(() => {
    if (!isInitialized.current || !('mediaSession' in navigator)) return
    
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'
  }, [isPlaying])

  return {
    isSupported: 'mediaSession' in navigator
  }
}