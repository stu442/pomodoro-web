import { usePomodoroTimer, type SessionType } from '@/features/pomodoro/hooks/usePomodoroTimer'
import SessionSelector from './SessionSelector'
import TimerDisplay from './TimerDisplay'
import TimerControls from './TimerControls'
import TimeSettings from './TimeSettings'

const PomodoroTimer = () => {
  const {
    currentSession,
    isRunning,
    settings,
    formattedTime,
    updateSetting,
    switchSession,
    startTimer,
    pauseTimer,
    resetTimer,
  } = usePomodoroTimer()

  const sessionLabels: Record<SessionType, string> = {
    work: '작업',
    break: '휴식',
    longBreak: '긴 휴식',
  }

  const handleTimeAdjustment = (increment: boolean) => {
    const currentValue = settings[currentSession]
    const newValue = increment ? currentValue + 1 : currentValue - 1
    updateSetting(currentSession, newValue)
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
      <SessionSelector
        currentSession={currentSession}
        onSessionChange={switchSession}
      />

      <TimerDisplay
        formattedTime={formattedTime}
        sessionLabel={sessionLabels[currentSession]}
      />

      <TimerControls
        isRunning={isRunning}
        onStart={startTimer}
        onPause={pauseTimer}
        onReset={resetTimer}
      />

      <TimeSettings
        sessionLabel={sessionLabels[currentSession]}
        currentValue={settings[currentSession]}
        onAdjustment={handleTimeAdjustment}
      />
    </div>
  )
}

export default PomodoroTimer