import { PomodoroTimer } from '@/features/pomodoro'
import { WhiteNoiseGenerator } from '@/features/white-noise'

function App() {
  return (
    <div className="flex flex-col lg:flex-row items-center justify-center min-h-screen bg-gray-50 p-8 gap-8">
      <PomodoroTimer />
      <WhiteNoiseGenerator />
    </div>
  )
}

export default App
