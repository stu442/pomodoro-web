import { useWhiteNoise } from '@/features/white-noise/hooks/useWhiteNoise'
import { Volume2, VolumeX, Play, Pause } from 'lucide-react'

const WhiteNoiseGenerator = () => {
  const { isPlaying, volume, togglePlayback, updateVolume } = useWhiteNoise()

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">화이트노이즈</h2>
        <p className="text-sm text-gray-600">집중력 향상을 위한 백색소음</p>
      </div>

      <div className="flex justify-center mb-6">
        <button
          onClick={togglePlayback}
          className="flex items-center justify-center w-16 h-16 bg-green-500 hover:bg-green-600 text-white rounded-full transition-colors"
          aria-label={isPlaying ? '정지' : '재생'}
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} />}
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8">
            {volume === 0 ? (
              <VolumeX size={20} className="text-gray-500" />
            ) : (
              <Volume2 size={20} className="text-gray-500" />
            )}
          </div>
          <div className="flex-1">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => updateVolume(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              aria-label="볼륨 조절"
            />
          </div>
          <span className="text-sm text-gray-600 w-10 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-600 text-center">
          상태: {isPlaying ? '재생 중' : '정지'} | 볼륨: {Math.round(volume * 100)}%
        </p>
      </div>

    </div>
  )
}

export default WhiteNoiseGenerator