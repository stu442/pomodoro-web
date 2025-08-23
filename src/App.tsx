import { PomodoroTimer } from '@/features/pomodoro'
import { WhiteNoiseGenerator } from '@/features/white-noise'
import Background3D from '@/components/Background3D'

function App() {
  return (
    <div className="relative h-dvh overflow-hidden bg-indigo-200">
      <Background3D />
      <PomodoroTimer />
      <WhiteNoiseGenerator />
    </div>
  )
}

export default App
