import { useState, useEffect, useRef } from 'react'
import { useAmbientSounds } from '@/features/ambient-sounds/hooks/useAmbientSounds'
import { GlassCard } from '@/components/ui/GlassCard'
import { Volume2, VolumeX, Play, Pause, ChevronDown } from 'lucide-react'
import { SOUND_CONFIGS } from '@/features/ambient-sounds/types'

const AmbientSoundsPlayer = () => {
  const { isPlaying, volume, currentSound, togglePlayback, updateVolume, changeSound } = useAmbientSounds()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentConfig = SOUND_CONFIGS[currentSound]

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isDropdownOpen])

  return (
    <div className="z-10">
      <GlassCard size="md" padding="md">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 text-left w-full group"
              >
                <span className="text-lg">{currentConfig.icon}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-white truncate">{currentConfig.name}</h2>
                  <p className="text-xs text-white/80 truncate">{currentConfig.description}</p>
                </div>
                <ChevronDown 
                  size={16} 
                  className={`text-white/60 group-hover:text-white/80 transition-all ${isDropdownOpen ? 'rotate-180' : ''}`} 
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-black/80 backdrop-blur-md rounded-lg border border-white/20 overflow-hidden z-30 max-h-64 overflow-y-auto shadow-2xl scrollbar-transparent">
                  {Object.values(SOUND_CONFIGS).map((config) => (
                    <button
                      key={config.id}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        changeSound(config.id)
                        setIsDropdownOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-3 text-left hover:bg-white/20 transition-colors ${
                        config.id === currentSound ? 'bg-white/10' : ''
                      }`}
                    >
                      <span className="text-lg">{config.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-white">{config.name}</div>
                        <div className="text-xs text-white/60">{config.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <button
            onClick={togglePlayback}
            className="flex items-center justify-center w-10 h-10 bg-green-500/80 hover:bg-green-600/80 text-white rounded-full transition-colors backdrop-blur-sm cursor-pointer ml-3"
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

export default AmbientSoundsPlayer