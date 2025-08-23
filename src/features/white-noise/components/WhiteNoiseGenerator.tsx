import { useWhiteNoise } from '@/features/white-noise/hooks/useWhiteNoise'
import { Volume2, VolumeX, Play, Pause } from 'lucide-react'

const WhiteNoiseGenerator = () => {
  const { isPlaying, volume, togglePlayback, updateVolume } = useWhiteNoise()

  return (
    <div className="absolute top-4 right-4 z-10 sm:top-8 sm:right-8 md:top-12 md:right-12">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl p-3 w-56 sm:p-4 sm:w-64 border border-white/20">
        <div className="text-center mb-3">
          <h2 className="text-lg font-bold text-white mb-1">화이트노이즈</h2>
          <p className="text-xs text-white/80">집중력 향상을 위한 백색소음</p>
        </div>

        <div className="flex justify-center mb-3">
          <button
            onClick={togglePlayback}
            className="flex items-center justify-center w-12 h-12 bg-green-500/80 hover:bg-green-600/80 text-white rounded-full transition-colors backdrop-blur-sm"
            aria-label={isPlaying ? '정지' : '재생'}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-6 h-6">
              {volume === 0 ? (
                <VolumeX size={16} className="text-white/70" />
              ) : (
                <Volume2 size={16} className="text-white/70" />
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
                className="w-full h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer slider"
                aria-label="볼륨 조절"
              />
            </div>
            <span className="text-xs text-white/80 w-8 text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>

        <div className="mt-3 p-2 bg-white/10 rounded-lg">
          <p className="text-xs text-white/70 text-center">
            {isPlaying ? '재생 중' : '정지'} • {Math.round(volume * 100)}%
          </p>
        </div>
      </div>
    </div>
  )
}

export default WhiteNoiseGenerator