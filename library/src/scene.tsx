import {Suspense, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {useGLTF} from '@react-three/drei';
import {AnimationMixer, LoopRepeat, MathUtils, Quaternion, Vector3, type Group} from 'three';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {staticFile} from 'remotion';

export const modelUrl = staticFile('assets/characters/CesiumMan.glb');
export type Role = 'ana' | 'miguel';
export type Action = 'idle' | 'walk' | 'talk' | 'gesture';
export type Point = [number, number, number];
export type Loudness = {fps: number; values: number[]};
export type Expression = 'soft' | 'smile' | 'sad' | 'worried';

const clamp = (value: number, low = 0, high = 1) => MathUtils.clamp(value, low, high);
const smooth = (value: number) => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};

export const envelopeAt = (loudness: Loudness | undefined, seconds: number) => {
  if (!loudness || seconds < 0 || loudness.values.length === 0) return 0;
  const sample = seconds * loudness.fps;
  const index = Math.floor(sample);
  if (index >= loudness.values.length) return 0;
  return MathUtils.lerp(loudness.values[index], loudness.values[Math.min(index + 1, loudness.values.length - 1)], sample - index);
};

export const MoveObject = ({time, from, to, start, end, children}: {
  time: number; from: Point; to: Point; start: number; end: number; children: React.ReactNode;
}) => {
  const ratio = smooth((time - start) / Math.max(0.001, end - start));
  return <group position={from.map((value, index) => MathUtils.lerp(value, to[index], ratio)) as Point}>{children}</group>;
};

export const animatedPosition = (time: number, from: Point, to: Point, start: number, end: number): Point => {
  const ratio = smooth((time - start) / Math.max(0.001, end - start));
  return from.map((value, index) => MathUtils.lerp(value, to[index], ratio)) as Point;
};

export const AnimationPlayer = ({scene, clips, time, action, previous = action, transitionAt = 0, transitionDuration = 0.25}: {
  scene: Group; clips: readonly import('three').AnimationClip[]; time: number; action: Action;
  previous?: Action; transitionAt?: number; transitionDuration?: number;
}) => {
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);
  if (!clips.length) throw new Error('Character GLB has no animation clips');
  const walk = mixer.clipAction(clips.find(clip => /walk/i.test(clip.name)) ?? clips[0]);
  walk.setLoop(LoopRepeat, Infinity);
  walk.enabled = true;
  walk.play();

  // Cesium Man supplies only a walk cycle. Seek it at a rest phase for other
  // actions; animate upper-body bones explicitly, not a mislabeled stock clip.
  const blend = previous === action ? 1 : smooth((time - transitionAt) / transitionDuration);
  const walkWeight = (kind: Action) => kind === 'walk' ? 1 : 0;
  const locomotion = MathUtils.lerp(walkWeight(previous), walkWeight(action), blend);
  mixer.setTime(Math.max(0, time));
  if (locomotion < 1) for (const track of clips[0].tracks) {
    const targetName = track.name.split('.')[0];
    const property = track.name.slice(targetName.length + 1);
    const object = scene.getObjectByName(targetName);
    if (!object) continue;
    const restValues = track.getValueSize() === 4 ? track.values.slice(0, 4) : track.values.slice(0, 3);
    if (property === 'quaternion') object.quaternion.slerp(new Quaternion(restValues[0], restValues[1], restValues[2], restValues[3]), 1 - locomotion);
    if (property === 'position') object.position.lerp(new Vector3(restValues[0], restValues[1], restValues[2]), 1 - locomotion);
  }
  const torso = scene.getObjectByName('torso_joint_3');
  const arm = scene.getObjectByName('Skeleton_arm_joint_R');
  const neck = scene.getObjectByName('Skeleton_neck_joint_1');
  const pose = (kind: Action) => kind === 'talk' || kind === 'gesture' ? 1 : 0;
  const gestureWeight = MathUtils.lerp(pose(previous), pose(action), blend);
  if (torso) torso.rotation.x += (0.025 * Math.sin(time * 3) + 0.025 * Math.sin(time * 6)) * gestureWeight;
  if (arm) arm.rotation.y += Math.sin(time * 4.5) * 0.23 * gestureWeight;
  if (neck) neck.rotation.z += Math.sin(time * 2.3) * 0.04 * gestureWeight;
  // Body movement is limited in the absence of additional licensed clips.
  return null;
};

