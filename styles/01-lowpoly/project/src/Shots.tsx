import type { ReactNode } from 'react';

/**
 * 1920x1080, 16:9 compositions. World units are metres-ish: +Y is up, +Z
 * faces the camera. Supply characters with their feet at their local origin,
 * facing +Z, about 2 units tall. Animation and dialogue remain the caller's job.
 *
 * Story mapping: airport-farewell = 1-4; video-call = 5-6 (spatial montage
 * between his room and her kitchen); crying-kitchen = 9/11. The camera and
 * staging are independent of World.tsx and do not load character assets.
 */
export type LowpolyShotId = 'airport-farewell' | 'video-call' | 'crying-kitchen';

type PairProps = { ana: ReactNode; miguel: ReactNode };
type AnaProps = { ana: ReactNode };

function ShotCamera({ position, target, fov }: {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}) {
  // Perspective framing is composed for a 16:9 canvas, not a square crop.
  return <perspectiveCamera fov={fov} near={0.1} far={80}
    position={position} onUpdate={(camera) => camera.lookAt(...target)} />;
}

function LowpolyLights({ cool = false }: { cool?: boolean }) {
  return <>
    <ambientLight intensity={cool ? 1.05 : 1.3} color={cool ? '#c7d7ef' : '#fff0dd'} />
    <directionalLight position={[-4, 8, 6]} intensity={cool ? 2.1 : 2.35}
      color={cool ? '#e3edff' : '#ffe2b5'} />
    <directionalLight position={[5, 4, -3]} intensity={1.05}
      color={cool ? '#6c95bb' : '#d9a588'} />
  </>;
}

/** Both characters at x=-1.2/+1.2, feet y=-1.55; gate at back right. */
export function AirportFarewellShot({ ana, miguel }: PairProps) {
  return <>
    <color attach="background" args={['#c7b7a4']} />
    <ShotCamera position={[0, 1.35, 12]} target={[0, 0.15, 0]} fov={35} />
    <LowpolyLights />
    <mesh position={[0, -1.68, 0]} receiveShadow>
      <boxGeometry args={[19, 0.2, 11]} />
      <meshLambertMaterial color="#b1a392" flatShading />
    </mesh>
    <mesh position={[0, 1.1, -3.4]}>
      <boxGeometry args={[19, 5.8, 0.15]} />
      <meshLambertMaterial color="#e4d7c3" flatShading />
    </mesh>
    {/* Window bays and a gate marker stay legible behind the two silhouettes. */}
    {[-5.2, -3.5, 3.3, 5].map((x) => <group key={x} position={[x, 0.7, -3.25]}>
      <mesh><boxGeometry args={[1.4, 3.7, 0.08]} />
        <meshLambertMaterial color="#98acb5" flatShading /></mesh>
      <mesh position={[0, -0.25, 0.055]}><boxGeometry args={[0.06, 3.7, 0.06]} />
        <meshLambertMaterial color="#eee1ce" /></mesh>
    </group>)}
    <mesh position={[3.6, 2.55, -2.8]}>
      <boxGeometry args={[2.6, 0.7, 0.15]} />
      <meshLambertMaterial color="#304a57" flatShading />
    </mesh>
    <mesh position={[3.6, 2.55, -2.69]}>
      <boxGeometry args={[1.15, 0.11, 0.03]} />
      <meshBasicMaterial color="#f4ddac" />
    </mesh>
    <mesh position={[4.1, -1.05, -0.25]}>
      <boxGeometry args={[0.65, 0.95, 0.42]} />
      <meshLambertMaterial color="#46565d" flatShading />
    </mesh>
    <mesh position={[4.1, -0.48, -0.25]}>
      <boxGeometry args={[0.08, 0.25, 0.08]} />
      <meshLambertMaterial color="#46565d" />
    </mesh>
    <group position={[-1.2, -1.55, 0.55]}>{ana}</group>
    <group position={[1.2, -1.55, 0.4]}>{miguel}</group>
  </>;
}

