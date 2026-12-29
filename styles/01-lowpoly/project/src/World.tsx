import {useThree} from '@react-three/fiber';
import type {ReactNode} from 'react';

export type Point3 = [number, number, number];
export type Role = 'ana' | 'miguel';
export type Expression = 'soft' | 'smile' | 'worried' | 'crying' | 'tired';
export type Action = 'idle' | 'talk' | 'phone' | 'comfort' | 'walk';
export type Scene = 'airport' | 'phone' | 'crying';

export type ActorProps = {
  role: Role;
  time: number;
  position?: Point3;
  rotationY?: number;
  expression?: Expression;
  action?: Action;
  /** 0..1; pass dialogue amplitude from the caller, or omit for a subtle talk cycle. */
  speech?: number;
};

export type WorldProps = {
  scene: Scene;
  time: number;
  /** The phone scene defaults to Ana's kitchen; Miguel uses his room. */
  phoneRole?: Role;
  /** Optional dialogue amplitude forwarded to the featured actor. */
  speech?: number;
};

const skin = '#c88968';
const dark = '#292832';
const ink = '#362a30';
const coral = '#db7467';
const navy = '#263e59';

const Block = ({position, size, color, children}: {
  position: Point3; size: Point3; color: string; children?: ReactNode;
}) => <mesh position={position} castShadow receiveShadow>
  <boxGeometry args={size} />
  <meshStandardMaterial color={color} roughness={1} flatShading />
  {children}
</mesh>;

const Facet = ({position, scale, color, detail = 1}: {
  position: Point3; scale: Point3; color: string; detail?: number;
}) => <mesh position={position} scale={scale} castShadow receiveShadow>
  <icosahedronGeometry args={[1, detail]} />
  <meshStandardMaterial color={color} roughness={1} flatShading />
</mesh>;

const Phone = ({position, angle = 0}: {position: Point3; angle?: number}) =>
  <group position={position} rotation={[0, 0, angle]}>
    <Block position={[0, 0, 0]} size={[0.145, 0.26, 0.035]} color="#202a35" />
    <Block position={[0, 0.005, 0.02]} size={[0.119, 0.21, 0.006]} color="#8bc1c8" />
    <Block position={[0, -0.085, 0.026]} size={[0.06, 0.012, 0.005]} color="#f5e8d2" />
  </group>;

