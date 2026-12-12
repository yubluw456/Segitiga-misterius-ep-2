import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  BUBBLE_COLOR,
  CamG,
  Character,
  FONT,
  POP_SFX,
  SHOW,
  Silhouette,
  Stage,
  headTop,
  lineStarts,
  sec,
  totalLen,
  useLine,
} from './Characters';
import type { Cam, Line, Name, Pose } from './Characters';

/* =====================================================================
   SEGITIGA MISTERIUS - EPISODE 6  (1280x720, 30fps)
   - Bubble tanpa jeda (mode 'tight'), tiap bubble 3 detik
   - Transisi gelap 2 detik = memudar ke hitam lalu hitamnya memudar ke scene berikutnya
   - Ubah judul episode di EP6_TITLE
   ===================================================================== */
const EP6_TITLE = 'THE BLUE EGG';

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
const TitleCard6: React.FC = () => {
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
          Episode 6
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
          {EP6_TITLE}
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


/* =============================== SCENE 1 : KELAS XI.2 =============================== */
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

const L1: Line[] = [
  { who: 'Hasan', text: 'ges', e: { Hasan: 'shock', Nayla: 'neutral', Lucy: 'neutral' } },
  { who: 'Hasan', text: 'ga beres ini', e: { Hasan: 'worry', Nayla: 'neutral', Lucy: 'neutral' } },
  { who: 'Lucy', text: 'hah ada apa san?', e: { Lucy: 'worry', Hasan: 'worry', Nayla: 'curious' } },
];
const CHAT1 = 150; // 5 detik ngobrol (tanpa dialog, mulut bergerak)
const GO1 = 210; // Hasan terdiam menghadap jendela 2 detik (150-210), lalu berjalan mendekati jendela (210-270)
const SHOCK1 = 270; // ekspresi kaget 2 detik (270-330), baru bicara
const I1 = 330;
const T1 = lineStarts(L1, I1, 'tight');
const WALK1 = T1[2] + 45; // Nayla & Lucy mendekati jendela saat Lucy bertanya
const D1 = WALK1 + 120;
const HS = 1; // ukuran normal Hasan di semua scene
const HX0 = 770;
const HX1 = 950;

const Scene1: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L1, I1, 'tight');
  const hx = lerp(HX0, HX1, eio(prog(f, GO1, GO1 + 60)));
  const hWalk = f >= GO1 && f < GO1 + 60;
  const w = eio(prog(f, WALK1, WALK1 + 60));
  const nWalk = f >= WALK1 && f < WALK1 + 60;
  const nx = lerp(330, 690, w);
  const lx = lerp(520, 820, w);
  const early = f < CHAT1;
  const nS = f < CHAT1 - 15 && f % 100 < 55;
  const lS = (f < CHAT1 - 15 && (f + 50) % 100 < 55) || speaker === 'Lucy';
  const hS = (f < CHAT1 - 40 && (f + 25) % 100 < 45) || speaker === 'Hasan';
  const hExpr = f < CHAT1 ? 'happy' : f < SHOCK1 ? 'neutral' : f < I1 ? 'shock' : ex('Hasan', 'worry');
  const cam = camBlend(
    f,
    [
      { t: 0, fn: () => ({ cx: 560, cy: 410, z: 1.15 }) },
      { t: GO1, fn: () => ({ cx: 800, cy: 400, z: 1.2 }), blend: 40 },
      { t: WALK1, fn: () => ({ cx: 800, cy: 400, z: 1.2 }), blend: 40 },
    ],
    0,
  );
  const pos = (who: Name) =>
    who === 'Lucy' ? { x: lx, y: ht('Lucy', lx, GY) } : { x: hx, y: ht('Hasan', hx, GY, HS) };
  return (
    <Scn fin={6} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <ClassBG6 />
          <Character name="Nayla" x={nx} y={GY} walking={nWalk} lookDir={early ? 0.4 : 0.9} expr={f < CHAT1 ? 'happy' : f < I1 ? 'neutral' : ex('Nayla', 'neutral')} speaking={nS} seed={2} />
          <Character name="Lucy" x={lx} y={GY} walking={nWalk} lookDir={early ? -0.4 : 0.9} expr={f < CHAT1 ? 'happy' : f < I1 ? 'neutral' : ex('Lucy', 'neutral')} speaking={lS} seed={4} />
          <Character name="Hasan" x={hx} y={GY} mul={HS} walking={hWalk} lookDir={early ? -0.6 : 0.9} expr={hExpr} speaking={hS} seed={5} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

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

/* =============================== SCENE 2 : DI LUAR JENDELA, KERUMUNAN MENGGOTONG ARA =============================== */
const D2 = sec(5);
const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const p = eio(prog(f, 20, 95));
  const cam = clampCam({ cx: lerp(450, 640, p), cy: lerp(205, 360, p), z: lerp(1.9, 1.0, p) }, 0);
  const shift = f * MARCH_V;
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <defs>
          <clipPath id="win2">
            <rect x={338} y={98} width={214} height={182} />
          </clipPath>
        </defs>
        <CamG cam={cam}>
          {/* dinding gedung lantai 2 + jendela kelas XI.2 */}
          <rect x={-300} width={1900} height={720} fill="#cbd5e1" />
          <rect x={-300} width={1900} height={470} fill="#e7dfd0" />
          <rect x={-300} y={456} width={1900} height={16} fill="#a8a29e" />
          {[760, 960, 1160].map((wx) => (
            <rect key={wx} x={wx} y={98} width={190} height={182} fill="#64748b" stroke="#8b6b4a" strokeWidth={10} />
          ))}
          <rect x={330} y={90} width={230} height={198} fill="#fde68a" stroke="#8b6b4a" strokeWidth={12} />
          <g clipPath="url(#win2)">
            <rect x={338} y={98} width={214} height={182} fill="#fef3c7" />
            {/* kaki mereka ada di bawah ambang jendela, jadi hanya badan atas yang terlihat (sisanya tertutup dinding) */}
            <Character name="Nayla" x={388} y={385} mul={0.74} lookDir={0} expr="shock" seed={2} />
            <Character name="Lucy" x={512} y={385} mul={0.74} lookDir={0} expr="shock" seed={4} />
            <Character name="Hasan" x={450} y={392} mul={0.76} lookDir={0} expr="worry" seed={5} />
          </g>
          <rect x={320} y={288} width={250} height={14} rx={4} fill="#a8896a" />
          {/* halaman sekolah */}
          <rect x={-300} y={472} width={1900} height={250} fill="#a8a29e" />
          {[540, 600, 660].map((yy) => (
            <line key={yy} x1={-300} y1={yy} x2={1600} y2={yy} stroke="#9a948e" strokeWidth={3} />
          ))}
          {/* kerumunan siluet berjalan ke kanan */}
          {CROWD.filter((m) => m.s < 0.5).map((m, i) => (
            <CrowdMember key={'a' + i} m={m} f={f} dx={shift} />
          ))}
          <ThroneCarry x={240 + shift} y={650} s={0.6} f={f} />
          {CROWD.filter((m) => m.s >= 0.5).map((m, i) => (
            <CrowdMember key={'b' + i} m={m} f={f} dx={shift} />
          ))}
        </CamG>
      </Stage>
    </Scn>
  );
};