export const Face = ({time, action, expression = 'soft', loudness, audioTime = time, role}: {
  time: number; action: Action; expression?: Expression; loudness?: Loudness; audioTime?: number; role: Role;
}) => {
  const amplitude = action === 'talk' ? envelopeAt(loudness, audioTime) : 0;
  const mouth = 0.007 + amplitude * 0.046;
  const worried = expression === 'worried' || expression === 'sad';
  const browAngle = worried ? 0.24 : expression === 'smile' ? -0.11 : 0;
  const eyeColor = role === 'ana' ? '#382429' : '#1f222f';
  return <group position={[0, 1.395, 0.12]}>
    {([-1, 1] as const).map(side => <group key={side} position={[side * 0.043, 0, 0]}>
      <mesh position={[0, 0.017, 0]}><sphereGeometry args={[0.011, 12, 8]} /><meshBasicMaterial color={eyeColor} /></mesh>
      <mesh position={[0, 0.046, -0.001]} rotation={[0, 0, side * browAngle]}><boxGeometry args={[0.047, 0.008, 0.01]} /><meshBasicMaterial color={eyeColor} /></mesh>
    </group>)}
    <mesh position={[0, -0.034, 0]} scale={[1, mouth / 0.02, 1]}>
      <sphereGeometry args={[0.025, 16, 8]} /><meshBasicMaterial color={expression === 'smile' ? '#783d42' : '#54252d'} />
    </mesh>
    {expression === 'sad' && <mesh position={[0.084, -0.015 - 0.012 * Math.sin(time * 2), 0.005]}>
      <sphereGeometry args={[0.008, 8, 8]} /><meshBasicMaterial color="#95cddd" />
    </mesh>}
  </group>;
};

