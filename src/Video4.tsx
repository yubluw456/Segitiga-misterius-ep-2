import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  Bubble,
  CamG,
  Character,
  FONT,
  Lightning,
  Rain,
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
   SEGITIGA MISTERIUS - EPISODE 4 : RAIN FIGHT   (1280x720, 30fps)
   - Bubble tanpa jeda (mode 'tight'), tiap bubble 3 detik
   - Kamera diam, kecuali scene yang memang minta kamera bergerak
   - Jalan santai (tangan bergantian), lari hanya kalau diminta
   - Petir selalu jauh di pinggir layar (tidak menyambar karakter)
   ===================================================================== */

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const prog = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const eio = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const WIDE: Cam = { cx: 640, cy: 360, z: 1 };
const clampCam = (c: Cam, ext = 0): Cam => ({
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
  const b = segs[i].blend ?? 10;
  if (i > 0 && b > 0 && f < segs[i].t + b) {
    const prev = segs[i - 1].fn(f);
    const p = eio((f - segs[i].t) / b);
    return clampCam({ cx: lerp(prev.cx, cur.cx, p), cy: lerp(prev.cy, cur.cy, p), z: lerp(prev.z, cur.z, p) }, ext);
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

const Talk: React.FC<{
  line?: Line;
  within: number;
  cam: Cam;
  pos: (who: Name) => { x: number; y: number };
}> = ({ line, within, cam, pos }) => {
  if (!line) return null;
  const p = pos(line.who);
  return (
    <Bubble
      who={line.who}
      label={line.label}
      text={line.text}
      within={within}
      big={line.big}
      thought={line.thought}
      {...bub(cam, p.x, p.y)}
    />
  );
};

/* =============================== OPENING =============================== */
const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, f - 8), fps, config: { damping: 11 } });
  const pop2 = spring({ frame: Math.max(0, f - 34), fps, config: { damping: 12 } });
  const pop3 = spring({ frame: Math.max(0, f - 56), fps, config: { damping: 12 } });
  return (
    <Scn fin={6} fout={6}>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(135deg,#1a2038,#33305a 55%,#4a3d68)',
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
                stroke="rgba(200,210,235,0.28)"
                strokeWidth={6}
                transform={`rotate(${f * (i % 2 ? -0.7 : 0.7)} ${cx} ${cy})`}
              />
            );
          })}
          <Rain intensity={0.7} />
        </svg>
        <div
          style={{
            transform: `scale(${pop})`,
            fontSize: 104,
            fontWeight: 800,
            color: '#e9e8f5',
            textShadow: '0 6px 0 #14172b, 0 12px 30px rgba(0,0,0,0.5)',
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
            color: '#2b2d52',
            background: '#d9dcf0',
            padding: '4px 40px',
            borderRadius: 40,
          }}
        >
          Episode 4
        </div>
        <div
          style={{
            transform: `scale(${pop3})`,
            marginTop: 16,
            fontSize: 40,
            fontWeight: 800,
            letterSpacing: 6,
            color: '#aeb6e0',
          }}
        >
          RAIN FIGHT
        </div>
      </AbsoluteFill>
    </Scn>
  );
};

/* =============================== LORONG (scene 1) =============================== */
const SILS = [
  { x0: 150, v: 0.9, girl: false, y: 520, s: 0.55, seed: 1 },
  { x0: 700, v: -0.7, girl: true, y: 515, s: 0.5, seed: 2 },
  { x0: 420, v: 0, girl: true, y: 525, s: 0.55, seed: 3 },
  { x0: 1000, v: 0, girl: false, y: 520, s: 0.55, seed: 4 },
  { x0: 1100, v: -0.5, girl: true, y: 512, s: 0.48, seed: 5 },
  { x0: 300, v: 0.6, girl: true, y: 518, s: 0.52, seed: 7 },
  { x0: 880, v: 0, girl: true, y: 510, s: 0.5, seed: 8 },
];

const CorridorWorld: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id="rainSky4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f7a89" />
          <stop offset="1" stopColor="#aab4bf" />
        </linearGradient>
      </defs>
      <rect x={-700} width={2700} height={720} fill="url(#rainSky4)" />
      {[700, 900, 1120, 1250].map((tx) => (
        <g key={tx}>
          <rect x={tx - 10} y={260} width={20} height={210} fill="#4b5563" />
          <circle cx={tx} cy={230} r={90} fill="#64748b" />
        </g>
      ))}
      <Rain x0={540} x1={1280} intensity={0.9} />
      <rect x={-700} y={0} width={1240} height={470} fill="#e8dcc8" />
      <rect x={60} y={120} width={110} height={350} rx={6} fill="#b9835a" stroke="#8b5e3c" strokeWidth={6} />
      <rect x={230} y={150} width={100} height={150} rx={6} fill="#bfe3ff" stroke="#94a3b8" strokeWidth={6} />
      <rect x={380} y={120} width={110} height={350} rx={6} fill="#b9835a" stroke="#8b5e3c" strokeWidth={6} />
      <rect x={-700} y={0} width={2700} height={96} fill="#7c6f64" />
      <rect x={-700} y={90} width={2700} height={10} fill="#5f554c" />
      {[520, 1000].map((px) => (
        <rect key={px} x={px} y={96} width={36} height={374} fill="#cbb9a8" stroke="#a39382" strokeWidth={3} />
      ))}
      <rect x={556} y={420} width={1400} height={10} fill="#8b8f98" />
      {[600, 680, 760, 840, 920, 1060, 1140, 1220].map((px) => (
        <rect key={px} x={px} y={420} width={8} height={50} fill="#8b8f98" />
      ))}
      <rect x={-700} y={470} width={2700} height={250} fill="#d6d0c6" />
      <rect x={-700} y={470} width={2700} height={14} fill="#b9b2a6" />
      {[540, 620, 700].map((yy) => (
        <line key={yy} x1={-700} y1={yy} x2={2000} y2={yy} stroke="#c3bcb0" strokeWidth={3} />
      ))}
      {SILS.map((s, i) => {
        const x = s.v === 0 ? s.x0 : ((((s.x0 + s.v * f) % 1500) + 1500) % 1500) - 110;
        return <Silhouette key={i} x={x} y={s.y} s={s.s} girl={s.girl} walking={s.v !== 0} seed={s.seed} />;
      })}
      {children}
    </g>
  );
};

