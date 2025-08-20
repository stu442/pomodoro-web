import { Play, Pause, RotateCcw } from 'lucide-react'

interface TimerControlsProps {
  isRunning: boolean
  onStart: () => void
  onPause: () => void
  onReset: () => void
}

const TimerControls = ({ isRunning, onStart, onPause, onReset }: TimerControlsProps) => {
  return (
    <div className="flex justify-center gap-4 mb-8">
      <button
        onClick={isRunning ? onPause : onStart}
        className="flex items-center justify-center w-16 h-16 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors"
        aria-label={isRunning ? 'pause' : 'play'}
      >
        {isRunning ? <Pause size={24} /> : <Play size={24} />}
      </button>
      <button
        onClick={onReset}
        className="flex items-center justify-center w-16 h-16 bg-gray-500 hover:bg-gray-600 text-white rounded-full transition-colors"
        aria-label="reset"
      >
        <RotateCcw size={24} />
      </button>
    </div>
  )
}

export default TimerControls