import React from 'react';
import {Audio, useCurrentFrame, interpolate, staticFile} from 'remotion';
import {AirportSetting, Ana, Bowl, KitchenSetting, Miguel, Phone, Pot, RoomSetting} from './CharactersSettings';
import {SHOT_PLANS, cameraAtFrame, type PlannedLine} from './ShotPlan';

const W = 1080;
const H = 1920;
const FPS = 30;
const shots = [
  {n:1,start:20,end:141,setting:'AIRPORT',speaker:'ANA',line:"O, pag-uwi mo, ikaw magluluto ng sinigang, ha."},
  {n:2,start:141,end:256,setting:'AIRPORT',speaker:'MIGUEL',line:'Ako? Eh tubig nga, nasusunog ko.'},
  {n:3,start:256,end:449,setting:'AIRPORT',speaker:'ANA',line:'Kaya nga mag-aral ka. May dalawang taon ka.'},
  {n:4,start:449,end:567,setting:'AIRPORT',speaker:'MIGUEL',line:"Sige na nga. Basta hintayin mo 'ko."},
  {n:5,start:567,end:662,setting:'VIDEO CALL',speaker:'MIGUEL',line:'Love, tingnan mo! Sinigang!'},
  {n:6,start:662,end:734,setting:'KITCHEN',speaker:'ANA',line:'Bakit kulay abo?'},
  {n:7,start:734,end:913,setting:'KITCHEN 1 AM',speaker:'ANA',line:'Tatawag daw ng alas-dose.'},
  {n:8,start:805,end:898,setting:'WORK SITE',speaker:'',line:''},
  {n:9,start:913,end:1032,setting:'VOICE MESSAGE',speaker:'ANA',line:'Kung pagod ka na, sabihin mo lang.'},
  {n:10,start:1032,end:1209,setting:'MIGUEL ROOM',speaker:'MIGUEL',line:"Hindi ako pagod sa'yo. Pagod lang ako."},
  {n:11,start:1209,end:1335,setting:'KITCHEN',speaker:'ANA',line:"Eh bakit parang ako na lang 'yung naghihintay?"},
  {n:12,start:1335,end:1435,setting:'MIGUEL ROOM',speaker:'MIGUEL',line:'Konti na lang. Promise.'},
  {n:13,start:1435,end:1520,setting:'HOME DOOR',speaker:'ANA',line:"Ba't amoy sinigang?"},
  {n:14,start:1520,end:1657,setting:'KITCHEN',speaker:'MIGUEL',line:'Sabi mo pag-uwi ko, eh.'},
  {n:15,start:1657,end:1806,setting:'KITCHEN',speaker:'ANA',line:'Ang aga mo!'},
  {n:16,start:1806,end:1949,setting:'KITCHEN TABLE',speaker:'ANA',line:'...Ang asim.'},
  {n:17,start:1949,end:2087,setting:'KITCHEN TABLE',speaker:'MIGUEL',line:"Masanay ka na. Dito na 'ko."},
] as const;

type Shot = typeof shots[number];
const activeShot = (frame:number): Shot => shots.find((s) => frame >= s.start && frame < s.end) ?? shots[shots.length - 1];
const local = (frame:number, shot:Shot) => Math.max(0, frame - shot.start);
const progress = (frame:number, shot:Shot) => Math.max(0, Math.min(1, local(frame, shot) / Math.max(1, shot.end - shot.start - 1)));

const Header: React.FC<{shot:Shot}> = ({shot}) => <>
  <rect width={W} height={H} fill="url(#grain)" pointerEvents="none" />
  <rect x="50" y="65" width="980" height="88" rx="44" fill="#242539" />
  <text x="91" y="123" fill="#fff8ed" fontFamily="Arial, sans-serif" fontSize="31" fontWeight="bold" letterSpacing="2.8">PAG-UWI MO</text>
  <text x="990" y="122" textAnchor="end" fill="#fff8ed" fontFamily="Arial, sans-serif" fontSize="25" fontWeight="bold" letterSpacing="2">{String(shot.n).padStart(2,'0')} / 17</text>
  <rect x="50" y="165" width="270" height="61" rx="30" fill="#fff8ed" stroke="#242539" strokeWidth="5" />
  <text x="185" y="205" textAnchor="middle" fill="#242539" fontFamily="Arial, sans-serif" fontSize="23" fontWeight="bold" letterSpacing="1">{shot.setting}</text>
