import { PomodoroTimer } from '@/features/pomodoro'
import { AmbientSoundsPlayer } from '@/features/ambient-sounds'
import RandomBackground from '@/components/RandomBackground'
// import Background3D from '@/components/Background3D'

function App() {
  return (
    <RandomBackground>
      {/* <Background3D /> */}
      
      <div className="min-h-screen flex flex-col items-center justify-center p-4 gap-8">
        <PomodoroTimer />
        <AmbientSoundsPlayer />
      </div>
    </RandomBackground>
  )
}

export default App
