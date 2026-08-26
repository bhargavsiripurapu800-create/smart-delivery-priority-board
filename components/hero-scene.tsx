"use client"

import { useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, Stars } from "@react-three/drei"
import type * as THREE from "three"

const TEAL = "#4fd1d9"
const GOLD = "#e8b13c"
const JADE = "#3ddba8"
const RUBY = "#f2564d"
const BASE = "#0d1420"

type PacketProps = {
  radius: number
  speed: number
  offset: number
  tilt: number
  color: string
  size: number
}

/** A parcel travelling along an orbital route. */
function Packet({ radius, speed, offset, tilt, color, size }: PacketProps) {
  const group = useRef<THREE.Group>(null)
  const box = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed + offset
    if (group.current) {
      group.current.position.set(Math.cos(t) * radius, Math.sin(t * 1.6) * 0.35, Math.sin(t) * radius)
    }
    if (box.current) {
      box.current.rotation.x = t * 0.8
      box.current.rotation.y = t * 1.1
    }
  })

  return (
    <group rotation={[tilt, 0, tilt * 0.4]}>
      <group ref={group}>
        <mesh ref={box}>
          <boxGeometry args={[size, size, size]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.55}
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
        <pointLight color={color} intensity={1.2} distance={2.4} />
      </group>
    </group>
  )
}

/** Thin glowing route ring. */
function RouteRing({ radius, tilt, color }: { radius: number; tilt: number; color: string }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = clock.getElapsedTime() * 0.05
  })
  return (
    <mesh ref={ref} rotation={[Math.PI / 2 + tilt, 0, 0]}>
      <torusGeometry args={[radius, 0.006, 8, 160]} />
      <meshBasicMaterial color={color} transparent opacity={0.4} />
    </mesh>
  )
}

/** Central dispatch hub. */
function Hub() {
  const core = useRef<THREE.Mesh>(null)
  const shell = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (core.current) {
      core.current.rotation.y = t * 0.35
      core.current.rotation.x = t * 0.12
    }
    if (shell.current) {
      shell.current.rotation.y = -t * 0.18
      shell.current.scale.setScalar(1 + Math.sin(t * 1.4) * 0.03)
    }
  })

  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.62, 0]} />
        <meshStandardMaterial
          color={TEAL}
          emissive={TEAL}
          emissiveIntensity={0.5}
          metalness={1}
          roughness={0.18}
          flatShading
        />
      </mesh>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color={TEAL} wireframe transparent opacity={0.22} />
      </mesh>
      <pointLight color={TEAL} intensity={4} distance={9} />
    </group>
  )
}

/** Slow parallax drift so the scene feels alive without user input. */
function CameraDrift() {
  useFrame(({ camera, clock, pointer }) => {
    const t = clock.getElapsedTime()
    camera.position.x += (Math.sin(t * 0.12) * 0.9 + pointer.x * 0.8 - camera.position.x) * 0.02
    camera.position.y += (1.4 + pointer.y * 0.5 - camera.position.y) * 0.02
    camera.lookAt(0, 0, 0)
  })
  return null
}

function Scene() {
  const packets = useMemo<PacketProps[]>(() => {
    const colors = [GOLD, JADE, RUBY, TEAL, JADE, GOLD, RUBY, TEAL, JADE, TEAL]
    return colors.map((color, i) => ({
      color,
      radius: 1.7 + (i % 4) * 0.62,
      speed: 0.34 - (i % 4) * 0.045,
      offset: (i / colors.length) * Math.PI * 2,
      tilt: ((i % 3) - 1) * 0.42,
      size: 0.15 + ((i * 7) % 5) * 0.022,
    }))
  }, [])

  return (
    <>
      <color attach="background" args={[BASE]} />
      <fog attach="fog" args={[BASE, 6, 17]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 3]} intensity={1.1} color="#d9f6ff" />
      <directionalLight position={[-5, -2, -4]} intensity={0.45} color="#6ea8ff" />

      <Float speed={1.1} rotationIntensity={0.25} floatIntensity={0.5}>
        <Hub />
      </Float>

      {[1.7, 2.32, 2.94, 3.56].map((r, i) => (
        <RouteRing key={r} radius={r} tilt={((i % 3) - 1) * 0.42} color={i === 0 ? TEAL : "#7f8ea3"} />
      ))}

      {packets.map((p, i) => (
        <Packet key={i} {...p} />
      ))}

      <Stars radius={40} depth={30} count={1400} factor={3} saturation={0} fade speed={0.6} />
      <CameraDrift />
    </>
  )
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 1.4, 7.2], fov: 42 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true }}
      style={{ pointerEvents: "none" }}
    >
      <Scene />
    </Canvas>
  )
}
