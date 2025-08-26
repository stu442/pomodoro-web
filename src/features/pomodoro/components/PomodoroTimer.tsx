import { usePomodoroTimer, type SessionType } from '@/features/pomodoro/hooks/usePomodoroTimer'
import { GlassCard } from '@/components/ui/GlassCard'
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
  }

  const handleTimeAdjustment = (increment: boolean) => {
    const currentValue = settings[currentSession]
    const newValue = increment ? currentValue + 1 : currentValue - 1
    updateSetting(currentSession, newValue)
  }

  return (
    <div className="z-10">
      <GlassCard 
        size="md" 
        padding={isRunning ? 'lg' : 'lg'}
        className={isRunning ? 'py-12' : ''}
      >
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

      </GlassCard>
    </div>
  )
}

export default PomodoroTimer