const GY = 668;
const L1: Line[] = [
  { who: 'Yusuf', text: 'Ara, aku mau beliin kamu matcha ya', e: { Yusuf: 'happy', Ara: 'sad' } },
  { who: 'Ara', text: 'ehhh gausah repot-repot', e: { Ara: 'curious', Yusuf: 'happy' } },
  { who: 'Yusuf', text: 'Ah biarin, tunggu disini aja', e: { Yusuf: 'happy', Ara: 'curious' } },
];
const I1 = 30;
const T1 = lineStarts(L1, I1, 'tight');
const GO1 = T1[2] + 90;
const D1 = GO1 + 250;

const Scene1: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L1, I1, 'tight');
  const leaving = f >= GO1;
  const yx = leaving ? 800 + 2.6 * (f - GO1) : 800;
  const pos = (who: Name) => (who === 'Ara' ? { x: 560, y: ht('Ara', 560, GY) } : { x: yx, y: ht('Yusuf', yx, GY) });
  return (
    <Scn fin={8} fout={6}>
      <Stage>
        <CamG cam={WIDE}>
          <CorridorWorld>
            <Character name="Ara" x={560} y={GY} lookDir={leaving ? 1 : 0.5} expr={leaving ? 'sad' : ex('Ara', 'sad')} speaking={speaker === 'Ara'} seed={1} />
            <Character
              name="Yusuf"
              x={yx}
              y={GY}
              walking={leaving && yx < 1450}
              lookDir={leaving ? 1 : -0.5}
              expr={ex('Yusuf', 'happy')}
              speaking={speaker === 'Yusuf'}
              seed={9}
            />
          </CorridorWorld>
        </CamG>
        <rect width={1280} height={720} fill="#1e293b" opacity={0.12} />
        <Lightning at={[80]} x={150} />
        <Lightning at={[240]} x={1140} />
        <Lightning at={[400]} x={110} />
      </Stage>
      <Talk line={line} within={within} cam={WIDE} pos={pos} />
    </Scn>
  );
};

/* =============================== KOPERASI (scene 2) =============================== */
const Matcha: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-16,-34 L16,-34 L12,30 L-12,30 Z" fill="#eef7e8" stroke="#8bc34a" strokeWidth={2} />
    <path d="M-14,-18 L14,-18 L11,28 L-11,28 Z" fill="#8bc34a" />
    <rect x={-19} y={-42} width={38} height={9} rx={3} fill="#fff" stroke="#cbd5e1" />
    <line x1={4} y1={-42} x2={11} y2={-70} stroke="#ef4444" strokeWidth={4} strokeLinecap="round" />
  </g>
);

const FaceGlow: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => {
  const f = useCurrentFrame();
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      <defs>
        <radialGradient id="pinkG">
          <stop offset="0" stopColor="#ff8fc6" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ff8fc6" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={115 + Math.sin(f * 0.3) * 8} fill="url(#pinkG)" />
      {[0, 1, 2, 3].map((i) => {
        const t = ((f * 1.1 + i * 20) % 80) / 80;
        return (
          <text key={i} x={x - 60 + i * 40} y={y - 40 - t * 70} fontSize={28} textAnchor="middle" opacity={1 - t}>
            💗
          </text>
        );
      })}
    </g>
  );
};

const KopBG: React.FC = () => (
  <g>
    <rect x={-700} width={2700} height={720} fill="#cfd4da" />
    <rect x={-700} y={60} width={2700} height={410} fill="#e6dcc8" />
    <rect x={-700} y={0} width={2700} height={70} fill="#7c6f64" />
    <rect x={960} y={230} width={360} height={230} fill="#f3ead8" stroke="#8b5e3c" strokeWidth={8} />
    {[0, 1].map((r) => (
      <g key={r}>
        <rect x={976} y={300 + r * 70} width={328} height={8} fill="#8b5e3c" />
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={986 + i * 46} y={262 + r * 70} width={30} height={38} rx={3} fill={['#f59e0b', '#ef4444', '#3b82f6', '#22c55e'][(i + r) % 4]} />
        ))}
      </g>
    ))}
    <rect x={940} y={150} width={400} height={56} rx={12} fill="#1d4ed8" stroke="#1e3a8a" strokeWidth={4} />
    <text x={1140} y={190} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fff" fontFamily={FONT}>
      KOPERASI
    </text>
    <rect x={-700} y={470} width={2700} height={250} fill="#d6cdbf" />
    {[540, 620, 700].map((yy) => (
      <line key={yy} x1={-700} y1={yy} x2={2000} y2={yy} stroke="#c3bcb0" strokeWidth={3} />
    ))}
    {/* bangku */}
    <rect x={500} y={560} width={240} height={14} rx={4} fill="#a0643a" stroke="#7a4a27" strokeWidth={3} />
    <rect x={500} y={500} width={240} height={50} rx={6} fill="#b9743f" stroke="#7a4a27" strokeWidth={3} />
    <rect x={516} y={574} width={10} height={70} fill="#6b4226" />
    <rect x={714} y={574} width={10} height={70} fill="#6b4226" />
  </g>
);

