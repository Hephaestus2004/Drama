import React, {Suspense, useEffect, useState} from 'react';
import {Composition, continueRender, delayRender, registerRoot, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useGLTF} from '@react-three/drei';
import {modelUrl, SampleScene} from './scene';
import {line01Loudness} from './audio';

const WaitForModel = ({children}: {children: React.ReactNode}) => {
  const [handle] = useState(() => delayRender('Loading Cesium Man GLB'));
  useEffect(() => {
    let active = true;
    fetch(modelUrl).then(response => {
      if (!response.ok) throw new Error(`Asset download failed: ${response.status}`);
      return response.arrayBuffer();
    }).then(() => {
      useGLTF.preload(modelUrl);
      if (active) continueRender(handle);
    }).catch(error => {console.error(error);});
    return () => {active = false;};
  }, [handle]);
  return <>{children}</>;
};

const Proof = () => {
  const frame = useCurrentFrame();
  return <WaitForModel><ThreeCanvas width={640} height={640} camera={{position: [0, 2.3, 4.8], fov: 42}} gl={{preserveDrawingBuffer: true}}>
    <Suspense fallback={null}><SampleScene time={frame / 30} loudness={line01Loudness} /></Suspense>
  </ThreeCanvas></WaitForModel>;
};

const Root = () => <Composition id="LibrarySceneStudy" component={Proof} durationInFrames={270} fps={30} width={640} height={640} />;
registerRoot(Root);