/* =============================== SCENE 3 : "ARA DIHATI KAMI!!!" =============================== */
const D3 = sec(3) + 12;
const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const cam = clampCam({ cx: 740, cy: 380, z: lerp(1.15, 1.25, prog(f, 0, D3)) }, 700);
  const scroll = 60 + f * MARCH_V;
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <MarchBG scroll={scroll} />
          {CROWD.map((m, i) => (
            <CrowdMember key={i} m={m} f={f} />
          ))}
          <Character name="Syauqi" x={520} y={GY} walking armL={135} armR={-135} lookDir={0.2} expr="happy" speaking seed={4} />
          <Character name="Raihan" x={740} y={GY} walking armL={135} armR={-135} lookDir={0} expr="blush" speaking seed={10} />
          <Character name="Aril" x={960} y={GY} walking armL={135} armR={-135} lookDir={-0.2} expr="happy" speaking seed={20} />
        </CamG>
      </Stage>
      <Bubble6
        who="Raihan"
        label="Syauqi • Raihan • Aril"
        text="ARA DIHATI KAMI!!!"
        big
        within={f}
        {...bubAt(cam, 740, ht('Raihan', 740, GY))}
      />
    </Scn>
  );
};

/* =============================== SCENE 4 : ARA DI SINGGASANA & HAFIZH =============================== */
const L4: Line[] = [
  { who: 'Ara', text: 'hafizhh', e: { Ara: 'curious', Hafizh: 'neutral' } },
  { who: 'Hafizh', text: 'iyaa araa comelkuu', e: { Hafizh: 'blush', Ara: 'curious' } },
  { who: 'Hafizh', text: 'adaa apaa', e: { Hafizh: 'happy', Ara: 'curious' } },
  { who: 'Ara', text: 'ihh tau aja akuu comell', e: { Ara: 'blush', Hafizh: 'happy' } },
  { who: 'Ara', text: 'akuu nakk udang kejuu', e: { Ara: 'happy', Hafizh: 'happy' } },
  { who: 'Hafizh', text: 'okedehh abang beliin buat kamu yahh', e: { Hafizh: 'happy', Ara: 'happy' } },
  { who: 'Hafizh', text: '', dur: 90, e: { Hafizh: 'happy', Ara: 'happy' } }, // Hafizh berbalik arah, pergi membeli udang keju
];
const I4 = 20;
const T4 = lineStarts(L4, I4, 'tight');
const D4 = totalLen(L4, I4, 'tight');
const TH4 = { x: 650, y: 640, s: 0.85 };
const Scene4: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L4, I4, 'tight');
  const cam = clampCam({ cx: 600, cy: 330, z: 1.15 }, 700);
  const leave = f >= T4[6];
  const hx = leave ? 330 - 4.5 * Math.max(0, f - T4[6] - 12) : 330;
  const scroll = 200 + f * MARCH_V;
  const pos = (who: Name) =>
    who === 'Ara'
      ? { x: TH4.x, y: ht('Ara', TH4.x, TH4.y - 245 * TH4.s, TH4.s, 'sit') }
      : { x: hx, y: ht('Hafizh', hx, 655, 0.95) };
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <MarchBG scroll={scroll} />
          {CROWD.filter((m) => m.s < 0.58).map((m, i) => (
            <CrowdMember key={i} m={m} f={f} />
          ))}
          {/* Ara digotong, ekspresi mengikuti dialog */}
          <g transform={`translate(${TH4.x},${TH4.y + Math.sin(f * 0.2) * 5}) scale(${TH4.s})`}>
            {[-175, 175].map((bx, i) => (
              <g key={'b' + i} style={{ filter: 'brightness(0.4)' }}>
                <Silhouette x={bx} y={-14} s={0.92} walking seed={30 + i} />
              </g>
            ))}
            <rect x={-210} y={-212} width={420} height={14} rx={6} fill="#7c3f12" stroke="#451a03" strokeWidth={3} />
            <g transform="translate(0,-205)">
              <Throne x={0} y={0} />
              <Character name="Ara" x={0} y={-40} pose="sit" lookDir={-0.5} triangle expr={ex('Ara', 'worry')} speaking={speaker === 'Ara'} seed={1} />
            </g>
            {[-150, 150].map((bx, i) => (
              <g key={'f' + i} style={{ filter: 'brightness(0.45)' }}>
                <Silhouette x={bx} y={0} s={1} walking seed={40 + i} />
                <rect x={bx - 10} y={-262} width={20} height={62} rx={8} fill="#4b5563" opacity={0.8} />
              </g>
            ))}
          </g>
          {/* Hafizh mengawal di samping & bawah Ara, tidak ikut menggotong */}
          <Character
            name="Hafizh"
            x={hx}
            y={655}
            mul={0.95}
            walking={!leave || f < T4[6] + 100}
            lookDir={leave && f > T4[6] + 8 ? -1 : 0.5}
            expr={ex('Hafizh', 'happy')}
            speaking={speaker === 'Hafizh'}
            seed={6}
          />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 5 : ANDRE MENGINTIP DARI CELAH SEMPIT =============================== */
