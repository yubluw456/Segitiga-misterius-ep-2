import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Character, FONT, Stage } from './Characters';
import type { Name } from './Characters';
import { Alien, MysteryTriangle, PinkMonster } from './Creatures';

// Foto kedua: tokoh penting cerita, Hirzi Ankara Leo, alien, monster pink, segitiga misterius
const ROW1: Name[] = ['Halwa', 'Nayla', 'Soraya', 'Rizaldy', 'Andre', 'Daffa', 'Nala', 'Adel'];
const ROW2: Name[] = ['Reza', 'Moreno', 'Pesepakbola', 'Pejabat', 'Tentara', 'PakJuju'];

const label = (x: number, y: number, t: string) => (
  <text x={x} y={y} textAnchor="middle" fontSize={20} fontWeight={800} fill="#1f2937" fontFamily={FONT}>
    {t}
  </text>
);

export const CastPreview2: React.FC = () => (
  <AbsoluteFill style={{ background: '#e9eef5', fontFamily: FONT }}>
    <Stage>
      <rect width={1280} height={720} fill="#e9eef5" />
      {ROW1.map((n, i) => {
        const x = 80 + i * 160;
        const y = 225;
        return (
          <g key={n}>
            <line x1={x - 80} y1={y} x2={x + 80} y2={y} stroke="#c3cbd6" strokeWidth={3} />
            <Character name={n} x={x} y={y} mul={0.4} expr="happy" seed={i + 1} />
            {label(x, y + 24, n)}
          </g>
        );
      })}
      {ROW2.map((n, i) => {
        const x = 80 + i * 160;
        const y = 455;
        return (
          <g key={n}>
            <line x1={x - 80} y1={y} x2={x + 80} y2={y} stroke="#c3cbd6" strokeWidth={3} />
            <Character name={n} x={x} y={y} mul={0.4} expr="neutral" seed={i + 3} />
            {label(x, y + 24, n)}
          </g>
        );
      })}
      <g>
        <line x1={1000 - 80} y1={455} x2={1000 + 80} y2={455} stroke="#c3cbd6" strokeWidth={3} />
        <Character name="Hirzi" x={1000} y={455} mul={0.4} expr="angry" mode="leo" seed={4} />
        {label(1000, 479, 'Hirzi Ankara Leo')}
      </g>
      <g>
        <line x1={1160 - 80} y1={455} x2={1160 + 80} y2={455} stroke="#c3cbd6" strokeWidth={3} />
        <Alien x={1160} y={455} scale={0.4} seed={2} />
        {label(1160, 479, 'Alien')}
      </g>
      {/* baris 3: monster pink (tutup mulut & buka mulut + laser) dan segitiga misterius */}
      <line x1={0} y1={690} x2={1280} y2={690} stroke="#c3cbd6" strokeWidth={3} />
      <PinkMonster x={190} y={690} scale={0.2} lookX={0.6} neckBend={-12} />
      {label(190, 712, 'Monster Pink')}
      <PinkMonster x={470} y={690} scale={0.2} lookX={-0.5} neckBend={14} mouthOpen={1} laser={0.9} armLift={8} />
      {label(470, 712, 'Mulut terbuka + laser')}
      <MysteryTriangle x={760} y={590} size={170} glow={0.8} />
      {label(760, 712, 'Segitiga Misterius')}
    </Stage>
  </AbsoluteFill>
);
