export const SoundType = {
  COFFEESHOP: 'coffeeshop',
  FIREPLACE: 'fireplace',
  FOREST: 'forest',
  NIGHT: 'night',
  RAIN: 'rain',
  WHITE_NOISE: 'whitenoise'
} as const

export type SoundType = typeof SoundType[keyof typeof SoundType]

export interface SoundConfig {
  id: SoundType
  name: string
  description: string
  icon: string
  audioUrl?: string
}

export const SOUND_CONFIGS: Record<SoundType, SoundConfig> = {
  [SoundType.COFFEESHOP]: {
    id: SoundType.COFFEESHOP,
    name: '커피샵',
    description: '카페의 편안한 분위기',
    icon: '☕',
    audioUrl: '/sounds/coffeeshop.mp3'
  },
  [SoundType.FIREPLACE]: {
    id: SoundType.FIREPLACE,
    name: '모닥불',
    description: '따뜻한 모닥불 소리',
    icon: '🔥',
    audioUrl: '/sounds/fireplace.mp3'
  },
  [SoundType.FOREST]: {
    id: SoundType.FOREST,
    name: '숲속',
    description: '평화로운 숲의 소리',
    icon: '🌲',
    audioUrl: '/sounds/forest.mp3'
  },
  [SoundType.NIGHT]: {
    id: SoundType.NIGHT,
    name: '밤',
    description: '고요한 밤의 소리',
    icon: '🌙',
    audioUrl: '/sounds/night.mp3'
  },
  [SoundType.RAIN]: {
    id: SoundType.RAIN,
    name: '비',
    description: '차분한 빗소리',
    icon: '🌧️',
    audioUrl: '/sounds/rain.mp3'
  },
  [SoundType.WHITE_NOISE]: {
    id: SoundType.WHITE_NOISE,
    name: '화이트노이즈',
    description: '집중력 향상을 위한 백색소음',
    icon: '⚪',
    audioUrl: '/sounds/white-noise.mp3'
  }
}