</>;

const Subtitle: React.FC<{shot:Shot; frame:number}> = ({shot, frame}) => {
  if (!shot.line) return null;
  const p = progress(frame, shot);
  const opacity = interpolate(p, [0, .08, .9, 1], [0, 1, 1, .92], {extrapolateLeft:'clamp', extrapolateRight:'clamp'});
  return <g opacity={opacity} transform="translate(52 1240)">
    <rect width="976" height="280" rx="54" fill="#fff8ed" stroke="#242539" strokeWidth="8" />
    <rect x="37" y="-30" width="194" height="59" rx="30" fill="#ffb696" stroke="#242539" strokeWidth="6" />
    <text x="134" y="8" textAnchor="middle" fill="#242539" fontFamily="Arial, sans-serif" fontSize="28" fontWeight="bold" letterSpacing="1.5">{shot.speaker}</text>
    <foreignObject x="48" y="53" width="878" height="183"><div style={{fontFamily:'Arial, sans-serif',fontWeight:800,fontSize:51,letterSpacing:'-1px',lineHeight:1.16,color:'#242539',overflowWrap:'break-word'}}>{shot.line}</div></foreignObject>
  </g>;
};

const WorkSite: React.FC<{p:number}> = ({p}) => <g>
  <rect width={W} height={H} fill="#253247"/><rect y={1030} width={W} height={890} fill="#5b6f78"/>
  <path d="M0 1180h1080M110 1920l120-740m730 740-110-740" stroke="#9bb5b1" strokeWidth="12" opacity=".7"/>
  <rect x="90" y="230" width="900" height="105" rx="20" fill="#f4c77b" stroke="#242539" strokeWidth="12"/><text x="540" y="300" textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize="42" fill="#242539">NIGHT SHIFT • OVERTIME</text>
  <Miguel x={540} y={1745} scale={1.35} expression="tired" pose="rest" motion={Math.sin(p*Math.PI*2)*.5}/><Phone x={845} y={1580} scale={.8} screen="missed"/>
</g>;