export const Actor = ({
  role, time, position = [0, 0, 0], rotationY = 0,
  expression = 'soft', action = 'idle', speech,
}: ActorProps) => {
  const ana = role === 'ana';
  const isTalking = action === 'talk' || action === 'phone';
  const mouthOpen = isTalking ? Math.max(0, Math.min(1, speech ?? (0.18 + 0.18 * (1 + Math.sin(time * 10))))) : 0;
  const sorrow = expression === 'crying' || expression === 'worried';
  const breathing = 0.007 * Math.sin(time * 2.1);
  const sway = action === 'walk' ? 0.12 * Math.sin(time * 8) : 0.018 * Math.sin(time * 1.6);
  const blink = Math.sin(time * 2.3 + (ana ? 0 : 1.2)) > 0.993;

  return <group position={position} rotation={[0, rotationY, 0]}>
    <group rotation={[0, 0, sway]} position={[0, breathing, 0]}>
      {/* Separate legs, sleeves, and heads make these original, independently posed figures. */}
      {([-1, 1] as const).map((side) => <group key={`leg-${side}`} position={[side * 0.135, 0.63, 0]}
        rotation={[action === 'walk' ? side * 0.25 * Math.sin(time * 8) : 0, 0, 0]}>
        <Block position={[0, -0.24, 0]} size={[0.17, 0.49, 0.17]} color={ana ? '#43566b' : '#39485b'} />
        <Facet position={[0, -0.52, 0.065]} scale={[0.115, 0.075, 0.19]} color="#27303c" detail={0} />
      </group>)}
      <Facet position={[0, 1.03, 0]} scale={[0.34, 0.36, 0.22]} color={ana ? coral : navy} detail={1} />
      {!ana && <>
        <Block position={[0, 1.11, 0.204]} size={[0.025, 0.31, 0.018]} color="#b3c4ce" />
        <Facet position={[-0.105, 1.31, 0.16]} scale={[0.13, 0.095, 0.045]} color="#354f70" detail={0} />
        <Facet position={[0.105, 1.31, 0.16]} scale={[0.13, 0.095, 0.045]} color="#354f70" detail={0} />
      </>}
      {([-1, 1] as const).map((side) => {
        const armAngle = action === 'phone' && side === 1 ? -0.94
          : action === 'comfort' && side === 1 ? -0.62
          : action === 'talk' ? side * (0.12 + 0.08 * Math.sin(time * 3.8))
          : side * (0.07 + 0.025 * Math.sin(time * 2));
        return <group key={`arm-${side}`} position={[side * 0.31, 1.29, 0]} rotation={[0, 0, armAngle]}>
          <Facet position={[side * 0.045, -0.24, 0]} scale={[0.105, 0.26, 0.115]} color={ana ? coral : navy} detail={0} />
          <Facet position={[side * 0.065, -0.49, 0.018]} scale={[0.085, 0.105, 0.085]} color={skin} detail={0} />
        </group>;
      })}
      <Facet position={[0, 1.37, 0]} scale={[0.11, 0.12, 0.105]} color={skin} detail={0} />
      {ana && <>
        <Facet position={[0, 1.62, -0.13]} scale={[0.32, 0.4, 0.23]} color={dark} detail={1} />
        {([-1, 1] as const).map(side => <Facet key={`hair-${side}`}
          position={[side * 0.255, 1.38, -0.055]} scale={[0.1, 0.36, 0.13]} color={dark} detail={0} />)}
      </>}
      <Facet position={[0, 1.66, 0.035]} scale={[0.275, 0.335, 0.25]} color={skin} detail={1} />
      <Facet position={[0, 1.943, -0.035]} scale={[0.275, ana ? 0.105 : 0.115, 0.23]} color={dark} detail={0} />
      {!ana && <Facet position={[0, 1.91, 0.135]} scale={[0.17, 0.08, 0.11]} color={dark} detail={0} />}
      {/* All facial features share the same head space and follow every head/body turn. */}
      {([-1, 1] as const).map(side => <group key={`eye-${side}`}>
        <Facet position={[side * 0.111, 1.738, 0.267]} scale={[0.023, blink ? 0.004 : 0.029, 0.012]} color={ink} detail={0} />
        <mesh position={[side * 0.108, 1.805 + (sorrow ? 0.009 : 0), 0.266]}
          rotation={[0, 0, side * (sorrow ? 0.24 : expression === 'tired' ? -0.14 : -0.04)]}>
          <boxGeometry args={[0.094, 0.015, 0.015]} />
          <meshStandardMaterial color={dark} roughness={1} />
        </mesh>
      </group>)}
      <Facet position={[0, 1.664, 0.296]} scale={[0.035, 0.047, 0.035]} color="#b8785f" detail={0} />
      {expression === 'smile' && !isTalking ? <>
        {([-1, 1] as const).map(side => <mesh key={`smile-${side}`}
          position={[side * 0.041, 1.602, 0.279]} rotation={[0, 0, side * 0.38]}>
          <boxGeometry args={[0.059, 0.012, 0.016]} /><meshStandardMaterial color="#793e44" />
        </mesh>)}
      </> : <Facet position={[0, 1.603, 0.278]}
        scale={[0.056, 0.011 + mouthOpen * 0.055 + (expression === 'crying' ? 0.019 : 0), 0.013]}
        color="#773f44" detail={0} />}
      {expression === 'crying' && <>
        <Facet position={[0.113, 1.675 - 0.045 * (0.5 + 0.5 * Math.sin(time * 2)), 0.27]}
          scale={[0.019, 0.043, 0.016]} color="#a9d9db" detail={0} />
        <Facet position={[-0.11, 1.62 - 0.028 * (0.5 + 0.5 * Math.sin(time * 2 + 1)), 0.24]}
          scale={[0.014, 0.029, 0.014]} color="#a9d9db" detail={0} />
      </>}
      {action === 'phone' && <Phone position={[0.37, 1.64, 0.25]} angle={0.14} />}
    </group>
  </group>;
};

const Luggage = ({position}: {position: Point3}) => <group position={position}>
  <Block position={[0, 0.34, 0]} size={[0.42, 0.59, 0.26]} color="#49627a" />
  <Block position={[0, 0.7, 0]} size={[0.18, 0.19, 0.035]} color="#303e4c" />
  {[-0.14, 0.14].map(x => <Facet key={x} position={[x, 0.045, 0]} scale={[0.045, 0.06, 0.05]} color="#303e4c" detail={0} />)}