const L2: Line[] = [
  /* 0 */ { who: 'Ara', text: 'hmm kok yusuf lama banget', e: { Ara: 'worry' } },
  /* 1 */ { who: 'Ara', text: 'loh syauqi!', e: { Ara: 'happy' } },
  /* 2 */ { who: 'Ara', text: 'kok kamu ada disinii', e: { Ara: 'blush', Syauqi: 'blush' } },
  /* 3 */ { who: 'Syauqi', text: '', dur: 60, e: { Ara: 'blush', Syauqi: 'blush' } },
  /* 4 */ { who: 'Ara', text: 'ehh.. ini buat aku nih?', e: { Ara: 'shock', Syauqi: 'blush' } },
  /* 5 */ { who: 'Syauqi', text: '', dur: 45, e: { Ara: 'curious', Syauqi: 'happy' } },
  /* 6 */ { who: 'Ara', text: 'awww makasii ya syauqiii~', e: { Ara: 'blush', Syauqi: 'happy' } },
  /* 7 */ { who: 'Hirzi', text: '', dur: 200, e: { Ara: 'happy', Syauqi: 'neutral', Hirzi: 'happy' } },
  /* 8 */ { who: 'Hirzi', text: 'Ara, kita disuruh ibu wardah ngurus sampah', e: { Hirzi: 'happy', Ara: 'curious', Syauqi: 'neutral' } },
  /* 9 */ { who: 'Ara', text: 'eh, bukannya semalam udah ya?', e: { Ara: 'curious', Hirzi: 'neutral', Syauqi: 'neutral' } },
  /* 10 */ { who: 'Hirzi', text: 'ya makanya', e: { Hirzi: 'neutral', Ara: 'curious', Syauqi: 'neutral' } },
  /* 11 */ { who: 'Ara', text: 'yaudah deh, syauqi nanti ketemu lagi ya', e: { Ara: 'happy', Hirzi: 'neutral', Syauqi: 'happy' } },
  /* 12 */ { who: 'Hirzi', text: '', dur: 200, e: { Ara: 'happy', Hirzi: 'neutral', Syauqi: 'happy' } },
];
const I2 = 30;
const T2 = lineStarts(L2, I2, 'tight');
const D2 = totalLen(L2, I2, 'tight');
const STAND2 = T2[1] + 30;
const ARR2 = T2[7] + 200;

const syauqiX = (f: number) => Math.max(880, 1500 - 3 * f);
const hirzi2X = (f: number) => {
  if (f < T2[7]) return -400;
  if (f < ARR2) return -150 + 3.1 * (f - T2[7]);
  if (f < T2[12]) return 470;
  return 470 - 2.4 * (f - T2[12]);
};
const ara2X = (f: number) => (f < T2[12] ? 620 : 620 - 2.4 * (f - T2[12]));
// posisi tangan (dunia) untuk lengan kiri dengan sudut tertentu
const handL = (x: number, size: number, a: number) => ({
  x: x + size * (-29 - 84 * Math.sin((a * Math.PI) / 180)),
  y: GY + size * (-192 + 84 * Math.cos((a * Math.PI) / 180)),
});

