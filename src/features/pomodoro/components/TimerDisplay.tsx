import { Plus, Minus } from 'lucide-react'

interface TimerDisplayProps {
  formattedTime: string
  sessionLabel: string
  currentValue?: number
  onAdjustment?: (increment: boolean) => void
  showControls?: boolean
}

const TimerDisplay = ({ 
  formattedTime, 
  sessionLabel, 
  currentValue, 
  onAdjustment, 
  showControls = false 
}: TimerDisplayProps) => {
  return (
    <div className="text-center mb-8">
      <div className="flex items-center justify-center gap-4 mb-2">
        {showControls && currentValue && onAdjustment && (
          <button
            onClick={() => onAdjustment(false)}
            disabled={currentValue <= 1}
            className="w-10 h-10 flex items-center justify-center bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-colors"
            aria-label="minus"
          >
            <Minus size={20} className="text-gray-800" />
          </button>
        )}
        <div className="text-6xl font-mono font-bold text-gray-800">
          {formattedTime}
        </div>
        {showControls && currentValue && onAdjustment && (
          <button
            onClick={() => onAdjustment(true)}
            disabled={currentValue >= 999}
            className="w-10 h-10 flex items-center justify-center bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-colors"
            aria-label="plus"
          >
            <Plus size={20} className="text-gray-800" />
          </button>
        )}
      </div>
      <div className="text-lg text-gray-600">
        {sessionLabel} 세션
      </div>
    </div>
  )
}

export default TimerDisplay