</group>;

const Bowl = ({position}: {position: Point3}) => <group position={position}>
  <mesh><cylinderGeometry args={[0.17, 0.11, 0.11, 8]} /><meshStandardMaterial color="#f3dec1" flatShading /></mesh>
  <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.145, 0.145, 0.006, 8]} />
    <meshStandardMaterial color="#ac775c" flatShading /></mesh>
</group>;

const Kitchen = ({time, close}: {time: number; close: boolean}) => <>
  <Block position={[0, -0.07, 0]} size={[14, 0.12, 12]} color="#be9877" />
  <Block position={[0, 1.5, -2.3]} size={[12, 3.2, 0.14]} color="#e9d6bb" />
  <Block position={[-2.6, 1.55, -2.19]} size={[0.14, 3, 0.13]} color="#c29d7a" />
  <Block position={[-2.1, 0.49, -1.56]} size={[2.25, 0.92, 0.75]} color="#788f84" />
  <Block position={[-2.1, 0.99, -1.53]} size={[2.38, 0.105, 0.88]} color="#cdb193" />
  <Block position={[-2.1, 2.21, -2.08]} size={[2.2, 0.65, 0.35]} color="#819b8b" />
  <Block position={[-1.38, 1.84, -1.88]} size={[0.05, 0.10, 0.045]} color="#e3cd9b" />
  <Block position={[-2.8, 1.84, -1.88]} size={[0.05, 0.10, 0.045]} color="#e3cd9b" />
  <Block position={[2.15, 0.78, -0.88]} size={[2.05, 0.12, 1.2]} color="#745448" />
  {[-1, 1].map(side => <Block key={side} position={[2.15 + side * 0.78, 0.39, -0.88]}
    size={[0.09, 0.72, 0.09]} color="#694c40" />)}
  <Bowl position={[1.76, 0.91, -0.75]} /><Bowl position={[2.43, 0.91, -0.75]} />
  <Block position={[-2.08, 1.055, -1.48]} size={[0.68, 0.06, 0.57]} color="#424954" />
  <mesh position={[-2.08, 1.2, -1.48]} castShadow>
    <cylinderGeometry args={[0.27, 0.25, 0.24, 8]} />
    <meshStandardMaterial color="#4e6570" roughness={0.7} flatShading />
  </mesh>
  <Block position={[-1.77, 1.22, -1.48]} size={[0.23, 0.055, 0.07]} color="#465966" />
  {!close && [0, 1].map(i => <Facet key={i}
    position={[-2.12 + 0.1 * Math.sin(time * 1.5 + i), 1.48 + 0.14 * i + 0.04 * Math.sin(time * 2 + i), -1.47]}
    scale={[0.045, 0.11, 0.035]} color="#f1e4d4" detail={0} />)}
  {/* 1:00 in Manila: short hand up/right, minute hand up. */}
  <mesh position={[1.95, 2.36, -2.17]}><cylinderGeometry args={[0.27, 0.27, 0.035, 12]} />
    <meshStandardMaterial color="#f8e7ca" flatShading /></mesh>
  <Block position={[1.95, 2.46, -2.125]} size={[0.016, 0.17, 0.015]} color="#564940" />
  <group position={[1.95, 2.36, -2.115]} rotation={[0, 0, -Math.PI / 6]}>
    <Block position={[0, 0.065, 0]} size={[0.019, 0.13, 0.016]} color="#564940" />
  </group>
</>;

