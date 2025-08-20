import { Plus, Minus } from 'lucide-react'

interface TimeSettingsProps {
  sessionLabel: string
  currentValue: number
  onAdjustment: (increment: boolean) => void
}

const TimeSettings = ({ sessionLabel, currentValue, onAdjustment }: TimeSettingsProps) => {
  return (
    <div className="border-t pt-6">
      <div className="flex items-center justify-between">
        <span className="text-gray-700 font-medium">
          {sessionLabel} 시간
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onAdjustment(false)}
            disabled={currentValue <= 1}
            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
            aria-label="minus"
          >
            <Minus size={16} />
          </button>
          <span className="w-12 text-center font-mono">
            {currentValue}분
          </span>
          <button
            onClick={() => onAdjustment(true)}
            disabled={currentValue >= 999}
            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
            aria-label="plus"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default TimeSettings