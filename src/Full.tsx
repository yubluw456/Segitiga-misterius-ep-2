import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { SegitigaMisterius, TOTAL_FRAMES } from './Video';
import { Episode3, TOTAL_FRAMES_EP3 } from './Video3';
import { Prolog, TOTAL_FRAMES_PROLOG } from './Prolog';
import { Episode4, TOTAL_FRAMES_EP4 } from './Video4';
import { Episode5, TOTAL_FRAMES_EP5 } from './Video5';

// Urutan film gabungan. Mau ubah urutan? Cukup pindahkan baris di bawah ini.
const PARTS: { name: string; Comp: React.FC; frames: number }[] = [
  { name: 'Prolog', Comp: Prolog, frames: TOTAL_FRAMES_PROLOG },
  { name: 'Episode 2', Comp: SegitigaMisterius, frames: TOTAL_FRAMES },
  { name: 'Episode 3', Comp: Episode3, frames: TOTAL_FRAMES_EP3 },
  { name: 'Episode 4', Comp: Episode4, frames: TOTAL_FRAMES_EP4 },
  { name: 'Episode 5', Comp: Episode5, frames: TOTAL_FRAMES_EP5 },
];

let acc = 0;
const STARTS = PARTS.map((p) => {
  const s = acc;
  acc += p.frames;
  return s;
});
export const TOTAL_FRAMES_FULL = acc;

export const SegitigaMisteriusFull: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    {PARTS.map((p, i) => (
      <Sequence key={p.name} from={STARTS[i]} durationInFrames={p.frames}>
        <p.Comp />
      </Sequence>
    ))}
  </AbsoluteFill>
);