const D5 = sec(5);
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const out = eio(prog(f, 8, 30)); // mulai mengintip
  const back = eio(prog(f, 88, 112)); // masuk ke area sempit setelah melihat sekitar 2 detik
  const ax = lerp(560, 700, out) - 190 * back;
  const look = lerp(-0.3, 1, prog(f, 30, 90));
  const cam: Cam = { cx: 700, cy: 400, z: 1.4 };
  const dist = 0; // latar (jendela) diam, hanya siluet rombongan yang bergerak
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <MarchBG scroll={dist} />
          {/* rombongan jauh di halaman, berjalan ke kanan */}
          {CROWD.filter((m) => m.s < 0.5).map((m, i) => (
            <g key={i} style={{ filter: 'brightness(0.55)' }}>
              <Silhouette x={m.x * 0.55 + 420 + f * 1.3} y={505} s={0.26} walking seed={m.seed} />
            </g>
          ))}
          <Character name="Andre" x={ax} y={GY} lookDir={look} expr="curious" seed={9} />
          {/* dinding sempit yang gelap di depan (menutupi badan bawah Andre) */}
          <rect x={-500} y={-50} width={1140} height={820} fill="#0f172a" />
          <rect x={620} y={-50} width={26} height={820} fill="#1e293b" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={-500} y1={i * 64} x2={640} y2={i * 64} stroke="#1e293b" strokeWidth={4} />
          ))}
          <rect x={600} y={560} width={520} height={220} fill="#111827" />
          <rect x={600} y={552} width={520} height={14} fill="#1f2937" />
        </CamG>
      </Stage>
    </Scn>
  );
};

