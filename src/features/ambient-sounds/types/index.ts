export enum SoundType {
  FOREST = 'forest',
  RAIN = 'rain',
  BIRDS = 'birds',
  WIND = 'wind',
  SNOW = 'snow',
  FIREPLACE = 'fireplace',
  WHITE_NOISE = 'whitenoise'
}

export interface SoundConfig {
  id: SoundType
  name: string
  description: string
  icon: string
  audioUrl?: string
}

export const SOUND_CONFIGS: Record<SoundType, SoundConfig> = {
  [SoundType.FOREST]: {
    id: SoundType.FOREST,
    name: '숲속',
    description: '평화로운 숲의 소리',
    icon: '🌲',
    audioUrl: '/sounds/forest.mp3'
  },
  [SoundType.RAIN]: {
    id: SoundType.RAIN,
    name: '비',
    description: '차분한 빗소리',
    icon: '🌧️',
    audioUrl: '/sounds/rain.mp3'
  },
  [SoundType.BIRDS]: {
    id: SoundType.BIRDS,
    name: '새',
    description: '새들의 지저귐',
    icon: '🐦',
    audioUrl: '/sounds/birds.mp3'
  },
  [SoundType.WIND]: {
    id: SoundType.WIND,
    name: '바람',
    description: '부드러운 바람소리',
    icon: '💨',
    audioUrl: '/sounds/wind.mp3'
  },
  [SoundType.SNOW]: {
    id: SoundType.SNOW,
    name: '눈',
    description: '고요한 눈 내리는 소리',
    icon: '❄️',
    audioUrl: '/sounds/snow.mp3'
  },
  [SoundType.FIREPLACE]: {
    id: SoundType.FIREPLACE,
    name: '모닥불',
    description: '따뜻한 모닥불 소리',
    icon: '🔥',
    audioUrl: '/sounds/fireplace.mp3'
  },
  [SoundType.WHITE_NOISE]: {
    id: SoundType.WHITE_NOISE,
    name: '화이트노이즈',
    description: '집중력 향상을 위한 백색소음',
    icon: '⚪'
  }
}