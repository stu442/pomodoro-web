import { Plus, Minus } from 'lucide-react'

interface TimerDisplayProps {
  formattedTime: string
  sessionLabel: string
  currentValue?: number
  onAdjustment?: (increment: boolean) => void
  showControls?: boolean
}

const ICON_SIZE = 15
const button_style = "w-10 h-10 flex items-center justify-center bg-white/20 hover:bg-white/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer rounded-full transition-colors"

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
            className={button_style}
            aria-label="minus"
          >
            <Minus size={ICON_SIZE} className="text-gray-200" />
          </button>
        )}
        <div className="text-6xl font-mono font-bold text-gray-100">
          {formattedTime}
        </div>
        {showControls && currentValue && onAdjustment && (
          <button
            onClick={() => onAdjustment(true)}
            disabled={currentValue >= 999}
            className={button_style}
            aria-label="plus"
          >
            <Plus size={ICON_SIZE} className="text-gray-200" />
          </button>
        )}
      </div>
      <div className="text-lg text-gray-100">
        {sessionLabel} 세션
      </div>
    </div>
  )
}

export default TimerDisplay