/* =============================== SCENE 6 : AREA GELAP - ANDRE & YUSUF =============================== */
const L6: Line[] = [
  /* 0 */ { who: 'Andre', text: 'serius nih aku nyamar jadi fans ara', thought: true, e: { Andre: 'worry' } },
  /* 1 */ { who: 'Andre', text: 'harusnya aku perlu partner sih..', e: { Andre: 'curious' } },
  /* 2 */ { who: 'Yusuf', text: '', dur: 110, e: { Andre: 'curious' } }, // siluet hitam Yusuf mendatangi
  /* 3 */ { who: 'Yusuf', label: '?', text: 'Andre, aku bisa bantu.', e: { Andre: 'shock' } },
  /* 4 */ { who: 'Andre', text: 'loh...', e: { Andre: 'shock' } },
  /* 5 */ { who: 'Yusuf', text: '', dur: 45, e: { Andre: 'shock' } }, // siluet menghilang
  /* 6 */ { who: 'Yusuf', text: 'ya, aku bisa bantu.', e: { Yusuf: 'neutral', Andre: 'curious' } },
  /* 7 */ { who: 'Andre', text: 'wah gimana ni, apa alasan yg tepat ya?', thought: true, e: { Andre: 'worry', Yusuf: 'neutral' } },
  /* 8 */ { who: 'Yusuf', text: 'aku ngga suka sama hafizh yang malah deket sama ara', e: { Yusuf: 'angry', Andre: 'curious' } },
  /* 9 */ { who: 'Andre', text: 'nice, bisa ku pancing nih', thought: true, e: { Andre: 'sinis', Yusuf: 'angry' } },
  /* 10 */ { who: 'Andre', text: 'wah wah', e: { Andre: 'sinis', Yusuf: 'angry' } },
  /* 11 */ { who: 'Andre', text: 'sama nih, kenapa dia yg deket amat', e: { Andre: 'angry', Yusuf: 'angry' } },
  /* 12 */ { who: 'Andre', text: 'harusnya kan sama rata, kok dia doang si', e: { Andre: 'angry', Yusuf: 'angry' } },
  /* 13 */ { who: 'Yusuf', text: 'makanya, aku juga mau deket sama ara!', e: { Yusuf: 'angry', Andre: 'neutral' } },
  /* 14 */ { who: 'Yusuf', text: 'kalo bisa, ara itu milikku saja!', e: { Yusuf: 'sinis', Andre: 'neutral' } },
  /* 15 */ { who: 'Yusuf', text: 'tapi untuk sekarang, kita berdua bisa saling bantu untuk kalahin hafizh', e: { Yusuf: 'neutral', Andre: 'neutral' } },
  /* 16 */ { who: 'Andre', text: 'bener, urusan siapa yg berhak miliki ara nanti dulu', e: { Andre: 'sinis', Yusuf: 'neutral' } },
  /* 17 */ { who: 'Andre', text: 'tapi apa rencana kita?', e: { Andre: 'curious', Yusuf: 'neutral' } },
  /* 18 */ { who: 'Yusuf', text: 'aku tau..', e: { Yusuf: 'sinis', Andre: 'curious' } },
  /* 19 */ { who: 'Yusuf', text: 'lepasin saja dia.', e: { Yusuf: 'sinis', Andre: 'shock' } },
];
const I6 = 75; // Andre mundur 2 detik (fokus mundur), berhenti, baru bicara
const T6 = lineStarts(L6, I6, 'tight');
const D6 = totalLen(L6, I6, 'tight') + 15;

const DarkGapBG: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="slitGlow6" cx="0.1" cy="0.5" r="0.9">
        <stop offset="0" stopColor="#bfdbfe" stopOpacity={0.45} />
        <stop offset="1" stopColor="#1e3a8a" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="slitFall6" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity={0.05} />
        <stop offset="1" stopColor="#000" stopOpacity={0.62} />
      </linearGradient>
    </defs>
    <rect x={-600} width={2800} height={720} fill="#0b1020" />
    <rect x={-600} y={470} width={2800} height={250} fill="#0f172a" />
    {Array.from({ length: 10 }).map((_, i) => (
      <line key={i} x1={-600} y1={60 + i * 48} x2={2200} y2={60 + i * 48} stroke="#111a30" strokeWidth={3} />
    ))}
    {/* celah cahaya sedikit dari kiri */}
    <rect x={285} y={70} width={44} height={650} fill="#e0f2fe" opacity={0.92} />
    <polygon points="329,120 1000,330 1000,640 329,700" fill="#bfdbfe" opacity={0.1} />
    <ellipse cx={330} cy={660} rx={620} ry={120} fill="url(#slitGlow6)" />
  </g>
);

const Scene6: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L6, I6, 'tight');
  // Andre mundur perlahan (wajah menghadap kiri) selama 2 detik, lalu berhenti
  const BACK = 60;
  const ax = lerp(400, 560, eio(prog(f, 0, BACK)));
  const backing = f < BACK;
  // setelah Yusuf mendekat, wajah Andre menghadap Yusuf
  const faceYusuf = f >= T6[2] + 60;
  // siluet hitam Yusuf mendatangi, lalu menghilang, lalu Yusuf muncul biasa
  const YX = 860;
  const silX = lerp(1330, YX, prog(f, T6[2], T6[2] + 110));
  const silOn = f >= T6[2] && f < T6[5] + 20;
  const silOpacity = f < T6[5] ? 1 : 1 - prog(f, T6[5], T6[5] + 20);
  const yusufOn = f >= T6[6] - 6;
  const cam = camBlend(
    f,
    [
      { t: 0, fn: (ff) => ({ cx: lerp(470, 620, eio(prog(ff, 0, BACK))), cy: 380, z: 1.3 }) }, // fokus ke Andre yang mundur
      { t: BACK, fn: () => ({ cx: 620, cy: 380, z: 1.3 }) },
      { t: T6[2], fn: () => ({ cx: 710, cy: 350, z: 1.1 }), blend: 40 }, // melebar, Yusuf di tengah ruang luas
    ],
    0,
  );
  const pos = (who: Name) => (who === 'Andre' ? { x: ax, y: ht('Andre', ax, GY) } : { x: YX, y: ht('Yusuf', YX, GY) });
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <DarkGapBG />
          <Character
            name="Andre"
            x={ax}
            y={GY}
            walking={backing}
            lookDir={faceYusuf ? 0.9 : -1}
            expr={ex('Andre', 'worry')}
            speaking={speaker === 'Andre' && !line?.thought}
            seed={9}
          />
          {silOn && (
            <g style={{ filter: 'brightness(0) drop-shadow(0 0 4px rgba(147,197,253,0.7))', opacity: silOpacity }}>
              <Character name="Yusuf" x={silX} y={GY} walking={f < T6[2] + 110} lookDir={-1} expr="neutral" seed={7} />
            </g>
          )}
          {yusufOn && (
            <Character name="Yusuf" x={YX} y={GY} lookDir={-0.9} expr={ex('Yusuf', 'neutral')} speaking={speaker === 'Yusuf'} seed={7} />
          )}
          {/* makin ke kanan makin gelap */}
          <rect x={-600} y={-50} width={2800} height={820} fill="url(#slitFall6)" />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 7 : HIRZI DI GUDANG =============================== */