const Scene: React.FC<{shot:Shot; frame:number}> = ({shot,frame}) => {
  const p = progress(frame, shot); const motion = Math.sin(p * Math.PI * 2) * 2;
  switch (shot.n) {
    case 1: return <><AirportSetting/><Ana x={380} y={1510} scale={1.16} expression="smile" pose="collar" motion={motion}/><Miguel x={700} y={1510} scale={1.12} expression="smile" pose="standing" motion={motion}/></>;
    case 2: return <><AirportSetting/><Ana x={340} y={1510} scale={1.1} expression="laugh" pose="standing"/><Miguel x={700} y={1510} scale={1.12} expression="laugh" pose="scratch" motion={motion}/></>;
    case 3: return <><AirportSetting framing="closeup"/><Ana x={430} y={1540} scale={1.35} expression="sad" pose="lookDown"/><Miguel x={760} y={1540} scale={1.12} expression="sad" pose="standing"/></>;
    case 4: return <><AirportSetting/><Ana x={390} y={1510} scale={1.14} expression="smile" pose="hug" motion={motion}/><Miguel x={690} y={1510} scale={1.14} expression="smile" pose="hug"/></>;
    case 5: return <><RoomSetting framing="call" showPot={false} showPhone={false}/><Miguel x={530} y={1510} scale={1.34} expression="proud" pose="cook" motion={motion}/><Pot x={825} y={1120} scale={.82}/><Phone x={220} y={1090} scale={1.3} screen="call"/></>;
    case 6: return <><KitchenSetting framing="closeup" clockTime="11:45"/><Ana x={540} y={1570} scale={1.45} expression="neutral" pose="phone" motion={motion}/><Phone x={830} y={1110} scale={1.1} screen="call"/><Bowl x={280} y={1450} scale={1.1} filled/></>;
    case 7: return <><KitchenSetting clockTime="1:00"/><Ana x={530} y={1610} scale={1.35} expression="sad" pose="phone"/><Phone x={835} y={1130} scale={1.05} screen="missed"/></>;
    case 8: return <WorkSite p={p}/>;
    case 9: return <><KitchenSetting framing="closeup" clockTime="1:07"/><Ana x={550} y={1640} scale={2.05} expression="crying" pose="message" motion={motion}/><Phone x={870} y={1120} scale={1.08} screen="message"/></>;
    case 10: return <><RoomSetting framing="closeup" showPot={false} showPhone={false}/><Miguel x={560} y={1600} scale={1.55} expression="tired" pose="rest" motion={motion}/><Phone x={850} y={1180} scale={.8} screen="missed"/></>;
    case 11: return <><KitchenSetting clockTime="1:18"/><Ana x={545} y={1610} scale={1.45} expression="sad" pose="phone"/><Phone x={820} y={1120} scale={1.05} screen="missed"/></>;
    case 12: return <><RoomSetting framing="closeup" showPot={false} showPhone={false}/><Miguel x={550} y={1600} scale={1.45} expression="tired" pose="rest"/><rect x={760} y={1320} width={170} height={120} rx={15} fill="#fff8ed" stroke="#242539" strokeWidth={10}/><text x={845} y={1380} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize="24" fill="#242539">EARLY</text><text x={845} y={1412} textAnchor="middle" fontFamily="Arial" fontWeight="bold" fontSize="24" fill="#242539">FLIGHT</text></>;
    case 13: return <><KitchenSetting showBowls={false}/><rect x="120" y="540" width="840" height="1120" rx="20" fill="#A57E71" stroke="#242539" strokeWidth="14"/><circle cx="540" cy="1080" r="18" fill="#242539"/><Ana x={250} y={1670} scale={1.32} expression="neutral" pose="standing" motion={motion}/><rect x="660" y="1310" width="220" height="250" rx="16" fill="#7f96a0" stroke="#242539" strokeWidth="12"/></>;
    case 14: return <><KitchenSetting/><Miguel x={700} y={1600} scale={1.38} expression="smile" pose="cook" motion={motion}/><Ana x={360} y={1600} scale={1.28} expression="crying" pose="standing"/><Pot x={820} y={1190} scale={.82}/></>;
    case 15: return <><KitchenSetting/><Miguel x={700} y={1600} scale={1.35} expression="smile" pose="hug"/><Ana x={350} y={1600} scale={1.28} expression="laugh" pose="hug" motion={motion}/><Pot x={820} y={1190} scale={.82}/></>;
    case 16: return <><KitchenSetting framing="closeup"/><Ana x={420} y={1600} scale={1.3} expression="laugh" pose="standing"/><Miguel x={720} y={1600} scale={1.3} expression="proud" pose="standing"/><Bowl x={390} y={1430} scale={1.1} filled/><Bowl x={690} y={1430} scale={1.1} filled/></>;
    default: return <><KitchenSetting framing="closeup"/><Ana x={420} y={1600} scale={1.28} expression="smile" pose="standing"/><Miguel x={720} y={1600} scale={1.28} expression="smile" pose="standing"/><Bowl x={390} y={1430} scale={1.1} filled/><Bowl x={690} y={1430} scale={1.1} filled/></>;
  }
};

export const Final: React.FC = () => {
  const frame = useCurrentFrame(); const shot = activeShot(frame); const p = progress(frame,shot);
  const line = (shot.n === 1 || shot.n === 5 || shot.n === 9) ? shot.n as PlannedLine : null;
  const cam = line ? cameraAtFrame(line, local(frame,shot), shot.end-shot.start) : {focus:{x:540,y:960},zoom:1};
  const zoom = cam.zoom + interpolate(p,[0,1],[0,.015],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const dx = 540 - cam.focus.x * zoom; const dy = 960 - cam.focus.y * zoom;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg">
    <defs><pattern id="grain" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="4" cy="9" r="1.1" fill="#242539" opacity=".09"/><circle cx="22" cy="27" r="1" fill="#242539" opacity=".075"/></pattern></defs>
    <g transform={`translate(${dx} ${dy}) scale(${zoom})`}><Scene shot={shot} frame={frame}/></g>
    <Header shot={shot}/><Subtitle shot={shot} frame={frame}/>
    <rect x="481" y="1790" width="118" height="14" rx="7" fill="#242539" opacity=".6"/>
    <Audio src={staticFile('final_audio.wav')} />
  </svg>;
};

export const FINAL_DURATION_FRAMES = 2087;
export const FINAL_FPS = FPS;
