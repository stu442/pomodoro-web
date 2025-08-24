import { PomodoroTimer } from '@/features/pomodoro'
import { WhiteNoiseGenerator } from '@/features/white-noise'
// import Background3D from '@/components/Background3D'

function App() {
  return (
    <div className="relative h-dvh overflow-hidden">
      <img 
        src="/background/20250824_2150_Cozy Lofi Workspace_simple_compose_01k3e1zfbhfd3sn1bgb74v07qr.png"
        alt="Cozy_Workspace_background"
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      <div className="relative z-10">
        {/* <Background3D /> */}
        
        <PomodoroTimer />
        <WhiteNoiseGenerator />
      </div>
    </div>
  )
}

export default App