const L7: Line[] = [
  { who: 'Hirzi', text: 'dasar lu pis', e: { Hirzi: 'angry' } },
  { who: 'Hirzi', text: 'hapis gw tandain lu ya', e: { Hirzi: 'angry' } },
  { who: 'Hirzi', text: 'liatin aja lu pis', e: { Hirzi: 'angry' } },
];
const I7 = 30;
const D7 = totalLen(L7, I7, 'tight') + 20;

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

const Scene7: React.FC = () => {
  const { f, within, line, speaker, ex, idx } = useLine(L7, I7, 'tight');
  const cam: Cam = { cx: 640, cy: 340, z: lerp(1.2, 1.3, prog(f, 0, D7)) };
  const pos = () => ({ x: 640, y: ht('Hirzi', 640, GY) });
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <WarehouseBG />
          {/* tiang tempat Hirzi diikat (seperti episode sebelumnya) */}
          <rect x={627} y={170} width={26} height={500} rx={4} fill="#6b4226" stroke="#3e2412" strokeWidth={3} />
          <Character name="Hirzi" x={640} y={GY} expr={ex('Hirzi', 'angry')} armL={-15} armR={15} lookDir={0.6} speaking={speaker === 'Hirzi'} fury={idx >= 2 ? 0.45 : 0.15} seed={3} />
          {[430, 465, 500, 535].map((ry) => (
            <rect key={ry} x={599} y={ry} width={82} height={10} rx={4} fill="#d97706" stroke="#78350f" strokeWidth={2} />
          ))}
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 8, 10 : DEPAN UKS =============================== */
const SOR_X = 520;
const RAK_X = 800;
const AZK_X = 1010;

const L8: Line[] = [
  { who: 'Rakha', text: 'Oya, yg lain pada kemana', e: { Rakha: 'curious', Soraya: 'neutral', Azka: 'neutral' } },
  { who: 'Soraya', text: 'syiefa lagi di dalem', e: { Soraya: 'neutral', Rakha: 'curious', Azka: 'neutral' } },
  { who: 'Soraya', text: 'kalo hana tadi disuruh ka arif temuin dia', e: { Soraya: 'neutral', Rakha: 'curious', Azka: 'neutral' } },
  { who: 'Soraya', text: 'kalo halwa...', e: { Soraya: 'worry', Rakha: 'curious', Azka: 'curious' } },
];
const I8 = 130; // Soraya sendirian 1 detik, lalu Rakha & Azka tiba (jalan agak cepat)
const T8 = lineStarts(L8, I8, 'tight');
const D8 = totalLen(L8, I8, 'tight');

const UksFront: React.FC<{
  f: number;
  rx: number;
  ax: number;
  walking: boolean;
  speaker?: Name;
  ex: (n: Name, base?: any) => any;
}> = ({ rx, ax, walking, speaker, ex }) => (
  <>
    <Character name="Soraya" x={SOR_X} y={GY} lookDir={0.6} expr={ex('Soraya', 'neutral')} speaking={speaker === 'Soraya'} seed={13} />
    <Character name="Rakha" x={rx} y={GY} walking={walking} lookDir={-0.7} expr={ex('Rakha', 'neutral')} speaking={speaker === 'Rakha'} seed={7} />
    <Character name="Azka" x={ax} y={GY} walking={walking} lookDir={-0.7} expr={ex('Azka', 'neutral')} speaking={speaker === 'Azka'} seed={11} />
  </>
);

const Scene8: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L8, I8, 'tight');
  const p = prog(f, 30, 130);
  const rx = lerp(1380, RAK_X, p);
  const ax = lerp(1580, AZK_X, p);
  const walking = f >= 30 && f < 130;
  const cam = camBlend(
    f,
    [
      { t: 0, fn: () => ({ cx: 560, cy: 400, z: 1.3 }) },
      { t: 40, fn: () => ({ cx: 780, cy: 380, z: 1.12 }), blend: 70 },
    ],
    700,
  );
  const pos = (who: Name) => {
    const x = who === 'Soraya' ? SOR_X : who === 'Rakha' ? rx : ax;
    return { x, y: ht(who, x, GY) };
  };
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <OutsideUksBG />
          <UksFront f={f} rx={rx} ax={ax} walking={walking} speaker={speaker} ex={ex} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 9 : LORONG, HALWA BERLARI =============================== */
