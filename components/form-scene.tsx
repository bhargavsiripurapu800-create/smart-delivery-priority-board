"use client"

import { useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, Grid } from "@react-three/drei"
import type * as THREE from "three"

const TEAL = "#4fd1d9"
const BASE = "#0d1420"

/** The parcel being recorded, hovering over the intake grid. */
function IntakeParcel({ accent }: { accent: string }) {
  const box = useRef<THREE.Mesh>(null)
  const cage = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (box.current) {
      box.current.rotation.y = t * 0.28
      box.current.rotation.x = Math.sin(t * 0.4) * 0.14
    }
    if (cage.current) {
      cage.current.rotation.y = -t * 0.16
      cage.current.rotation.z = t * 0.08
    }
  })

  return (
    <group>
      <mesh ref={box} castShadow>
        <boxGeometry args={[1.25, 1.25, 1.25]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.32}
          metalness={0.9}
          roughness={0.22}
        />
      </mesh>
      <mesh ref={cage}>
        <boxGeometry args={[2, 2, 2]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.24} />
      </mesh>
      <pointLight color={accent} intensity={3.4} distance={8} />
    </group>
  )
}

/** Scanning plane that sweeps the parcel as fields are filled. */
function ScanPlane({ accent }: { accent: string }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(clock.getElapsedTime() * 0.7) * 1.4
    }
  })
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.4, 3.4]} />
      <meshBasicMaterial color={accent} transparent opacity={0.09} />
    </mesh>
  )
}

function Scene({ accent }: { accent: string }) {
  return (
    <>
      <color attach="background" args={[BASE]} />
      <fog attach="fog" args={[BASE, 5, 15]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 4]} intensity={1} color="#d9f6ff" />
      <directionalLight position={[-4, 1, -3]} intensity={0.4} color={TEAL} />

      <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.7}>
        <IntakeParcel accent={accent} />
      </Float>

      <ScanPlane accent={accent} />

      <Grid
        position={[0, -2.1, 0]}
        args={[24, 24]}
        cellSize={0.6}
        cellThickness={0.6}
        cellColor="#2a3a4f"
        sectionSize={3}
        sectionThickness={1}
        sectionColor={accent}
        fadeDistance={17}
        fadeStrength={1.4}
        infiniteGrid
      />
    </>
  )
}

/** `accent` follows the live predicted status so the scene reacts as you type. */
export default function FormScene({ accent = TEAL }: { accent?: string }) {
  return (
    <Canvas
      camera={{ position: [0, 1.1, 5.4], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true }}
      style={{ pointerEvents: "none" }}
    >
      <Scene accent={accent} />
    </Canvas>
  )
}
