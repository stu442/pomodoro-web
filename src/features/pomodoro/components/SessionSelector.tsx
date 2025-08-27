import { type SessionType } from '@/features/pomodoro/hooks/usePomodoroTimer'

interface SessionSelectorProps {
  currentSession: SessionType
  onSessionChange: (sessionType: SessionType) => void
  isHidden?: boolean
}

const SessionSelector = ({ currentSession, onSessionChange, isHidden = false }: SessionSelectorProps) => {
  const sessionLabels: Record<SessionType, string> = {
    work: '작업',
    break: '휴식',
  }

  return (
    <div className={`flex gap-2 transition-all duration-300 overflow-hidden ${
      isHidden 
        ? 'max-h-0 opacity-0 mb-0' 
        : 'max-h-20 opacity-100 mb-8'
    }`}>
      {(['work', 'break'] as SessionType[]).map((sessionType) => (
        <button
          key={sessionType}
          onClick={() => onSessionChange(sessionType)}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium cursor-pointer transition-all duration-200 ${
            currentSession === sessionType
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          } ${isHidden ? 'opacity-0' : 'opacity-100'}`}
        >
          {sessionLabels[sessionType]}
        </button>
      ))}
    </div>
  )
}

export default SessionSelector