const L9: Line[] = [
  { who: 'Halwa', text: 'FATANN!!!', big: true, e: { Halwa: 'angry' } },
  { who: 'Halwa', text: 'SEMOGA KAMU TAK TERHIPNOTIS!!!', big: true, e: { Halwa: 'angry' } },
];
const I9 = 90; // 3 detik berlari dulu
const D9 = totalLen(L9, I9, 'tight') + 10;
const HALL_PERIOD = 1015; // jarak dari satu pintu ke pintu berikutnya

const HallWall: React.FC<{ sc: number }> = ({ sc }) => {
  const o = sc % HALL_PERIOD;
  const fl = sc % 160;
  return (
    <g>
      <rect width={1280} height={720} fill="#dbe6ef" />
      <rect y={500} width={1280} height={220} fill="#c9d2db" />
      {Array.from({ length: 10 }).map((_, i) => (
        <line key={i} x1={i * 160 - fl} y1={500} x2={i * 160 - fl - 50} y2={720} stroke="#b8c2cd" strokeWidth={3} />
      ))}
      <g transform={`translate(${-o},0)`}>
        {[0, 1, 2].map((c) => (
          <g key={c} transform={`translate(${c * HALL_PERIOD},0)`}>
            {/* PINTU */}
            <rect x={35} y={90} width={145} height={410} fill="#a87954" stroke="#765239" strokeWidth={8} />
            <circle cx={160} cy={300} r={7} fill="#fde68a" />
            {/* JENDELA x3 */}
            {[210, 480, 750].map((wx) => (
              <g key={wx}>
                <rect x={wx} y={115} width={245} height={290} fill="#bde5f5" stroke="#8ba2b3" strokeWidth={10} />
                <line x1={wx + 122} y1={115} x2={wx + 122} y2={405} stroke="#8ba2b3" strokeWidth={7} />
              </g>
            ))}
          </g>
        ))}
      </g>
    </g>
  );
};


const Scene9: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L9, I9, 'tight');
  const cam: Cam = { cx: 640, cy: 370, z: 1.15 };
  const pos = () => ({ x: 640, y: ht('Halwa', 640, GY) });
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <HallWall sc={f * 7} />
          <Character name="Halwa" x={640} y={GY} running lookDir={1} expr={ex('Halwa', 'worry')} speaking={speaker === 'Halwa'} seed={14} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 10 : KEMBALI DEPAN UKS =============================== */
const L10: Line[] = [
  /* 0 */ { who: 'Rakha', text: 'what...', e: { Rakha: 'shock', Soraya: 'worry', Azka: 'neutral' } },
  /* 1 */ { who: 'Azka', text: 'jadi oya', e: { Azka: 'neutral', Rakha: 'curious', Soraya: 'curious' } },
  /* 2 */ { who: 'Azka', text: 'kami kirim agen sama jaga2 prajurit khusus', e: { Azka: 'neutral', Rakha: 'curious', Soraya: 'curious' } },
  /* 3 */ { who: 'Azka', text: 'nah untuk itu, aku ada satu plan', e: { Azka: 'sinis', Rakha: 'curious', Soraya: 'curious' } },
  /* 4 */ { who: 'Soraya', text: 'emang apa plan nya?', e: { Soraya: 'curious', Rakha: 'curious', Azka: 'sinis' } },
  /* 5 */ { who: 'Azka', text: '', dur: 60, e: { Soraya: 'curious', Rakha: 'curious', Azka: 'sinis' } }, // transisi terang
  /* 6 */ { who: 'Soraya', text: 'hah...', e: { Soraya: 'shock', Rakha: 'worry', Azka: 'neutral' } },
  /* 7 */ { who: 'Soraya', text: 'emang bakal berhasil?', e: { Soraya: 'worry', Rakha: 'worry', Azka: 'neutral' } },
  /* 8 */ { who: 'Azka', text: 'ya gatau sih..', e: { Azka: 'neutral', Soraya: 'worry', Rakha: 'worry' } },
  /* 9 */ { who: 'Azka', text: 'aku yakin agen kita bisa untuk urusin beginian..', e: { Azka: 'happy', Soraya: 'worry', Rakha: 'worry' } },
];
const I10 = 20;
const T10 = lineStarts(L10, I10, 'tight');
const D10 = totalLen(L10, I10, 'tight') + 15;
const Scene10: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L10, I10, 'tight');
  const cam = camBlend(
    f,
    followSegs(L10, T10, (who) => (who === 'Soraya' ? 640 : who === 'Rakha' ? 780 : 900), { cx: 780, cy: 380, z: 1.15 }, 1.2, 380, 20),
    700,
  );
  const pos = (who: Name) => {
    const x = who === 'Soraya' ? SOR_X : who === 'Rakha' ? RAK_X : AZK_X;
    return { x, y: ht(who, x, GY) };
  };
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <OutsideUksBG />
          <UksFront f={f} rx={RAK_X} ax={AZK_X} walking={false} speaker={speaker} ex={ex} />
        </CamG>
      </Stage>
      <WhiteFlash a={T10[5]} b={T10[5] + 60} />
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 11 : GOA BERBATU =============================== */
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

