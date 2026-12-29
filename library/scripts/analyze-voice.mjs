import {readFileSync, writeFileSync} from 'node:fs';

const path = '../shared/audio/voices/line_01.wav';
const data = readFileSync(path);
if (data.toString('ascii', 0, 4) !== 'RIFF' || data.toString('ascii', 8, 12) !== 'WAVE') throw Error('Expected RIFF WAVE');
let offset = 12;
let sampleRate = 0;
let channels = 0;
let bits = 0;
let pcm = null;
while (offset + 8 <= data.length) {
  const id = data.toString('ascii', offset, offset + 4);
  const length = data.readUInt32LE(offset + 4);
  if (id === 'fmt ') {
    if (data.readUInt16LE(offset + 8) !== 1) throw Error('Only PCM input supported');
    channels = data.readUInt16LE(offset + 10);
    sampleRate = data.readUInt32LE(offset + 12);
    bits = data.readUInt16LE(offset + 22);
  }
  if (id === 'data') pcm = data.subarray(offset + 8, offset + 8 + length);
  offset += 8 + length + (length % 2);
}
if (!pcm || bits !== 16 || channels < 1 || sampleRate < 1) throw Error('Expected 16-bit PCM audio');
const frameCount = Math.ceil(pcm.length / (2 * channels * sampleRate / 30));
const values = [];
for (let frame = 0; frame < frameCount; frame++) {
  const start = Math.floor(frame * sampleRate / 30);
  const end = Math.min(Math.floor((frame + 1) * sampleRate / 30), pcm.length / (2 * channels));
  let sum = 0;
  for (let sample = start; sample < end; sample++) {
    const value = pcm.readInt16LE(sample * channels * 2) / 32768;
    sum += value * value;
  }
  values.push(Number(Math.min(1, Math.sqrt(sum / Math.max(1, end - start)) * 5.5).toFixed(4)));
}
writeFileSync('src/generated/line_01.json', JSON.stringify({fps: 30, values}) + '\n');
console.log(`Wrote ${values.length} frames from ${path}`);
