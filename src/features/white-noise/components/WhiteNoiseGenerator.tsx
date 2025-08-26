import { useWhiteNoise } from '@/features/white-noise/hooks/useWhiteNoise'
import { GlassCard } from '@/components/ui/GlassCard'
import { Volume2, VolumeX, Play, Pause } from 'lucide-react'

const WhiteNoiseGenerator = () => {
  const { isPlaying, volume, togglePlayback, updateVolume } = useWhiteNoise()

  return (
    <div className="z-10">
      <GlassCard size="md" padding="md">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">화이트노이즈</h2>
            <p className="text-xs text-white/80">집중력 향상을 위한 백색소음</p>
          </div>
          
          <button
            onClick={togglePlayback}
            className="flex items-center justify-center w-10 h-10 bg-green-500/80 hover:bg-green-600/80 text-white rounded-full transition-colors backdrop-blur-sm cursor-pointer"
            aria-label={isPlaying ? '정지' : '재생'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-5 h-5">
              {volume === 0 ? (
                <VolumeX size={14} className="text-white/70" />
              ) : (
                <Volume2 size={14} className="text-white/70" />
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
            <span className="text-xs text-white/80 w-10 text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}

export default WhiteNoiseGenerator