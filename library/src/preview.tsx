import React, {Suspense, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas} from '@react-three/fiber';
import {SampleScene} from './scene';
import {line01Loudness} from './audio';
import './style.css';

function Preview() {
  const [time, setTime] = useState(0);
  const [webgl] = useState(() => {
    try { return Boolean(document.createElement('canvas').getContext('webgl2')); }
    catch { return false; }
  });
  return <main>
    <h1>Shared 3D library | scene study</h1>
    <p>Two differentiated character presentations, licensed Cesium Man geometry, deterministic poses and a mouth driven by line 01 audio RMS. Audio playback is not included.</p>
    {webgl ? <Canvas camera={{position: [0, 2.3, 4.8], fov: 42}} frameloop="demand" gl={{preserveDrawingBuffer: true}}>
      <Suspense fallback={null}><SampleScene time={time} loudness={line01Loudness} /></Suspense>
    </Canvas> : <p role="status">WebGL is unavailable. The 3D preview cannot be shown on this device.</p>}
    <label htmlFor="time">Frame {Math.round(time * 30)} / 269 ({time.toFixed(2)} s)</label>
    <input id="time" type="range" min="0" max="269" value={Math.round(time * 30)} onChange={e => setTime(Number(e.target.value) / 30)} />
    <p>Airport: Ana speaks, Miguel gestures then walks; kitchen: Ana responds. Character rig and setting are technical blocking, not final art.</p>
  </main>;
}

createRoot(document.getElementById('root')!).render(<Preview />);
