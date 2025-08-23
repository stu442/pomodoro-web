import { usePomodoroTimer, type SessionType } from '@/features/pomodoro/hooks/usePomodoroTimer'
import SessionSelector from './SessionSelector'
import TimerDisplay from './TimerDisplay'
import TimerControls from './TimerControls'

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
    <div className="absolute top-1/2 left-4 transform -translate-y-1/2 z-10 sm:left-8 md:left-16 lg:left-24">
      <div className={`bg-white/10 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 transition-all duration-300 ${
        isRunning ? 'p-4 w-64 sm:w-72' : 'p-4 w-72 sm:p-6 sm:w-80'
      }`}>
        {!isRunning && (
          <SessionSelector
            currentSession={currentSession}
            onSessionChange={switchSession}
          />
        )}

        <TimerDisplay
          formattedTime={formattedTime}
          sessionLabel={sessionLabels[currentSession]}
          currentValue={settings[currentSession]}
          onAdjustment={handleTimeAdjustment}
          showControls={!isRunning}
        />

        <TimerControls
          isRunning={isRunning}
          onStart={startTimer}
          onPause={pauseTimer}
          onReset={resetTimer}
        />

      </div>
    </div>
  )
}

export default PomodoroTimer