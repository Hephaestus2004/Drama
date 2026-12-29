import React from 'react';

export const palette = {
  ink: '#242539',
  cream: '#fff8ed',
  apricot: '#ffb696',
  blush: '#ffc6bc',
  teal: '#91c9c0',
  navy: '#334562',
};

export const LookFrame: React.FC<{
  children: React.ReactNode;
  setting: string;
  index: string;
  line: string;
  speaker: string;
  light?: boolean;
}> = ({children, setting, index, line, speaker, light = false}) => (
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="grain" width="32" height="32" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="9" r="1.1" fill="#242539" opacity=".09" />
        <circle cx="22" cy="27" r="1" fill="#242539" opacity=".075" />
      </pattern>
    </defs>
    {children}
    <rect x="0" y="0" width="1080" height="1920" fill="url(#grain)" pointerEvents="none" />
    <rect x="50" y="65" width="980" height="88" rx="44" fill={light ? '#fff8ed' : '#242539'} />
    <text x="91" y="123" fill={light ? palette.ink : palette.cream} fontFamily="Arial, sans-serif" fontSize="31" fontWeight="bold" letterSpacing="2.8">PAG-UWI MO</text>
    <text x="990" y="122" textAnchor="end" fill={light ? palette.ink : palette.cream} fontFamily="Arial, sans-serif" fontSize="25" fontWeight="bold" letterSpacing="2">{index} / 17</text>
    <rect x="50" y="165" width="242" height="61" rx="30" fill={palette.cream} stroke={palette.ink} strokeWidth="5" />
    <text x="171" y="205" textAnchor="middle" fill={palette.ink} fontFamily="Arial, sans-serif" fontSize="24" fontWeight="bold" letterSpacing="1.1">{setting}</text>
    <g transform="translate(52 1240)">
      <rect x="0" y="0" width="976" height="280" rx="54" fill={palette.cream} stroke={palette.ink} strokeWidth="8" />
      <rect x="37" y="-30" width="194" height="59" rx="30" fill={palette.apricot} stroke={palette.ink} strokeWidth="6" />
      <text x="134" y="8" textAnchor="middle" fill={palette.ink} fontFamily="Arial, sans-serif" fontSize="28" fontWeight="bold" letterSpacing="1.5">{speaker.toUpperCase()}</text>
      <foreignObject x="48" y="53" width="878" height="183">
        <div style={{fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 51, letterSpacing: '-1px', lineHeight: 1.16, color: palette.ink, overflowWrap: 'break-word'}}>{line}</div>
      </foreignObject>
    </g>
    <g transform="translate(481 1790)">
      <rect x="0" y="0" width="118" height="14" rx="7" fill={palette.ink} opacity=".6" />
    </g>
  </svg>
);
