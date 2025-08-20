interface TimerDisplayProps {
  formattedTime: string
  sessionLabel: string
}

const TimerDisplay = ({ formattedTime, sessionLabel }: TimerDisplayProps) => {
  return (
    <div className="text-center mb-8">
      <div className="text-6xl font-mono font-bold text-gray-800 mb-2">
        {formattedTime}
      </div>
      <div className="text-lg text-gray-600">
        {sessionLabel} 세션
      </div>
    </div>
  )
}

export default TimerDisplay