const Wardrobe = ({role}: {role: Role}) => {
  const ana = role === 'ana';
  return <>
    <mesh position={[0, 0.99, 0.068]} scale={[0.32, 0.36, 0.19]}><sphereGeometry args={[1, 20, 12]} />
      <meshStandardMaterial color={ana ? '#dd7165' : '#203e60'} roughness={0.9} />
    </mesh>
    {!ana && <mesh position={[0, 1.01, 0.235]}><boxGeometry args={[0.018, 0.3, 0.012]} /><meshStandardMaterial color="#9dafbe" /></mesh>}
    {ana && <>
      <mesh position={[-0.126, 1.22, -0.025]} rotation={[0, 0, -0.1]} scale={[0.12, 0.35, 0.1]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#29242a" /></mesh>
      <mesh position={[0.126, 1.22, -0.025]} rotation={[0, 0, 0.1]} scale={[0.12, 0.35, 0.1]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#29242a" /></mesh>
    </>}
    <mesh position={[0, 1.51, -0.008]} scale={[ana ? 0.14 : 0.12, ana ? 0.065 : 0.035, 0.13]}>
      <sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color={ana ? '#29242a' : '#242833'} />
    </mesh>
  </>;
};

export const CharacterLoader = ({time, role, action = 'idle', previous, transitionAt, transitionDuration, expression, loudness, audioTime}: {
  time: number; role: Role; action?: Action; previous?: Action; transitionAt?: number; transitionDuration?: number;
  expression?: Expression; loudness?: Loudness; audioTime?: number;
}) => {
  const gltf = useGLTF(modelUrl);
  const scene = useMemo(() => clone(gltf.scene) as Group, [gltf.scene]);
  return <group>
    <primitive object={scene} />
    <AnimationPlayer scene={scene} clips={gltf.animations} time={time} action={action} previous={previous} transitionAt={transitionAt} transitionDuration={transitionDuration} />
    <Wardrobe role={role} />
    <Face time={time} role={role} action={action} expression={expression} loudness={loudness} audioTime={audioTime} />
  </group>;
};

export const CameraRig = ({time, from, to, start, end, lookAt = [0, 0.95, 0]}: {
  time: number; from: Point; to: Point; start: number; end: number; lookAt?: Point;
}) => {
  const position = from.map((value, index) => MathUtils.lerp(value, to[index], smooth((time - start) / Math.max(0.001, end - start)))) as Point;
  return <CameraPose position={position} target={lookAt} />;
};

const CameraPose = ({position, target}: {position: Point; target: Point}) => {
  const camera = useThree(state => state.camera);
  camera.position.set(...position);
  camera.lookAt(...target);
  camera.updateProjectionMatrix();
  return null;
};

export const SceneTransition = ({time, at, duration = 0.3, end = Infinity, children}: {
  time: number; at: number; duration?: number; end?: number; children: React.ReactNode;
}) => {
  const alpha = Math.min(smooth((time - at) / duration), smooth((end - time) / duration));
  return <group visible={alpha > 0.001} scale={0.97 + alpha * 0.03}>{children}</group>;
};

export type SceneCue = {
  start: number; duration: number; setting: Setting;
  actors: {role: Role; action: Action; position: Point; expression?: Expression; loudness?: Loudness; audioStart?: number; previous?: Action; transitionAt?: number}[];
};

export const Timeline = ({time, cues}: {time: number; cues: readonly SceneCue[]}) => {
  const cue = [...cues].reverse().find(item => time >= item.start && time < item.start + item.duration);
  if (!cue) return null;
  const elapsed = Math.max(0, time - cue.start);
  return <>
    <SceneTransition time={time} at={cue.start} end={cue.start + cue.duration} duration={0.18}>
      <SettingStage setting={cue.setting} time={elapsed} />
      {cue.actors.map(actor => <group key={actor.role} position={actor.position}>
        <CharacterLoader role={actor.role} time={elapsed} action={actor.action} previous={actor.previous} transitionAt={actor.transitionAt} expression={actor.expression} loudness={actor.loudness} audioTime={elapsed - (actor.audioStart ?? 0)} />
      </group>)}
    </SceneTransition>
    <CameraRig time={elapsed} from={[0, 2.3, 4.8]} to={[0, 2.15, 4.4]} start={0} end={cue.duration} />
  </>;
};

export type Setting = 'airport' | 'kitchen' | 'room' | 'worksite' | 'door';
const box = (position: Point, size: Point, color: string, key: string) => <mesh key={key} position={position}>
  <boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.88} />
</mesh>;

export const SettingStage = ({setting}: {setting: Setting; time: number}) => {
  const airport = setting === 'airport';
  const kitchen = setting === 'kitchen';
  const room = setting === 'room';
  const worksite = setting === 'worksite';
  return <>
    <color attach="background" args={[airport ? '#c3d7e1' : worksite ? '#1c2e42' : '#dccbbd']} />
    <ambientLight intensity={worksite ? 1.2 : 2.2} />
    <directionalLight position={[3, 6, 5]} intensity={worksite ? 1.7 : 2.5} />
    {box([0, -0.045, 0], [30, 0.08, 30], airport ? '#a2b8be' : worksite ? '#677586' : '#a58166', 'floor')}
    {box([0, 1.4, -1.8], [8, 3, 0.1], airport ? '#84a7b9' : worksite ? '#303c49' : '#e2ccb3', 'wall')}
    {airport && <>
      {[-2.8, -1.4, 0, 1.4, 2.8].map((x, index) => box([x, 1.65, -1.7], [0.09, 2.3, 0.11], '#e7f0eb', `window-${index}`))}
      {box([1.75, 1.9, -1.55], [1.9, 0.53, 0.08], '#163d5d', 'gate-sign')}
      {box([-1.45, 0.38, -0.95], [1.35, 0.55, 0.5], '#365c75', 'airport-seats')}
      {box([2.05, 0.38, -0.7], [0.5, 0.75, 0.35], '#31485c', 'suitcase')}
    </>}
    {kitchen && <>
      {box([-2, 0.43, -1.25], [1.6, 0.85, 0.6], '#62817c', 'cabinet')}
      {box([-2, 0.88, -1.21], [1.7, 0.09, 0.75], '#c1aa93', 'counter')}
      {box([1.4, 0.38, -0.85], [1.55, 0.09, 0.8], '#6e4c42', 'table')}
      {box([0.9, 0.415, -0.7], [0.29, 0.03, 0.29], '#e9e1d3', 'bowl-a')}
      {box([1.7, 0.415, -0.7], [0.29, 0.03, 0.29], '#e9e1d3', 'bowl-b')}
      <mesh position={[-1.95, 1.02, -1.17]}><cylinderGeometry args={[0.24, 0.23, 0.19, 16]} /><meshStandardMaterial color="#414957" /></mesh>
      {box([-2, 1.95, -1.64], [1.45, 0.55, 0.2], '#62817c', 'wall-cabinet')}
    </>}
    {room && <>
      {box([-1.7, 0.26, -1.15], [1.55, 0.45, 0.85], '#466078', 'bed')}
      {box([-1.7, 0.51, -1.13], [0.58, 0.09, 0.65], '#dfded1', 'pillow')}
      {box([1.15, 0.4, -1.3], [0.7, 0.7, 0.5], '#74584d', 'bedside')}
      {box([1.16, 0.78, -1.25], [0.4, 0.07, 0.28], '#e9d8ae', 'ticket')}
    </>}
    {worksite && <>
      {[-2, 0.5, 2].map((x, index) => box([x, 1.3, -1.48], [0.23, 2.7, 0.22], '#a8aeae', `column-${index}`))}
      {box([-1.4, 0.34, -0.65], [0.95, 0.65, 0.8], '#b49665', 'crate')}
      {box([1.3, 0.42, -1], [1.55, 0.09, 0.75], '#9f8461', 'workbench')}
      <pointLight position={[0, 2.4, -0.5]} intensity={3} color="#ffc78b" />
    </>}
    {setting === 'door' && <>
      {box([0, 1.2, -1.56], [1.2, 2.4, 0.12], '#675548', 'entry-door')}
      <mesh position={[0.46, 1.05, -1.46]}><sphereGeometry args={[0.05, 12, 8]} /><meshStandardMaterial color="#d1ad67" /></mesh>
      {box([1.8, 0.37, -0.8], [0.52, 0.72, 0.4], '#354c61', 'luggage')}
    </>}
    <mesh position={[0, 0.02, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4.8, 2.1]} /><meshStandardMaterial color={airport ? '#d0dcd8' : '#aa8c74'} />
    </mesh>
  </>;
};

export const SampleScene = ({time, loudness}: {time: number; loudness?: Loudness}) => <Suspense fallback={null}>
  <Timeline time={time} cues={[
    {start: 0, duration: 3, setting: 'airport', actors: [
      {role: 'ana', action: 'talk', expression: 'worried', position: [-0.65, 0, 0], loudness},
      {role: 'miguel', action: 'gesture', expression: 'smile', position: [0.7, 0, -0.15]},
    ]},
    {start: 3, duration: 3, setting: 'airport', actors: [
      {role: 'ana', action: 'idle', expression: 'sad', position: [-0.65, 0, 0]},
      {role: 'miguel', action: 'walk', previous: 'gesture', transitionAt: 0, position: animatedPosition(Math.max(0, time - 3), [0.5, 0, -0.15], [1.5, 0, -0.15], 0, 3)},
    ]},
    {start: 6, duration: 3, setting: 'kitchen', actors: [
      {role: 'ana', action: 'talk', expression: 'sad', position: [-0.5, 0, 0], loudness},
    ]},
  ]} />
</Suspense>;
