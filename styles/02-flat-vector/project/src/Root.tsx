import React from 'react';
import {Audio, Composition, staticFile} from 'remotion';
import {LookFrame} from './LookFrame';
import {Final, FINAL_DURATION_FRAMES, FINAL_FPS} from './Final';
import {SHOT_PLANS, type PlannedLine} from './ShotPlan';
import {Ana, Miguel, AirportSetting, KitchenSetting, RoomSetting, Pot, Phone} from './CharactersSettings';

const Airport: React.FC = () => (
  <LookFrame setting="DEPARTURES" index="01" speaker="Ana" line={SHOT_PLANS[1].dialogue}>
    <AirportSetting />
    <Ana x={404} y={1420} scale={1.18} expression="smile" pose="collar" />
    <Miguel x={682} y={1410} scale={1.15} facing="left" expression="smile" pose="standing" />
  </LookFrame>
);

const Call: React.FC = () => (
  <LookFrame setting="VIDEO CALL" index="05" speaker="Miguel" line={SHOT_PLANS[5].dialogue}>
    <RoomSetting showPot={false} showPhone={false} framing="call" />
    <Miguel x={550} y={1445} scale={1.38} expression="proud" pose="cook" />
    <Pot x={813} y={1022} scale={0.85} />
    <Phone x={234} y={1067} scale={1.42} screen="call" />
  </LookFrame>
);

const Crying: React.FC = () => (
  <LookFrame setting="VOICE MESSAGE" index="09" speaker="Ana" line={SHOT_PLANS[9].dialogue} light>
    <KitchenSetting />
    <Ana x={605} y={1680} scale={2.6} expression="crying" pose="message" />
    <Phone x={882} y={1020} scale={1.14} screen="message" />
  </LookFrame>
);

export const LOOK_SHOTS: Readonly<Record<PlannedLine, React.FC>> = {1: Airport, 5: Call, 9: Crying};

export const Root: React.FC = () => (
  <>
    <Composition id="FinalFlatVector" component={Final} durationInFrames={FINAL_DURATION_FRAMES} fps={FINAL_FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="AirportLook" component={Airport} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="CallLook" component={Call} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="CryingLook" component={Crying} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
