import React from 'react';
import {Audio, Composition, staticFile, registerRoot, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Actor} from './World';
import {LowpolyShot} from './Shots';

type Shot = 'airport-farewell' | 'video-call' | 'crying-kitchen';

const Scene = ({shot}: {shot: Shot}) => {
  const frame = useCurrentFrame();
  const time = frame / 30;
  const speech = 0.28 + 0.18 * (0.5 + 0.5 * Math.sin(time * 8.5));
  const ana = <Actor role="ana" time={time} position={[0, 1.55, 0]} action={shot === 'crying-kitchen' ? 'talk' : shot === 'video-call' ? 'phone' : 'talk'} expression={shot === 'crying-kitchen' ? 'crying' : shot === 'video-call' ? 'worried' : 'worried'} speech={speech} />;
  const miguel = <Actor role="miguel" time={time} position={[0, 1.55, 0]} action={shot === 'airport-farewell' ? 'comfort' : 'phone'} expression="smile" />;
  return <ThreeCanvas width={1920} height={1080} camera={{position: [0, 1.4, 10], fov: 38}} gl={{preserveDrawingBuffer: true, antialias: true}}>
    <LowpolyShot shot={shot} ana={ana} miguel={miguel} />
  </ThreeCanvas>;
};

const Film = () => {
  const frame = useCurrentFrame();
  const time = frame / 30;
  const shot: Shot = time < 17.9 ? 'airport-farewell' : time < 47.833 ? 'video-call' : 'crying-kitchen';
  return <><Scene shot={shot} /><Audio src={staticFile('audio/final_audio.wav')} /></>;
};

const Root = () => <Composition id="LowpolyFilm" component={Film} durationInFrames={2087} fps={30} width={1920} height={1080} />;
registerRoot(Root);
