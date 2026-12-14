import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  BUBBLE_COLOR,
  CHARS,
  CamG,
  Character,
  FONT,
  POP_SFX,
  SHOW,
  Rain,
  Silhouette,
  Stage,
  headTop,
  lineStarts,
  sec,
  totalLen,
  useLine,
} from './Characters';
import type { Cam, Expr, Line, Name, Pose } from './Characters';
import { MysteryTriangle } from './Creatures';

/* =====================================================================
   SEGITIGA MISTERIUS - EPISODE 7  (1280x720, 30fps)
   - Bubble tanpa jeda (mode 'tight'), tiap bubble 3 detik
   - Transisi gelap 2 detik = memudar ke hitam lalu hitamnya memudar ke scene berikutnya
   - Ubah judul episode di EP6_TITLE
   ===================================================================== */
const EP7_TITLE = 'SOMETHING';

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const prog = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const eio = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const WIDE: Cam = { cx: 640, cy: 360, z: 1 };

const clampCam = (c: Cam, ext = 700): Cam => ({
  z: c.z,
  cx: Math.max(640 / c.z - ext, Math.min(1280 - 640 / c.z + ext, c.cx)),
  cy: Math.max(360 / c.z, Math.min(720 - 360 / c.z, c.cy)),
});

type CamSeg = { t: number; fn: (f: number) => Cam; blend?: number };
function camBlend(f: number, segs: CamSeg[], ext = 700): Cam {
  let i = 0;
  segs.forEach((s, k) => {
    if (f >= s.t) i = k;
  });
  const cur = segs[i].fn(f);
  const b = segs[i].blend ?? 12;
  if (i > 0 && b > 0 && f < segs[i].t + b) {
    const prev = segs[i - 1].fn(f);
    const p = eio((f - segs[i].t) / b);
    return clampCam(
      { cx: lerp(prev.cx, cur.cx, p), cy: lerp(prev.cy, cur.cy, p), z: lerp(prev.z, cur.z, p) },
      ext,
    );
  }
  return clampCam(cur, ext);
}

const bub = (cam: Cam, wx: number, wy: number) => ({
  x: 640 + (wx - cam.cx) * cam.z,
  bottom: Math.max(210, 360 + (wy - cam.cy) * cam.z - 26),
});
const ht = (n: Name, x: number, y: number, mul = 1, pose: Pose = 'stand') => headTop(n, { x, y, mul, pose });

const Scn: React.FC<{ fin?: number; fout?: number; grade?: string; children: React.ReactNode }> = ({
  fin = 0,
  fout = 0,
  grade,
  children,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = fin > 0 ? Math.min(1, f / fin) : 1;
  const b = fout > 0 ? Math.min(1, (durationInFrames - f) / fout) : 1;
  return (
    <AbsoluteFill style={{ opacity: Math.max(0, Math.min(a, b)), filter: grade }}>{children}</AbsoluteFill>
  );
};


const BlackScene: React.FC = () => <AbsoluteFill style={{ backgroundColor: '#000' }} />;

const GY = 668;

// posisi layar kepala pembicara (x, dan y puncak kepala) dari koordinat dunia + kamera
const bubAt = (cam: Cam, wx: number, wy: number) => ({
  x: 640 + (wx - cam.cx) * cam.z,
  headY: 360 + (wy - cam.cy) * cam.z,
});

// Bubble dengan tata letak pintar: lebar menyesuaikan teks (teks panjang jadi memanjang, bukan menjulang),
// selalu masuk layar, dan tidak pernah menutupi wajah (kalau tidak muat di atas kepala, dipindah ke samping).
const Bubble6: React.FC<{
  who: Name;
  text: string;
  x: number;
  headY: number;
  within: number;
  big?: boolean;
  thought?: boolean;
  label?: string;
}> = ({ who, text, x, headY, within, big, thought, label }) => {
  const { fps } = useVideoConfig();
  const cf = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, within), fps, config: { damping: 12, stiffness: 140 } });
  const fadeOut = interpolate(within, [SHOW - 8, SHOW], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fs = big ? 54 : 36;
  const textW = text.length * fs * (big ? 0.6 : 0.52);
  const w = Math.max(230, Math.min(880, textW + 70));
  const lines = Math.max(1, Math.ceil(textW / (w - 70)));
  const h = lines * fs * 1.2 + 44;
  let bx = Math.max(24 + w / 2, Math.min(1256 - w / 2, x));
  let bottom = headY - 26;
  if (bottom - h < 40) {
    bottom = 40 + h;
    bx = Math.max(24 + w / 2, Math.min(1256 - w / 2, x < 640 ? x + w / 2 + 90 : x - w / 2 - 90));
  }
  const tail = Math.max(34, Math.min(w - 34, w / 2 + (x - bx)));
  const color = big ? '#dc2626' : BUBBLE_COLOR[who] || '#fff';
  const jitter = big ? Math.sin(within * 1.7) * 1.2 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: bx,
        top: bottom,
        width: w,
        boxSizing: 'border-box',
        transform: `translate(-50%,-100%) rotate(${jitter}deg) scale(${0.6 + 0.4 * pop})`,
        transformOrigin: `${tail}px 100%`,
        opacity: Math.min(1, pop * 1.5) * fadeOut,
        background: thought ? '#f5f3ff' : '#fff',
        border: `5px ${thought ? 'dashed' : 'solid'} ${color}`,
        borderRadius: 28,
        padding: '22px 28px 18px',
        fontSize: fs,
        fontWeight: big ? 900 : 800,
        fontStyle: thought ? 'italic' : 'normal',
        lineHeight: 1.2,
        color: big ? '#b91c1c' : thought ? '#4c1d95' : '#1f2937',
        textAlign: 'center',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
        fontFamily: FONT,
      }}
    >
      {POP_SFX && (
        <Sequence from={cf - within} durationInFrames={sec(1.5)} layout="none">
          <Audio src={staticFile('sfx/pop-message.mp3')} volume={0.8} />
        </Sequence>
      )}
      <div
        style={{
          position: 'absolute',
          top: -20,
          left: 20,
          background: BUBBLE_COLOR[who] || '#fff',
          color: '#1f2937',
          fontSize: 22,
          fontWeight: 800,
          padding: '2px 16px',
          borderRadius: 14,
        }}
      >
        {label ?? who}
      </div>
      {text}
      <div
        style={{
          position: 'absolute',
          bottom: -17,
          left: tail - 14,
          width: 28,
          height: 28,
          background: thought ? '#f5f3ff' : '#fff',
          borderRight: `5px solid ${color}`,
          borderBottom: `5px solid ${color}`,
          transform: 'rotate(45deg)',
        }}
      />
    </div>
  );
};

const Talk: React.FC<{
  line?: Line;
  within: number;
  cam: Cam;
  pos: (who: Name) => { x: number; y: number };
}> = ({ line, within, cam, pos }) => {
  if (!line || !line.text) return null;
  const p = pos(line.who);
  return (
    <Bubble6
      who={line.who}
      label={line.label}
      text={line.text}
      within={within}
      big={line.big}
      thought={line.thought}
      {...bubAt(cam, p.x, p.y)}
    />
  );
};

// kamera mengikuti pembicara: satu "segmen" per baris dialog (x = posisi pembicara, undefined = kamera tetap)
const followSegs = (
  lines: Line[],
  starts: number[],
  xOf: (who: Name, idx: number) => number | undefined,
  base: Cam,
  z: number,
  cy: number,
  blend = 16,
): CamSeg[] => {
  const segs: CamSeg[] = [{ t: 0, fn: () => base }];
  lines.forEach((l, i) => {
    const x = xOf(l.who, i);
    if (x !== undefined && l.text) segs.push({ t: starts[i], fn: () => ({ cx: x, cy, z }), blend });
  });
  return segs;
};

// kilap putih untuk transisi terang di tengah scene
const WhiteFlash: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [a, a + (b - a) * 0.35, a + (b - a) * 0.65, b], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (o < 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: '#fff', opacity: o }} />;
};

/* =============================== OPENING =============================== */
const TitleCard7: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, f - 8), fps, config: { damping: 11 } });
  const pop2 = spring({ frame: Math.max(0, f - 34), fps, config: { damping: 12 } });
  const pop3 = spring({ frame: Math.max(0, f - 56), fps, config: { damping: 12 } });
  return (
    <Scn fin={6} fout={6}>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(135deg,#071f12,#14532d 52%,#22793d)',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
        }}
      >
        <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: 'absolute', inset: 0 }}>
          {[0, 1, 2].map((i) => {
            const cx = 240 + i * 400;
            const cy = 150 + (i % 2) * 380;
            const r = 70 + i * 12;
            return (
              <polygon
                key={i}
                points={`${cx},${cy - r} ${cx - r},${cy + r * 0.8} ${cx + r},${cy + r * 0.8}`}
                fill="none"
                stroke="rgba(187,247,208,0.24)"
                strokeWidth={6}
                transform={`rotate(${f * (i % 2 ? -0.7 : 0.7)} ${cx} ${cy})`}
              />
            );
          })}
        </svg>
        <div
          style={{
            transform: `scale(${pop})`,
            fontSize: 104,
            fontWeight: 800,
            color: '#ecfdf5',
            textShadow: '0 6px 0 #052e16, 0 12px 30px rgba(0,0,0,0.5)',
            textAlign: 'center',
          }}
        >
          SEGITIGA MISTERIUS
        </div>
        <div
          style={{
            transform: `scale(${pop2})`,
            marginTop: 20,
            fontSize: 46,
            fontWeight: 800,
            color: '#064e3b',
            background: '#bbf7d0',
            padding: '4px 40px',
            borderRadius: 40,
          }}
        >
          Episode 7
        </div>
        <div
          style={{
            transform: `scale(${pop3})`,
            marginTop: 16,
            fontSize: 40,
            fontWeight: 800,
            letterSpacing: 6,
            color: '#86efac',
          }}
        >
          {EP7_TITLE}
        </div>
      </AbsoluteFill>
    </Scn>
  );
};


/* =============================== LATAR BERSAMA =============================== */
const OutsideUksBG: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="sunnySky5" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#60a5fa" />
        <stop offset="1" stopColor="#bae6fd" />
      </linearGradient>
    </defs>
    <rect x={-900} width={3200} height={720} fill="url(#sunnySky5)" />
    {/* pepohonan cerah di halaman */}
    {[950, 1220, 1520, 1820].map((tx) => (
      <g key={tx}>
        <rect x={tx - 12} y={250} width={24} height={220} fill="#78553a" />
        <circle cx={tx} cy={220} r={95} fill="#4ade80" />
        <circle cx={tx - 45} cy={245} r={65} fill="#22c55e" />
      </g>
    ))}
    {/* dinding lorong luar UKS */}
    <rect x={-900} y={0} width={1750} height={470} fill="#f3ead8" />
    <rect x={-900} y={0} width={3200} height={94} fill="#8c7a6b" />
    <rect x={-900} y={88} width={3200} height={10} fill="#6b5d52" />
    {/* pintu UKS di kiri */}
    <rect x={140} y={130} width={145} height={340} rx={6} fill="#b9835a" stroke="#7c5233" strokeWidth={6} />
    <rect x={156} y={150} width={113} height={110} rx={4} fill="#bae6fd" stroke="#7c5233" strokeWidth={3} />
    <rect x={165} y={96} width={96} height={30} rx={6} fill="#dc2626" />
    <text x={213} y={118} textAnchor="middle" fontSize={20} fontWeight={800} fill="#fff" fontFamily={FONT}>
      UKS
    </text>
    <circle cx={264} cy={312} r={8} fill="#fbbf24" />
    {/* jendela koridor */}
    {[420, 620].map((wx) => (
      <rect key={wx} x={wx} y={155} width={110} height={140} rx={6} fill="#bae6fd" stroke="#94a3b8" strokeWidth={6} />
    ))}
    {/* pagar pembatas halaman */}
    <rect x={850} y={420} width={1450} height={10} fill="#9ca3af" />
    {Array.from({ length: 18 }).map((_, i) => (
      <rect key={i} x={880 + i * 80} y={420} width={8} height={50} fill="#9ca3af" />
    ))}
    {/* lantai */}
    <rect x={-900} y={470} width={3200} height={250} fill="#e5dfd5" />
    <rect x={-900} y={470} width={3200} height={14} fill="#c8c0b4" />
    {[540, 620, 700].map((yy) => (
      <line key={yy} x1={-900} y1={yy} x2={2300} y2={yy} stroke="#d1c9bd" strokeWidth={3} />
    ))}
  </g>
);


const ClassBG6: React.FC = () => (
  <g>
    <rect x={-600} width={2400} height={720} fill="#f5ebe0" />
    <rect x={-600} y={470} width={2400} height={250} fill="#d8cdbd" />
    {[540, 620, 700].map((yy) => (
      <line key={yy} x1={-600} y1={yy} x2={1800} y2={yy} stroke="#c9bda9" strokeWidth={3} />
    ))}
    {/* papan tulis */}
    <rect x={120} y={80} width={380} height={210} fill="#fff" stroke="#94a3b8" strokeWidth={9} />
    <text x={310} y={188} textAnchor="middle" fontSize={64} fontWeight={800} fill="#334155" fontFamily={FONT}>
      XI.2
    </text>
    {/* jendela besar (lantai 2) */}
    <rect x={840} y={95} width={390} height={290} fill="#bae6fd" stroke="#8b6b4a" strokeWidth={12} />
    <line x1={1035} y1={95} x2={1035} y2={385} stroke="#8b6b4a" strokeWidth={8} />
    <line x1={840} y1={240} x2={1230} y2={240} stroke="#8b6b4a" strokeWidth={8} />
    <ellipse cx={940} cy={165} rx={62} ry={20} fill="#fff" opacity={0.9} />
    <circle cx={1150} cy={355} r={62} fill="#4ade80" opacity={0.9} />
    <rect x={820} y={385} width={430} height={18} rx={4} fill="#a8896a" />
  </g>
);


/* =============================== KERUMUNAN SILUET (scene 2-4) =============================== */
const MARCH_V = 2.4;
type Mem = { x: number; y: number; s: number; seed: number; torch: boolean };
const CROWD: Mem[] = (() => {
  const rows = [
    { y: 540, s: 0.42 },
    { y: 592, s: 0.5 },
    { y: 648, s: 0.58 },
  ];
  const out: Mem[] = [];
  rows.forEach((r, ri) => {
    for (let i = 0; i < 14; i++) {
      out.push({
        x: -340 + i * 150 + ri * 53 + ((i * 37 + ri * 11) % 40),
        y: r.y,
        s: r.s,
        seed: i + ri * 14,
        torch: (i * 3 + ri * 7) % 14 === 0, // sekitar 1 dari 15 orang membawa obor
      });
    }
  });
  return out;
})();

const Torch: React.FC<{ x: number; y: number; s: number; f: number; seed: number }> = ({ x, y, s, f, seed }) => {
  const fl = 1 + 0.18 * Math.sin(f * 0.6 + seed * 2.1) + 0.1 * Math.sin(f * 1.3 + seed);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-92} r={70 * fl} fill="#f59e0b" opacity={0.2} />
      <rect x={-4} y={-80} width={8} height={100} rx={3} fill="#78350f" />
      <ellipse cx={0} cy={-92} rx={14 * fl} ry={26 * fl} fill="#f97316" />
      <ellipse cx={0} cy={-88} rx={8 * fl} ry={16 * fl} fill="#fde047" />
    </g>
  );
};

const CrowdMember: React.FC<{ m: Mem; f: number; dx?: number }> = ({ m, f, dx = 0 }) => {
  const bob = Math.abs(Math.sin(f * 0.2 + m.seed)) * 7 * m.s;
  const x = m.x + dx;
  return (
    <g>
      <g transform={`translate(0,${-bob})`}>
        <g style={{ filter: 'brightness(0.45)' }}>
          <Silhouette x={x} y={m.y} s={m.s} walking seed={m.seed} />
          {/* kedua tangan terangkat */}
          <rect x={x - 38 * m.s} y={m.y - 268 * m.s} width={11 * m.s} height={74 * m.s} rx={5} fill="#4b5563" opacity={0.78} />
          <rect x={x + 27 * m.s} y={m.y - 268 * m.s} width={11 * m.s} height={74 * m.s} rx={5} fill="#4b5563" opacity={0.78} />
        </g>
        {m.torch && <Torch x={x + 33 * m.s} y={m.y - 262 * m.s} s={m.s * 1.1} f={f} seed={m.seed} />}
      </g>
    </g>
  );
};

const Throne: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    {/* karpet merah kecil */}
    <polygon points="-130,0 130,0 165,26 -165,26" fill="#b91c1c" stroke="#fbbf24" strokeWidth={3} />
    {/* sandaran singgasana megah */}
    <path d="M-74,-340 Q0,-410 74,-340 L84,-100 L-84,-100 Z" fill="#991b1b" stroke="#f59e0b" strokeWidth={7} />
    <circle cx={0} cy={-365} r={18} fill="#fbbf24" stroke="#b45309" strokeWidth={3} />
    <polygon points="-24,-365 0,-395 24,-365" fill="#fbbf24" />
    {/* dudukan & sandaran tangan */}
    <rect x={-82} y={-105} width={164} height={42} rx={10} fill="#b91c1c" stroke="#f59e0b" strokeWidth={5} />
    <rect x={-96} y={-155} width={24} height={95} rx={8} fill="#f59e0b" stroke="#b45309" strokeWidth={3} />
    <rect x={72} y={-155} width={24} height={95} rx={8} fill="#f59e0b" stroke="#b45309" strokeWidth={3} />
    <rect x={-76} y={-63} width={22} height={63} fill="#d97706" />
    <rect x={54} y={-63} width={22} height={63} fill="#d97706" />
  </g>
);



