import type { ReactNode } from 'react';

// All coordinates are SVG units in a 1080 x 1920 viewBox. Characters are
// anchored at their feet; setting components occupy the entire viewBox.
const INK = '#222638';
const CORAL = '#EE786F';
const NAVY = '#344568';
const SKIN_ANA = '#D89974';
const SKIN_MIGUEL = '#C58864';
const LINE = 11;

export type Expression =
  | 'neutral'
  | 'smile'
  | 'laugh'
  | 'sad'
  | 'crying'
  | 'tired'
  | 'proud';

export type CharacterPose =
  | 'standing'
  | 'collar'
  | 'scratch'
  | 'lookDown'
  | 'chin'
  | 'hug'
  | 'wave'
  | 'phone'
  | 'message'
  | 'cook'
  | 'rest';

export interface CharacterProps {
  /** Horizontal center of the character's feet in the 1080 x 1920 canvas. */
  x?: number;
  /** Vertical baseline of the character's feet. */
  y?: number;
  scale?: number;
  facing?: 'left' | 'right';
  expression?: Expression;
  pose?: CharacterPose;
  /** Animation offset, typically -1 to 1; useful for a small arm/head sway. */
  motion?: number;
  opacity?: number;
  className?: string;
}

export interface PropProps {
  x?: number;
  y?: number;
  scale?: number;
  className?: string;
}

export interface PhoneProps extends PropProps {
  screen?: 'dark' | 'call' | 'message' | 'missed';
}

export interface BowlProps extends PropProps {
  filled?: boolean;
}

export interface AirportSettingProps {
  /** Close-up keeps the same airport landmarks but reduces their contrast. */
  framing?: 'wide' | 'closeup';
  className?: string;
}

export interface KitchenSettingProps {
  framing?: 'wide' | 'call' | 'closeup';
  clockTime?: string;
  showBowls?: boolean;
  phoneScreen?: PhoneProps['screen'];
  className?: string;
}

export interface RoomSettingProps {
  framing?: 'wide' | 'call' | 'closeup';
  showPot?: boolean;
  showPhone?: boolean;
  className?: string;
}

function placed(x: number, y: number, scale: number): string {
  return `translate(${x} ${y}) scale(${scale})`;
}

/** Handheld or tabletop phone; its origin is the center of the screen. */
export function Phone({
  x = 0,
  y = 0,
  scale = 1,
  screen = 'dark',
  className,
}: PhoneProps) {
  const screenColor = screen === 'dark' ? '#3A4660' : '#D9F2ED';
  return (
    <g className={className} transform={placed(x, y, scale)}>
      <rect x={-37} y={-66} width={74} height={132} rx={15} fill={INK} stroke={INK} strokeWidth={7} />
      <rect x={-29} y={-53} width={58} height={102} rx={6} fill={screenColor} />
      <path d="M-9 -59h18" stroke="#98A6B1" strokeWidth={4} strokeLinecap="round" />
      {screen === 'call' && (
        <>
          <circle cy={-20} r={14} fill={CORAL} />
          <path d="M-19 8h38M-13 19h26" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
          <circle cy={35} r={9} fill="#78B998" />
        </>
      )}
      {screen === 'message' && (
        <>
          <rect x={-22} y={-31} width={35} height={19} rx={9} fill="#FFFFFF" />
          <rect x={-11} y={-4} width={33} height={19} rx={9} fill={CORAL} />
          <path d="M-19 31h36" stroke={NAVY} strokeWidth={4} strokeLinecap="round" />
        </>
      )}
      {screen === 'missed' && (
        <>
          <circle cy={-17} r={14} fill={CORAL} />
          <path d="M-19 15h38M-13 28h26" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
          <circle cy={39} r={5} fill={CORAL} />
        </>
      )}
      <circle cy={57} r={3} fill="#98A6B1" />
    </g>
  );
}