const L11: Line[] = [
  /* 0 */ { who: 'Hana', text: 'kak? kok kita kesini?', e: { Hana: 'curious', Reza: 'neutral', KaArif: 'neutral' } },
  /* 1 */ { who: 'KaArif', text: 'sesuatu yang sesuai ramalan..', e: { KaArif: 'neutral', Hana: 'curious', Reza: 'neutral' } },
  /* 2 */ { who: 'Udil', text: 'kira2 apa tuh kak', e: { Udil: 'happy', Hana: 'shock', Reza: 'shock', KaArif: 'neutral' } },
  /* 3 */ { who: 'KaArif', text: 'kenapa kam ada disini dil?', e: { KaArif: 'curious', Udil: 'happy', Hana: 'neutral', Reza: 'neutral' } },
  /* 4 */ { who: 'Udil', text: 'mau nemeninn bububb akuu', e: { Udil: 'happy', Hana: 'blush', KaArif: 'neutral', Reza: 'neutral' } },
  /* 5 */ { who: 'Hana', text: 'awww babyyy lucu banget si kamu', e: { Hana: 'blush', Udil: 'happy', Reza: 'sinis', KaArif: 'neutral' } },
  /* 6 */ { who: 'Reza', text: 'anjirlah jadi nyamuk lagi', e: { Reza: 'sinis', Hana: 'blush', Udil: 'happy', KaArif: 'neutral' } },
  /* 7 */ { who: 'KaArif', text: '', dur: 45, e: { KaArif: 'neutral', Hana: 'neutral', Reza: 'neutral', Udil: 'neutral' } }, // Ka Arif berhenti, 1 detik kemudian yang lain ikut berhenti
  /* 8 */ { who: 'KaArif', text: 'ini dia..', e: { KaArif: 'curious', Hana: 'curious', Reza: 'curious', Udil: 'curious' } },
];
const I11 = 60; // jalan 2 detik dulu baru dialog
const T11 = lineStarts(L11, I11, 'tight');
const D11 = totalLen(L11, I11, 'tight') + 15;
const CV = { KaArif: 520, Hana: 800, Reza: 1010, Udil: 1075 }; // Udil muncul di belakang Reza