const Scene2: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L2, I2, 'tight');
  const sx = syauqiX(f);
  const hx = hirzi2X(f);
  const ax = ara2X(f);
  const sitting = f < STAND2;
  const give = prog(f, T2[3], T2[3] + 20);
  const wave = f >= T2[12];
  const syArmL = wave ? 150 + 18 * Math.sin(f * 0.45) : f < T2[5] + 30 ? 5 + 70 * give : lerp(75, 5, prog(f, T2[5] + 30, T2[5] + 45));
  const nod = f >= T2[5] && f < T2[5] + 45 ? 10 * Math.abs(Math.sin((f - T2[5]) * 0.3)) : wave ? 6 * Math.sin(f * 0.25) : 0;
  const cupHand = handL(sx, 1.58, 75);
  const araHand = { x: ax + 1.1 * (29 + 68.8), y: GY + 1.1 * (-192 + 48) };
  const cp = prog(f, T2[5] + 20, T2[5] + 35);
  const cup = { x: lerp(cupHand.x - 6, araHand.x, cp), y: lerp(cupHand.y - 6, araHand.y, cp) };
  const showCup = f >= T2[3] + 10;
  const glow = f >= T2[2] && f < T2[3] ? 1 : f >= T2[6] && f < T2[7] ? 1 : 0;
  const hWalk = f >= T2[7] && f < ARR2;
  const pairWalk = f >= T2[12];
  const aEx = ex('Ara', 'worry');
  const cam = camBlend(f, [
    { t: 0, fn: () => ({ cx: 720, cy: 410, z: 1.2 }) },
    { t: T2[7], fn: (ff) => ({ cx: hirzi2X(ff) + 40, cy: 430, z: 1.5 }) },
    { t: ARR2, fn: () => ({ cx: 680, cy: 420, z: 1.25 }), blend: 18 },
    { t: T2[12], fn: (ff) => ({ cx: (hirzi2X(ff) + ara2X(ff)) / 2, cy: 420, z: 1.4 }), blend: 14 },
  ]);
  const pos = (who: Name) => {
    if (who === 'Ara') return { x: ax, y: ht('Ara', ax, GY, 1, sitting ? 'sit' : 'stand') };
    if (who === 'Syauqi') return { x: sx, y: ht('Syauqi', sx, GY) };
    return { x: hx, y: ht('Hirzi', hx, GY) };
  };
  return (
    <Scn fin={8} fout={6} grade="saturate(0.8)">
      <Stage>
        <CamG cam={cam}>
          <KopBG />
          <FaceGlow x={ax} y={GY - 1.1 * (sitting ? 190 : 245) + 6} a={glow} />
          <Character
            name="Ara"
            x={ax}
            y={GY}
            pose={sitting ? 'sit' : 'stand'}
            walking={pairWalk}
            lookDir={pairWalk ? -1 : f < T2[0] + 60 ? 0 : 1}
            expr={aEx}
            speaking={speaker === 'Ara'}
            armR={f >= T2[4] && !pairWalk ? -55 : undefined}
            seed={1}
          />
          {sx < 1500 && (
            <Character
              name="Syauqi"
              x={sx}
              y={GY}
              walking={sx > 880}
              lookDir={-1}
              expr={ex('Syauqi', 'neutral')}
              armL={sx > 880 ? undefined : syArmL}
              headTilt={nod}
              seed={4}
            />
          )}
          {showCup && <Matcha x={cup.x} y={cup.y} s={1.1} />}
          {hx > -300 && (
            <Character
              name="Hirzi"
              x={hx}
              y={GY}
              walking={hWalk || pairWalk}
              lookDir={pairWalk ? -1 : 1}
              expr={ex('Hirzi', 'happy')}
              speaking={speaker === 'Hirzi'}
              seed={3}
            />
          )}
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== DI BALIK DINDING (scene 3) =============================== */
const L3: Line[] = [
  { who: 'Hessam', text: 'ngapain lu deket2 sama Ara?', e: { Hessam: 'angry', Yusuf: 'neutral' } },
  { who: 'Hessam', text: 'lu suka bilang ke gw', e: { Hessam: 'angry', Yusuf: 'neutral' } },
  { who: 'Yusuf', text: 'enggalah, aku nemenin dia yg lagi sedih karena kamu udah punya', e: { Yusuf: 'worry', Hessam: 'angry' } },
  { who: 'Hessam', text: 'info dari mana kam dapat', e: { Hessam: 'angry', Yusuf: 'neutral' } },
  { who: 'Yusuf', text: 'dari hirzi', e: { Yusuf: 'neutral', Hessam: 'curious' } },
  { who: 'Hessam', text: 'hah masa sih anjir', e: { Hessam: 'shock', Yusuf: 'neutral' } },
  { who: 'Yusuf', text: 'iya beneran, ara sendiri bilang', e: { Yusuf: 'neutral', Hessam: 'shock' } },
  { who: 'Hessam', text: 'Anjirlah, yaudah makasih, jangan deketin ara.', e: { Hessam: 'angry', Yusuf: 'neutral' } },
  { who: 'Yusuf', text: 'sans ae bruh', e: { Yusuf: 'happy', Hessam: 'angry' } },
  { who: 'Hessam', text: '', dur: 230, e: { Hessam: 'angry', Yusuf: 'neutral' } },
];
const I3 = 30;
const T3 = lineStarts(L3, I3, 'tight');
const D3 = totalLen(L3, I3, 'tight');
const CAM3: Cam = { cx: 700, cy: 400, z: 1.2 };

const Scene3: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L3, I3, 'tight');
  const leave = f >= T3[9];
  const hx = leave ? 900 - 3.2 * (f - T3[9]) : 900;
  const pos = (who: Name) => (who === 'Yusuf' ? { x: 520, y: ht('Yusuf', 520, GY) } : { x: hx, y: ht('Hessam', hx, GY) });
  return (
    <Scn fin={8} fout={6} grade="saturate(0.65) brightness(0.9)">
      <Stage>
        <CamG cam={CAM3}>
          <rect x={-700} width={2700} height={720} fill="#2b2f38" />
          <rect x={-700} y={0} width={1100} height={560} fill="#4a4f5a" />
          <rect x={950} y={0} width={1050} height={560} fill="#434853" />
          {Array.from({ length: 6 }).map((_, i) => (
            <g key={i}>
              <rect x={-640 + i * 160} y={90} width={90} height={130} fill="#2f333c" stroke="#262a31" strokeWidth={4} />
              <rect x={1000 + i * 160} y={90} width={90} height={130} fill="#2f333c" stroke="#262a31" strokeWidth={4} />
            </g>
          ))}
          <rect x={400} y={0} width={550} height={560} fill="#2f333c" />
          <rect x={-700} y={560} width={2700} height={160} fill="#3a3e47" />
          <ellipse cx={740} cy={640} rx={220} ry={20} fill="#1e2128" opacity={0.6} />
          <Character name="Yusuf" x={520} y={GY} lookDir={0.7} expr={ex('Yusuf')} speaking={speaker === 'Yusuf'} seed={9} />
          <Character
            name="Hessam"
            x={hx}
            y={leave ? 692 : GY}
            walking={leave}
            lookDir={leave ? -1 : -0.7}
            expr={ex('Hessam', 'angry')}
            speaking={speaker === 'Hessam'}
            seed={5}
          />
        </CamG>
        <rect width={1280} height={720} fill="#000" opacity={0.28} />
        <rect width={1280} height={720} fill="url(#vigC)" />
        <defs>
          <radialGradient id="vigC" cx="50%" cy="50%" r="75%">
            <stop offset="0.4" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.7} />
          </radialGradient>
        </defs>
      </Stage>
      <Talk line={line} within={within} cam={CAM3} pos={pos} />
    </Scn>
  );
};

/* =============================== BELAKANG SEKOLAH + PERKELAHIAN (scene 4) =============================== */
const GY4 = 660;
const L4: Line[] = [
  /* 0 */ { who: 'Ara', text: 'yahh kesini lagi' },
  /* 1 */ { who: 'Hirzi', text: '...' },
  /* 2 */ { who: 'Ara', text: 'kamu kok diem aja dari tadi?' },
  /* 3 */ { who: 'Hirzi', text: 'Ara...' },
  /* 4 */ { who: 'Hirzi', text: '', dur: 90 }, // jeda 3 detik, kamera mendekat
  /* 5 */ { who: 'Hirzi', text: 'sebenarnya aku suka sama kamu' },
  /* 6 */ { who: 'Ara', text: 'hah...' },
  /* 7 */ { who: 'Ara', text: 'HAH???', big: true },
  /* 8 */ { who: 'Hirzi', text: 'maaf yah tiba2 ehehe' },
  /* 9 */ { who: 'Ara', text: 'kamu gajelas ih ngasi tau nya ditemlat ginian' },
  /* 10 */ { who: 'Hessam', text: 'WOII', big: true },
  /* 11 */ { who: 'Hessam', text: 'lu mau ngerebut ara dari aku???' },
  /* 12 */ { who: 'Hirzi', text: 'maksud kam apa sam?!' },
  /* 13 */ { who: 'Hessam', text: 'gajelas lu telolet' },
  /* 14 */ { who: 'Hessam', text: 'bisa2nya lu ambil ara dari aku' },
  /* 15 */ { who: 'Hirzi', text: 'idih dih dih' },
  /* 16 */ { who: 'Hirzi', text: 'elu doang kepedean rajungan' },
  /* 17 */ { who: 'Hessam', text: 'Aku denger sudah cakapan kam sama ara tadi' },
  /* 18 */ { who: 'Hirzi', text: '', dur: 60 }, // Hirzi berlari, mencengkeram kerah, mengangkat Hessam
  /* 19 */ { who: 'Hirzi', text: 'POKOKNYA ARA MILIK AKU!', big: true },
  /* 20 */ { who: 'Hirzi', text: '', dur: 90 }, // menjatuhkan Hessam, jeda 2 detik
  /* 21 */ { who: 'Hessam', text: 'dasar lu ketoprak ijo!' },
  /* 22 */ { who: 'Hirzi', text: '', dur: 90 }, // memukuli selama 3 detik
  /* 23 */ { who: 'Hessam', text: '', dur: 40 }, // Hessam menendang Hirzi
  /* 24 */ { who: 'Hessam', text: '', dur: 70 }, // Hessam berlari ke kursi
  /* 25 */ { who: 'Hessam', text: '', dur: 25 }, // melempar kursi
  /* 26 */ { who: 'Hessam', text: '', dur: 45 }, // kursi melayang
  /* 27 */ { who: 'Hirzi', text: '', dur: 45 }, // kursi hancur
  /* 28 */ { who: 'Hirzi', text: '', dur: 50 }, // Hirzi berlari, melompat, memukul
  /* 29 */ { who: 'Ara', text: 'plis stop...' },
  /* 30 */ { who: 'Hafizh', label: '?', text: 'Ara sini ikut aku' },
  /* 31 */ { who: 'Hafizh', label: '?', text: 'bahaya kalo kena mereka' },
  /* 32 */ { who: 'Rakha', text: 'BERHENTIIIIII', big: true, dur: 60 },
  /* 33 */ { who: 'Hirzi', text: '', dur: 50 }, // pukulan ke wajah, gelap
];
const T4 = lineStarts(L4, 0, 'tight');
const D4 = totalLen(L4, 0, 'tight');
const STOP_H = T4[3] + 15;
const STOP_A = T4[3] + 30;
const HESSAM_X0 = 330;

