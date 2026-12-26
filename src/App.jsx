import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Remembers which keys are being held down
const keys = {}

function Player() {
  const player = useRef()

  useEffect(() => {
    const down = (e) => (keys[e.code] = true)
    const up = (e) => (keys[e.code] = false)
    const clear = () => Object.keys(keys).forEach((k) => (keys[k] = false))
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [])

  // Runs on every frame: move the player, then the camera
  useFrame(({ camera }, delta) => {
    const x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0)
    const z = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0)
    const p = player.current

    if (x || z) {
      const move = new THREE.Vector3(x, 0, z).normalize().multiplyScalar(6 * delta)
      p.position.add(move)
      p.position.x = THREE.MathUtils.clamp(p.position.x, -14, 14)
      p.position.z = THREE.MathUtils.clamp(p.position.z, -14, 14)
      p.rotation.y = Math.atan2(x, z)
    }

    camera.position.set(p.position.x, 6, p.position.z + 10)
    camera.lookAt(p.position.x, 1, p.position.z)
  })

  return (
    <group ref={player}>
      {/* cloak */}
      <mesh position={[0, 0.8, 0]}>
        <coneGeometry args={[0.6, 1.6, 16]} />
        <meshStandardMaterial color="#8b1e3f" />
      </mesh>
      {/* head */}
      <mesh position={[0, 1.8, 0]}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshStandardMaterial color="#f2d3b1" />
      </mesh>
      {/* golden mask */}
      <mesh position={[0, 1.85, 0.3]}>
        <boxGeometry args={[0.45, 0.18, 0.12]} />
        <meshStandardMaterial color="#ffc64a" emissive="#7a5200" />
      </mesh>
    </group>
  )
}

function Lantern({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 3]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 3.2, 0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial color="#ffd27a" />
      </mesh>
      <pointLight position={[0, 3.2, 0]} color="#ffb347" intensity={30} distance={14} />
    </group>
  )
}

export default function App() {
  return (
    <>
      <Canvas camera={{ position: [0, 6, 10], fov: 55 }}>
        <color attach="background" args={['#0b1030']} />
        <fog attach="fog" args={['#0b1030', 15, 40]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 10, 5]} color="#9db4ff" intensity={1} />

        {/* stone square */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#6d6578" />
        </mesh>
        <gridHelper args={[30, 15, '#4a4358', '#4a4358']} position={[0, 0.01, 0]} />

        <Lantern position={[-7, 0, -7]} />
        <Lantern position={[7, 0, -7]} />
        <Lantern position={[-7, 0, 7]} />
        <Lantern position={[7, 0, 7]} />

        <Player />
      </Canvas>
      <div className="hint">Move with WASD or the arrow keys</div>
    </>
  )
}