// singgasana yang digotong 4 siluet; Ara duduk di atasnya
const ThroneCarry: React.FC<{ x: number; y: number; s: number; f: number; ara?: boolean }> = ({ x, y, s, f, ara = true }) => {
  const bob = Math.sin(f * 0.2) * 5;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s})`}>
      {/* dua penggotong di belakang */}
      {[-175, 175].map((bx, i) => (
        <g key={'b' + i} style={{ filter: 'brightness(0.4)' }}>
          <Silhouette x={bx} y={-14} s={0.92} walking seed={30 + i} />
        </g>
      ))}
      {/* balok penggotong */}
      <rect x={-210} y={-212} width={420} height={14} rx={6} fill="#7c3f12" stroke="#451a03" strokeWidth={3} />
      <g transform="translate(0,-205)">
        <Throne x={0} y={0} />
        {ara && (
          <Character name="Ara" x={0} y={-40} pose="sit" lookDir={0.4} triangle expr="worry" seed={1} />
        )}
      </g>
      {/* dua penggotong di depan, tangan terangkat memegang balok */}
      {[-150, 150].map((bx, i) => (
        <g key={'f' + i} style={{ filter: 'brightness(0.45)' }}>
          <Silhouette x={bx} y={0} s={1} walking seed={40 + i} />
          <rect x={bx - 10} y={-262} width={20} height={62} rx={8} fill="#4b5563" opacity={0.8} />
        </g>
      ))}
    </g>
  );
};

const MarchBG: React.FC<{ scroll: number }> = ({ scroll }) => {
  const w = ((scroll % 220) + 220) % 220;
  const p = ((scroll % 70) + 70) % 70;
  return (
    <g>
      <defs>
        <linearGradient id="skyMarch6" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#bae6fd" />
        </linearGradient>
      </defs>
      <rect x={-800} width={2900} height={720} fill="url(#skyMarch6)" />
      <circle cx={1120} cy={95} r={44} fill="#fde047" />
      <rect x={-800} y={135} width={2900} height={385} fill="#d6d3d1" />
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={i} x={-760 + i * 220 - w} y={175} width={110} height={120} fill="#93c5fd" stroke="#78716c" strokeWidth={4} />
      ))}
      <rect x={-800} y={470} width={2900} height={14} fill="#a8a29e" />
      {Array.from({ length: 44 }).map((_, i) => (
        <rect key={i} x={-800 + i * 70 - p} y={400} width={6} height={80} fill="#78716c" />
      ))}
      <rect x={-800} y={410} width={2900} height={6} fill="#78716c" />
      <rect x={-800} y={500} width={2900} height={220} fill="#a8a29e" />
    </g>
  );
};

const WarehouseBG: React.FC = () => {
  const f = useCurrentFrame();
  const sway = Math.sin(f * 0.05) * 6;
  return (
    <g>
      <defs>
        <radialGradient id="lamp7" cx="0.5" cy="0.1" r="0.8">
          <stop offset="0" stopColor="#fde68a" stopOpacity={0.55} />
          <stop offset="1" stopColor="#92400e" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-500} width={2300} height={720} fill="#3b2a1c" />
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={i} x={-500 + i * 80} y={0} width={76} height={560} fill={i % 2 ? '#43301f' : '#3a2819'} />
      ))}
      <rect x={-500} y={540} width={2300} height={180} fill="#2a1d12" />
      {/* tumpukan kayu kiri */}
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 6 - r }).map((__, c) => (
          <rect key={r + '-' + c} x={20 + c * 86 + r * 43} y={500 - r * 34} width={82} height={30} rx={6} fill={(r + c) % 2 ? '#a16207' : '#854d0e'} stroke="#451a03" strokeWidth={3} />
        )),
      )}
      {/* tumpukan kayu kanan */}
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 5 - r }).map((__, c) => (
          <rect key={'k' + r + '-' + c} x={900 + c * 86 + r * 43} y={500 - r * 34} width={82} height={30} rx={6} fill={(r + c) % 2 ? '#92400e' : '#78350f'} stroke="#451a03" strokeWidth={3} />
        )),
      )}
      {/* rongsokan besi berkarat */}
      <polygon points="560,560 640,420 700,430 640,560" fill="#6b7280" stroke="#374151" strokeWidth={4} opacity={0.0} />
      <g>
        <rect x={760} y={470} width={90} height={90} rx={8} fill="#7f5539" stroke="#451a03" strokeWidth={4} />
        <circle cx={900} cy={520} r={44} fill="#52525b" stroke="#27272a" strokeWidth={6} />
        <circle cx={900} cy={520} r={16} fill="#27272a" />
        <polygon points="120,560 260,420 290,440 160,570" fill="#78716c" stroke="#44403c" strokeWidth={4} />
        <polygon points="300,570 380,470 410,486 350,575" fill="#9a3412" stroke="#431407" strokeWidth={4} />
        <rect x={1040} y={440} width={120} height={120} rx={10} fill="#57534e" stroke="#292524" strokeWidth={5} />
        <rect x={1056} y={456} width={88} height={14} fill="#a16207" />
      </g>
      {/* lampu gantung */}
      <line x1={640 + sway * 0.2} y1={0} x2={640 + sway} y2={90} stroke="#1c1917" strokeWidth={4} />
      <ellipse cx={640 + sway} cy={96} rx={34} ry={14} fill="#fbbf24" stroke="#78350f" strokeWidth={4} />
      <ellipse cx={640 + sway} cy={380} rx={420} ry={420} fill="url(#lamp7)" />
    </g>
  );
};

const CaveTorch: React.FC<{ x: number; f: number; seed: number }> = ({ x, f, seed }) => {
  const fl = 1 + 0.16 * Math.sin(f * 0.55 + seed * 1.7) + 0.08 * Math.sin(f * 1.4 + seed);
  return (
    <g transform={`translate(${x},250)`}>
      <circle cx={0} cy={-16} r={170 * fl} fill="url(#torchGlow6)" />
      <rect x={-16} y={-6} width={32} height={10} rx={3} fill="#451a03" />
      <rect x={-5} y={-6} width={10} height={60} rx={3} fill="#78350f" />
      <ellipse cx={0} cy={-22} rx={16 * fl} ry={30 * fl} fill="#f97316" />
      <ellipse cx={0} cy={-18} rx={9 * fl} ry={18 * fl} fill="#fde047" />
    </g>
  );
};

const CaveBG: React.FC<{ scroll: number; f: number }> = ({ scroll, f }) => (
  <g>
    <defs>
      <linearGradient id="caveWall6" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#081633" />
        <stop offset="1" stopColor="#12306a" />
      </linearGradient>
      <radialGradient id="torchGlow6" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fbbf24" stopOpacity={0.5} />
        <stop offset="1" stopColor="#f59e0b" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-1200} width={3800} height={720} fill="url(#caveWall6)" />
    {/* stalaktit langit-langit */}
    {Array.from({ length: 22 }).map((_, i) => {
      const x = ((i * 190 + scroll * 0.9) % 4180) - 900;
      const h = 70 + ((i * 53) % 90);
      return <polygon key={i} points={`${x - 40},0 ${x + 40},0 ${x},${h}`} fill="#0a1f4a" stroke="#0b2a5e" strokeWidth={3} />;
    })}
    {/* tonjolan batu di dinding */}
    {Array.from({ length: 16 }).map((_, i) => {
      const x = ((i * 260 + scroll * 0.9) % 4160) - 900;
      return <ellipse key={i} cx={x} cy={300 + ((i * 41) % 120)} rx={70 + ((i * 17) % 40)} ry={46} fill="#0d2552" opacity={0.7} />;
    })}
    <rect x={-1200} y={500} width={3800} height={220} fill="#0a1d45" />
    <rect x={-1200} y={500} width={3800} height={12} fill="#1e3a8a" />
    {/* obor dengan jarak lebar antar obor */}
    {Array.from({ length: 7 }).map((_, i) => (
      <CaveTorch key={i} x={((i * 420 + scroll) % 2940) - 800} f={f} seed={i} />
    ))}
  </g>
);

/* =============================== BANTUAN EPISODE 7 =============================== */
// kilatan cahaya saat hujan petir (tanpa petir)
const Kilat: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame();
  let a = 0;
  at.forEach((t) => {
    if (f >= t && f < t + 30) {
      const d = f - t;
      a = Math.max(a, 0.5 * Math.exp(-d / 5), d >= 7 ? 0.3 * Math.exp(-(d - 7) / 4) : 0);
    }
  });
  if (a < 0.01) return null;
  return <rect x={-800} y={-400} width={3600} height={1600} fill="#dbeafe" opacity={a} />;
};

// posisi telapak tangan karakter berdiri (s=-1 tangan kiri-layar, s=1 tangan kanan-layar)
const handOf = (name: Name, x: number, y: number, s: 1 | -1, ang: number, mul = 1) => {
  const c = CHARS[name];
  const k = c.size * mul;
  const r = (ang * Math.PI) / 180;
  return { x: x + k * (s * 29 * (c.sw ?? 1) - 78 * Math.sin(r)), y: y + k * (-192 + 78 * Math.cos(r)) };
};
// sudut lengan supaya telapak sedekat mungkin dengan target
const reachAng = (name: Name, x: number, y: number, s: 1 | -1, tx: number, ty: number, mul = 1) => {
  let best = 0;
  let bd = 1e9;
  for (let a = -178; a <= 178; a += 2) {
    const h = handOf(name, x, y, s, a, mul);
    const d = Math.hypot(h.x - tx, h.y - ty);
    if (d < bd) {
      bd = d;
      best = a;
    }
  }
  return best;
};
// versi untuk karakter yang membungkuk: badan diputar (rot) dan ditekan (sq) di sekitar telapak kaki
const mapBend = (px: number, py: number, ox: number, oy: number, rot: number, sq: number) => {
  const vx = px - ox;
  const vy = (py - oy) * sq;
  const r = (rot * Math.PI) / 180;
  return { x: ox + vx * Math.cos(r) - vy * Math.sin(r), y: oy + vx * Math.sin(r) + vy * Math.cos(r) };
};
const reachAngBend = (name: Name, x: number, y: number, s: 1 | -1, tx: number, ty: number, rot: number, sq: number) => {
  let best = 0;
  let bd = 1e9;
  for (let a = -178; a <= 178; a += 2) {
    const h0 = handOf(name, x, y, s, a);
    const h = mapBend(h0.x, h0.y, x, y, rot, sq);
    const d = Math.hypot(h.x - tx, h.y - ty);
    if (d < bd) {
      bd = d;
      best = a;
    }
  }
  return best;
};
const handBend = (name: Name, x: number, y: number, s: 1 | -1, ang: number, rot: number, sq: number) => {
  const h0 = handOf(name, x, y, s, ang);
  return mapBend(h0.x, h0.y, x, y, rot, sq);
};

// sudut 'ke atas' bisa dinyatakan +176 atau -184; pilih yang melewati sisi luar badan supaya lengan tidak menyilang ke depan wajah
const normUp = (a: number) => (a > 100 ? a - 360 : a);

// kantong plastik (warna bisa diganti)
const Bag: React.FC<{ x: number; y: number; k: number; color?: string; stroke?: string }> = ({ x, y, k, color = '#facc15', stroke = '#a16207' }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <path d="M-8,0 Q0,-8 8,0" stroke={stroke} strokeWidth={3} fill="none" />
    <path d="M-6,2 L6,2 L22,18 Q28,52 16,70 L-16,70 Q-28,52 -22,18 Z" fill={color} stroke={stroke} strokeWidth={2} opacity={0.95} />
    <ellipse cx={-6} cy={34} rx={7} ry={11} fill="#fff" opacity={0.28} />
  </g>
);

// anak panah (menunjuk ke +x pada rot=0)
const Arrow: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <line x1={-62} y1={0} x2={50} y2={0} stroke="#92400e" strokeWidth={5} strokeLinecap="round" />
    <polygon points="48,-10 78,0 48,10" fill="#cbd5e1" stroke="#475569" strokeWidth={2} strokeLinejoin="round" />
    <polygon points="-62,0 -78,-10 -56,0 -78,10" fill="#ef4444" stroke="#991b1b" strokeWidth={1.5} />
    <polygon points="-44,0 -58,-8 -38,0 -58,8" fill="#ef4444" stroke="#991b1b" strokeWidth={1.5} />
  </g>
);

// tongkat kayu (Tung Tung Tung Sahur)
const Bat: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-6,20 L6,20 L9,-120 Q0,-140 -9,-120 Z" fill="#a16207" stroke="#451a03" strokeWidth={3} strokeLinejoin="round" />
    <line x1={-3} y1={10} x2={-3} y2={-100} stroke="#d4a24a" strokeWidth={2} opacity={0.7} />
    <rect x={-8} y={18} width={16} height={9} rx={4} fill="#451a03" />
  </g>
);

// aura putih (power-up) di sekeliling seseorang; a = intensitas 0..1
const WhiteAura: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => {
  const f = useCurrentFrame();
  if (a < 0.02) return null;
  return (
    <g opacity={a}>
      <ellipse cx={x} cy={y - 190} rx={200} ry={310} fill="#fff" opacity={0.16 + 0.06 * Math.sin(f * 0.5)} />
      <ellipse cx={x} cy={y - 190} rx={125} ry={235} fill="#fff" opacity={0.22} />
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={'r' + i} x1={x} y1={y - 190} x2={x + Math.cos(i * 0.785 + f * 0.08) * 330} y2={y - 190 + Math.sin(i * 0.785 + f * 0.08) * 330} stroke="#fff" strokeWidth={4} opacity={0.25} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => {
        const t = ((f * 1.2 + i * 15) % 60) / 60;
        return <ellipse key={i} cx={x + Math.sin(i * 2.1) * 100} cy={y - 30 - t * 440} rx={5} ry={26} fill="#fff" opacity={(1 - t) * 0.9} />;
      })}
    </g>
  );
};

const FlashLabel: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 28,
      top: 24,
      padding: '6px 18px',
      background: 'rgba(0,0,0,0.65)',
      color: '#fff',
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 30,
      letterSpacing: 3,
      borderRadius: 10,
    }}
  >
    FLASHBACK
  </div>
);

// ledakan cahaya putih dari tanah (saat benda/karakter muncul)
const Burst: React.FC<{ x: number; y: number; a: number; b: number; r?: number }> = ({ x, y, a, b, r = 420 }) => {
  const f = useCurrentFrame();
  if (f < a || f > b) return null;
  const p = (f - a) / (b - a);
  const o = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
  return (
    <g>
      <circle cx={x} cy={y} r={r * (0.2 + p * 0.9)} fill="#fff" opacity={0.9 * o} />
      <rect x={x - 28 - p * 20} y={-600} width={56 + p * 40} height={y + 700} fill="#fff" opacity={0.85 * o} />
    </g>
  );
};


/* =====================================================================
   RAJA IKAN TODAK  (mengikuti konsep gambar)
   - manusia ikan biru berparuh panjang (todak), sirip di kepala, punggung, dan ekor
   - memegang TRISULA di tangan
   Titik (x, y) = tanah di bawah tengah badan. Default menghadap KIRI (flip untuk menghadap kanan).
   ===================================================================== */
const RajaTodak7: React.FC<{
  x: number;
  y: number;
  scale?: number;
  flip?: boolean; // true = menghadap kanan
  walk?: boolean;
  stab?: number; // 0..1 menusukkan trisula ke depan
  speaking?: boolean; // paruh bergerak
  seed?: number;
}> = ({ x, y, scale = 0.7, flip = false, walk = false, stab = 0, speaking = false, seed = 0 }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f * 0.1 + seed) * 3;
  const wag = Math.sin(f * 0.14 + seed) * 9;
  const fin = Math.sin(f * 0.08 + seed) * 3;
  const sw = walk ? Math.sin(f * 0.3 + seed) * 14 : 0;
  const jaw = speaking ? (Math.sin(f * 0.8) + 1) * 4 : 0;
  const thrust = -stab * 70; // trisula & lengan maju ke depan (kiri)
  const BODY = '#62a0e3';
  const HEAD = '#7bc0f5';
  const FIN = '#a5dcf2';
  const LEG = '#5a7be5';
  const STAFF = '#bfe8f5';
  const STAFF_D = '#5f8ea8';

  // trisula: tiga mata tombak, gagang, dan bola di ujung bawah
  const trident = (
    <g transform={`translate(${thrust},0)`}>
      <rect x={944} y={395} width={12} height={225} rx={6} fill={STAFF} stroke={STAFF_D} strokeWidth={3} />
      <circle cx={950} cy={622} r={18} fill={STAFF} stroke={STAFF_D} strokeWidth={3} />
      {/* mata tombak kiri-kanan melengkung */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M950,398 Q${950 + s * 44},398 ${950 + s * 44},362`} stroke={STAFF_D} strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d={`M950,398 Q${950 + s * 44},398 ${950 + s * 44},362`} stroke={STAFF} strokeWidth={7} fill="none" strokeLinecap="round" />
          <polygon points={`${950 + s * 44},340 ${950 + s * 44 + 9},366 ${950 + s * 44 - 9},366`} fill={STAFF} stroke={STAFF_D} strokeWidth={3} strokeLinejoin="round" />
        </g>
      ))}
      {/* mata tombak tengah */}
      <rect x={944} y={360} width={12} height={40} fill={STAFF} stroke={STAFF_D} strokeWidth={3} />
      <polygon points="950,332 960,364 940,364" fill={STAFF} stroke={STAFF_D} strokeWidth={3} strokeLinejoin="round" />
      <rect x={932} y={394} width={36} height={10} rx={5} fill={STAFF} stroke={STAFF_D} strokeWidth={3} />
    </g>
  );

  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale}) translate(-1108,-655)`}>
      <ellipse cx={1108} cy={656} rx={190} ry={16} fill="#000" opacity={0.2} />
      <g transform={`translate(0,${bob})`}>
        {/* ekor (bergoyang) */}
        <g transform={`rotate(${wag} 1166 512)`}>
          <path d="M1165,500 C1200,468 1235,480 1244,486 C1216,505 1205,540 1213,568 C1190,546 1175,526 1165,500 Z" fill={FIN} />
        </g>
        {/* sirip punggung belakang */}
        <g transform={`rotate(${fin} 1150 352)`}>
          <polygon points="1150,352 1207,470 1150,470" fill={FIN} />
        </g>
        {/* kaki */}
        <rect x={1052} y={525} width={28} height={130} rx={14} fill={LEG} transform={`rotate(${sw} 1066 530)`} />
        <rect x={1132} y={525} width={28} height={130} rx={14} fill={LEG} transform={`rotate(${-sw} 1146 530)`} />
        {/* badan */}
        <rect x={1045} y={345} width={125} height={200} rx={24} fill={BODY} />
        {/* sirip dada */}
        <g transform={`rotate(${-fin} 1050 372)`}>
          <polygon points="1048,372 988,470 1064,470" fill={FIN} />
        </g>
        {/* lengan memegang gagang trisula */}
        <g transform={`translate(${thrust},0)`}>
          <path d="M1052,398 Q1010,436 958,456" stroke={BODY} strokeWidth={19} fill="none" strokeLinecap="round" />
          <circle cx={952} cy={458} r={13} fill={HEAD} />
        </g>
        {trident}
        {/* sirip di kepala */}
        <path d="M1085,254 C1100,200 1135,162 1158,148 C1162,190 1157,226 1152,260 Z" fill="#9fdcf0" />
        {/* kepala + paruh panjang (todak) */}
        <path d="M1040,300 C1040,262 1075,248 1110,252 C1150,256 1165,285 1160,330 C1150,352 1100,360 1060,352 C1048,345 1040,325 1040,300 Z" fill={HEAD} />
        <path d={`M1050,292 C1000,296 930,300 870,311 C930,322 1000,330 1050,332 Z`} fill={HEAD} />
        <path d={`M1056,338 C1040,${346 + jaw} 1030,${352 + jaw} 1034,${358 + jaw} C1050,${356 + jaw} 1066,350 1074,342 Z`} fill={HEAD} />
        {/* mata */}
        <circle cx={1078} cy={291} r={17} fill="#0a0a0a" />
        <circle cx={1072} cy={285} r={5} fill="#fff" opacity={0.9} />
      </g>
    </g>
  );
};


/* =============================== SCENE 1 : PANTAI MALAM, RAJA IKAN TODAK MUNCUL =============================== */
const L1: Line[] = [{ who: 'NagaBiru', label: '?', text: 'Sudah saatnya...' }];
const I1 = 110; // 3+ detik siluet naik dari dalam air
const D1 = totalLen(L1, I1, 'tight') + 170; // lalu kamera pelan zoom in
const RT = { x: 760, y: 600, s: 0.8 };
const STARS = Array.from({ length: 46 }).map((_, i) => ({
  x: (i * 197) % 1280,
  y: 12 + ((i * 83) % 290),
  r: 1 + (i % 3) * 0.6,
  p: i * 0.9,
}));

const wavePath = (f: number, y: number, amp: number, len: number, ph: number, x0 = -300, x1 = 1600) => {
  let d = `M${x0},${y}`;
  for (let x = x0; x <= x1; x += 40) d += ` L${x},${y + Math.sin((x / len) * Math.PI * 2 + f * 0.05 + ph) * amp}`;
  return d;
};

const BeachBG: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="nightSky7" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#02040d" />
        <stop offset="1" stopColor="#14275a" />
      </linearGradient>
      <linearGradient id="nightSea7" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1d45" />
        <stop offset="1" stopColor="#040b1f" />
      </linearGradient>
      <radialGradient id="moonGlow7">
        <stop offset="0" stopColor="#e0f2fe" stopOpacity={0.55} />
        <stop offset="1" stopColor="#e0f2fe" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1900} height={640} fill="url(#nightSky7)" />
    {STARS.map((s, i) => (
      <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.45 + 0.4 * Math.sin(f * 0.08 + s.p)} />
    ))}
    <circle cx={210} cy={130} r={150} fill="url(#moonGlow7)" />
    <circle cx={210} cy={130} r={46} fill="#f1f5f9" />
    <circle cx={226} cy={120} r={9} fill="#cbd5e1" opacity={0.55} />
    <circle cx={196} cy={146} r={6} fill="#cbd5e1" opacity={0.5} />
    <rect x={-300} y={330} width={1900} height={310} fill="url(#nightSea7)" />
    {/* pantulan bulan */}
    {Array.from({ length: 9 }).map((_, i) => (
      <ellipse key={i} cx={210 + Math.sin(f * 0.07 + i) * 8} cy={348 + i * 26} rx={52 - i * 3.4} ry={3.4} fill="#e0f2fe" opacity={0.5 - i * 0.04} />
    ))}
    {/* gelombang */}
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={wavePath(f, 350 + i * 30, 3 + i * 0.5, 160 + i * 20, i)} stroke="#1e3a8a" strokeWidth={2.5} fill="none" opacity={0.55} />
    ))}
    <rect x={-300} y={332} width={1900} height={4} fill="#1e3a8a" opacity={0.6} />
  </g>
);

const Scene1: React.FC = () => {
  const { f, within, line } = useLine(L1, I1, 'tight');
  const rise = eio(prog(f, 0, 100));
  const zp = eio(prog(f, I1 + 60, D1));
  const cam = clampCam({ cx: lerp(640, 770, zp), cy: lerp(360, 300, zp), z: lerp(1.0, 1.9, zp) }, 0);
  const pos = () => ({ x: RT.x - 10, y: RT.y - 507 * RT.s });
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <defs>
          <clipPath id="riseClip7">
            <rect x={-300} y={-400} width={2200} height={1012} />
          </clipPath>
        </defs>
        <CamG cam={cam}>
          <BeachBG f={f} />
          {/* siluet Raja Ikan Todak naik dari dalam air */}
          <g clipPath="url(#riseClip7)">
            <g style={{ filter: 'brightness(0) drop-shadow(0 0 7px rgba(147,197,253,0.65))' }}>
              <RajaTodak7 x={RT.x} y={RT.y + 400 * (1 - rise)} scale={RT.s} />
            </g>
          </g>
          {/* riak air di sekeliling badan saat muncul */}
          {[0, 1, 2].map((i) => {
            const p = ((f * 0.9 + i * 30) % 90) / 90;
            return <ellipse key={i} cx={RT.x} cy={600} rx={40 + p * 170} ry={6 + p * 20} fill="none" stroke="#bfdbfe" strokeWidth={3} opacity={(1 - p) * 0.55 * (f < 140 ? 1 : 0.6)} />;
          })}
          {/* percikan air */}
          {f < 150 &&
            Array.from({ length: 12 }).map((_, i) => {
              const t = ((f * 1.3 + i * 11) % 40) / 40;
              return <circle key={i} cx={RT.x - 70 + ((i * 29) % 140)} cy={RT.y - 330 * rise + t * 190} r={3 + (i % 3)} fill="#bfdbfe" opacity={(1 - t) * 0.8} />;
            })}
          {/* ombak depan menutupi kaki */}
          <path d={`${wavePath(f, 598, 5, 220, 0.4)} L1600,760 L-300,760 Z`} fill="#06122b" opacity={0.96} />
          <path d={wavePath(f, 598, 5, 220, 0.4)} stroke="#93c5fd" strokeWidth={3} fill="none" opacity={0.7} />
          {/* pasir */}
          <path d={`${wavePath(f, 664, 8, 260, 1.7)} L1600,800 L-300,800 Z`} fill="#3b3a47" />
          <path d={wavePath(f, 664, 8, 260, 1.7)} stroke="#e2e8f0" strokeWidth={4} fill="none" opacity={0.55} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 2 : SILUET MELOMPAT MENGELILINGI ARA =============================== */
const D2 = sec(5);
type Ring = { x: number; y: number; s: number; seed: number; torch?: boolean };
const RING: Ring[] = (() => {
  const out: Ring[] = [];
  for (let i = 0; i < 11; i++) out.push({ x: 120 + i * 105, y: 520, s: 0.4, seed: i, torch: i === 2 || i === 8 });
  [80, 175, 270, 365].forEach((x, i) => out.push({ x, y: 590, s: 0.5, seed: 20 + i }));
  [915, 1010, 1105, 1200].forEach((x, i) => out.push({ x, y: 590, s: 0.5, seed: 30 + i, torch: i === 1 }));
  [140, 320, 960, 1140].forEach((x, i) => out.push({ x, y: 692, s: 0.62, seed: 40 + i }));
  return out;
})();

const JumpSil: React.FC<{ m: Ring; f: number }> = ({ m, f }) => {
  const ph = f * 0.27 + m.seed * 1.7;
  const j = Math.abs(Math.sin(ph)) * 38 * m.s;
  const up = Math.sin(ph);
  return (
    <g>
      <ellipse cx={m.x} cy={m.y + 4} rx={26 * m.s} ry={6 * m.s} fill="#000" opacity={0.3 - j * 0.004} />
      <g transform={`translate(0,${-j})`}>
        <g style={{ filter: 'brightness(0.45)' }}>
          <Silhouette x={m.x} y={m.y} s={m.s} seed={m.seed} />
          {/* kedua tangan terangkat, bergantian naik-turun */}
          <rect x={m.x - 38 * m.s} y={m.y - (268 + up * 12) * m.s} width={11 * m.s} height={74 * m.s} rx={5} fill="#4b5563" opacity={0.8} />
          <rect x={m.x + 27 * m.s} y={m.y - (268 - up * 12) * m.s} width={11 * m.s} height={74 * m.s} rx={5} fill="#4b5563" opacity={0.8} />
        </g>
        {m.torch && <Torch x={m.x + 33 * m.s} y={m.y - 262 * m.s} s={m.s * 1.1} f={f} seed={m.seed} />}
      </g>
    </g>
  );
};

// singgasana Ara yang sudah ditaruh di tanah
const ThroneGround: React.FC<{ x: number; y: number; s: number; expr?: Expr; speaking?: boolean; tri?: boolean; armL?: number; armR?: number; look?: number }> = ({
  x,
  y,
  s,
  expr = 'happy',
  speaking = false,
  tri = true,
  armL,
  armR,
  look = 0,
}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <Throne x={0} y={0} />
    <Character name="Ara" x={0} y={-40} pose="sit" lookDir={look} triangle={tri} expr={expr} speaking={speaking} armL={armL} armR={armR} seed={1} />
  </g>
);

const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const cam = clampCam({ cx: 640, cy: 360, z: lerp(1.0, 1.07, prog(f, 0, D2)) }, 700);
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <MarchBG scroll={0} />
          <rect x={-800} y={-300} width={2900} height={1300} fill="#f59e0b" opacity={0.1} />
          {RING.filter((m) => m.y < 600).map((m, i) => (
            <JumpSil key={'a' + i} m={m} f={f} />
          ))}
          <ThroneGround x={640} y={646} s={0.9} expr="worry" />
          {RING.filter((m) => m.y >= 600).map((m, i) => (
            <JumpSil key={'b' + i} m={m} f={f} />
          ))}
        </CamG>
      </Stage>
    </Scn>
  );
};

/* =============================== SCENE 3 : PA JUJU DI KELAS =============================== */
const L3: Line[] = [
  { who: 'PakJuju', label: 'Pa Juju', text: 'hm menarik', e: { PakJuju: 'curious' } },
  { who: 'PakJuju', label: 'Pa Juju', text: 'event smama keren2', e: { PakJuju: 'happy' } },
];
const I3 = 45;
const D3 = totalLen(L3, I3, 'tight') + 30;
const Scene3: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L3, I3, 'tight');
  const cam = clampCam({ cx: lerp(790, 860, prog(f, 0, D3)), cy: 385, z: lerp(1.1, 1.25, prog(f, 0, D3)) }, 0);
  const px = 900; // berdiri dekat sekali dengan jendela
  const sway = Math.sin(f * 0.05) * 1.5;
  const pos = () => ({ x: px, y: ht('PakJuju', px, GY) });
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <defs>
          <clipPath id="win3">
            <rect x={852} y={107} width={366} height={266} />
          </clipPath>
        </defs>
        <CamG cam={cam}>
          <ClassBG6 />
          {/* isi jendela hidup: awan bergeser & burung terbang */}
          <g clipPath="url(#win3)">
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={((f * (0.5 + i * 0.2) + i * 190) % 520) + 800} cy={150 + i * 55} rx={60 - i * 8} ry={20 - i * 3} fill="#fff" opacity={0.85} />
            ))}
            {[0, 1].map((i) => {
              const bx = ((f * (1.6 + i * 0.5) + i * 230) % 520) + 800;
              const by = 170 + i * 70 + Math.sin(f * 0.1 + i) * 10;
              const flap = Math.sin(f * 0.5 + i) * 5;
              return <path key={i} d={`M${bx},${by} q8,${-8 - flap} 16,0 q8,${-8 - flap} 16,0`} stroke="#334155" strokeWidth={3} fill="none" strokeLinecap="round" />;
            })}
          </g>
          <Character name="PakJuju" x={px} y={GY} lookDir={0.9} headTilt={sway} expr={ex('PakJuju', 'curious')} speaking={speaker === 'PakJuju'} armR={-14} armL={14} seed={7} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 4 : GUDANG - YUSUF & ANDRE MELEPAS HIRZI =============================== */
const mk = (who: Name, text: string): Line => ({ who, text });
const act = (who: Name, dur: number): Line => ({ who, text: '', dur });
const L4: Line[] = [
  /* 0 */ mk('Yusuf', 'Zi'),
  /* 1 */ mk('Yusuf', 'kam pasti handak nyariin hafizh kan?'),
  /* 2 */ mk('Hirzi', 'lu ngapain kesini'),
  /* 3 */ mk('Hirzi', 'lu sama hafizh ga ada bedanya'),
  /* 4 */ mk('Hirzi', 'sama2 mau ngerebut ara dari aku'),
  /* 5 */ mk('Yusuf', 'ya beda lah'),
  /* 6 */ mk('Hirzi', 'loh kam tadi pas siang tadi'),
  /* 7 */ mk('Hirzi', 'nge-pat2 ara di taman!!'),
  /* 8 */ mk('Yusuf', 'apasi'),
  /* 9 */ mk('Yusuf', 'itu loh aku cuman lindungin dia dari air hujan'),
  /* 10 */ mk('Hirzi', 'erghhh'),
  /* 11 */ mk('Andre', 'udah zi, ini kita harus kerja sama'),
  /* 12 */ mk('Hirzi', 'kerja sama apa?!'),
  /* 13 */ mk('Andre', 'kita taklukin hafizh sama2'),
  /* 14 */ mk('Hirzi', 'terus ara gimana?'),
  /* 15 */ mk('Andre', 'nah kalo itu urusan belakangan'),
  /* 16 */ mk('Yusuf', 'nih ku lepasin kamu'),
  /* 17 */ act('Yusuf', 155), // Yusuf maju, kedua tangan melepas tali, tali jatuh
  /* 18 */ act('Hirzi', 70), // sedetik setelah tali di tanah, Hirzi memukul Yusuf
  /* 19 */ mk('Yusuf', 'maksud lu apa?'),
  /* 20 */ mk('Hirzi', 'aku masi kd percaya'),
  /* 21 */ mk('Hirzi', 'tapi makasi udah lepasin aku'),
  /* 22 */ act('Hirzi', 110), // Hirzi berjalan ke kanan melewati Andre
  /* 23 */ mk('Andre', 'wait'),
  /* 24 */ mk('Andre', 'mau kemana?'),
  /* 25 */ mk('Hirzi', 'beli bakso'),
  /* 26 */ mk('Hirzi', 'ya iyalah ngejer hapis'),
  /* 27 */ mk('Andre', 'barengan lah, kerja tim'),
  /* 28 */ mk('Hirzi', 'dih'),
  /* 29 */ mk('Hirzi', 'bisa aja kok aku sendiri'),
  /* 30 */ mk('Andre', 'plis, kali ini aja lah bang'),
  /* 31 */ act('Hirzi', 130), // kamera ke Hirzi yang ragu-ragu 3 detik, zoom in pelan
];
const I4 = 150; // 2 detik fokus Hirzi + 3 detik Yusuf & Andre berjalan masuk
const S4 = lineStarts(L4, I4, 'tight');
const D4 = totalLen(L4, I4, 'tight');
const POLE_X = 520;
const AND_X = 960;

const Scene4: React.FC = () => {
  const { f, within, line, speaker } = useLine(L4, I4, 'tight');
  const S17 = S4[17];
  const S18 = S4[18];
  const S22 = S4[22];
  const S24 = S4[24];
  const S25 = S4[25];
  const S31 = S4[31];

  // ---------- posisi ----------
  let hx = POLE_X;
  if (f >= S18) hx = POLE_X + 40 * eio(prog(f, S18 + 6, S18 + 14));
  if (f >= S18 + 16) hx = lerp(POLE_X + 40, POLE_X + 20, prog(f, S18 + 16, S18 + 40));
  if (f >= S22) hx = lerp(POLE_X + 20, 1080, prog(f, S22, S22 + 105));
  const hWalk = f >= S22 && f < S22 + 105;
  const passed = hx > AND_X + 25;

  let yx = lerp(1300, 780, prog(f, 60, 150));
  if (f >= S17) yx = lerp(780, 610, eio(prog(f, S17, S17 + 45)));
  if (f >= S18 + 14) yx = lerp(610, 720, eio(prog(f, S18 + 14, S18 + 26)));
  const yWalk = (f >= 60 && f < 150) || (f >= S17 && f < S17 + 45);
  const ax = lerp(1420, AND_X, prog(f, 60, 150));
  const aWalk = f >= 60 && f < 150;

  // Yusuf terkapar lalu bangun
  const fall = eio(prog(f, S18 + 14, S18 + 24));
  const rise = eio(prog(f, S24 + 8, S24 + 34));
  const rot = 84 * fall * (1 - rise);
  const lying = rot > 20;
  const drop = (155 * rot) / 84;

  // ---------- tali ----------
  const untieArm = f >= S17 + 40 && f < S17 + 120;
  const u = f - S17;
  const ropeFree = f >= S17 + 95;
  const ROPE_Y = [425, 465, 505];
  const ropes = ROPE_Y.map((y0, i) => {
    const t0 = S17 + 85 + i * 10;
    if (f < t0) return { y: y0, rot: 0, landed: false };
    const ft = f - t0;
    const gy = GY - 6 + i * 2;
    const yy = y0 + 0.5 * 1.1 * ft * ft;
    return yy >= gy ? { y: gy, rot: 0, landed: true } : { y: yy, rot: ft * 7 * (i % 2 ? -1 : 1), landed: false };
  });

  // ---------- lengan Hirzi (terikat / memukul) ----------
  let hArmR: number | undefined = ropeFree ? undefined : 15;
  if (f >= S18 && f < S18 + 8) hArmR = lerp(-12, 35, prog(f, S18, S18 + 8));
  else if (f >= S18 + 8 && f < S18 + 14) hArmR = lerp(35, -95, prog(f, S18 + 8, S18 + 14));
  else if (f >= S18 + 14 && f < S18 + 28) hArmR = -95;
  else if (f >= S18 + 28 && f < S18 + 44) hArmR = lerp(-95, -12, prog(f, S18 + 28, S18 + 44));
  const hArmL = ropeFree ? undefined : -15;

  // ---------- ekspresi ----------
  const hExpr: Expr = f >= S31 ? 'worry' : f >= S25 ? 'neutral' : f >= S22 && f < S22 + 105 ? 'neutral' : 'angry';
  const yExpr: Expr = lying ? 'shock' : f >= S17 && f < S18 ? 'curious' : f >= S24 ? 'worry' : 'neutral';
  const aExpr: Expr = passed ? 'curious' : 'neutral';

  // ---------- kamera ----------
  const xOf = (who: Name, i: number) => {
    if (who === 'Hirzi') return i < 22 ? 540 : 1080;
    if (who === 'Yusuf') return i < 17 ? 780 : 720;
    return AND_X;
  };
  const segs: CamSeg[] = [
    { t: 0, fn: () => ({ cx: POLE_X, cy: 380, z: 1.3 }) },
    { t: 60, fn: () => ({ cx: 760, cy: 385, z: 1.05 }), blend: 85 },
  ];
  L4.forEach((l, i) => {
    if (i === 17) segs.push({ t: S4[i], fn: () => ({ cx: 640, cy: 380, z: 1.4 }), blend: 25 });
    else if (i === 18) segs.push({ t: S4[i], fn: () => ({ cx: 650, cy: 380, z: 1.35 }), blend: 12 });
    else if (i === 22) segs.push({ t: S4[i], fn: () => ({ cx: 820, cy: 370, z: 1.1 }), blend: 30 });
    else if (i === 31)
      segs.push({
        t: S4[i],
        fn: (ff) => ({ cx: 1070, cy: 350, z: lerp(1.2, 1.8, prog(ff, S31, S31 + 130)) }),
        blend: 25,
      });
    else if (i >= 19 && i <= 24 && l.text) segs.push({ t: S4[i], fn: () => ({ cx: 700, cy: 395, z: 1.08 }), blend: 16 });
    else if (l.text) segs.push({ t: S4[i], fn: () => ({ cx: xOf(l.who, i), cy: 350, z: 1.15 }), blend: 16 });
  });
  const cam = camBlend(f, segs, 700);

  const pos = (who: Name) => {
    if (who === 'Hirzi') return { x: hx, y: ht('Hirzi', hx, GY) };
    if (who === 'Andre') return { x: ax, y: ht('Andre', ax, GY) };
    return lying ? { x: yx + 154, y: GY - 125 } : { x: yx, y: ht('Yusuf', yx, GY) };
  };
  const impact = f >= S18 + 14 && f < S18 + 24 ? (f - S18 - 14) / 10 : -1;

  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <WarehouseBG />
          <rect x={POLE_X - 13} y={170} width={26} height={500} rx={4} fill="#6b4226" stroke="#3e2412" strokeWidth={3} />
          {/* Yusuf (digambar paling belakang supaya Hirzi/Andre bisa lewat di depannya) */}
          <g transform={`translate(0,${drop}) translate(${yx},${GY - 200}) rotate(${rot}) translate(${-yx},${-(GY - 200)})`}>
            <Character
              name="Yusuf"
              x={yx}
              y={GY}
              walking={yWalk}
              lookDir={f >= S24 + 10 ? 0.9 : -0.9}
              expr={yExpr}
              speaking={speaker === 'Yusuf'}
              armL={untieArm ? 70 + 16 * Math.sin(u * 0.55) : undefined}
              armR={untieArm ? 38 + 14 * Math.sin(u * 0.55 + 1.6) : undefined}
              seed={7}
            />
          </g>
          <Character name="Andre" x={ax} y={GY} walking={aWalk} lookDir={passed ? 0.9 : -0.7} expr={aExpr} speaking={speaker === 'Andre'} seed={9} />
          <Character
            name="Hirzi"
            x={hx}
            y={GY + (hWalk ? 6 : 0)}
            walking={hWalk}
            lookDir={f >= S25 ? -1 : f >= S22 ? 0.8 : 0.4}
            expr={hExpr}
            speaking={speaker === 'Hirzi'}
            armL={hArmL}
            armR={hArmR}
            fury={f < S17 ? 0.2 : 0.1}
            seed={3}
          />
          {/* tali yang mengikat, lalu jatuh ke tanah */}
          {ropes.map((r, i) =>
            r.landed ? (
              <ellipse key={i} cx={POLE_X + (i - 1) * 26} cy={r.y + 2} rx={30} ry={7} fill="#d97706" stroke="#78350f" strokeWidth={2} />
            ) : (
              <g key={i} transform={`translate(${POLE_X},${r.y}) rotate(${r.rot})`}>
                <rect x={-42} y={-5} width={84} height={11} rx={5} fill="#d97706" stroke="#78350f" strokeWidth={2} />
              </g>
            ),
          )}
          {/* efek pukulan */}
          {impact >= 0 && (
            <g transform={`translate(${POLE_X + 120},${GY - 190})`} opacity={1 - impact}>
              {Array.from({ length: 8 }).map((_, i) => (
                <line key={i} x1={Math.cos((i * Math.PI) / 4) * (14 + impact * 20)} y1={Math.sin((i * Math.PI) / 4) * (14 + impact * 20)} x2={Math.cos((i * Math.PI) / 4) * (40 + impact * 40)} y2={Math.sin((i * Math.PI) / 4) * (40 + impact * 40)} stroke="#fde047" strokeWidth={6} strokeLinecap="round" />
              ))}
            </g>
          )}
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== BELAKANG SEKOLAH (scene 5 & 7) =============================== */
const BackBG: React.FC = () => (
  <g>
    <MarchBG scroll={0} />
    {[100, 330, 800, 1010, 1500, 1800].map((bx, i) => (
      <g key={bx}>
        <circle cx={bx} cy={498} r={46 + (i % 3) * 8} fill="#3f8f4d" />
        <circle cx={bx + 34} cy={508} r={36} fill="#35803f" />
        <circle cx={bx - 30} cy={510} r={30} fill="#4aa05a" />
      </g>
    ))}
    <rect x={1180} y={420} width={130} height={82} rx={6} fill="#4b5563" stroke="#1f2937" strokeWidth={4} />
    <rect x={1174} y={410} width={142} height={16} rx={5} fill="#374151" stroke="#1f2937" strokeWidth={4} />
    <rect x={1880} y={430} width={110} height={74} rx={6} fill="#4b5563" stroke="#1f2937" strokeWidth={4} />
  </g>
);

// singgasana Ara di tanah (pose duduk) dan posisi tangannya di dunia
const AO = { x: 420, y: 646, s: 0.9 };
const ARA_SIT = -40 + 55 * CHARS.Ara.size;
const araHandW = (ang: number) => {
  const h = handOf('Ara', 0, ARA_SIT, 1, ang);
  return { x: AO.x + AO.s * h.x, y: AO.y + AO.s * h.y };
};
const araReachW = (tx: number, ty: number) => reachAng('Ara', 0, ARA_SIT, 1, (tx - AO.x) / AO.s, (ty - AO.y) / AO.s);
const ARA_TRI = { x: AO.x + AO.s * 24 * CHARS.Ara.size, y: AO.y + AO.s * (ARA_SIT - 276 * CHARS.Ara.size) };

/* =============================== SCENE 5 : HAFIZH MEMBAWA PESANAN ARA =============================== */
const L5: Line[] = [
  { who: 'Hafizh', text: 'ikan cucut nabrak curutt', e: { Hafizh: 'happy', Ara: 'happy' } },
  { who: 'Hafizh', text: 'ini pesananmu imutt', e: { Hafizh: 'happy', Ara: 'happy' } },
  { who: 'Ara', text: 'awww makasii hafizh', e: { Ara: 'blush', Hafizh: 'happy' } },
  { who: 'Ara', text: 'aku emang imut kokk', e: { Ara: 'happy', Hafizh: 'blush' } },
  { who: 'Niko', text: '', dur: 180 }, // kamera ke kanan: Niko jalan pelan menunduk 2 detik, angkat kepala, diam 1 detik
  { who: 'Niko', text: 'oh.', e: { Niko: 'neutral' } },
  { who: 'Niko', text: 'jadi itu targetnya.', e: { Niko: 'sinis' } },
  { who: 'Niko', text: 'cih.', e: { Niko: 'sinis' } },
  { who: 'Niko', text: 'hanya itu saja.', e: { Niko: 'sinis' } },
  { who: 'Hafizh', text: 'Araa~', e: { Hafizh: 'blush', Ara: 'curious' } },
  { who: 'Hafizh', text: 'di hijab mu itu apaan?', e: { Hafizh: 'curious', Ara: 'curious' } },
  { who: 'Ara', text: 'oh inii', e: { Ara: 'happy', Hafizh: 'curious' } },
  { who: 'Ara', text: 'ini perhiasann yang aku temui di jalann', e: { Ara: 'happy', Hafizh: 'curious' } },
];
const I5 = 60; // Hafizh berjalan membawa plastik kuning selama 2 detik
const S5 = lineStarts(L5, I5, 'tight');
const D5 = totalLen(L5, I5, 'tight');
const NIKO_X = 1500;

const WhiteEdge: React.FC<{ fin?: number; fout?: number }> = ({ fin = 0, fout = 0 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = fin > 0 ? 1 - prog(f, 0, fin) : 0;
  const b = fout > 0 ? prog(f, durationInFrames - fout, durationInFrames) : 0;
  const o = Math.max(a, b);
  if (o < 0.01) return null;
  return <AbsoluteFill style={{ backgroundColor: '#fff', opacity: o }} />;
};

const Scene5: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L5, I5, 'tight');
  const hx = lerp(1000, 720, prog(f, 0, 60));
  const hWalk = f < 60;
  const u = f - S5[4];
  const nx = f < S5[4] ? 1620 : lerp(1620, NIKO_X, prog(u, 0, 120));
  const nWalk = f >= S5[4] && u < 120;
  const nHead = f < S5[4] + 120 ? 'murung' : null;
  const segs: CamSeg[] = [{ t: 0, fn: () => ({ cx: 570, cy: 365, z: 1.15 }) }];
  L5.forEach((l, i) => {
    if (i === 4) segs.push({ t: S5[i], fn: () => ({ cx: NIKO_X, cy: 365, z: 1.2 }), blend: 45 });
    else if (i >= 5 && i <= 8) segs.push({ t: S5[i], fn: () => ({ cx: NIKO_X, cy: 365, z: 1.2 }), blend: 0 });
    else if (i === 9) segs.push({ t: S5[i], fn: () => ({ cx: 570, cy: 365, z: 1.15 }), blend: 8 });
  });
  const cam = camBlend(f, segs, 700);
  const bagH = handOf('Hafizh', hx, GY, -1, 8);
  const pos = (who: Name) => {
    if (who === 'Ara') return { x: AO.x, y: AO.y + AO.s * (ARA_SIT - 300 * CHARS.Ara.size + 12) };
    if (who === 'Niko') return { x: nx, y: ht('Niko', nx, GY) };
    return { x: hx, y: ht('Hafizh', hx, GY) };
  };
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <BackBG />
          <ThroneGround x={AO.x} y={AO.y} s={AO.s} expr={ex('Ara', 'happy')} speaking={speaker === 'Ara'} look={0.5} />
          <Character name="Hafizh" x={hx} y={GY} walking={hWalk} lookDir={-0.8} expr={ex('Hafizh', 'happy')} speaking={speaker === 'Hafizh'} armL={8} seed={6} />
          <Bag x={bagH.x} y={bagH.y} k={CHARS.Hafizh.size * 0.9} />
          <Character
            name="Niko"
            x={nx}
            y={GY}
            walking={nWalk}
            lookDir={nHead ? 0 : -0.9}
            expr={nHead ? 'murung' : ex('Niko', 'neutral')}
            speaking={speaker === 'Niko' && !!line?.text}
            seed={12}
          />
        </CamG>
      </Stage>
      <WhiteEdge fout={30} />
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 6 : FLASHBACK - ARA MENEMUKAN SEGITIGA (15 detik) =============================== */
const D6 = sec(15);
const TRI_G = { x: 700, y: 598 }; // posisi segitiga di trotoar
const SidewalkBG: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="skyWalk7" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7cb7ff" />
        <stop offset="1" stopColor="#dbeafe" />
      </linearGradient>
    </defs>
    <rect x={-600} y={-300} width={2600} height={820} fill="url(#skyWalk7)" />
    {/* gedung & pohon di seberang */}
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={-500 + i * 220} y={230 + ((i * 47) % 80)} width={170} height={300} fill="#94a3b8" stroke="#64748b" strokeWidth={4} />
    ))}
    {[60, 420, 860, 1240].map((tx, i) => (
      <g key={i}>
        <rect x={tx - 12} y={330} width={24} height={190} fill="#7c5a36" />
        <circle cx={tx} cy={300} r={70} fill="#4ade80" stroke="#15803d" strokeWidth={4} />
        <circle cx={tx - 40 + Math.sin(f * 0.04 + i) * 3} cy={330} r={42} fill="#4ade80" />
      </g>
    ))}
    <rect x={-600} y={500} width={2600} height={28} fill="#64748b" />
    {/* trotoar */}
    <rect x={-600} y={528} width={2600} height={260} fill="#d1d5db" />
    {Array.from({ length: 14 }).map((_, i) => (
      <line key={i} x1={-400 + i * 190} y1={528} x2={-440 + i * 190} y2={780} stroke="#9ca3af" strokeWidth={3} />
    ))}
    <line x1={-600} y1={600} x2={2000} y2={600} stroke="#9ca3af" strokeWidth={3} />
  </g>
);

const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  // ---------- gerak Ara ----------
  const walkX = lerp(140, 520, prog(f, 0, 110));
  const step = eio(prog(f, 250, 300));
  const ax = f < 250 ? walkX : lerp(520, 610, step);
  const walking = f < 110 || (f >= 250 && f < 300);
  // membungkuk: badan condong + sedikit ditekan
  const bend = eio(prog(f, 255, 300)) * (1 - eio(prog(f, 345, 385)));
  const rot = 34 * bend;
  const sq = 1 - 0.16 * bend;
  // ---------- lubang & segitiga ----------
  const holeR = f < 345 ? 78 * eio(prog(f, 150, 215)) : 78 * (1 - eio(prog(f, 345, 385)));
  const lift = f < 335 ? 12 * eio(prog(f, 190, 230)) + Math.sin(f * 0.15) * 3 * eio(prog(f, 190, 230)) : 0;
  const grabbed = f >= 335;
  // ---------- lengan kanan ----------
  const reachA = reachAngBend('Ara', 610, GY, 1, TRI_G.x, TRI_G.y - 6, 34, 0.84);
  const upA = normUp(reachAng('Ara', 610, GY, 1, 610 + 24 * CHARS.Ara.size, GY - 276 * CHARS.Ara.size + 4));
  let angR: number | undefined;
  if (f < 285) angR = undefined;
  else if (f < 335) angR = lerp(-8, reachA, eio(prog(f, 285, 335)));
  else if (f < 385) angR = lerp(reachA, -55, eio(prog(f, 335, 385)));
  else if (f < 428) angR = lerp(-55, upA, eio(prog(f, 385, 428)));
  else angR = lerp(upA, -8, eio(prog(f, 440, 450)));
  const bendNow = f < 385 ? { r: rot, q: sq } : { r: 0, q: 1 };
  const hand = angR === undefined ? { x: ax, y: GY } : handBend('Ara', ax, GY, 1, angR, bendNow.r, bendNow.q);
  const tri = f >= 430;
  const heldOn = grabbed && f < 430;
  const expr: Expr = f < 110 ? 'neutral' : f < 150 ? 'curious' : f < 285 ? 'shock' : f < 335 ? 'worry' : f < 430 ? 'shock' : 'blush';
  const cam = camBlend(
    f,
    [
      { t: 0, fn: (ff) => ({ cx: lerp(340, 560, prog(ff, 0, 110)), cy: 400, z: 1.1 }) },
      { t: 150, fn: () => ({ cx: 640, cy: 450, z: 1.35 }), blend: 60 },
      { t: 250, fn: () => ({ cx: 670, cy: 480, z: 1.65 }), blend: 40 },
      { t: 340, fn: () => ({ cx: 640, cy: 430, z: 1.3 }), blend: 40 },
      { t: 395, fn: () => ({ cx: 630, cy: 370, z: 1.55 }), blend: 40 },
      { t: 440, fn: () => ({ cx: 620, cy: 400, z: 1.2 }), blend: 25 },
    ],
    700,
  );
  return (
    <Scn fin={0} fout={0}>
      <Stage style={{ filter: 'grayscale(1) contrast(1.15)' }}>
        <CamG cam={cam}>
          <SidewalkBG f={f} />
          {/* lubang / kubangan di trotoar */}
          {holeR > 1 && (
            <g>
              {[0, 1, 2].map((i) => {
                const p = ((f * 0.8 + i * 26) % 78) / 78;
                return <ellipse key={i} cx={TRI_G.x} cy={TRI_G.y + 10} rx={holeR * (0.5 + p * 0.9)} ry={holeR * 0.3 * (0.5 + p * 0.9)} fill="none" stroke="#e5e7eb" strokeWidth={3} opacity={(1 - p) * 0.6} />;
              })}
              <ellipse cx={TRI_G.x} cy={TRI_G.y + 10} rx={holeR * 1.12} ry={holeR * 0.38} fill="#6b7280" />
              <ellipse cx={TRI_G.x} cy={TRI_G.y + 12} rx={holeR} ry={holeR * 0.3} fill="#0b0f19" />
              {Array.from({ length: 7 }).map((_, i) => (
                <line key={i} x1={TRI_G.x + Math.cos(i * 0.9) * holeR * 1.05} y1={TRI_G.y + 10 + Math.sin(i * 0.9) * holeR * 0.34} x2={TRI_G.x + Math.cos(i * 0.9) * holeR * 1.5} y2={TRI_G.y + 10 + Math.sin(i * 0.9) * holeR * 0.5} stroke="#4b5563" strokeWidth={3} />
              ))}
            </g>
          )}
          {/* segitiga misterius yang muncul dari lubang */}
          {f >= 190 && !grabbed && <MysteryTriangle x={TRI_G.x} y={TRI_G.y - 4 - lift} size={64} glow={0.8} />}
          <g transform={`translate(${ax},${GY}) rotate(${bendNow.r}) scale(1,${bendNow.q}) translate(${-ax},${-GY})`}>
            <Character name="Ara" x={ax} y={GY} walking={walking} lookDir={f < 110 ? 1 : 0.9} expr={expr} triangle={tri} armR={angR} seed={1} />
          </g>
          {heldOn && <MysteryTriangle x={hand.x} y={hand.y - 10} size={44} glow={0.6} rot={f > 385 ? 14 : 0} />}
          {/* kilatan saat diambil & saat terpasang di hijab */}
          {f >= 333 && f < 350 && <circle cx={hand.x} cy={hand.y} r={30 + (f - 333) * 6} fill="#fff" opacity={0.8 * (1 - (f - 333) / 17)} />}
          {f >= 428 && f < 446 && <circle cx={ax + 26} cy={GY - 303} r={20 + (f - 428) * 4} fill="#fff" opacity={0.85 * (1 - (f - 428) / 18)} />}
        </CamG>
        <rect width={1280} height={720} fill="#000" opacity={0.18} />
      </Stage>
      <FlashLabel />
      <WhiteEdge fin={30} fout={30} />
    </Scn>
  );
};

/* =============================== SCENE 7 : SEGITIGA, TUNG TUNG TUNG SAHUR, NIKO KETAHUAN =============================== */
const L7: Line[] = [
  /* 0 */ { who: 'Hafizh', text: 'owalahh, abang boleh pinjam ngga', e: { Hafizh: 'happy', Ara: 'happy' } },
  /* 1 */ { who: 'Ara', text: 'bolehh', e: { Ara: 'happy', Hafizh: 'happy' } },
  /* 2 */ { who: 'Ara', text: '', dur: 170 }, // tukar: segitiga ke Hafizh, plastik kuning ke Ara
  /* 3 */ { who: 'Hafizh', text: 'hmm', e: { Hafizh: 'curious', Ara: 'happy' } },
  /* 4 */ { who: 'Hafizh', text: 'ara, ini benda bisa apaa', e: { Hafizh: 'curious', Ara: 'happy' } },
  /* 5 */ { who: 'Ara', text: 'emm, gatauu', e: { Ara: 'curious', Hafizh: 'curious' } },
  /* 6 */ { who: 'Ara', text: 'bisa nempel di hijabku langsung gitu', e: { Ara: 'happy', Hafizh: 'curious' } },
  /* 7 */ { who: 'Hafizh', text: 'coba kita tes yaaa~', e: { Hafizh: 'happy', Ara: 'happy' } },
  /* 8 */ { who: 'Hafizh', text: 'pertama, apakah ini benda seperti lampu aladin??', e: { Hafizh: 'curious', Ara: 'curious' } },
  /* 9 */ { who: 'Hafizh', text: '', dur: 100 }, // menggosok-gosok
  /* 10 */ { who: 'Hafizh', text: 'engga keluar jir', e: { Hafizh: 'worry', Ara: 'curious' } },
  /* 11 */ { who: 'Ara', text: 'iihh diapain itu', e: { Ara: 'shock', Hafizh: 'worry' } },
  /* 12 */ { who: 'Hafizh', text: 'nyoba2 aja, penasaran', e: { Hafizh: 'happy', Ara: 'worry' } },
  /* 13 */ { who: 'Ara', text: 'iih balikin aja!', e: { Ara: 'angry', Hafizh: 'happy' } },
  /* 14 */ { who: 'Hafizh', text: 'iyaa araa~', e: { Hafizh: 'blush', Ara: 'angry' } },
  /* 15 */ { who: 'Hafizh', text: '', dur: 120 }, // mengembalikan
  /* 16 */ { who: 'Hafizh', text: 'pas kamu dapat benda itu, kamu ada ngomong sesuatu ngga', e: { Hafizh: 'curious', Ara: 'happy' } },
  /* 17 */ { who: 'Ara', text: 'ehh', e: { Ara: 'curious', Hafizh: 'curious' } },
  /* 18 */ { who: 'Ara', text: 'rasanya cuman pengen cowo jomblo ajaa', e: { Ara: 'blush', Hafizh: 'curious' } },
  /* 19 */ { who: 'Hafizh', text: 'owhhh', e: { Hafizh: 'curious', Ara: 'blush' } },
  /* 20 */ { who: 'Hafizh', text: 'lah, jangan2 tinggal ucap kemauan aja?', thought: true, e: { Hafizh: 'curious', Ara: 'happy' } },
  /* 21 */ { who: 'Hafizh', text: 'coba ah', thought: true, e: { Hafizh: 'sinis', Ara: 'happy' } },
  /* 22 */ { who: 'Hafizh', text: 'AKU NAK TUNG TUNG TUNG SAHUR!', big: true, e: { Hafizh: 'angry', Ara: 'shock' } },
  /* 23 */ { who: 'Hafizh', text: '', dur: 100 }, // Tung Tung Tung Sahur muncul dari tanah
  /* 24 */ { who: 'Hafizh', text: 'wow... ini gila sieh..', e: { Hafizh: 'shock', Ara: 'shock' } },
  /* 25 */ { who: 'Ara', text: 'eh anjir ada tung tung tung', e: { Ara: 'shock', Hafizh: 'shock' } },
  /* 26 */ { who: 'Hafizh', text: 'heh, keren lo abang ni?', e: { Hafizh: 'happy', Ara: 'shock' } },
  /* 27 */ { who: 'Niko', text: '', dur: 100 }, // kamera ke Niko; Aril menghampiri
  /* 28 */ { who: 'Aril', text: 'loh niko, ngapain disini?', e: { Aril: 'curious', Niko: 'sinis' } },
  /* 29 */ { who: 'Niko', text: 'cih.', e: { Niko: 'sinis', Aril: 'curious' } },
  /* 30 */ { who: 'Niko', text: 'aku cuman nonton doang.', e: { Niko: 'neutral', Aril: 'curious' } },
  /* 31 */ { who: 'Aril', text: 'loh, aku kira kamu juga fans ara', e: { Aril: 'curious', Niko: 'neutral' } },
  /* 32 */ { who: 'Niko', text: 'idih, bukan seleraku', e: { Niko: 'sinis', Aril: 'curious' } },
  /* 33 */ { who: 'Aril', text: 'lantas..', e: { Aril: 'curious', Niko: 'sinis' } },
  /* 34 */ { who: 'Aril', text: 'Oh no...', e: { Aril: 'shock', Niko: 'sinis' } },
  /* 35 */ { who: 'Aril', text: 'ADA PENYUSUPPP', big: true, e: { Aril: 'angry', Niko: 'shock' } },
  /* 36 */ { who: 'Hafizh', text: 'MANA?!?!?!', big: true, e: { Hafizh: 'shock', Ara: 'shock' } },
  /* 37 */ { who: 'Hirzi', text: '', dur: 40 }, // 1 detik kemudian Hirzi berlari dari belakang lalu berhenti
  /* 38 */ { who: 'Hirzi', text: 'woi pis, ara itu milik gw dasar kutu kasur', e: { Hirzi: 'angry', Hafizh: 'sinis' } },
  /* 39 */ { who: 'Hafizh', text: 'idih..', e: { Hafizh: 'sinis', Hirzi: 'angry' } },
  /* 40 */ { who: 'Hafizh', text: 'udah ketebak lu bakal bebas', e: { Hafizh: 'sinis', Hirzi: 'angry' } },
  /* 41 */ { who: 'Aril', text: 'WOIII', big: true, e: { Aril: 'angry', Niko: 'sinis' } },
  /* 42 */ { who: 'Aril', text: 'INI NIKO SI PENYUSUPPP', big: true, e: { Aril: 'angry', Niko: 'sinis' } },
  /* 43 */ { who: 'Hafizh', text: 'hah anjir apanih...', e: { Hafizh: 'shock', Ara: 'worry' } },
  /* 44 */ { who: 'Hafizh', text: '', dur: 60 }, // jeda 2 detik
  /* 45 */ { who: 'Hafizh', text: 'AHLULLLLL', big: true, e: { Hafizh: 'angry', Ara: 'shock' } },
  /* 46 */ { who: 'Niko', text: '', dur: 150 }, // panah jatuh, Niko melompat, Aril kaget lalu lari ke kanan
];
const I7 = 30;
const S7 = lineStarts(L7, I7, 'tight');
const D7 = totalLen(L7, I7, 'tight');
const TTS_X = 970; // jarak Petung ke Hafizh dibuat lebih lebar
const G_BAG = { x: 505, y: 596 };

const Scene7: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L7, I7, 'tight');
  const S2 = S7[2];
  const S9 = S7[9];
  const S15 = S7[15];
  const S23 = S7[23];
  const S27 = S7[27];
  const S37 = S7[37];
  const S46 = S7[46];

  // ---------- posisi ----------
  const hx = f < S2 ? 720 : lerp(720, 600, eio(prog(f - S2, 0, 35)));
  const hWalk = f >= S2 && f < S2 + 35;
  const M = araHandW(-80); // titik pertemuan tangan Ara & Hafizh
  const rubL = reachAng('Hafizh', 600, GY, -1, 594, GY - 195); // tangan kiri-layar memegang segitiga di depan perut
  const hReach = reachAng('Hafizh', 600, GY, -1, M.x, M.y);
  const araUp = normUp(araReachW(ARA_TRI.x, ARA_TRI.y));
  const araExt = araReachW(M.x, M.y);

  // ---------- lengan Ara (tangan kanan-layar) ----------
  let aA: number | undefined;
  const u = f - S2;
  const v = f - S15;
  if (f >= S2 && f < S2 + 160) {
    if (u < 35) aA = undefined;
    else if (u < 60) aA = lerp(-8, araUp, eio(prog(u, 35, 60)));
    else if (u < 95) aA = lerp(araUp, araExt, eio(prog(u, 60, 95)));
    else if (u < 105) aA = araExt;
    else aA = lerp(araExt, -10, eio(prog(u, 105, 140)));
  } else if (f >= S15 && f < S15 + 120) {
    if (v < 10) aA = undefined;
    else if (v < 50) aA = lerp(-8, araExt, eio(prog(v, 10, 50)));
    else if (v < 60) aA = araExt;
    else if (v < 95) aA = lerp(araExt, araUp, eio(prog(v, 60, 95)));
    else aA = lerp(araUp, -8, eio(prog(v, 100, 120)));
  }
  const araH = araHandW(aA ?? -8);

  // ---------- lengan Hafizh (tangan kiri-layar = dekat Ara) ----------
  const w = f - S9;
  let hA: number | undefined = 8;
  if (f >= S2 && f < S2 + 175) {
    if (u < 60) hA = 8;
    else if (u < 95) hA = lerp(8, hReach, eio(prog(u, 60, 95)));
    else if (u < 105) hA = hReach;
    else hA = lerp(hReach, 38, eio(prog(u, 105, 135)));
  } else if (f >= S2 + 175 && f < S9) hA = 38;
  else if (f >= S9 && f < S9 + 100) {
    // satu tangan memegang segitiga di depan perut, tangan lain menggosoknya
    const q = eio(prog(w, 0, 15)) * (1 - eio(prog(w, 85, 100)));
    hA = lerp(38, rubL, q);
  } else if (f >= S9 + 100 && f < S15) hA = 38;
  else if (f >= S15 && f < S15 + 130) {
    if (v < 30) hA = lerp(38, hReach, eio(prog(v, 0, 30)));
    else if (v < 60) hA = hReach;
    else hA = lerp(hReach, 8, eio(prog(v, 60, 95)));
  }
  const hHand = handOf('Hafizh', hx, GY, -1, hA ?? 8);
  // tangan kanan-layar Hafizh menggosok bolak-balik di atas segitiga
  const rubT = { x: hx - 6, y: GY - 195 };
  const inR = eio(prog(w, 0, 15)) * (1 - eio(prog(w, 85, 100)));
  const rubTx = rubT.x + 17 * Math.sin(w * 0.9);
  const rubTy = rubT.y - 12 + 5 * Math.cos(w * 1.8);
  let hR: number | undefined;
  if (f >= S9 && f < S9 + 100) hR = lerp(-8, reachAng('Hafizh', hx, GY, 1, rubTx, rubTy), inR);
  const rHand = hR === undefined ? hHand : handOf('Hafizh', hx, GY, 1, hR);

  // ---------- benda yang dipegang ----------
  const triOnHijab = f < S2 + 55 || f >= S15 + 95;
  let triPos: { x: number; y: number } | null = null;
  if (f >= S2 + 55 && f < S2 + 95) triPos = araH;
  else if (f >= S2 + 95 && f < S15 + 50) triPos = hHand;
  else if (f >= S15 + 50 && f < S15 + 95) triPos = araH;
  let bagPos: { x: number; y: number; k: number };
  const hk = CHARS.Hafizh.size * 0.9;
  if (f < S2 + 95) bagPos = { x: hHand.x, y: hHand.y, k: hk };
  else if (f < S2 + 140) bagPos = { x: araH.x, y: araH.y, k: 1 };
  else {
    const p = eio(prog(f, S2 + 140, S2 + 165));
    const from = araHandW(-10);
    bagPos = { x: lerp(from.x, G_BAG.x, p), y: lerp(from.y, G_BAG.y, p), k: 1 };
  }
  const swapGlow = (f >= S2 + 90 && f < S2 + 102) || (f >= S15 + 46 && f < S15 + 58);

  // ---------- Tung Tung Tung Sahur ----------
  const tOn = f >= S23 + 8;
  const tRise = 260 * (1 - eio(prog(f, S23 + 8, S23 + 50)));

  // ---------- Hirzi ----------
  const hirziOn = f >= S37 + 10;
  const hirX = lerp(-150, 240, prog(f - S37, 10, 40));
  const hirRun = f >= S37 + 10 && f < S37 + 40;

  // ---------- Niko, Aril, panah ----------
  const nu = f - S46;
  const jumpY = nu >= 8 && nu < 42 ? -170 * Math.sin(Math.PI * prog(nu, 8, 42)) : 0;
  const arrowY = lerp(-160, 640, prog(nu, 0, 18));
  const arrowRot = 90 + (nu > 18 ? Math.sin((nu - 18) * 1.3) * 7 * Math.exp(-(nu - 18) / 9) : 0);
  const arilStartX = f < S27 + 20 ? 2000 : lerp(2000, 1630, prog(f - S27, 20, 90));
  let ax = arilStartX;
  let aRun = false;
  if (f >= S27 && f < S27 + 90) ax = lerp(2000, 1630, prog(f - S27, 20, 90));
  if (f >= S46) {
    ax = nu < 38 ? 1630 : lerp(1630, 1650, prog(nu, 38, 44));
    if (nu >= 68) {
      ax = lerp(1650, 2500, prog(nu, 68, 130));
      aRun = nu < 130;
    }
  }
  const aWalk = f >= S27 + 20 && f < S27 + 90;
  const nwP = f >= S46 ? prog(nu, 46, 61) : 0; // berubah putih (0,5 detik)
  const nExpr: Expr = f >= S46 ? (nu < 8 ? 'sinis' : 'curious') : ex('Niko', 'sinis');
  const aExpr: Expr = f >= S46 && nu >= 38 ? 'shock' : ex('Aril', 'curious');
  const arrowOn = f >= S46 && nu < 140;

  // ---------- kamera ----------
  const TWO = { cx: 570, cy: 365, z: 1.15 };
  const segs: CamSeg[] = [{ t: 0, fn: () => TWO }];
  L7.forEach((l, i) => {
    const t = S7[i];
    let cam: Cam | null = null;
    let blend = 14;
    if (i === 2) {
      cam = { cx: 520, cy: 390, z: 1.4 };
      blend = 25;
    } else if (i === 3) {
      cam = TWO;
      blend = 25;
    } else if (i === 9) cam = { cx: 560, cy: 380, z: 1.35 };
    else if (i === 10) {
      cam = TWO;
      blend = 22;
    } else if (i === 15) cam = { cx: 520, cy: 390, z: 1.4 };
    else if (i === 16) {
      cam = TWO;
      blend = 22;
    } else if (i === 22) cam = { cx: 600, cy: 365, z: 1.2 };
    else if (i === 23) {
      cam = { cx: 660, cy: 360, z: 1.05 };
      blend = 20;
    } else if (i === 24) cam = { cx: 640, cy: 365, z: 1.1 };
    else if (i === 27) {
      cam = { cx: 1560, cy: 365, z: 1.2 };
      blend = 40;
    } else if (i >= 28 && i <= 35) {
      cam = { cx: 1560, cy: 365, z: 1.2 };
      blend = 0;
    } else if (i === 36) {
      cam = TWO;
      blend = 8;
    } else if (i === 37) {
      cam = { cx: 450, cy: 365, z: 1.1 };
      blend = 20;
    } else if (i >= 38 && i <= 40) {
      cam = { cx: 420, cy: 365, z: 1.1 };
      blend = 16;
    } else if (i === 41) {
      cam = { cx: 1560, cy: 365, z: 1.2 };
      blend = 8;
    } else if (i === 43) {
      cam = TWO;
      blend = 8;
    } else if (i === 46) {
      cam = { cx: 1560, cy: 365, z: 1.2 };
      blend = 10;
    }
    if (cam) {
      const c = cam;
      segs.push({ t, fn: () => c, blend });
    }
  });
  const cam = camBlend(f, segs, 700);

  const pos = (who: Name) => {
    if (who === 'Ara') return { x: AO.x, y: AO.y + AO.s * (ARA_SIT - 300 * CHARS.Ara.size + 12) };
    if (who === 'Hafizh') return { x: hx, y: ht('Hafizh', hx, GY) };
    if (who === 'Hirzi') return { x: hirX, y: ht('Hirzi', hirX, GY) };
    if (who === 'Aril') return { x: ax, y: ht('Aril', ax, GY) };
    return { x: NIKO_X, y: ht('Niko', NIKO_X, GY) };
  };

  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <defs>
          <clipPath id="tttClip7">
            <rect x={-300} y={-400} width={3000} height={GY + 420} />
          </clipPath>
        </defs>
        <CamG cam={cam}>
          <BackBG />
          <ThroneGround x={AO.x} y={AO.y} s={AO.s} expr={ex('Ara', 'happy')} speaking={speaker === 'Ara'} tri={triOnHijab} armR={aA} look={0.5} />
          {/* plastik kuning */}
          <Bag x={bagPos.x} y={bagPos.y} k={bagPos.k} />
          {/* Tung Tung Tung Sahur muncul dari tanah */}
          {tOn && (
            <g clipPath="url(#tttClip7)">
              <g transform={`translate(0,${tRise})`}>
                <Character name="TungTungTungSahur" x={TTS_X} y={GY} lookDir={-0.7} expr="neutral" seed={14} />
              </g>
            </g>
          )}
          <Character
            name="Hafizh"
            x={hx}
            y={GY}
            walking={hWalk}
            lookDir={-0.8}
            expr={ex('Hafizh', 'happy')}
            speaking={speaker === 'Hafizh' && !line?.thought}
            armL={hA}
            armR={hR}
            seed={6}
          />
          {/* segitiga yang berpindah tangan */}
          {triPos && <MysteryTriangle x={triPos.x} y={triPos.y - 10} size={46} glow={swapGlow ? 1 : 0.5} rot={f >= S9 && f < S9 + 100 ? Math.sin(w * 1.8) * 5 : 0} />}
          {f >= S9 && f < S9 + 100 &&
            [0, 1, 2].map((i) => (
              <text key={i} x={rHand.x - 14 + i * 18 + Math.sin(f * 0.4 + i) * 6} y={rHand.y - 30 - ((f * 1.2 + i * 14) % 40)} fontSize={22} opacity={0.8}>
                ✨
              </text>
            ))}
          {/* Niko, Aril, Hirzi */}
          <WhiteAura x={NIKO_X} y={GY} a={f >= S46 ? prog(nu, 46, 70) : 0} />
          <g transform={`translate(0,${jumpY})`}>
            <g opacity={1 - nwP}>
              <Character name="Niko" x={NIKO_X} y={GY} lookDir={-0.9} expr={nExpr} speaking={speaker === 'Niko' && !!line?.text} seed={12} />
            </g>
            {nwP > 0 && (
              <g opacity={nwP} style={{ filter: 'brightness(0) invert(1) drop-shadow(0 0 12px #fff)' }}>
                <Character name="Niko" x={NIKO_X} y={GY} lookDir={-0.9} expr="sinis" seed={12} />
              </g>
            )}
          </g>
          <Character name="Aril" x={ax} y={GY} walking={aWalk} running={aRun} lookDir={aRun ? 1 : -0.8} expr={aExpr} speaking={speaker === 'Aril'} armL={f >= S7[34] && f < S7[36] ? 110 : undefined} seed={20} />
          {hirziOn && <Character name="Hirzi" x={hirX} y={GY} running={hirRun} lookDir={0.8} expr="angry" speaking={speaker === 'Hirzi'} fury={0.35} seed={3} />}
          {arrowOn && <Arrow x={1565} y={arrowY} rot={arrowRot} s={1.4} />}
          <Burst x={TTS_X} y={GY} a={S23} b={S23 + 45} />
        </CamG>
      </Stage>
      <WhiteEdge fin={30} />
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 8 : NIKO vs RIZALDY DI ATAS GENTENG =============================== */
const GR = 640; // garis pijak di atas genteng
const NK_X = 250;
const RZ_X = 1750; // jarak Niko-Rizaldy dibuat jauh, kamera zoom out banget
const VA = 52; // kecepatan panah

const RoofBG: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="skyRoof7" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f59e0b" />
        <stop offset="0.45" stopColor="#fde68a" />
        <stop offset="1" stopColor="#bae6fd" />
      </linearGradient>
    </defs>
    <rect x={-1200} y={-700} width={5200} height={1220} fill="url(#skyRoof7)" />
    <circle cx={1500} cy={250} r={80} fill="#fff7ed" opacity={0.85} />
    {/* siluet gedung sekolah di kejauhan */}
    {Array.from({ length: 22 }).map((_, i) => (
      <rect key={i} x={-700 + i * 200} y={300 + ((i * 53) % 70)} width={150} height={260} fill="#9a8c98" opacity={0.6} />
    ))}
    {/* genteng tembaga teroksidasi (cyan kehijauan) dengan bagian yang masih kecoklatan */}
    <rect x={-1200} y={470} width={5200} height={800} fill="#3e9e8e" />
    {Array.from({ length: 8 }).map((_, r) =>
      Array.from({ length: 58 }).map((__, c) => {
        const brown = (c * 7 + r * 13) % 11 === 0 || (c * 5 + r * 3) % 17 === 0;
        return (
          <path
            key={r + '-' + c}
            d={`M${-1000 + c * 76 + (r % 2) * 38},${470 + r * 34} q38,${34} 76,0 l0,8 q-38,32 -76,0 z`}
            fill={brown ? '#a47b52' : r % 2 ? '#4fb3a1' : '#58bfae'}
            stroke="#2f7f72"
            strokeWidth={2.5}
          />
        );
      }),
    )}
    <rect x={-1200} y={462} width={5200} height={14} fill="#2f7f72" />
  </g>
);

const Bow: React.FC<{ x: number; y: number; pull: number; ang: number }> = ({ x, y, pull, ang }) => {
  // busur menghadap kiri; pull 0..1 menarik tali ke arah badan (kanan)
  const px = x + 64 * pull;
  return (
    <g transform={`rotate(${ang} ${x} ${y})`}>
      <path d={`M${x + 6},${y - 74} Q${x - 40},${y} ${x + 6},${y + 74}`} stroke="#7c3f12" strokeWidth={9} fill="none" strokeLinecap="round" />
      <line x1={x + 6} y1={y - 74} x2={px} y2={y} stroke="#e5e7eb" strokeWidth={2.5} />
      <line x1={x + 6} y1={y + 74} x2={px} y2={y} stroke="#e5e7eb" strokeWidth={2.5} />
      {pull > 0.05 && <Arrow x={px - 10} y={y} rot={180} s={1.1} />}
    </g>
  );
};

const L8: Line[] = [
  /* 0 */ { who: 'Niko', text: '', dur: 75 }, // aura putih -> Niko putih -> Niko biasa (cepat)
  /* 1 */ { who: 'Rizaldy', text: '', dur: 90 }, // kamera zoom out banget, Rizaldy siap memanah
  /* 2 */ { who: 'Rizaldy', text: 'tenang aja niko', e: { Rizaldy: 'sinis', Niko: 'neutral' } },
  /* 3 */ { who: 'Rizaldy', text: 'akurasi ku ngga bagus', e: { Rizaldy: 'sinis', Niko: 'neutral' } },
  /* 4 */ { who: 'Niko', text: 'cih, gerakan ku juga ngga akurat.', e: { Niko: 'sinis', Rizaldy: 'sinis' } },
  /* 5 */ { who: 'Niko', text: '', dur: 100 }, // panah dilepas (cepat), Niko salto dan menangkapnya
  /* 6 */ { who: 'Niko', text: 'kekuatan anime menyertaiku!', big: true, e: { Niko: 'happy', Rizaldy: 'shock' } },
  /* 7 */ { who: 'Rizaldy', text: 'keren juga lu, tapi bisa ga kalo aku spam?', e: { Rizaldy: 'sinis', Niko: 'sinis' } },
  /* 8 */ { who: 'Rizaldy', text: '', dur: 70 }, // spam panah, Niko berlari cepat lalu melompat; langsung ganti scene
];
const I8 = 10;
const S8 = lineStarts(L8, I8, 'tight');
const D8 = totalLen(L8, I8, 'tight');

const Scene8: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L8, I8, 'tight');
  const u0 = f - S8[0];
  const u1 = f - S8[1];
  const u5 = f - S8[5];
  const u8 = f - S8[8];
  // ---------- Niko: aura putih -> muncul Niko putih -> berubah jadi Niko biasa (0,5 detik) ----------
  const afterIntro = f >= S8[1];
  const nNorm = afterIntro ? 1 : prog(u0, 40, 55);
  const nWhite = afterIntro ? 0 : prog(u0, 24, 29) * (1 - nNorm);
  const auraA = afterIntro ? 0 : prog(u0, 0, 20) * (1 - prog(u0, 50, 72));
  // ---------- gerak Niko ----------
  const bowHand = handOf('Rizaldy', RZ_X, GR, -1, 98);
  const tArr = 10 + (bowHand.x - 10 - (NK_X + 30)) / VA; // frame (relatif) panah tiba di Niko
  let nx = NK_X;
  let jumpY = 0;
  let spin = 0;
  if (f >= S8[5]) {
    const sp = prog(u5, tArr - 17, tArr + 17);
    jumpY = sp > 0 && sp < 1 ? -330 * Math.sin(Math.PI * sp) : 0;
    spin = 360 * eio(prog(u5, tArr - 15, tArr + 13));
  }
  const caught = f >= S8[5] + tArr;
  let nRun = false;
  if (f >= S8[8]) {
    nx = lerp(NK_X, RZ_X - 230, prog(u8, 4, 44));
    nRun = u8 >= 4 && u8 < 44;
    if (u8 >= 44) {
      jumpY = -260 * Math.sin(Math.PI * prog(u8, 44, 66));
      nx = lerp(RZ_X - 230, RZ_X - 150, prog(u8, 44, 66));
    }
  }
  // ---------- Rizaldy: busur & panah ----------
  let pull = 0;
  if (f >= S8[1] && f < S8[5]) pull = eio(prog(u1, 20, 80));
  if (f >= S8[5] && f < S8[5] + 10) pull = 1;
  if (f >= S8[7] && f < S8[8]) pull = 0.3;
  if (f >= S8[8]) pull = u8 < 60 ? (u8 % 10) / 10 : 0;
  const pullPt = { x: bowHand.x + 64 * pull, y: bowHand.y };
  const rArm = reachAng('Rizaldy', RZ_X, GR, 1, pullPt.x, pullPt.y);
  const flights: { x: number; y: number; rot: number }[] = [];
  const shoot = (t0: number, a: number, spd = 50) => {
    const t = f - t0;
    if (t < 0 || t > 60) return;
    const rad = (a * Math.PI) / 180;
    flights.push({ x: bowHand.x - 10 - Math.cos(rad) * spd * t, y: bowHand.y - Math.sin(rad) * spd * t, rot: 180 + a });
  };
  let mainArrow: { x: number; y: number; rot: number } | null = null;
  if (f >= S8[5] + 10 && f < S8[5] + tArr) mainArrow = { x: bowHand.x - 10 - VA * (f - S8[5] - 10), y: bowHand.y, rot: 180 };
  const nikoHand = handOf('Niko', nx, GR, 1, -125);
  if (caught && f < S8[8] + 12) mainArrow = { x: nikoHand.x + 4, y: nikoHand.y + jumpY - 20, rot: 200 };
  if (f >= S8[8]) [0, 10, 20, 30, 40].forEach((t, i) => shoot(S8[8] + t + 1, [4, -6, 10, -3, 2][i], 50));
  // ---------- kamera ----------
  const WIDE = { cx: 1000, cy: 400, z: 0.66 };
  const segs: CamSeg[] = [
    { t: 0, fn: () => ({ cx: NK_X + 60, cy: 400, z: 1.5 }) },
    { t: S8[1], fn: () => WIDE, blend: 55 },
    { t: S8[2], fn: () => ({ cx: RZ_X - 80, cy: 395, z: 1.0 }), blend: 24 },
    { t: S8[4], fn: () => ({ cx: NK_X + 100, cy: 395, z: 1.0 }), blend: 24 },
    { t: S8[5], fn: () => WIDE, blend: 16 },
    { t: S8[6], fn: () => ({ cx: NK_X + 120, cy: 395, z: 1.05 }), blend: 12 },
    { t: S8[7], fn: () => ({ cx: RZ_X - 80, cy: 395, z: 1.0 }), blend: 12 },
    { t: S8[8], fn: () => WIDE, blend: 12 },
  ];
  const cam = camBlend(f, segs, 700);
  const pos = (who: Name) =>
    who === 'Niko' ? { x: nx, y: ht('Niko', nx, GR) } : { x: RZ_X, y: ht('Rizaldy', RZ_X, GR) };
  const nikoEl = (white: boolean) => (
    <g transform={`translate(0,${jumpY}) translate(${nx},${GR - 190}) rotate(${spin}) translate(${-nx},${-(GR - 190)})`}>
      <Character
        name="Niko"
        x={nx}
        y={GR}
        running={nRun}
        lookDir={0.9}
        expr={white ? 'sinis' : ex('Niko', 'neutral')}
        speaking={!white && speaker === 'Niko' && !!line?.text}
        armR={caught ? -125 : undefined}
        seed={12}
      />
    </g>
  );
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <RoofBG />
          <Character name="Rizaldy" x={RZ_X} y={GR} lookDir={-1} expr={ex('Rizaldy', 'sinis')} speaking={speaker === 'Rizaldy' && !!line?.text} armL={98} armR={rArm} seed={22} />
          <Bow x={bowHand.x} y={bowHand.y} pull={pull} ang={0} />
          <WhiteAura x={NK_X} y={GR} a={auraA} />
          {nNorm > 0 && <g opacity={nNorm}>{nikoEl(false)}</g>}
          {nWhite > 0 && <g opacity={nWhite} style={{ filter: 'brightness(0) invert(1) drop-shadow(0 0 12px #fff)' }}>{nikoEl(true)}</g>}
          {mainArrow && <Arrow x={mainArrow.x} y={mainArrow.y} rot={mainArrow.rot} s={1.2} />}
          {flights.map((a, i) => (
            <Arrow key={i} x={a.x} y={a.y} rot={a.rot} s={1.2} />
          ))}
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 9 : PERTARUNGAN DI BELAKANG SEKOLAH =============================== */
const L9: Line[] = [
  /* 0 */ { who: 'Hafizh', text: 'heh, satu udah', e: { Hafizh: 'sinis', Hirzi: 'angry' } },
  /* 1 */ { who: 'Hafizh', text: 'daripada aku cape2', e: { Hafizh: 'sinis', Hirzi: 'angry' } },
  /* 2 */ { who: 'Hafizh', text: 'mending aku nyuruh tung tung tung sahur', e: { Hafizh: 'happy', Hirzi: 'angry' } },
  /* 3 */ { who: 'Hafizh', text: 'serang dia woi!!', big: true, e: { Hafizh: 'angry', Hirzi: 'angry' } },
  /* 4 */ { who: 'Hirzi', text: 'gw tetep nargetin lu pis!', e: { Hirzi: 'angry', Hafizh: 'sinis' } },
  /* 5 */ { who: 'Febri', text: '', dur: 40 }, // kamera ke kanan: Febri berlari sangat cepat
  /* 6 */ { who: 'Febri', text: 'UARGHGHHH', big: true, e: { Febri: 'angry' } },
  /* 7 */ { who: 'Febri', text: '', dur: 60 }, // Febri melompat tepat di atas Petung & menendang kepalanya; Petung jatuh berbaring ke kanan
  /* 8 */ { who: 'Hafizh', text: 'berapa banyak bantuan mu itu!', e: { Hafizh: 'shock', Hirzi: 'worry' } },
  /* 9 */ { who: 'Hirzi', text: 'mana gw tau woi', e: { Hirzi: 'worry', Hafizh: 'shock' } },
  /* 10 */ { who: 'Hirzi', text: 'mending lu 1 vs 1 sama gue!', e: { Hirzi: 'angry', Hafizh: 'shock' } },
  /* 11 */ { who: 'Hafizh', text: 'hehehe', e: { Hafizh: 'sinis', Hirzi: 'angry' } },
  /* 12 */ { who: 'Hafizh', text: '', dur: 200 }, // hentakan kaki, lantai retak & melayang, ditendang, dihancurkan Hirzi
  /* 13 */ { who: 'Hirzi', text: 'gini doang mah gw bisa', e: { Hirzi: 'sinis', Hafizh: 'angry' } },
  /* 14 */ { who: 'Hafizh', text: 'emang aku cuman gitu aja?', e: { Hafizh: 'sinis', Hirzi: 'sinis' } },
  /* 15 */ { who: 'Hafizh', text: '', dur: 100 }, // tiba-tiba hujan dan kilat lagi
];
const I9 = 20;
const S9s = lineStarts(L9, I9, 'tight');
const D9 = totalLen(L9, I9, 'tight');
const F9 = { hirzi: 520, hafizh: 820, tts: 1120 }; // Petung agak jauh dari Hafizh

const Slab: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <path d="M-96,-22 L92,-34 L116,2 L64,26 L34,150 L2,214 L-30,146 L-72,34 L-104,12 Z" fill="#78716c" stroke="#44403c" strokeWidth={4} strokeLinejoin="round" />
    <path d="M-96,-22 L92,-34 L116,2 L-104,12 Z" fill="#a8a29e" stroke="#44403c" strokeWidth={3} strokeLinejoin="round" />
    <path d="M-20,20 L-4,70 L-26,110" stroke="#44403c" strokeWidth={3} fill="none" />
    <path d="M30,40 L18,90" stroke="#44403c" strokeWidth={3} fill="none" />
  </g>
);

const Scene9: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L9, I9, 'tight');
  const t5 = f - S9s[5];
  const t7 = f - S9s[7];
  const t12 = f - S9s[12];
  const t15 = f - S9s[15];
  // ---------- Febri: lari & lompat cepat, tepat di atas Petung ----------
  const FJ = 28; // durasi lompatan
  const FH = 19; // frame saat tendangan mengenai kepala Petung
  let fx = 2600;
  let fRun = false;
  let fy = 0;
  let fRot = 0;
  if (f >= S9s[5] && f < S9s[7]) {
    fx = lerp(2600, F9.tts + 230, prog(t5, 0, 36));
    fRun = true;
  } else if (f >= S9s[7]) {
    const jp = prog(t7, 0, FJ);
    fx = lerp(F9.tts + 230, F9.tts - 100, jp);
    fy = -520 * Math.sin(Math.PI * jp);
    fRot = -34 * Math.sin(Math.PI * jp);
  }
  // ---------- Tung Tung Tung Sahur (Petung) ----------
  const hit = f >= S9s[7] + FH;
  const ttsFall = eio(prog(f - S9s[7], FH, FH + 14));
  const ttsRot = 84 * ttsFall; // jatuh berbaring ke KANAN
  const ttsX = hit ? lerp(F9.tts, F9.tts + 70, ttsFall) : F9.tts;
  // ---------- lantai retak, batu melayang ----------
  const crack = prog(t12, 8, 34);
  const rise = eio(prog(t12, 30, 66));
  const kick = t12 >= 80;
  const slabX = kick ? lerp(700, 535, prog(t12, 80, 87)) : 700;
  const slabY = kick ? GY - 330 : lerp(GY + 40, GY - 330, rise);
  const broken = t12 >= 90;
  const shards = Array.from({ length: 9 }).map((_, i) => {
    const q = prog(t12, 90, 135);
    const ang = (i / 9) * Math.PI * 2;
    return { x: 535 + Math.cos(ang) * 150 * q, y: GY - 330 + Math.sin(ang) * 110 * q + 160 * q * q, r: ang * 90 + q * 240, o: 1 - q };
  });
  // ---------- Hirzi & Hafizh ----------
  const hirziPunch = t12 >= 84 && t12 < 110 ? -95 : undefined;
  const hafAng = t12 >= 70 && t12 < 100 ? -95 : undefined;
  const hafStomp = t12 >= 8 && t12 < 20 ? 6 * Math.sin(prog(t12, 8, 20) * Math.PI) : 0;
  const hExpr: Expr = f >= S9s[12] + 60 && f < S9s[13] ? 'angry' : ex('Hafizh', 'sinis');
  // ---------- hujan & kilat ----------
  const rain = f >= S9s[15] ? prog(t15, 0, 40) : 0;
  const camBase = camBlend(
    f,
    [
      { t: 0, fn: () => ({ cx: 700, cy: 350, z: 1.12 }) },
      { t: S9s[2], fn: () => ({ cx: 800, cy: 350, z: 1.2 }), blend: 20 },
      { t: S9s[4], fn: () => ({ cx: 560, cy: 350, z: 1.2 }), blend: 16 },
      { t: S9s[5], fn: () => ({ cx: 1500, cy: 350, z: 1.15 }), blend: 24 },
      { t: S9s[8], fn: () => ({ cx: 760, cy: 350, z: 1.15 }), blend: 24 },
      { t: S9s[12], fn: () => ({ cx: 700, cy: 360, z: 1.25 }), blend: 18 },
      { t: S9s[12] + 76, fn: () => ({ cx: 610, cy: 360, z: 1.4 }), blend: 5 },
      { t: S9s[13], fn: () => ({ cx: 560, cy: 350, z: 1.2 }), blend: 12 },
      { t: S9s[14], fn: () => ({ cx: 760, cy: 350, z: 1.2 }), blend: 12 },
      { t: S9s[15], fn: () => ({ cx: 700, cy: 350, z: 1.1 }), blend: 20 },
    ],
    700,
  );
  // saat Febri melompat tinggi di atas Petung: kamera naik & zoom out (melewati batas atas dunia supaya tubuh Febri utuh)
  const kk = eio(prog(f, S9s[7] - 6, S9s[7] + 4)) * (1 - eio(prog(f, S9s[7] + 38, S9s[7] + 52)));
  const cam: Cam = { cx: lerp(camBase.cx, 1180, kk), cy: lerp(camBase.cy, 250, kk), z: lerp(camBase.z, 0.82, kk) };
  const pos = (who: Name) => {
    if (who === 'Hirzi') return { x: F9.hirzi, y: ht('Hirzi', F9.hirzi, GY) };
    if (who === 'Febri') return { x: fx, y: ht('Febri', fx, GY) };
    return { x: F9.hafizh, y: ht('Hafizh', F9.hafizh, GY) };
  };
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <defs>
          <clipPath id="slabClip7">
            <rect x={-300} y={-400} width={3000} height={GY + 420} />
          </clipPath>
        </defs>
        <CamG cam={cam}>
          <BackBG />
          <rect x={-800} y={-500} width={2900} height={520} fill="#38bdf8" />
          {/* siluet orang-orang di belakang, berbaris sejajar */}
          {[0, 1].map((row) =>
            Array.from({ length: 26 }).map((_, i) => (
              <g key={row + '-' + i} style={{ filter: 'brightness(0.45)' }} transform={`translate(0,${-Math.abs(Math.sin(f * 0.1 + i * 0.8)) * 2})`}>
                <Silhouette x={-300 + i * 100} y={row ? 556 : 524} s={row ? 0.46 : 0.4} seed={i + row * 30} />
              </g>
            )),
          )}
          <rect x={-800} y={-300} width={2900} height={1300} fill="#0b1220" opacity={0.5 * rain} />
          {/* retakan lantai */}
          {crack > 0 && (
            <g stroke="#3f3f46" strokeWidth={5} fill="none" strokeLinecap="round">
              <path d={`M${F9.hafizh},${GY + 6} L${F9.hafizh - 60 * crack},${GY + 14} L${F9.hafizh - 100 * crack},${GY + 6} L${F9.hafizh - 160 * crack},${GY + 20} L${F9.hafizh - 230 * crack},${GY + 8}`} />
              <path d={`M${F9.hafizh - 100 * crack},${GY + 6} L${F9.hafizh - 120 * crack},${GY + 40 * crack}`} />
            </g>
          )}
          <ThroneGround x={AO.x - 200} y={AO.y} s={0.8} expr="worry" look={0.7} />
          {/* Tung Tung Tung Sahur (Petung) ditendang Febri: digambar di belakang Hirzi & Hafizh */}
          <g transform={`translate(0,${(175 * ttsRot) / 84}) translate(${ttsX},${GY - 218}) rotate(${ttsRot}) translate(${-ttsX},${-(GY - 218)})`}>
            <Character name="TungTungTungSahur" x={ttsX} y={GY} lookDir={-0.8} expr={hit ? 'shock' : 'neutral'} seed={14} />
          </g>
          <Character name="Hirzi" x={F9.hirzi} y={GY} lookDir={0.9} expr={ex('Hirzi', 'angry')} speaking={speaker === 'Hirzi'} armR={hirziPunch} fury={0.3} seed={3} />
          <Character name="Hafizh" x={F9.hafizh} y={GY + hafStomp} lookDir={-0.9} expr={hExpr} speaking={speaker === 'Hafizh' && !!line?.text} armR={hafAng} seed={6} />
          {/* batu lantai (seperti gunung es) melayang lalu ditendang */}
          {t12 >= 30 && !broken && (
            <g clipPath={rise < 1 ? 'url(#slabClip7)' : undefined}>
              <Slab x={slabX} y={slabY} rot={kick ? -8 : 0} />
            </g>
          )}
          {broken &&
            shards.map((s, i) => (
              <g key={i} transform={`translate(${s.x},${s.y}) rotate(${s.r})`} opacity={s.o}>
                <polygon points="-24,-14 20,-20 30,10 -4,26 -28,12" fill="#78716c" stroke="#44403c" strokeWidth={3} />
              </g>
            ))}
          <Character name="Febri" x={fx} y={GY + fy} running={fRun} lookDir={-1} expr={ex('Febri', 'angry')} speaking={speaker === 'Febri' && !!line?.text} seed={15} />
          {rain > 0 && <Kilat at={[S9s[15] + 8, S9s[15] + 52]} />}
        </CamG>
        {rain > 0 && <Rain intensity={rain} />}
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 10 : GOA - TELUR NAGA MARTAPURA =============================== */
const CV10 = { KaArif: 420, Hana: 620, Reza: 800, Udil: 960 };
const EGG = { x: 190, y: 640 }; // telur di kiri, di samping kiri Ka Arif
const DEV = { x: 1090, y: 650 }; // alat dengan tombol merah di tanah

const DragonEgg: React.FC<{ x: number; y: number; crack: number; f: number }> = ({ x, y, crack, f }) => {
  const wob = crack > 0.05 && crack < 1 ? Math.sin(f * 0.9) * 2.5 * crack : 0;
  const pulse = 1 + 0.05 * Math.sin(f * 0.12);
  const C = [
    'M0,-250 L-14,-216 L6,-190 L-12,-160',
    'M-6,-190 L-44,-176 L-58,-148',
    'M6,-190 L40,-170 L56,-140',
    'M-12,-160 L-30,-120 L-16,-92',
    'M-12,-160 L14,-118 L30,-84',
  ];
  const shown = Math.floor(crack * (C.length + 0.99));
  return (
    <g transform={`translate(${x},${y})`}>
      <defs>
        <linearGradient id="egg10" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bae6fd" />
          <stop offset="0.55" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#1e3a8a" />
        </linearGradient>
        <radialGradient id="eggAura10" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#7dd3fc" stopOpacity={0.7} />
          <stop offset="1" stopColor="#1d4ed8" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-140} rx={230 * pulse} ry={250 * pulse} fill="url(#eggAura10)" opacity={0.6 + crack * 0.4} />
      <path d="M-170,10 Q-150,-34 -90,-30 Q0,-52 90,-30 Q150,-34 170,10 Z" fill="#12306a" stroke="#0a1d45" strokeWidth={5} />
      <g transform={`rotate(${wob} 0 -10)`}>
        <ellipse cx={0} cy={-140} rx={100} ry={135} fill="url(#egg10)" stroke="#bfdbfe" strokeWidth={4} />
        <ellipse cx={-36} cy={-190} rx={20} ry={40} fill="#fff" opacity={0.35} transform="rotate(16 -36 -190)" />
        <g transform="translate(0,95)" stroke="#fff7d6" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {C.slice(0, shown).map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        {crack > 0.6 && <ellipse cx={0} cy={-120} rx={26} ry={44} fill="#fff7d6" opacity={0.3 + 0.2 * Math.sin(f * 0.4)} />}
      </g>
    </g>
  );
};

const L10: Line[] = [
  /* 0 */ { who: 'Reza', text: 'itu telur burung unta kah?', e: { Reza: 'curious', Hana: 'curious', KaArif: 'neutral', Udil: 'curious' } },
  /* 1 */ { who: 'KaArif', text: 'lainan', e: { KaArif: 'neutral' } },
  /* 2 */ { who: 'KaArif', text: 'itu tuh telur Naga Martapura', e: { KaArif: 'neutral' } },
  /* 3 */ { who: 'Hana', text: 'hah..? naga??', e: { Hana: 'shock', Reza: 'shock', Udil: 'shock' } },
  /* 4 */ { who: 'Udil', text: 'terus tu beapa lagi kita?', e: { Udil: 'curious', Hana: 'curious' } },
  /* 5 */ { who: 'KaArif', text: 'temenin kaka aja', e: { KaArif: 'happy' } },
  /* 6 */ { who: 'Reza', text: 'woilah cik', e: { Reza: 'worry', Hana: 'curious' } },
  /* 7 */ { who: 'KaArif', text: 'soalnya, telur ini mau netas..', e: { KaArif: 'neutral' } },
  /* 8 */ { who: 'KaArif', text: 'nanti pas netas, dia butuh sosok ibu', e: { KaArif: 'neutral' } },
  /* 9 */ { who: 'Reza', text: 'maksudnya, kita ngerawat?', e: { Reza: 'curious' } },
  /* 10 */ { who: 'KaArif', text: 'yap, tapi gedenya cepet banar', e: { KaArif: 'happy' } },
  /* 11 */ { who: 'KaArif', text: 'nah, kalo dirawat sama tangan orang jahat', e: { KaArif: 'neutral' } },
  /* 12 */ { who: 'KaArif', text: 'kena diulahnya naga ni jahat', e: { KaArif: 'neutral' } },
  /* 13 */ { who: 'KaArif', text: 'makanya kita jagain nih naga', e: { KaArif: 'neutral' } },
  /* 14 */ { who: 'KaArif', text: '', dur: 120 }, // kamera ke telur yang pelan-pelan retak
  /* 15 */ { who: 'Hana', text: 'eh mau netas ayamnya', e: { Hana: 'shock' } },
  /* 16 */ { who: 'Udil', text: '', dur: 130 }, // Udil menoleh ke kanan, 1 detik kemudian jalan & menunduk mengambil alat
  /* 17 */ { who: 'Udil', text: 'ini apaan yak', e: { Udil: 'curious' } },
  /* 18 */ { who: 'Reza', text: '', dur: 70 }, // Reza menghampiri
  /* 19 */ { who: 'Reza', text: 'ga tau, kek tombol gitu', e: { Reza: 'curious', Udil: 'curious' } },
  /* 20 */ { who: 'Udil', text: 'coba ah pencet', e: { Udil: 'happy', Reza: 'curious' } },
  /* 21 */ { who: 'Udil', text: '', dur: 90 }, // memencet -> Udil & Reza memutih lalu menghilang
  /* 22 */ { who: 'Hana', text: '', dur: 50 }, // Hana berbalik, kaget
  /* 23 */ { who: 'Hana', text: 'kak, mereka kemana...?', e: { Hana: 'shock', KaArif: 'shock' } },
];
const I10 = 30;
const S10 = lineStarts(L10, I10, 'tight');
const D10 = totalLen(L10, I10, 'tight') + 15;

const Scene10: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L10, I10, 'tight');
  const u14 = f - S10[14];
  const u16 = f - S10[16];
  const u18 = f - S10[18];
  const u21 = f - S10[21];
  const u22 = f - S10[22];
  const crack = f < S10[14] ? 0 : Math.min(1, 0.12 + prog(u14, 0, 120) * 0.88);
  // ---------- Udil mengambil alat ----------
  let ux = CV10.Udil;
  if (f >= S10[16] + 30) ux = lerp(CV10.Udil, 1080, prog(u16, 30, 70));
  const uWalk = u16 >= 30 && u16 < 70 && f < S10[17];
  const bend = f >= S10[16] + 70 ? eio(prog(u16, 70, 95)) * (1 - eio(prog(u16, 108, 128))) : 0;
  const rot = 24 * bend;
  const sq = 1 - 0.14 * bend;
  const picked = f >= S10[16] + 98;
  const reachD = reachAngBend('Udil', 1080, GY, 1, DEV.x, DEV.y - 8, 24, 0.86);
  let uArm: number | undefined;
  if (f >= S10[16] + 78 && f < S10[16] + 98) uArm = lerp(-8, reachD, eio(prog(u16, 78, 98)));
  else if (f >= S10[16] + 98 && f < S10[16] + 128) uArm = lerp(reachD, -50, eio(prog(u16, 98, 128)));
  else if (f >= S10[16] + 128) uArm = -50;
  const uBend = f >= S10[16] + 128 ? { r: 0, q: 1 } : { r: rot, q: sq };
  const uHand = uArm === undefined ? { x: ux, y: GY } : handBend('Udil', ux, GY, 1, uArm, uBend.r, uBend.q);
  // ---------- Reza menghampiri ----------
  const rx = f < S10[18] ? CV10.Reza : lerp(CV10.Reza, 1000, prog(u18, 0, 55));
  const rWalk = f >= S10[18] && u18 < 55;
  // ---------- memencet: memutih lalu menghilang ----------
  const white = f >= S10[21] ? prog(u21, 10, 30) : 0;
  const vanish = f >= S10[21] ? 1 - prog(u21, 34, 62) : 1;
  const gone = f >= S10[21] + 62;
  const pressed = f >= S10[21] + 8;
  // ---------- Hana berbalik ----------
  const hTurn = f >= S10[22] + 10;
  const segs: CamSeg[] = [{ t: 0, fn: () => ({ cx: 700, cy: 350, z: 1.05 }) }];
  const xOf = (who: Name, i: number) => (who === 'Udil' && i >= 16 ? 1010 : who === 'Reza' && i >= 18 ? 960 : CV10[who as keyof typeof CV10] ?? 700);
  L10.forEach((l, i) => {
    if (i === 14) segs.push({ t: S10[i], fn: () => ({ cx: 230, cy: 400, z: 1.45 }), blend: 45 });
    else if (i === 16) segs.push({ t: S10[i], fn: () => ({ cx: 940, cy: 370, z: 1.2 }), blend: 30 });
    else if (i === 18) segs.push({ t: S10[i], fn: () => ({ cx: 1000, cy: 370, z: 1.2 }), blend: 20 });
    else if (i === 21) segs.push({ t: S10[i], fn: () => ({ cx: 1040, cy: 360, z: 1.3 }), blend: 20 });
    else if (i === 22) segs.push({ t: S10[i], fn: () => ({ cx: 620, cy: 350, z: 1.25 }), blend: 8 });
    else if (l.text) segs.push({ t: S10[i], fn: () => ({ cx: xOf(l.who, i), cy: 350, z: 1.25 }), blend: 18 });
  });
  const cam = camBlend(f, segs, 700);
  const pos = (who: Name) => {
    const x = who === 'Udil' ? ux : who === 'Reza' ? rx : CV10[who as keyof typeof CV10];
    return { x, y: ht(who, x, GY) };
  };
  const whiteStyle = { filter: 'brightness(0) invert(1) drop-shadow(0 0 10px #fff)' };
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <CaveBG scroll={0} f={f} />
          <DragonEgg x={EGG.x} y={EGG.y} crack={crack} f={f} />
          {/* alat bertombol merah di tanah */}
          {!picked && (
            <g transform={`translate(${DEV.x},${DEV.y})`}>
              <rect x={-26} y={-18} width={52} height={30} rx={8} fill="#1f2937" stroke="#0b1220" strokeWidth={3} />
              <circle cx={0} cy={-8} r={10} fill="#ef4444" stroke="#7f1d1d" strokeWidth={3} />
            </g>
          )}
          <Character name="KaArif" x={CV10.KaArif} y={GY} lookDir={-0.7} expr={ex('KaArif', 'neutral')} speaking={speaker === 'KaArif' && !!line?.text} seed={21} />
          <Character name="Hana" x={CV10.Hana} y={GY} lookDir={hTurn ? 0.9 : -0.8} expr={hTurn ? 'shock' : ex('Hana', 'curious')} speaking={speaker === 'Hana' && !!line?.text} seed={12} />
          {!gone && (
            <>
              <g opacity={vanish * (1 - white)}>
                <Character name="Reza" x={rx} y={GY} walking={rWalk} lookDir={f >= S10[18] ? 0.8 : -0.8} expr={ex('Reza', 'neutral')} speaking={speaker === 'Reza' && !!line?.text} seed={15} />
              </g>
              <g opacity={vanish * white} style={whiteStyle}>
                <Character name="Reza" x={rx} y={GY} lookDir={f >= S10[18] ? 0.8 : -0.8} expr="shock" seed={15} />
              </g>
              <g opacity={vanish * (1 - white)}>
                <g transform={`translate(${ux},${GY}) rotate(${uBend.r}) scale(1,${uBend.q}) translate(${-ux},${-GY})`}>
                  <Character name="Udil" x={ux} y={GY} walking={uWalk} lookDir={f >= S10[16] ? 0.9 : -0.8} expr={ex('Udil', 'curious')} speaking={speaker === 'Udil' && !!line?.text} armR={uArm} seed={2} />
                </g>
              </g>
              <g opacity={vanish * white} style={whiteStyle}>
                <Character name="Udil" x={ux} y={GY} lookDir={0.9} expr="shock" armR={-50} seed={2} />
              </g>
              {picked && (
                <g transform={`translate(${uHand.x},${uHand.y - 12})`} opacity={vanish}>
                  <rect x={-24} y={-16} width={48} height={28} rx={8} fill="#1f2937" stroke="#0b1220" strokeWidth={3} />
                  <circle cx={0} cy={-6} r={pressed ? 6 : 10} fill="#ef4444" stroke="#7f1d1d" strokeWidth={3} />
                </g>
              )}
            </>
          )}
          {/* kilau putih saat menghilang */}
          {f >= S10[21] + 28 && f < S10[21] + 66 && (
            <circle cx={900 + 40} cy={GY - 190} r={60 + (f - S10[21] - 28) * 12} fill="#fff" opacity={0.7 * (1 - (f - S10[21] - 28) / 38)} />
          )}
        </CamG>
        <rect width={1280} height={720} fill="#0b1a3d" opacity={0.16} />
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 11 : DEPAN UKS - RAJA IKAN TODAK MUNCUL =============================== */
const L11: Line[] = [
  /* 0 */ { who: 'Rakha', text: 'lah hujan lagi??', e: { Rakha: 'shock', Azka: 'shock', Soraya: 'shock' } },
  /* 1 */ { who: 'Azka', text: 'hah, ga wajar ini sih', e: { Azka: 'worry', Rakha: 'worry', Soraya: 'worry' } },
  /* 2 */ { who: 'Soraya', text: 'guys masuk uks yuk', e: { Soraya: 'neutral', Rakha: 'worry', Azka: 'worry' } },
  /* 3 */ { who: 'Soraya', text: '', dur: 70 }, // Soraya masuk UKS
  /* 4 */ { who: 'Rakha', text: '', dur: 70 }, // Rakha masuk, Azka mau masuk
  /* 5 */ { who: 'NagaBiru', label: '?', text: 'Hei kamu', e: { Azka: 'shock' } },
  /* 6 */ { who: 'Azka', text: '', dur: 40 }, // Azka menoleh ke kanan
  /* 7 */ { who: 'NagaBiru', label: 'Raja Ikan Todak', text: 'dimana telur naga berada?', e: { Azka: 'shock' } },
  /* 8 */ { who: 'NagaBiru', text: '', dur: 70 }, // Raja Ikan Todak mengacungkan trisula
  /* 9 */ { who: 'Azka', text: 'anjirlah..', thought: true, e: { Azka: 'shock' } },
];
const I11 = 60; // awalnya cerah, lalu tiba-tiba hujan petir
const S11 = lineStarts(L11, I11, 'tight');
const D11 = totalLen(L11, I11, 'tight') + 40;
const UKS_DOOR = 212;
const RJ_X = 1400;

const Scene11: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L11, I11, 'tight');
  const rain = prog(f, I11 - 8, I11 + 20);
  const u3 = f - S11[3];
  const u4 = f - S11[4];
  // Soraya & Rakha masuk UKS (hilang di pintu)
  const sx = f < S11[3] ? 520 : lerp(520, UKS_DOOR, prog(u3, 0, 60));
  const sOp = f < S11[3] + 60 ? 1 : 0;
  const sWalk = f >= S11[3] && u3 < 60;
  const rx = f < S11[4] ? 800 : lerp(800, UKS_DOOR, prog(u4, 0, 66));
  const rOp = f < S11[4] + 66 ? 1 : 0;
  const rWalk = f >= S11[4] && u4 < 66;
  // Azka mau masuk, lalu berhenti dan menoleh ke kanan
  const azX = f < S11[4] + 20 ? 1010 : lerp(1010, 940, prog(f, S11[4] + 20, S11[5]));
  const azWalk = f >= S11[4] + 20 && f < S11[5];
  const azLook = f >= S11[6] ? 0.9 : -0.7;
  // Raja Ikan Todak
  const rjOn = f >= S11[5] - 6;
  const stab = f >= S11[8] ? eio(prog(f - S11[8], 0, 40)) : 0;
  const cam = camBlend(
    f,
    [
      { t: 0, fn: () => ({ cx: 740, cy: 380, z: 1.12 }) },
      { t: S11[3], fn: () => ({ cx: 520, cy: 380, z: 1.12 }), blend: 40 },
      { t: S11[4], fn: () => ({ cx: 620, cy: 380, z: 1.12 }), blend: 30 },
      { t: S11[5], fn: () => ({ cx: 1160, cy: 370, z: 1.15 }), blend: 30 },
      { t: S11[8], fn: () => ({ cx: 1150, cy: 370, z: 1.28 }), blend: 40 },
    ],
    700,
  );
  const pos = (who: Name) => {
    if (who === 'NagaBiru') return { x: RJ_X - 10, y: GY - 507 * 0.95 };
    if (who === 'Azka') return { x: azX, y: ht('Azka', azX, GY) };
    if (who === 'Rakha') return { x: rx, y: ht('Rakha', rx, GY) };
    return { x: sx, y: ht('Soraya', sx, GY) };
  };
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <OutsideUksBG />
          <rect x={-900} y={-300} width={3300} height={1300} fill="#0b1220" opacity={0.55 * rain} />
          <g opacity={sOp}>
            <Character name="Soraya" x={sx} y={GY} walking={sWalk} lookDir={sWalk ? -1 : 0.6} expr={ex('Soraya', 'neutral')} speaking={speaker === 'Soraya' && !!line?.text} seed={13} />
          </g>
          <g opacity={rOp}>
            <Character name="Rakha" x={rx} y={GY} walking={rWalk} lookDir={rWalk ? -1 : -0.6} expr={ex('Rakha', 'neutral')} speaking={speaker === 'Rakha' && !!line?.text} seed={7} />
          </g>
          <Character name="Azka" x={azX} y={GY} walking={azWalk} lookDir={azLook} expr={ex('Azka', 'neutral')} speaking={speaker === 'Azka' && !!line?.text && !line?.thought} seed={11} />
          {rjOn && (
            <g opacity={prog(f, S11[5] - 6, S11[5] + 6)}>
              <RajaTodak7 x={RJ_X} y={GY} scale={0.95} stab={stab} speaking={speaker === 'NagaBiru' && !!line?.text} seed={3} />
            </g>
          )}
          <Kilat at={[I11 - 8, I11 + 34, S11[5] - 20]} />
        </CamG>
        {rain > 0 && <Rain intensity={rain} />}
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== END CARD =============================== */
const EndCard7: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, f - 6), fps, config: { damping: 10 } });
  return (
    <Scn fin={6}>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(135deg,#071f12,#14532d 65%,#22793d)',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
        }}
      >
        <div style={{ transform: `scale(${pop})`, fontSize: 120, fontWeight: 800, color: '#ecfdf5', textShadow: '0 6px 0 #052e16' }}>
          BERSAMBUNG
        </div>
        <div style={{ marginTop: 16, fontSize: 34, color: '#86efac', fontWeight: 700 }}>Segitiga Misterius • Episode 7</div>
      </AbsoluteFill>
    </Scn>
  );
};


/* =============================== TIMELINE =============================== */
// dark: true = transisi gelap 2 detik (scene sebelumnya memudar ke hitam, lalu hitamnya memudar ke scene berikutnya)
// transisi terang (scene 5 -> 6 -> 7) diatur di dalam scene masing-masing (WhiteEdge)
type Segment = { key: string; duration: number; dark?: boolean; component?: React.FC };
const SEGMENTS: Segment[] = [
  { key: 'title', duration: sec(4), component: TitleCard7 },
  { key: 'dark-0', duration: sec(2), dark: true },
  { key: 's1', duration: D1, component: Scene1 },
  { key: 'dark-1', duration: sec(2), dark: true },
  { key: 's2', duration: D2, component: Scene2 },
  { key: 's3', duration: D3, component: Scene3 },
  { key: 's4', duration: D4, component: Scene4 },
  { key: 'dark-2', duration: sec(2), dark: true },
  { key: 's5', duration: D5, component: Scene5 },
  { key: 's6', duration: D6, component: Scene6 },
  { key: 's7', duration: D7, component: Scene7 },
  { key: 's8', duration: D8, component: Scene8 },
  { key: 's9', duration: D9, component: Scene9 },
  { key: 'dark-3', duration: sec(2), dark: true },
  { key: 's10', duration: D10, component: Scene10 },
  { key: 'dark-4', duration: sec(2), dark: true },
  { key: 's11', duration: D11, component: Scene11 },
  { key: 'end', duration: sec(3), component: EndCard7 },
];

type Placed = { key: string; start: number; duration: number; fin: number; fout: number; component: React.FC };
const PLACED: Placed[] = [];
let frameCursor = 0;
SEGMENTS.forEach((s, i) => {
  if (s.dark || !s.component) return;
  const prev = SEGMENTS[i - 1];
  const next = SEGMENTS[i + 1];
  const fin = prev?.dark ? Math.round(prev.duration / 2) : 0;
  const fout = next?.dark ? Math.round(next.duration / 2) : 0;
  const duration = s.duration + fout; // ekor scene dipakai untuk memudar ke hitam
  PLACED.push({ key: s.key, start: frameCursor, duration, fin, fout, component: s.component });
  frameCursor += duration;
});
export const TOTAL_FRAMES_EP7 = frameCursor;

const FadeWrap: React.FC<{ fin: number; fout: number; children: React.ReactNode }> = ({ fin, fout, children }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const sm = (t: number) => t * t * (3 - 2 * t);
  const a = fin > 0 ? sm(Math.min(1, f / fin)) : 1;
  const b = fout > 0 ? sm(Math.min(1, (durationInFrames - f) / fout)) : 1;
  return <AbsoluteFill style={{ opacity: Math.min(a, b) }}>{children}</AbsoluteFill>;
};

export const Episode7: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: FONT }}>
    {PLACED.map((p) => {
      const Component = p.component;
      return (
        <Sequence key={p.key} from={p.start} durationInFrames={p.duration}>
          <FadeWrap fin={p.fin} fout={p.fout}>
            <Component />
          </FadeWrap>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
