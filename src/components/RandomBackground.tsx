import { useState, useEffect } from 'react'

interface RandomBackgroundProps {
  children: React.ReactNode
}

const backgroundImages = [
  '/background/20250824_2142_Cozy Anime Workspace_simple_compose_01k3e1gt1net38w4nbe284a793.png',
  '/background/20250824_2146_Cozy Lofi Cabin Workspace_simple_compose_01k3e1s2nyfvfv4a6t4jj0c3ct.png',
  '/background/20250824_2150_Cozy Lofi Workspace_simple_compose_01k3e1zfbhfd3sn1bgb74v07qr.png',
  '/background/20250824_2150_Cozy Lofi Workspace_simple_compose_01k3e1zfbkffz8q8x6q4hk4wj2.png'
]

export default function RandomBackground({ children }: RandomBackgroundProps) {
  const [currentBackground, setCurrentBackground] = useState('')

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * backgroundImages.length)
    setCurrentBackground(backgroundImages[randomIndex])
  }, [])

  return (
    <div className="relative h-dvh overflow-hidden">
      {currentBackground && (
        <img 
          src={currentBackground}
          alt="Cozy workspace background"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
      
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}