const Scene11: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L11, I11, 'tight');
  const stopK = T11[7]; // Ka Arif berhenti
  const stopO = T11[7] + 30; // tiga lainnya berhenti sedetik kemudian
  const scroll = 3 * Math.min(f, stopK);
  const drift = -3 * Math.max(0, Math.min(f, stopO) - stopK); // yang lain masih melangkah ke kiri
  const wK = f < stopK;
  const wO = f < stopO;
  const udilOn = f >= T11[2];
  const pop = spring({ frame: Math.max(0, f - T11[2]), fps: 30, config: { damping: 9 } });
  const cam = camBlend(
    f,
    [
      { t: 0, fn: () => ({ cx: 900, cy: 370, z: 1.25 }) },
      { t: T11[1], fn: () => ({ cx: 520 + drift, cy: 370, z: 1.3 }), blend: 45 }, // pelan ke Ka Arif
      { t: T11[2], fn: () => ({ cx: 1060, cy: 372, z: 1.4 }), blend: 0 }, // tiba-tiba fokus ke Udil (di belakang Reza)
      { t: T11[3], fn: () => ({ cx: 760, cy: 360, z: 1.0 }), blend: 40 }, // zoom out: berempat terlihat
    ],
    700,
  );
  const pos = (who: Name) => {
    const x = (CV[who as keyof typeof CV] ?? 800) + (who === 'KaArif' ? 0 : drift);
    return { x, y: ht(who, x, GY) };
  };
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <CaveBG scroll={scroll} f={f} />
          <Character name="KaArif" x={CV.KaArif} y={GY} walking={wK} lookDir={-1} expr={ex('KaArif', 'neutral')} speaking={speaker === 'KaArif'} seed={21} />
          <Character name="Hana" x={CV.Hana + drift} y={GY} walking={wO} lookDir={-1} expr={ex('Hana', 'curious')} speaking={speaker === 'Hana'} seed={12} />
          {udilOn && (
            <g transform={`translate(${CV.Udil + drift},${GY - 6}) scale(${pop})`}>
              <Character name="Udil" x={0} y={0} walking={wO} lookDir={-1} expr={ex('Udil', 'happy')} speaking={speaker === 'Udil'} seed={2} />
            </g>
          )}
          <Character name="Reza" x={CV.Reza + drift} y={GY} walking={wO} lookDir={-1} expr={ex('Reza', 'neutral')} speaking={speaker === 'Reza'} seed={15} />
        </CamG>
        <rect width={1280} height={720} fill="#0b1a3d" opacity={0.18} />
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 12 : TELUR BIRU =============================== */
const D12 = sec(5);
const Scene12: React.FC = () => {
  const f = useCurrentFrame();
  const z = lerp(1.0, 1.16, prog(f, 0, D12)); // zoom in pelan banget
  const cam = clampCam({ cx: 640, cy: 400, z }, 0);
  const pulse = 1 + 0.06 * Math.sin(f * 0.09);
  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <defs>
          <linearGradient id="egg6" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bae6fd" />
            <stop offset="0.5" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#1e3a8a" />
          </linearGradient>
          <radialGradient id="eggAura6" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#7dd3fc" stopOpacity={0.75} />
            <stop offset="1" stopColor="#1d4ed8" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="cave12" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#040b1f" />
            <stop offset="1" stopColor="#0f2559" />
          </linearGradient>
        </defs>
        <CamG cam={cam}>
          <rect x={-300} width={1900} height={720} fill="url(#cave12)" />
          {Array.from({ length: 9 }).map((_, i) => (
            <polygon key={i} points={`${i * 170 - 40},0 ${i * 170 + 60},0 ${i * 170 + 10},${90 + ((i * 47) % 80)}`} fill="#0a1f4a" />
          ))}
          <rect x={-300} y={520} width={1900} height={200} fill="#0a1d45" />
          <ellipse cx={640} cy={400} rx={440 * pulse} ry={400 * pulse} fill="url(#eggAura6)" />
          {/* altar batu bercahaya */}
          <ellipse cx={640} cy={585} rx={190} ry={34} fill="#1e3a8a" opacity={0.85} />
          <rect x={470} y={540} width={340} height={46} rx={10} fill="#334155" stroke="#1e293b" strokeWidth={5} />
          <rect x={500} y={578} width={280} height={60} rx={10} fill="#1e293b" stroke="#0f172a" strokeWidth={5} />
          {/* telur besar gradasi biru muda ke tua */}
          <g transform={`translate(640,${380 + Math.sin(f * 0.07) * 6})`}>
            <ellipse cx={0} cy={0} rx={132} ry={176} fill="url(#egg6)" stroke="#bfdbfe" strokeWidth={5} />
            <ellipse cx={-48} cy={-72} rx={26} ry={52} fill="#fff" opacity={0.38} transform="rotate(18 -48 -72)" />
            {[
              [30, -40, 10],
              [-26, 30, 8],
              [52, 60, 11],
              [-60, 82, 7],
              [8, 100, 9],
            ].map(([sx, sy, r], i) => (
              <circle key={i} cx={sx} cy={sy} r={r} fill="#1e40af" opacity={0.35} />
            ))}
          </g>
          {/* partikel cahaya melayang */}
          {Array.from({ length: 14 }).map((_, i) => {
            const t = ((f * 0.8 + i * 23) % 160) / 160;
            return <circle key={i} cx={470 + ((i * 97) % 340) + Math.sin(t * 6 + i) * 14} cy={560 - t * 380} r={3 + (i % 3)} fill="#e0f2fe" opacity={(1 - t) * 0.8} />;
          })}
        </CamG>
      </Stage>
    </Scn>
  );
};

/* =============================== END CARD =============================== */
const EndCard6: React.FC = () => {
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
        <div style={{ marginTop: 16, fontSize: 34, color: '#86efac', fontWeight: 700 }}>Segitiga Misterius • Episode 6</div>
      </AbsoluteFill>
    </Scn>
  );
};


/* =============================== TIMELINE =============================== */
// dark: true = transisi gelap 2 detik (scene sebelumnya memudar ke hitam, lalu hitamnya memudar ke scene berikutnya)
type Segment = { key: string; duration: number; dark?: boolean; component?: React.FC };
const SEGMENTS: Segment[] = [
  { key: 'title', duration: sec(4), component: TitleCard6 },
  { key: 'dark-1', duration: sec(2), dark: true },
  { key: 's1', duration: D1, component: Scene1 },
  { key: 's2', duration: D2, component: Scene2 },
  { key: 's3', duration: D3, component: Scene3 },
  { key: 's4', duration: D4, component: Scene4 },
  { key: 's5', duration: D5, component: Scene5 },
  { key: 's6', duration: D6, component: Scene6 },
  { key: 's7', duration: D7, component: Scene7 },
  { key: 'dark-2', duration: sec(2), dark: true },
  { key: 's8', duration: D8, component: Scene8 },
  { key: 's9', duration: D9, component: Scene9 },
  { key: 's10', duration: D10, component: Scene10 },
  { key: 'dark-3', duration: sec(2), dark: true },
  { key: 's11', duration: D11, component: Scene11 },
  { key: 's12', duration: D12, component: Scene12 },
  { key: 'end', duration: sec(3), component: EndCard6 },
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
export const TOTAL_FRAMES_EP6 = frameCursor;

const FadeWrap: React.FC<{ fin: number; fout: number; children: React.ReactNode }> = ({ fin, fout, children }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const sm = (t: number) => t * t * (3 - 2 * t);
  const a = fin > 0 ? sm(Math.min(1, f / fin)) : 1;
  const b = fout > 0 ? sm(Math.min(1, (durationInFrames - f) / fout)) : 1;
  return <AbsoluteFill style={{ opacity: Math.min(a, b) }}>{children}</AbsoluteFill>;
};

export const Episode6: React.FC = () => (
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