/** Ana left (warm Manila), Miguel right (cool Dubai), feet y=-1.55. */
export function VideoCallShot({ ana, miguel }: PairProps) {
  return <>
    <color attach="background" args={['#a99d96']} />
    <ShotCamera position={[0, 1.3, 12.8]} target={[0, 0.05, 0]} fov={35} />
    <LowpolyLights />
    <mesh position={[-3.25, 0, -3.2]}><boxGeometry args={[6.5, 6.8, 0.2]} />
      <meshLambertMaterial color="#d9a989" flatShading /></mesh>
    <mesh position={[3.25, 0, -3.2]}><boxGeometry args={[6.5, 6.8, 0.2]} />
      <meshLambertMaterial color="#728ba1" flatShading /></mesh>
    <mesh position={[-3.2, -1.68, 0]}><boxGeometry args={[6.5, 0.2, 8]} />
      <meshLambertMaterial color="#b78d75" flatShading /></mesh>
    <mesh position={[3.2, -1.68, 0]}><boxGeometry args={[6.5, 0.2, 8]} />
      <meshLambertMaterial color="#53687b" flatShading /></mesh>
    <mesh position={[-4.4, -0.98, -1.5]}><boxGeometry args={[1.3, 0.13, 0.85]} />
      <meshLambertMaterial color="#a06e55" flatShading /></mesh>
    <mesh position={[-4.4, -0.7, -1.5]}><cylinderGeometry args={[0.35, 0.3, 0.45, 8]} />
      <meshLambertMaterial color="#c2a495" flatShading /></mesh>
    <mesh position={[4.3, -1.04, -1.7]}><boxGeometry args={[1.45, 0.95, 0.9]} />
      <meshLambertMaterial color="#38526a" flatShading /></mesh>
    <group position={[-2.35, -1.55, 0.1]}>{ana}</group>
    <group position={[2.35, -1.55, 0.1]}>{miguel}</group>
    {/* The central handset is a graphic separator, not a character face overlay. */}
    <group position={[0, -0.65, 2.6]}>
      <mesh><boxGeometry args={[0.83, 1.55, 0.12]} />
        <meshLambertMaterial color="#25333b" flatShading /></mesh>
      <mesh position={[0, 0.04, 0.066]}><boxGeometry args={[0.68, 1.27, 0.02]} />
        <meshBasicMaterial color="#8bb5bd" /></mesh>
      <mesh position={[0, -0.63, 0.09]}><circleGeometry args={[0.09, 8]} />
        <meshBasicMaterial color="#d36e61" /></mesh>
    </group>
  </>;
}

/** Ana feet at (-0.9,-1.55,0.3); two bowls, phone and 1 AM clock remain visible. */
export function CryingKitchenShot({ ana }: AnaProps) {
  return <>
    <color attach="background" args={['#b89d8b']} />
    <ShotCamera position={[-0.05, 1.08, 9.6]} target={[-0.15, 0.15, 0]} fov={36} />
    <LowpolyLights />
    <mesh position={[0, 0.5, -3]}><boxGeometry args={[13, 7, 0.15]} />
      <meshLambertMaterial color="#d8bba4" flatShading /></mesh>
    <mesh position={[0, -1.68, 0]}><boxGeometry args={[13, 0.2, 8]} />
      <meshLambertMaterial color="#917760" flatShading /></mesh>
    <mesh position={[3.5, 0.45, -2.55]}><boxGeometry args={[1.7, 1.6, 0.45]} />
      <meshLambertMaterial color="#aa8770" flatShading /></mesh>
    <mesh position={[-3.75, -0.55, -2.55]}><boxGeometry args={[1.8, 1.1, 0.55]} />
      <meshLambertMaterial color="#9d7a65" flatShading /></mesh>
    <group position={[-0.9, -1.55, 0.3]}>{ana}</group>
    {/* Foreground table anchors the close-up without obscuring Ana's face. */}
    <mesh position={[1.45, -1.37, 2.3]}><boxGeometry args={[3.4, 0.16, 1.35]} />
      <meshLambertMaterial color="#704f40" flatShading /></mesh>
    {[0.75, 2.05].map((x) => <mesh key={x} position={[x, -1.23, 2.32]}>
      <cylinderGeometry args={[0.3, 0.2, 0.13, 8]} />
      <meshLambertMaterial color="#e8d5bb" flatShading />
    </mesh>)}
    <mesh position={[1.45, -1.23, 2.52]} rotation={[-Math.PI / 2, 0, 0]}>
      <boxGeometry args={[0.32, 0.52, 0.035]} />
      <meshLambertMaterial color="#2c3941" flatShading />
    </mesh>
    <group position={[2.65, 1.65, -2.38]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.47, 0.47, 0.1, 12]} />
        <meshLambertMaterial color="#f0dfc7" flatShading /></mesh>
      <mesh position={[0, 0, 0.07]}><boxGeometry args={[0.035, 0.36, 0.025]} />
        <meshBasicMaterial color="#46515a" /></mesh>
      <mesh position={[0.08, 0.13, 0.09]} rotation={[0, 0, -Math.PI / 6]}>
        <boxGeometry args={[0.035, 0.3, 0.025]} />
        <meshBasicMaterial color="#46515a" /></mesh>
    </group>
  </>;
}

export type LowpolyShotProps =
  | ({ shot: 'airport-farewell' } & PairProps)
  | ({ shot: 'video-call' } & PairProps)
  | ({ shot: 'crying-kitchen' } & AnaProps);

/** Discriminated shot ID API for a Remotion/R3F scene inside a 16:9 Canvas. */
export function LowpolyShot(props: LowpolyShotProps) {
  switch (props.shot) {
    case 'airport-farewell':
      return <AirportFarewellShot ana={props.ana} miguel={props.miguel} />;
    case 'video-call':
      return <VideoCallShot ana={props.ana} miguel={props.miguel} />;
    case 'crying-kitchen':
      return <CryingKitchenShot ana={props.ana} />;
  }
}