/** A soup bowl with a readable heavy rim, also used as an empty waiting bowl. */
export function Bowl({ x = 0, y = 0, scale = 1, filled = false, className }: BowlProps) {
  return (
    <g className={className} transform={placed(x, y, scale)} stroke={INK} strokeLinejoin="round">
      <path d="M-76 0Q-72 67 0 74Q72 67 76 0Z" fill="#FAE8DB" strokeWidth={LINE} />
      <ellipse rx={77} ry={19} fill={filled ? '#C88367' : '#FFF9EE'} strokeWidth={LINE} />
      {filled && (
        <>
          <ellipse cx={-26} cy={-2} rx={13} ry={5} fill="#7DAE89" stroke="none" />
          <ellipse cx={25} cy={5} rx={16} ry={5} fill="#7DAE89" stroke="none" />
        </>
      )}
    </g>
  );
}

/** Pot origin is at the center of its rim; steam can be animated separately. */
export function Pot({ x = 0, y = 0, scale = 1, className }: PropProps) {
  return (
    <g className={className} transform={placed(x, y, scale)} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-42 -100q-28 -28 0 -55t0 -53M8 -103q-25 -27 0 -54t0 -46M53 -103q-27 -26 0 -53t0 -44" fill="none" stroke="#ACBFC0" strokeWidth={8} />
      <path d="M-88 -8h-39v36h39M88 -8h39v36H88" fill="none" />
      <path d="M-89 0h178l-13 111q-4 18 -23 18H-53q-19 0 -23 -18Z" fill="#88B6AC" />
      <ellipse rx={90} ry={20} fill="#F2AB78" />
      <path d="M-42 1q14 -13 29 0m29 4q16 -14 31 -2" fill="none" stroke="#79A781" strokeWidth={9} />
    </g>
  );
}

function Face({ expression, skin }: { expression: Expression; skin: string }) {
  const eyesClosed = expression === 'laugh' || expression === 'tired';
  const eyesLow = expression === 'sad' || expression === 'crying';
  let mouth: ReactNode;
  if (expression === 'laugh' || expression === 'proud') {
    mouth = <path d="M-30 -435q30 42 60 0Z" fill="#A94D55" stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
  } else if (expression === 'sad' || expression === 'crying' || expression === 'tired') {
    mouth = <path d="M-20 -424q19 -19 40 0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
  } else {
    mouth = <path d="M-23 -441q23 24 46 0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
  }

  return (
    <g>
      <ellipse cx={-87} cy={-466} rx={19} ry={28} fill={skin} stroke={INK} strokeWidth={8} />
      <ellipse cx={87} cy={-466} rx={19} ry={28} fill={skin} stroke={INK} strokeWidth={8} />
      <ellipse cy={-476} rx={91} ry={105} fill={skin} stroke={INK} strokeWidth={LINE} />
      <ellipse cx={-57} cy={-446} rx={15} ry={8} fill="#E98778" opacity={0.55} />
      <ellipse cx={57} cy={-446} rx={15} ry={8} fill="#E98778" opacity={0.55} />
      <path d={eyesLow ? 'M-59 -497l26 6M31 -491l27 -6' : 'M-58 -504l25 -3M33 -507l25 3'} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {eyesClosed ? (
        <path d="M-56 -481q13 11 26 0M30 -481q13 11 26 0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx={-43} cy={-478} rx={8} ry={eyesLow ? 6 : 12} fill={INK} />
          <ellipse cx={43} cy={-478} rx={8} ry={eyesLow ? 6 : 12} fill={INK} />
        </>
      )}
      <path d="M0 -474l-5 21 10 3" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {mouth}
      {expression === 'crying' && (
        <>
          <path d="M-47 -461q-17 35 -9 43q14 8 17 -5Z" fill="#94D9E8" stroke={INK} strokeWidth={4} />
          <path d="M48 -460q-7 24 -3 31q12 5 13 -5Z" fill="#94D9E8" stroke={INK} strokeWidth={4} />
        </>
      )}
    </g>
  );
}