const hirziX = (f: number) => {
  if (f < STOP_H) return 140 + 1.6 * f;
  const base = 140 + 1.6 * STOP_H;
  if (f < T4[18]) return base;
  if (f < T4[18] + 25) return lerp(base, 480, eio(prog(f, T4[18], T4[18] + 25)));
  if (f < T4[23]) return 480;
  if (f < T4[23] + 20) return lerp(480, 900, eio(prog(f, T4[23], T4[23] + 20)));
  if (f < T4[28]) return 900;
  if (f < T4[28] + 36) return lerp(900, 300, eio(prog(f, T4[28], T4[28] + 36)));
  return 300;
};
const hirziY = (f: number) => {
  const a = T4[28] + 36;
  if (f >= a && f < a + 14) return GY4 - 120 * Math.sin((Math.PI * (f - a)) / 14);
  return GY4;
};
const hessamX = (f: number) => {
  if (f < T4[10] + 30) return lerp(-250, HESSAM_X0, prog(f, T4[10] - 60, T4[10] + 30));
  if (f < T4[24]) return HESSAM_X0;
  if (f < T4[24] + 60) return lerp(HESSAM_X0, 150, prog(f, T4[24], T4[24] + 60));
  if (f < T4[28] + 50) return 150;
  return 110;
};
const chairAt = (f: number) => {
  if (f < T4[24] + 55) return { x: 150, y: GY4, rot: 0, mode: 'pile' as const };
  if (f < T4[26]) return { x: hessamX(f), y: GY4 - 430, rot: 0, mode: 'carry' as const };
  if (f < T4[27]) {
    const p = prog(f, T4[26], T4[27]);
    return { x: lerp(160, 733, p), y: lerp(240, 400, p) - 110 * Math.sin(Math.PI * p), rot: 720 * p, mode: 'fly' as const };
  }
  return { x: 733, y: 400, rot: 0, mode: 'gone' as const };
};
const rakhaX = (f: number) => lerp(1500, 300, prog(f, T4[32], T4[32] + 60));

const shake4 = (f: number) => {
  let a = 0;
  if (f >= T4[10]) a += 5 * Math.exp(-(f - T4[10]) / 10);
  if (f >= T4[19]) a += 7 * Math.exp(-(f - T4[19]) / 12);
  if (f >= T4[22] && f < T4[23]) a += 5;
  if (f >= T4[27]) a += 9 * Math.exp(-(f - T4[27]) / 10);
  if (f >= T4[28] + 50 && f < T4[29]) a += 9 * Math.exp(-(f - T4[28] - 50) / 8);
  if (f >= T4[33]) a += 8;
  return a;
};

const ChairProp: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1.3 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-22} y={-70} width={44} height={8} fill="#a9753f" stroke="#6b4226" strokeWidth={2} />
    <rect x={-22} y={-62} width={44} height={10} fill="#b9854f" stroke="#6b4226" strokeWidth={2} />
    <rect x={-22} y={-130} width={8} height={62} fill="#a9753f" stroke="#6b4226" strokeWidth={2} />
    <rect x={14} y={-130} width={8} height={62} fill="#a9753f" stroke="#6b4226" strokeWidth={2} />
    <rect x={-16} y={-126} width={32} height={10} fill="#b9854f" stroke="#6b4226" strokeWidth={2} />
    <rect x={-20} y={-52} width={7} height={52} fill="#8a5a2b" />
    <rect x={13} y={-52} width={7} height={52} fill="#8a5a2b" />
  </g>
);

