import type {Loudness} from './scene';
import voice01 from './generated/line_01.json';

// The samples are RMS of the project's existing line_01.wav; no fabricated
// dialogue or voice generation is used. Line 01 is 3.68 seconds at 24 kHz.
export const line01Loudness: Loudness = voice01;