function Character({
  kind,
  x = 540,
  y = 1740,
  scale = 1,
  facing = 'right',
  expression = 'neutral',
  pose = 'standing',
  motion = 0,
  opacity,
  className,
}: CharacterProps & { kind: 'ana' | 'miguel' }) {
  const ana = kind === 'ana';
  const skin = ana ? SKIN_ANA : SKIN_MIGUEL;
  const leftAngle = pose === 'phone' || pose === 'message' ? -65 : pose === 'collar' || pose === 'chin' || pose === 'hug' ? -48 : pose === 'cook' ? -35 : pose === 'wave' ? 135 : 9;
  const rightAngle = pose === 'scratch' ? -150 : pose === 'hug' ? 50 : pose === 'rest' ? -10 : pose === 'collar' ? 42 : -9;
  const tilt = pose === 'lookDown' || expression === 'sad' ? -7 : pose === 'scratch' ? 5 : motion * 2;
  return (
    <g className={className} opacity={opacity} transform={placed(x, y, scale)}>
      <g transform={`scale(${facing === 'left' ? -1 : 1} 1)`} strokeLinecap="round" strokeLinejoin="round">
        {ana && (
          <path d="M-94 -508q-6 -98 93 -98q102 0 97 102l30 173q-5 40 -54 40H-80q-49 0 -51 -39Z" fill="#292637" stroke={INK} strokeWidth={LINE} />
        )}
        <path d="M-83 -154l-9 137q20 20 47 0l29 -143M21 -159l28 143q25 21 47 -1L84 -157" fill={ana ? '#52647C' : '#434B63'} stroke={INK} strokeWidth={LINE} />
        <path d="M-102 -14q-16 9 -14 26h81q5 -15 -8 -27M44 -14q-13 9 -10 26h81q2 -17 -14 -27" fill="#343043" stroke={INK} strokeWidth={LINE} />
        <path d="M-89 -349q-32 8 -40 42l-23 153q60 28 152 30q92 -2 152 -30l-23 -153q-8 -34 -40 -42Z" fill={ana ? CORAL : NAVY} stroke={INK} strokeWidth={LINE} />
        {!ana && <path d="M-22 -348l22 56 22 -56M0 -291v152" fill="none" stroke="#A9B8C2" strokeWidth={7} />}
        <g transform={`translate(105 -323) rotate(${rightAngle - motion * 5})`}>
          <path d="M0 0q34 -12 43 22l16 134q3 29 -20 31q-20 0 -24 -24L-20 47Z" fill={ana ? CORAL : NAVY} stroke={INK} strokeWidth={LINE} />
          <ellipse cx={40} cy={171} rx={22} ry={28} fill={skin} stroke={INK} strokeWidth={8} />
        </g>
        <path d="M-31 -361v-28h62v28q-30 23 -62 0Z" fill={skin} stroke={INK} strokeWidth={9} />
        <g transform={`rotate(${tilt} 0 -378)`}>
          <Face expression={expression} skin={skin} />
          {ana ? (
            <path d="M-94 -498q-8 -90 94 -101q97 0 94 98q-34 -10 -50 -52q-43 48 -138 55Z" fill="#292637" stroke={INK} strokeWidth={LINE} />
          ) : (
            <path d="M-93 -497q-9 -101 91 -106q89 -3 97 90l-15 -18q-32 5 -45 -27q-27 29 -64 20q-32 30 -64 41Z" fill="#252737" stroke={INK} strokeWidth={LINE} />
          )}
        </g>
        <g transform={`translate(-105 -323) rotate(${leftAngle + motion * 5})`}>
          <path d="M0 0q-34 -12 -43 22l-16 134q-3 29 20 31q20 0 24 -24L20 47Z" fill={ana ? CORAL : NAVY} stroke={INK} strokeWidth={LINE} />
          <ellipse cx={-40} cy={171} rx={22} ry={28} fill={skin} stroke={INK} strokeWidth={8} />
          {(pose === 'phone' || pose === 'message') && (
            <g transform="translate(-40 140) rotate(-14)">
              <Phone screen={pose === 'message' ? 'message' : 'call'} scale={0.68} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/** Ana: long dark hair, coral top. Origin is at her feet. */
export function Ana(props: CharacterProps) {
  return <Character {...props} kind="ana" />;
}

/** Miguel: short dark hair, navy jacket. Origin is at his feet. */
export function Miguel(props: CharacterProps) {
  return <Character {...props} kind="miguel" />;
}

/** Airport backdrop: gate, departures board, seating, and two pieces of luggage. */
export function AirportSetting({ framing = 'wide', className }: AirportSettingProps) {
  return (
    <g className={className}>
      <rect width={1080} height={1920} fill="#DDEDEB" />
      <path d="M0 0h1080v1110H0Z" fill="#E8F2EF" />
      <path d="M0 1110h1080v810H0Z" fill="#E9DACC" />
      <path d="M0 1110h1080M0 1400h1080M0 1690h1080M270 1110L80 1920M810 1110l190 810" stroke="#D0BFAF" strokeWidth={7} fill="none" />
      <path d="M0 165h1080M0 255h1080" stroke="#BDD7D2" strokeWidth={10} />
      <rect x={72} y={374} width={567} height={594} rx={28} fill="#B5D5D0" stroke={INK} strokeWidth={LINE} />
      <path d="M118 963V416h474v547M358 420v547" stroke="#5D8592" strokeWidth={13} fill="none" />
      <path d="M126 832q140 -123 232 -82q106 -89 230 -11" fill="none" stroke="#E5F2F0" strokeWidth={14} />
      <rect x={686} y={356} width={329} height={600} rx={24} fill="#A4C1B9" stroke={INK} strokeWidth={LINE} />
      <rect x={704} y={263} width={293} height={101} rx={19} fill={NAVY} stroke={INK} strokeWidth={LINE} />
      <text x={850} y={329} fill="#FFF5E8" fontSize={47} fontWeight={800} fontFamily="Arial, sans-serif" textAnchor="middle">GATE 04</text>
      <path d="M733 961v-537h236v537" fill="#D5E8DE" stroke={INK} strokeWidth={10} />
      <path d="M850 429v530" stroke="#789B99" strokeWidth={8} />
      <rect x={75} y={115} width={535} height={215} rx={20} fill={NAVY} stroke={INK} strokeWidth={LINE} />
      <text x={104} y={171} fill="#FFE4BB" fontSize={30} fontWeight={800} fontFamily="Arial, sans-serif">DEPARTURES</text>
      <path d="M99 189h479M99 250h479" stroke="#9FB5B8" strokeWidth={4} />
      <text x={105} y={230} fill="#FFFFFF" fontSize={27} fontFamily="Arial, sans-serif">DXB  06:15   BOARDING</text>
      <text x={105} y={293} fill="#FFFFFF" fontSize={27} fontFamily="Arial, sans-serif">MNL  09:40   ON TIME</text>
      <path d="M50 1236h265M80 1236v170m205 -170v170M765 1236h264M795 1236v170m205 -170v170" fill="none" stroke={INK} strokeWidth={13} />
      <path d="M83 1390h201m514 0h201" stroke="#6A8F94" strokeWidth={33} strokeLinecap="round" />
      <g transform="translate(909 1590)" stroke={INK} strokeWidth={LINE}>
        <path d="M-45 -205v-54q0 -17 19 -17h52q19 0 19 17v54" fill="none" />
        <rect x={-82} y={-207} width={164} height={266} rx={22} fill="#E79B85" />
        <path d="M0 -202V55M-72 -133H72" fill="none" stroke="#B96665" strokeWidth={8} />
        <circle cx={-51} cy={69} r={12} fill={INK} /><circle cx={51} cy={69} r={12} fill={INK} />
      </g>
      <g transform="translate(166 1619)" stroke={INK} strokeWidth={LINE}>
        <path d="M-31 -128v-36h62v36" fill="none" />
        <rect x={-73} y={-129} width={146} height={169} rx={23} fill="#899CAB" />
        <path d="M-60 -80H60" stroke="#667B91" strokeWidth={7} />
      </g>
      {framing === 'closeup' && <rect width={1080} height={1920} fill="#F4E9DF" opacity={0.28} />}
    </g>
  );
}

/** Kitchen backdrop for unanswered calls, voice messages, and the reunion. */
export function KitchenSetting({
  framing = 'wide',
  clockTime = '1:00',
  showBowls = true,
  phoneScreen = 'missed',
  className,
}: KitchenSettingProps) {
  return (
    <g className={className}>
      <rect width={1080} height={1920} fill="#F6E8D6" />
      <path d="M0 1080h1080v840H0Z" fill="#E8D3BC" />
      <rect x={85} y={224} width={437} height={727} rx={25} fill="#BBD8D2" stroke={INK} strokeWidth={LINE} />
      <path d="M300 225v725M87 650h433" stroke="#719AA0" strokeWidth={12} />
      <path d="M108 480q140 -70 195 23q107 -107 195 -7" stroke="#E9F0E5" strokeWidth={13} fill="none" />
      <circle cx={841} cy={309} r={132} fill="#FFF9EB" stroke={INK} strokeWidth={LINE} />
      <circle cx={841} cy={309} r={8} fill={INK} />
      <path d="M841 309v-78m0 78 75 33" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <text x={841} y={383} textAnchor="middle" fill={INK} fontSize={35} fontFamily="Arial, sans-serif" fontWeight={800}>{clockTime}</text>
      <path d="M550 737h425v342H550Z" fill="#E8B9A1" stroke={INK} strokeWidth={LINE} />
      <path d="M590 740V635h350v105M585 843h356" stroke={INK} strokeWidth={11} fill="none" />
      <circle cx={756} cy={903} r={12} fill={INK} />
      <path d="M0 1380h1080v539H0Z" fill="#D6AD94" stroke={INK} strokeWidth={LINE} />
      <path d="M0 1528h1080" stroke="#B88673" strokeWidth={15} />
      {showBowls && <><Bowl x={269} y={1442} scale={1.15} /><Bowl x={754} y={1442} scale={1.15} /></>}
      {framing === 'call' && <Phone x={545} y={1430} scale={1.03} screen={phoneScreen} />}
      {framing === 'closeup' && <rect width={1080} height={1920} fill="#F7DCD7" opacity={0.23} />}
    </g>
  );
}

/** Miguel's room, including a cooking pot and a phone for his video calls. */
export function RoomSetting({ framing = 'wide', showPot = true, showPhone = true, className }: RoomSettingProps) {
  return (
    <g className={className}>
      <rect width={1080} height={1920} fill="#DAE2DE" />
      <path d="M0 1160h1080v760H0Z" fill="#B9C6C2" />
      <path d="M0 1160h1080M335 1160l-135 760M785 1160l135 760" stroke="#96ACA9" strokeWidth={8} fill="none" />
      <rect x={665} y={260} width={336} height={526} rx={20} fill="#9CBDBD" stroke={INK} strokeWidth={LINE} />
      <path d="M834 270v508M680 518h312" stroke="#607F92" strokeWidth={11} />
      <path d="M683 717q91 -81 153 -20q80 -87 156 -36" fill="none" stroke="#DCEBE6" strokeWidth={12} />
      <path d="M0 1285q60 -36 156 -36h392q107 0 149 63v330H0Z" fill="#6E8494" stroke={INK} strokeWidth={LINE} />
      <path d="M22 1318h568v147H22Z" fill="#D5C8B9" stroke={INK} strokeWidth={LINE} />
      <rect x={72} y={1230} width={182} height={95} rx={26} fill="#E4DBCC" stroke={INK} strokeWidth={LINE} />
      <path d="M674 1410h406v75H674Z" fill="#778C91" stroke={INK} strokeWidth={LINE} />
      <path d="M738 1482v198M1013 1482v198" stroke={INK} strokeWidth={13} />
      {showPot && <Pot x={870} y={1310} scale={0.93} />}
      {showPhone && <Phone x={670} y={1340} scale={0.72} screen="call" />}
      {framing === 'closeup' && <rect width={1080} height={1920} fill="#E6DDD4" opacity={0.29} />}
    </g>
  );
}