const AlleyBG: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5d6370" />
        <stop offset="1" stopColor="#9aa0aa" />
      </linearGradient>
    </defs>
    <rect x={-800} width={2900} height={720} fill="url(#skyA)" />
    <rect x={-800} y={120} width={2900} height={400} fill="#8d939c" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={-700 + i * 220} y={170} width={110} height={120} fill="#6b727c" stroke="#555b64" strokeWidth={4} />
    ))}
    <rect x={-800} y={470} width={2900} height={14} fill="#6e747d" />
    {/* pagar */}
    {Array.from({ length: 40 }).map((_, i) => (
      <rect key={i} x={-800 + i * 70} y={400} width={6} height={80} fill="#5b616a" />
    ))}
    <rect x={-800} y={410} width={2900} height={6} fill="#5b616a" />
    <rect x={-800} y={500} width={2900} height={220} fill="#7a7e86" />
    <ellipse cx={600} cy={640} rx={170} ry={12} fill="#6b7480" opacity={0.7} />
    <ellipse cx={1000} cy={690} rx={140} ry={10} fill="#6b7480" opacity={0.7} />
    {/* rongsokan kiri */}
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(${-60 + i * 62},${GY4 - ((i * 37) % 60)}) rotate(${(i * 31) % 40 - 20})`}>
        <rect x={-24} y={-70} width={48} height={8} fill="#8a5a2b" />
        <rect x={-22} y={-62} width={6} height={60} fill="#6b4226" />
        <rect x={16} y={-62} width={6} height={60} fill="#6b4226" />
      </g>
    ))}
    {/* meja & sampah kanan */}
    <rect x={1010} y={GY4 - 90} width={190} height={14} fill="#8a5a2b" stroke="#5a3a1a" strokeWidth={3} />
    <rect x={1022} y={GY4 - 76} width={12} height={76} fill="#6b4226" />
    <rect x={1176} y={GY4 - 76} width={12} height={76} fill="#6b4226" />
    {[0, 1, 2, 3].map((i) => (
      <ellipse key={i} cx={1080 + i * 44} cy={GY4 - 4 + (i % 2) * 6} rx={34} ry={26} fill={i % 2 ? '#2b2433' : '#3b2f4a'} />
    ))}
  </g>
);

const Pow: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  if (t < 0 || t > 10) return null;
  return (
    <g opacity={1 - t / 10}>
      <text x={x} y={y} fontSize={(60 + t * 8) * s} textAnchor="middle">
        💥
      </text>
    </g>
  );
};

const Scene4: React.FC = () => {
  const { f, within, line, speaker } = useLine(L4, 0, 'tight');
  const hx = hirziX(f);
  const hy = hirziY(f);
  const hex = hessamX(f);
  const arx = 330 + 1.6 * Math.min(f, STOP_A);
  const ch = chairAt(f);
  const rain = prog(f, T4[19], T4[19] + 40);
  const fury = prog(f, T4[19], T4[19] + 60);
  const sh = shake4(f);

  // Hirzi
  const hRun = (f >= T4[18] && f < T4[18] + 25) || (f >= T4[28] && f < T4[28] + 36);
  const hWalk = f < STOP_H;
  const pump = 0.5 + 0.5 * Math.sin(f * 0.52);
  const punching = f >= T4[22] && f < T4[23];
  let hArmL: number | undefined;
  let hArmR: number | undefined;
  if (f >= T4[18] + 15 && f < T4[20] + 8) hArmL = 100;
  if (punching) {
    hArmR = -(20 + 130 * pump);
    hArmL = 20 + 130 * (1 - pump);
  }
  if (f >= T4[23] && f < T4[23] + 20) {
    hArmL = 40;
    hArmR = -40;
  }
  if (f >= T4[23] + 20) hArmL = 100;
  const hExpr = f < T4[3] ? 'neutral' : f < T4[5] ? 'worry' : f < T4[10] ? 'blush' : 'angry';
  const hLook = f < T4[10] ? 0.8 : -0.8;

  // Ara
  const aExpr =
    f < T4[3] ? 'neutral' : f < T4[6] ? 'curious' : f < T4[7] ? 'blush' : f < T4[8] ? 'shock' : f < T4[9] ? 'worry' : f < T4[29] ? 'shock' : 'cry';

  // Hessam
  const lifted = f >= T4[18] + 25 && f < T4[20] + 8;
  const lyingT = prog(f, T4[20] + 8, T4[20] + 20);
  const getUp = prog(f, T4[24], T4[24] + 10);
  const hitT = prog(f, T4[28] + 50, T4[28] + 62);
  const hLean = f < T4[20] + 8 ? 0 : f < T4[24] ? 90 * eio(lyingT) : f < T4[28] + 50 ? 90 * (1 - eio(getUp)) : -35 * eio(hitT);
  const lying = f >= T4[20] + 12 && f < T4[24] + 4;
  const hessamY = lifted ? GY4 - 55 : lying ? GY4 - 36 : GY4;
  const hessamRun = (f >= T4[10] - 60 && f < T4[10] + 30) || (f >= T4[24] + 8 && f < T4[24] + 60);
  const holdChair = f >= T4[24] + 55 && f < T4[26];
  let hsArmL: number | undefined;
  let hsArmR: number | undefined;
  if (holdChair) {
    hsArmL = 165;
    hsArmR = -165;
  }
  if (f >= T4[25] + 15 && f < T4[26] + 8) {
    hsArmL = 100;
    hsArmR = -100;
  }
  const hessamHead = lying
    ? { x: hex + 1.3 * 245, y: GY4 - 110 }
    : { x: hex, y: ht('Hessam', hex, hessamY) };

  // kamera
  const cam = camBlend(f, [
    { t: 0, fn: () => WIDE },
    { t: T4[3] + 30, fn: () => ({ cx: 703, cy: 420, z: 1.7 }), blend: 40 },
    { t: T4[10], fn: () => ({ cx: 460, cy: 400, z: 1.2 }), blend: 6 },
    { t: T4[11], fn: () => ({ cx: 560, cy: 400, z: 1.15 }) },
    { t: T4[18], fn: () => ({ cx: 470, cy: 430, z: 1.45 }) },
    { t: T4[21], fn: () => ({ cx: 560, cy: 520, z: 1.7 }) },
    { t: T4[22], fn: () => ({ cx: 520, cy: 530, z: 1.8 }) },
    { t: T4[23], fn: () => ({ cx: 620, cy: 500, z: 1.4 }) },
    { t: T4[24], fn: (ff) => ({ cx: hessamX(ff) + 60, cy: 470, z: 1.7 }) },
    { t: T4[25], fn: () => ({ cx: 220, cy: 430, z: 1.8 }) },
    { t: T4[26], fn: (ff) => { const c = chairAt(ff); return { cx: c.x, cy: c.y + 60, z: 1.5 }; } },
    { t: T4[27], fn: () => ({ cx: 760, cy: 430, z: 1.9 }) },
    { t: T4[28], fn: (ff) => ({ cx: hirziX(ff) - 40, cy: 470, z: 1.5 }) },
    { t: T4[29], fn: () => ({ cx: 810, cy: 430, z: 2.2 }), blend: 0 },
    { t: T4[32], fn: (ff) => ({ cx: rakhaX(ff), cy: 470, z: 1.5 }), blend: 0 },
    { t: T4[33], fn: () => ({ cx: 250, cy: 520, z: 2.2 }), blend: 0 },
  ]);
  const camS: Cam = { ...cam };
  const shx = Math.sin(f * 2.9) * sh;
  const shy = Math.cos(f * 3.7) * sh * 0.7;

  const pos = (who: Name) => {
    if (who === 'Ara') return { x: arx, y: ht('Ara', arx, GY4) };
    if (who === 'Hirzi') return { x: hx, y: ht('Hirzi', hx, hy) };
    if (who === 'Hessam') return hessamHead;
    if (who === 'Hafizh') return { x: 940, y: ht('Hafizh', 940, GY4) };
    return { x: rakhaX(f), y: ht('Rakha', rakhaX(f), GY4) };
  };

  const tShatter = f - T4[27];
  const blackout = f >= T4[33] + 38 ? prog(f, T4[33] + 38, T4[33] + 50) : 0;
  const bluish = rain * 0.22;

  return (
    <Scn fin={8} grade={`saturate(${lerp(0.62, 0.52, rain)}) brightness(${lerp(0.96, 0.88, rain)})`}>
      <Stage>
        <CamG cam={camS} sx={shx} sy={shy}>
          <AlleyBG />
          {/* kursi di tumpukan */}
          {ch.mode === 'pile' && <ChairProp x={ch.x} y={ch.y} />}
          {ch.mode === 'carry' && <ChairProp x={ch.x} y={ch.y} s={1.1} />}
          {ch.mode === 'fly' && <ChairProp x={ch.x} y={ch.y} rot={ch.rot} s={1.1} />}
          {/* pecahan kursi */}
          {tShatter >= 0 && tShatter < 45 &&
            Array.from({ length: 10 }).map((_, i) => {
              const vx = ((i % 5) - 2) * 5 + 3;
              const vy = -7 - (i % 3) * 2;
              const px = 733 + vx * tShatter;
              const py = 400 + vy * tShatter + 0.5 * tShatter * tShatter;
              return (
                <rect
                  key={i}
                  x={px}
                  y={py}
                  width={i % 2 ? 12 : 56}
                  height={i % 2 ? 56 : 12}
                  fill="#a9753f"
                  stroke="#6b4226"
                  strokeWidth={2}
                  opacity={1 - tShatter / 45}
                  transform={`rotate(${tShatter * (12 + i * 3) * (i % 2 ? 1 : -1)} ${px} ${py})`}
                />
              );
            })}
          {/* Ara */}
          <Character name="Ara" x={arx} y={GY4} walking={f < STOP_A} lookDir={f < STOP_A ? 0.8 : -0.5} expr={aExpr} speaking={speaker === 'Ara'} seed={1} />
          {/* Hafizh (siluet) */}
          {f >= T4[30] && f < T4[33] && (
            <g style={{ filter: 'brightness(0) opacity(0.65)' }}>
              <Character name="Hafizh" x={940} y={GY4} lookDir={-1} seed={6} />
            </g>
          )}
          {/* Hessam */}
          {f >= T4[10] - 60 && (
            <Character
              name="Hessam"
              x={hex}
              y={hessamY}
              lean={hLean}
              walking={lifted}
              running={hessamRun}
              lookDir={0.8}
              expr="angry"
              speaking={speaker === 'Hessam'}
              armL={hsArmL}
              armR={hsArmR}
              bruise={f >= T4[28] + 50}
              seed={5}
            />
          )}
          {/* Hirzi */}
          <Character
            name="Hirzi"
            x={hx}
            y={hy}
            walking={hWalk}
            running={hRun}
            lean={hRun ? 8 : 0}
            lookDir={hLook}
            expr={hExpr}
            speaking={speaker === 'Hirzi'}
            armL={hArmL}
            armR={hArmR}
            fury={fury}
            holdBag={f < T4[18]}
            seed={3}
          />
          {/* Rakha */}
          {f >= T4[32] && f < T4[33] && (
            <Character name="Rakha" x={rakhaX(f)} y={GY4} running lookDir={-1} expr="angry" speaking seed={7} />
          )}
          {/* efek pukulan */}
          {punching && <Pow x={f % 24 < 12 ? 525 : 690} y={GY4 - 70} t={(f - T4[22]) % 12} />}
          <Pow x={500} y={GY4 - 140} t={f - T4[23]} s={1.3} />
          <Pow x={733} y={400} t={f - T4[27]} s={1.4} />
          <Pow x={210} y={450} t={f - (T4[28] + 50)} s={1.4} />
          <Pow x={190} y={440} t={f - (T4[33] + 14)} s={1.6} />
          <Pow x={1.0 * 190} y={440} t={f - (T4[33] + 30)} s={1.6} />
        </CamG>
        <rect width={1280} height={720} fill="#20356a" opacity={bluish} />
        <rect width={1280} height={720} fill="#1b1f2b" opacity={f < T4[19] ? 0.1 : 0.14} />
        {rain > 0 && <Rain intensity={rain} />}
        <Lightning at={[T4[19] + 2, T4[19] + 40]} x={1160} />
        <Lightning at={[T4[21] + 30]} x={120} />
        <Lightning at={[T4[27] - 12]} x={1150} />
        <Lightning at={[T4[29] + 20]} x={140} />
        <rect width={1280} height={720} fill="#000" opacity={blackout} />
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

const BlackScene: React.FC = () => <AbsoluteFill style={{ backgroundColor: '#000' }} />;

/* =============================== UKS (scene 5) =============================== */
const L5: Line[] = [
  { who: 'Hessam', text: 'sakit banget...' },
  { who: 'Syiefa', label: '?', text: 'ini diminum teh nya' },
  { who: 'Hessam', text: 'S...' },
  { who: 'Hessam', text: 'Syi....' },
  { who: 'Syiefa', label: '?', text: 'udah istirahat aja dulu' },
];
const I5 = 30;
const D5 = totalLen(L5, I5, 'tight') + 60;
const CAM5: Cam = { cx: 700, cy: 400, z: 1.15 };

const Scene5: React.FC = () => {
  const { f, within, line, speaker } = useLine(L5, I5, 'tight');
  const HX = 520;
  const HY = 560 + 55 * 1.3;
  const pos = (who: Name) => (who === 'Hessam' ? { x: HX, y: ht('Hessam', HX, HY, 1, 'sit') } : { x: 900, y: ht('Syiefa', 900, GY) });
  return (
    <Scn fin={10} fout={6} grade="saturate(0.6) brightness(0.95)">
      <Stage>
        <CamG cam={CAM5}>
          <rect x={-300} width={1900} height={720} fill="#cfd8d3" />
          <rect x={-300} y={470} width={1900} height={250} fill="#b9c2bd" />
          {[540, 620, 700].map((yy) => (
            <line key={yy} x1={-300} y1={yy} x2={1600} y2={yy} stroke="#a8b2ac" strokeWidth={3} />
          ))}
          {/* jendela + tirai */}
          <rect x={90} y={100} width={230} height={210} rx={8} fill="#cfe6f5" stroke="#8b9a94" strokeWidth={8} />
          <rect x={90} y={100} width={70} height={210} fill="#e9efe9" opacity={0.9} />
          <rect x={250} y={100} width={70} height={210} fill="#e9efe9" opacity={0.9} />
          {/* lemari obat + palang */}
          <rect x={1010} y={150} width={170} height={300} rx={6} fill="#e8eeeb" stroke="#8b9a94" strokeWidth={5} />
          <rect x={1080} y={180} width={30} height={90} fill="#dc2626" />
          <rect x={1050} y={210} width={90} height={30} fill="#dc2626" />
          <line x1={1095} y1={290} x2={1095} y2={440} stroke="#8b9a94" strokeWidth={3} />
          {/* kasur hijau */}
          <rect x={300} y={600} width={440} height={30} rx={8} fill="#7a5a3a" />
          <rect x={310} y={556} width={420} height={50} rx={14} fill="#6fae85" stroke="#4e8a64" strokeWidth={4} />
          <rect x={300} y={470} width={20} height={160} fill="#7a5a3a" />
          <rect x={430} y={500} width={150} height={44} rx={16} fill="#f3f4f6" stroke="#cbd5e1" strokeWidth={3} />
          <Character name="Hessam" x={HX} y={HY} pose="sit" lookDir={0} bruise expr={f < I5 + 100 ? 'sad' : 'worry'} speaking={speaker === 'Hessam'} headTilt={4} seed={5} />
          {/* selimut biru */}
          <path d="M330,552 Q520,526 720,552 L730,610 L320,610 Z" fill="#6c8fd1" stroke="#4a6bb0" strokeWidth={3} />
          <path d="M380,560 Q400,590 380,610 M470,556 Q490,590 470,610 M580,556 Q600,590 580,610" stroke="#4a6bb0" strokeWidth={3} fill="none" opacity={0.6} />
          {/* Syiefa (siluet) + teh */}
          <g style={{ filter: 'brightness(0) opacity(0.65)' }}>
            <Character name="Syiefa" x={900} y={GY} lookDir={-1} armL={70} seed={8} />
          </g>
          <g transform="translate(838,520)">
            <path d="M-14,-18 L14,-18 L11,14 L-11,14 Z" fill="#e8d5b0" stroke="#8b6b3a" strokeWidth={2} />
            <path d="M-4,-24 Q0,-34 4,-24" stroke="#fff" strokeWidth={3} fill="none" opacity={0.8} />
          </g>
        </CamG>
        <rect width={1280} height={720} fill="url(#vigU)" />
        <defs>
          <radialGradient id="vigU" cx="50%" cy="50%" r="75%">
            <stop offset="0.5" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </radialGradient>
        </defs>
      </Stage>
      <Talk line={line} within={within} cam={CAM5} pos={pos} />
    </Scn>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, f - 6), fps, config: { damping: 10 } });
  return (
    <Scn fin={6}>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(135deg,#171c33,#2f2d57 70%,#463a64)',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
        }}
      >
        <div style={{ transform: `scale(${pop})`, fontSize: 120, fontWeight: 800, color: '#e9e8f5', textShadow: '0 6px 0 #14172b' }}>
          BERSAMBUNG
        </div>
        <div style={{ marginTop: 16, fontSize: 34, color: '#aeb6e0', fontWeight: 700 }}>Segitiga Misterius • Episode 4</div>
      </AbsoluteFill>
    </Scn>
  );
};

/* =============================== TIMELINE =============================== */
type K = 'title' | 's1' | 's2' | 's3' | 's4' | 'black' | 's5' | 'end';
const order: K[] = ['title', 's1', 's2', 's3', 's4', 'black', 's5', 'end'];
const D: Record<K, number> = {
  title: sec(4),
  s1: D1,
  s2: D2,
  s3: D3,
  s4: D4,
  black: sec(2),
  s5: D5,
  end: sec(3),
};
const START = {} as Record<K, number>;
let acc = 0;
for (const k of order) {
  START[k] = acc;
  acc += D[k];
}
export const TOTAL_FRAMES_EP4 = acc;

export const Episode4: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: FONT }}>
    <Sequence from={START.title} durationInFrames={D.title}>
      <TitleCard />
    </Sequence>
    <Sequence from={START.s1} durationInFrames={D.s1}>
      <Scene1 />
    </Sequence>
    <Sequence from={START.s2} durationInFrames={D.s2}>
      <Scene2 />
    </Sequence>
    <Sequence from={START.s3} durationInFrames={D.s3}>
      <Scene3 />
    </Sequence>
    <Sequence from={START.s4} durationInFrames={D.s4}>
      <Scene4 />
    </Sequence>
    <Sequence from={START.black} durationInFrames={D.black}>
      <BlackScene />
    </Sequence>
    <Sequence from={START.s5} durationInFrames={D.s5}>
      <Scene5 />
    </Sequence>
    <Sequence from={START.end} durationInFrames={D.end}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
