import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

interface Background3DProps {
  modelPath?: string
  className?: string
}

const Background3D = ({ 
  modelPath = '/3d/cozy_sofa.glb',
  className = ''
}: Background3DProps) => {
  const mountRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const modelRef = useRef<THREE.Group | null>(null)
  const isDraggingRef = useRef(false)
  const previousMousePosition = useRef({ x: 0, y: 0 })
  const isInitialized = useRef(false)
  
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!mountRef.current || isInitialized.current) return

    const scene = new THREE.Scene()
    scene.background = null
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.set(0, 2, 5)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true 
    })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = false
    rendererRef.current = renderer

    mountRef.current.appendChild(renderer.domElement)
    isInitialized.current = true

    const ambientLight = new THREE.AmbientLight(0x404040, 0.8)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0)
    directionalLight.position.set(10, 10, 5)
    directionalLight.castShadow = false
    scene.add(directionalLight)


    const animate = () => {
      requestAnimationFrame(animate)
      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      if (!camera || !renderer) return
      
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    const handleMouseDown = (event: MouseEvent) => {
      isDraggingRef.current = true
      previousMousePosition.current = {
        x: event.clientX,
        y: event.clientY
      }
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDraggingRef.current || !modelRef.current) return

      const deltaMove = {
        x: event.clientX - previousMousePosition.current.x,
        y: event.clientY - previousMousePosition.current.y
      }

      const rotationSpeed = 0.005
      modelRef.current.rotation.y += deltaMove.x * rotationSpeed
      modelRef.current.rotation.x += deltaMove.y * rotationSpeed

      previousMousePosition.current = {
        x: event.clientX,
        y: event.clientY
      }
    }

    const handleMouseUp = () => {
      isDraggingRef.current = false
    }

    const handleWheel = (event: WheelEvent) => {
      if (!cameraRef.current) return
      
      event.preventDefault()
      const zoomSpeed = 0.1
      const minDistance = 2
      const maxDistance = 20

      cameraRef.current.position.z += event.deltaY * zoomSpeed * 0.01
      cameraRef.current.position.z = Math.max(minDistance, Math.min(maxDistance, cameraRef.current.position.z))
    }

    window.addEventListener('resize', handleResize)
    renderer.domElement.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      isInitialized.current = false
      
      window.removeEventListener('resize', handleResize)
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('mousedown', handleMouseDown)
        renderer.domElement.removeEventListener('wheel', handleWheel)
      }
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      
      if (mountRef.current && renderer.domElement && mountRef.current.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement)
      }
      
      if (scene) {
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose()
            if (Array.isArray(object.material)) {
              object.material.forEach(material => material.dispose())
            } else {
              object.material.dispose()
            }
          }
        })
        scene.clear()
      }
      
      renderer.dispose()
      rendererRef.current = null
      sceneRef.current = null
      cameraRef.current = null
      modelRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!sceneRef.current || !isInitialized.current) return

    if (modelRef.current) {
      sceneRef.current.remove(modelRef.current)
      modelRef.current = null
    }

    setIsLoading(true)
    setError(null)

    const loader = new GLTFLoader()
    loader.load(
      modelPath,
      (gltf) => {
        if (!sceneRef.current) return
        
        const model = gltf.scene
        model.scale.setScalar(1)
        model.position.set(0, 0, 0)
        
        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = false
            child.receiveShadow = false
          }
        })

        sceneRef.current.add(model)
        modelRef.current = model
        setIsLoading(false)
      },
      (progress) => {
        console.log('Loading progress:', (progress.loaded / progress.total * 100) + '%')
      },
      (error) => {
        console.error('Error loading model:', error)
        setError('모델을 로드할 수 없습니다.')
        setIsLoading(false)
      }
    )
  }, [modelPath])

  if (error) {
    return (
      <div className={`fixed inset-0 flex items-center justify-center ${className}`}>
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <div className={`fixed inset-0 ${className}`}>
      <div ref={mountRef} className="w-full h-full" />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
          <p className="text-gray-800">3D 모델 로딩 중...</p>
        </div>
      )}
    </div>
  )
}

export default Background3D