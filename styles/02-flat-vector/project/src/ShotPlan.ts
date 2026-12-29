/** Portrait shot staging only. Shared audio/timeline.json owns all absolute timing. */
export const SHOT_CANVAS = {
  width: 1080,
  height: 1920,
  fps: 30,
  subtitleSafeArea: { x: 90, y: 1300, width: 900, height: 220 },
} as const;

export type PlannedLine = 1 | 5 | 9;
export type Character = 'Ana' | 'Miguel';
export type Point = Readonly<{ x: number; y: number }>;
export type CameraPose = Readonly<{
  /** World-space point framed at the canvas center, in portrait pixels. */
  focus: Point;
  zoom: number;
}>;
export type CameraKey = CameraPose & Readonly<{
  /** Fraction of this line's assigned shot duration, not an absolute timestamp. */
  at: number;
}>;
export type StageBeat = Readonly<{
  at: number;
  action: string;
  expression: string;
}>;
export type CutoutPivot = Readonly<{
  part: string;
  joint: string;
  /** Pivot in portrait world coordinates; attach future SVG parts at this point. */
  at: Point;
  purpose: string;
}>;
export type ShotPlan = Readonly<{
  line: PlannedLine;
  speaker: Character;
  dialogue: string;
  setting: string;
  background: readonly string[];
  props: readonly string[];
  /** World-space character anchors, independent of camera motion. */
  characters: Readonly<Partial<Record<Character, Point>>>;
  beats: readonly StageBeat[];
  camera: readonly CameraKey[];
  futureCutoutPivots: readonly CutoutPivot[];
}>;

/** Each shot is composed for 1080x1920; subtitles fit above the bottom 20%. */
export const SHOT_PLANS: Readonly<Record<PlannedLine, ShotPlan>> = {
  1: {
    line: 1,
    speaker: 'Ana',
    dialogue: 'O, pag-uwi mo, ikaw magluluto ng sinigang, ha.',
    setting: 'Airport departures',
    background: ['pastel terminal glazing', 'departure gate sign', 'queue stanchions'],
    props: ['Miguel carry-on suitcase', 'boarding pass in jacket pocket'],
    characters: { Ana: { x: 388, y: 1080 }, Miguel: { x: 715, y: 1070 } },
    beats: [
      { at: 0, action: 'Ana reaches for Miguel jacket collar', expression: 'Ana forces a small smile; Miguel attentive' },
      { at: 0.38, action: 'Ana straightens collar with both hands', expression: 'Smile trembles but holds' },
      { at: 0.76, action: 'Ana releases collar, hands lower', expression: 'Ana glances at Miguel rather than the gate' },
    ],
    camera: [
      { at: 0, focus: { x: 540, y: 960 }, zoom: 1 },
      { at: 0.55, focus: { x: 548, y: 975 }, zoom: 1.09 },
      { at: 1, focus: { x: 548, y: 975 }, zoom: 1.09 },
    ],
    futureCutoutPivots: [
      { part: 'Ana left forearm', joint: 'left elbow', at: { x: 332, y: 1030 }, purpose: 'Lift hand toward collar' },
      { part: 'Ana right forearm', joint: 'right elbow', at: { x: 450, y: 1030 }, purpose: 'Pinch and release collar' },
      { part: 'Miguel head', joint: 'neck', at: { x: 714, y: 874 }, purpose: 'Small reaction toward Ana' },
    ],
  },
  5: {
    line: 5,
    speaker: 'Miguel',
    dialogue: 'Love, tingnan mo! Sinigang!',
    setting: 'Miguel room, video call',
    background: ['room wall and window', 'compact kitchenette', 'small table'],
    props: ['phone on stand with call indicator', 'steaming sinigang pot', 'ladle'],
    characters: { Miguel: { x: 570, y: 1030 } },
    beats: [
      { at: 0, action: 'Miguel leans into the phone view with the pot low', expression: 'Proud, eager grin' },
      { at: 0.33, action: 'Miguel raises the pot toward phone, steam curls upward', expression: 'Eyebrows lifted in triumph' },
      { at: 0.72, action: 'Miguel tips the pot slightly for a better view, then steadies it', expression: 'Waits proudly for Ana reaction' },
    ],
    camera: [
      { at: 0, focus: { x: 540, y: 960 }, zoom: 1 },
      { at: 0.45, focus: { x: 545, y: 1050 }, zoom: 1.13 },
      { at: 1, focus: { x: 545, y: 1050 }, zoom: 1.13 },
    ],
    futureCutoutPivots: [
      { part: 'Miguel left forearm', joint: 'left elbow', at: { x: 448, y: 1090 }, purpose: 'Present and steady pot' },
      { part: 'Miguel right forearm', joint: 'right elbow', at: { x: 695, y: 1090 }, purpose: 'Tilt pot toward phone' },
      { part: 'Miguel head', joint: 'neck', at: { x: 570, y: 840 }, purpose: 'Lean toward call' },
    ],
  },
  9: {
    line: 9,
    speaker: 'Ana',
    dialogue: 'Kung pagod ka na, sabihin mo lang.',
    setting: 'Ana kitchen at night',
    background: ['dim kitchen window', 'counter and sink', 'single warm pendant lamp'],
    props: ['phone recording voice message', 'two untouched bowls', 'dish towel'],
    characters: { Ana: { x: 520, y: 1035 } },
    beats: [
      { at: 0, action: 'Ana holds record on phone and draws breath', expression: 'Wet eyes, trying to stay composed' },
      { at: 0.4, action: 'Ana thumb trembles; free hand grips towel', expression: 'Tears well, mouth tight' },
      { at: 0.78, action: 'Ana lowers her gaze to the two bowls, still recording', expression: 'A tear falls; she holds back a sob' },
    ],
    camera: [
      { at: 0, focus: { x: 540, y: 960 }, zoom: 1 },
      { at: 0.65, focus: { x: 515, y: 875 }, zoom: 1.16 },
      { at: 1, focus: { x: 515, y: 875 }, zoom: 1.16 },
    ],
    futureCutoutPivots: [
      { part: 'Ana phone arm', joint: 'elbow', at: { x: 635, y: 1070 }, purpose: 'Hold phone near mouth with restrained tremor' },
      { part: 'Ana free hand', joint: 'wrist', at: { x: 390, y: 1140 }, purpose: 'Grip towel, then release' },
      { part: 'Ana head', joint: 'neck', at: { x: 520, y: 853 }, purpose: 'Drop gaze toward bowls' },
    ],
  },
};

/** Deterministic staging sample; pass local frame and the duration assigned by shared timeline. */
export function cameraAtFrame(line: PlannedLine, localFrame: number, durationFrames: number): CameraPose {
  const keys = SHOT_PLANS[line].camera;
  const progress = Math.max(0, Math.min(1, durationFrames > 1 ? localFrame / (durationFrames - 1) : 0));
  const nextIndex = keys.findIndex((key) => key.at >= progress);
  if (nextIndex <= 0) return { focus: keys[0].focus, zoom: keys[0].zoom };
  const start = keys[nextIndex - 1];
  const end = keys[nextIndex];
  const t = (progress - start.at) / (end.at - start.at);
  const smooth = t * t * (3 - 2 * t);
  return {
    focus: {
      x: start.focus.x + (end.focus.x - start.focus.x) * smooth,
      y: start.focus.y + (end.focus.y - start.focus.y) * smooth,
    },
    zoom: start.zoom + (end.zoom - start.zoom) * smooth,
  };
}
