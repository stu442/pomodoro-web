import { type SessionType } from '@/features/pomodoro/hooks/usePomodoroTimer'

interface SessionSelectorProps {
  currentSession: SessionType
  onSessionChange: (sessionType: SessionType) => void
}

const SessionSelector = ({ currentSession, onSessionChange }: SessionSelectorProps) => {
  const sessionLabels: Record<SessionType, string> = {
    work: '작업',
    break: '휴식',
    longBreak: '긴 휴식',
  }

  return (
    <div className="flex gap-2 mb-8">
      {(['work', 'break', 'longBreak'] as SessionType[]).map((sessionType) => (
        <button
          key={sessionType}
          onClick={() => onSessionChange(sessionType)}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
            currentSession === sessionType
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {sessionLabels[sessionType]}
        </button>
      ))}
    </div>
  )
}

export default SessionSelector