const Airport = () => <>
  <Block position={[0, -0.065, 0]} size={[16, 0.12, 12]} color="#aabfc4" />
  <Block position={[0, 1.65, -2.9]} size={[15, 3.35, 0.15]} color="#9ab7c1" />
  {[-5.4, -3.3, -1.2, 0.9, 3, 5.1].map(x =>
    <Block key={x} position={[x, 1.74, -2.77]} size={[0.14, 2.63, 0.11]} color="#e5e8db" />)}
  <Block position={[0, 3.03, -2.73]} size={[12, 0.12, 0.15]} color="#e5e8db" />
  <Block position={[2.6, 2.42, -2.51]} size={[2.38, 0.6, 0.13]} color="#284e67" />
  <Block position={[2.01, 2.43, -2.42]} size={[0.14, 0.17, 0.02]} color="#f2dbad" />
  <Block position={[2.33, 2.43, -2.42]} size={[0.38, 0.08, 0.02]} color="#e5e6d8" />
  <Block position={[3.15, 2.43, -2.42]} size={[0.52, 0.08, 0.02]} color="#e5e6d8" />
  {[-3.2, -2.1].map(x => <group key={x}>
    <Block position={[x, 0.48, -1.64]} size={[0.94, 0.12, 0.44]} color="#42657c" />
    <Block position={[x, 0.79, -1.86]} size={[0.94, 0.59, 0.10]} color="#42657c" />
    <Block position={[x, 0.23, -1.62]} size={[0.08, 0.4, 0.08]} color="#586e78" />
  </group>)}
  <Luggage position={[1.99, 0, 0.33]} />
  <Block position={[0, 0.01, 0.65]} size={[7.8, 0.018, 0.06]} color="#e6d5a6" />
</>;

const Room = () => <>
  <Block position={[0, -0.07, 0]} size={[13, 0.12, 11]} color="#69798a" />
  <Block position={[0, 1.5, -2.3]} size={[11, 3.1, 0.15]} color="#627384" />
  <Block position={[-2.2, 0.36, -1.51]} size={[2.35, 0.66, 1.22]} color="#344c65" />
  <Block position={[-2.2, 0.73, -1.47]} size={[2.45, 0.12, 1.2]} color="#9daab0" />
  <Block position={[-2.88, 0.83, -1.47]} size={[0.65, 0.12, 0.62]} color="#dedbcf" />
  <Block position={[2.02, 0.48, -1.85]} size={[1.1, 0.85, 0.57]} color="#62616a" />
  <Block position={[2.02, 0.93, -1.77]} size={[0.41, 0.024, 0.27]} color="#eee1b8" />
  <Block position={[2.02, 0.946, -1.76]} size={[0.15, 0.026, 0.034]} color="#7091a0" />
</>;

const Camera = ({scene, phoneRole}: {scene: Scene; phoneRole: Role}) => {
  const camera = useThree(state => state.camera);
  const close = scene === 'crying';
  const position: Point3 = close ? [0.03, 1.81, 2.52] : scene === 'phone' ? [0, 1.9, 4.4] : [0, 2.16, 5.6];
  camera.position.set(...position);
  camera.lookAt(0, close ? 1.62 : scene === 'phone' ? 1.17 : 1.13, 0);
  if ('isPerspectiveCamera' in camera && camera.isPerspectiveCamera) {
    camera.fov = close ? 37 : scene === 'phone' ? 42 : 44;
    camera.updateProjectionMatrix();
  }
  // The alternate phone actor shares the frame but inhabits a different environment.
  void phoneRole;
  return null;
};

export const World = ({scene, time, phoneRole = 'ana', speech}: WorldProps) => {
  const airport = scene === 'airport';
  const room = scene === 'phone' && phoneRole === 'miguel';
  return <>
    <color attach="background" args={[airport ? '#c4d8da' : room ? '#778fa0' : '#e9d5bc']} />
    <ambientLight intensity={airport ? 1.65 : room ? 1.0 : 1.7} />
    <directionalLight position={[-3, 5, 5]} intensity={room ? 1.6 : 2.2}
      color={room ? '#b6cbdc' : '#ffdfb8'} castShadow />
    <Camera scene={scene} phoneRole={phoneRole} />
    {airport ? <>
      <Airport />
      <Actor role="ana" time={time} position={[-0.65, 0, 0.15]} action="talk"
        expression="worried" speech={speech} />
      <Actor role="miguel" time={time} position={[0.68, 0, -0.07]} action="comfort"
        expression="smile" rotationY={-0.16} />
    </> : <>
      {room ? <Room /> : <Kitchen time={time} close={scene === 'crying'} />}
      <Actor role={scene === 'crying' ? 'ana' : phoneRole} time={time}
        position={[scene === 'crying' ? 0 : -0.35, 0, 0.15]}
        action={scene === 'crying' ? 'talk' : 'phone'}
        expression={scene === 'crying' ? 'crying' : room ? 'smile' : 'worried'} speech={speech} />
      {scene === 'crying' && <Phone position={[0.53, 0.92, 0.4]} angle={-0.28} />}
    </>}
  </>;
};
