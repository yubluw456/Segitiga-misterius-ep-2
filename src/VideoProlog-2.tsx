import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  Bubble,
  CamG,
  CHARS,
  Character,
  FONT,
  Narration,
  Stage,
  autoKeys,
  bubbleAt,
  camAt,
  lineStarts,
  sec,
  totalLen,
  useLine,
  SHOW,
} from './Characters';
import type { Cam, CamKey, Line, Name, Place } from './Characters';

/* =====================================================================
   SEGITIGA MISTERIUS - EPISODE 1 + EPISODE 2  (1280x720, 30fps)
   Jeda bubble: TANPA jeda (mode tight, tiap bubble 3 detik).
   Transisi gelap: memudar ke hitam lalu hitamnya memudar ke scene berikutnya.
   Scene tanpa transisi = langsung potong.
   ===================================================================== */

type Pl = Partial<Record<Name, Place>>;

const Scn: React.FC<{ fin?: number; fout?: number; children: React.ReactNode }> = ({
  fin = 0,
  fout = 0,
  children,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = fin > 0 ? Math.min(1, f / fin) : 1;
  const b = fout > 0 ? Math.min(1, (durationInFrames - f) / fout) : 1;
  return <AbsoluteFill style={{ opacity: Math.max(0, Math.min(a, b)) }}>{children}</AbsoluteFill>;
};

const Say: React.FC<{ line?: Line; within: number; cam: Cam; places: Pl }> = ({ line, within, cam, places }) => {
  if (!line) return null;
  const p = places[line.who];
  if (!p) return null;
  return (
    <Bubble
      who={line.who}
      text={line.text}
      within={within}
      big={line.big}
      thought={line.thought}
      {...bubbleAt(cam, line.who, p)}
    />
  );
};


// ---- bantuan umum: mode tanpa jeda + kamera halus ----
const sm = (t: number) => t * t * (3 - 2 * t);
const seg = (f: number, a: number, b: number) => sm(Math.max(0, Math.min(1, (f - a) / (b - a))));

// pada mode tanpa jeda, kunci kamera akhir bubble digeser sedikit lebih awal
// supaya kamera meluncur ke pembicara berikutnya (bukan loncat).
const smoothKeys = (keys: CamKey[]): CamKey[] => {
  const out = keys.map((k) => ({ ...k }));
  for (let i = 0; i < out.length - 1; i++) {
    const same = out[i].t === out[i + 1].t && (out[i].cx !== out[i + 1].cx || out[i].cy !== out[i + 1].cy);
    if (same && (i === 0 || out[i - 1].t < out[i].t - 14)) out[i].t -= 14;
  }
  return out;
};
const ak = (lines: Line[], intro: number, places: Pl, first: CamKey, zA?: number, zB?: number) =>
  smoothKeys(autoKeys(lines, intro, places, first, zA, zB, 'tight'));

// siluet karakter abu-abu kehitaman (bentuk asli karakter, tanpa wajah)
const SilDefs: React.FC = () => (
  <defs>
    <filter id="silGray" x="-25%" y="-15%" width="150%" height="130%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 0.2 0 0 0 0 0.22 0 0 0 0 0.26 0 0 0 1 0" />
      <feGaussianBlur stdDeviation="1.4" />
    </filter>
  </defs>
);
const SilChar: React.FC<{ name: Name; x: number; y: number; mul?: number; seed?: number }> = ({
  name,
  x,
  y,
  mul = 0.82,
  seed = 0,
}) => (
  <g filter="url(#silGray)" opacity={0.72}>
    <Character name={name} x={x} y={y} mul={mul} seed={seed} />
  </g>
);
const ClassSilhouettes: React.FC = () => (
  <g>
    <SilChar name="Nayla" x={120} y={610} seed={2} />
    <SilChar name="Raihan" x={255} y={600} seed={5} />
    <SilChar name="Hana" x={1040} y={605} seed={7} />
    <SilChar name="Syauqi" x={1170} y={598} seed={9} />
  </g>
);

// kantong plastik ungu berisi botol (bentuk sama dengan holdBag milik Character)
const PBag: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <path d="M-8,0 Q0,-8 8,0" stroke="#7e22ce" strokeWidth={3} fill="none" />
    <rect x={-9} y={22} width={8} height={22} rx={3} fill="#bae6fd" opacity={0.85} />
    <rect x={3} y={26} width={8} height={20} rx={3} fill="#bbf7d0" opacity={0.85} />
    <path d="M-6,2 L6,2 L22,18 Q28,52 16,70 L-16,70 Q-28,52 -22,18 Z" fill="#a855f7" stroke="#7e22ce" strokeWidth={2} opacity={0.92} />
  </g>
);

// posisi telapak tangan karakter berdiri (s=-1 tangan kiri layar, s=1 tangan kanan layar)
const handPos = (name: Name, x: number, y: number, s: 1 | -1, ang: number) => {
  const c = CHARS[name];
  const r = (ang * Math.PI) / 180;
  return {
    x: x + c.size * (s * 29 * (c.sw ?? 1) - 78 * Math.sin(r)),
    y: y + c.size * (-192 + 78 * Math.cos(r)),
  };
};

/* =============================== DIALOG =============================== */
const L3: Line[] = [
  { who: 'Hafizh', text: 'ih hessam lah', e: { Hafizh: 'curious', Hessam: 'neutral', Hirzi: 'neutral' } },
  { who: 'Hafizh', text: 'kenapa tu di tiktoknya ada api2 👀', e: { Hafizh: 'curious', Hessam: 'worry' } },
  { who: 'Hirzi', text: 'Waduh duh duh yahaha', e: { Hirzi: 'happy', Hafizh: 'happy', Hessam: 'worry' } },
  { who: 'Hessam', text: 'Mauk nah', e: { Hessam: 'angry', Hirzi: 'happy', Hafizh: 'happy' } },
  { who: 'Hirzi', text: 'ei si pink datang cok', e: { Hirzi: 'curious', Hafizh: 'curious', Hessam: 'neutral' } },
  { who: 'Hafizh', text: 'yah gaseru, ship Arasamsam berakhir', e: { Hafizh: 'sad', Hirzi: 'happy', Hessam: 'neutral' } },
  { who: 'Hessam', text: 'Alhamdulillah', e: { Hessam: 'happy', Hafizh: 'sad', Hirzi: 'happy' } },
];
const L5: Line[] = [
  { who: 'Hessam', text: 'Eh ada notif dari grup MTK TL', e: { Hessam: 'curious', Hirzi: 'neutral', Hafizh: 'neutral' } },
  { who: 'Hirzi', text: 'yahaha sekelompok lagi', e: { Hirzi: 'happy', Hessam: 'neutral', Hafizh: 'neutral' } },
  { who: 'Hirzi', text: 'Sama', e: { Hirzi: 'happy', Hessam: 'neutral' } },
  { who: 'Hirzi', text: 'Ara', e: { Hirzi: 'blush', Hessam: 'worry', Hafizh: 'curious' } },
  { who: 'Hafizh', text: 'Cihuyyy', e: { Hafizh: 'happy', Hirzi: 'blush', Hessam: 'worry' } },
  { who: 'Hessam', text: 'berisik nah', e: { Hessam: 'angry', Hafizh: 'happy', Hirzi: 'happy' } },
];
const L6: Line[] = [
  { who: 'Ara', text: 'sam, kamu sama hirzi udah temenan berapa lama sihhh?', e: { Ara: 'curious', Hessam: 'neutral' } },
  { who: 'Hessam', text: 'semenjak SD si. Emangnya kenapa?', e: { Hessam: 'curious', Ara: 'happy' } },
  { who: 'Ara', text: 'Ada dehh', e: { Ara: 'blush', Hessam: 'curious' } },
  {
    who: 'Hessam',
    text: '(Kok tiba2 aku kyk ada rasa suka ya?)',
    thought: true,
    e: { Hessam: 'blush', Ara: 'blush' },
    zs: [1.7, 2.0],
  },
];
const L7: Line[] = [
  { who: 'Raihan', text: 'Guys', e: { Raihan: 'neutral', Royan: 'neutral', Rasya: 'neutral' } },
  { who: 'Raihan', text: 'Aku kok ngerasa aneh ya', e: { Raihan: 'worry' } },
  { who: 'Royan', text: 'Apa yang aneh', e: { Royan: 'curious', Raihan: 'worry' } },
  { who: 'Raihan', text: 'Pinanya ada yang aku ketujui gitu', e: { Raihan: 'blush', Royan: 'curious' } },
  { who: 'Royan', text: 'Siapa yg kam ketujui?', e: { Royan: 'curious', Raihan: 'blush' } },
  { who: 'Raihan', text: 'Ara', e: { Raihan: 'blush', Royan: 'curious', Rasya: 'neutral' } },
  { who: 'Rasya', text: '', dur: 105, e: { Rasya: 'shock', Royan: 'shock', Raihan: 'worry' } }, // Rasya nyiprat kuah mi
  { who: 'Royan', text: 'HAH BEBUJUR', big: true, e: { Royan: 'shock', Rasya: 'shock', Raihan: 'worry' } },
];
const L8: Line[] = [
  { who: 'Aril', text: 'lek', e: { Aril: 'neutral', Khaliq: 'neutral' } },
  { who: 'Khaliq', text: 'Apa', e: { Khaliq: 'neutral', Aril: 'neutral' } },
  { who: 'Aril', text: 'jangan cepulah', e: { Aril: 'worry', Khaliq: 'curious' } },
  { who: 'Aril', text: 'keknya aku ketuju lwn ara', e: { Aril: 'blush', Khaliq: 'curious' } },
  { who: 'Khaliq', text: 'nyawa temakan buah kecubung kah napa?!', e: { Khaliq: 'shock', Aril: 'blush' } },
];
const L10: Line[] = [
  { who: 'Hirzi', text: 'kok', e: { Hirzi: 'worry' } },
  { who: 'Hirzi', text: 'aku cemburu ya...', e: { Hirzi: 'sad' } },
];

/* =============================== SCENE 1: SEPEDA =============================== */
const BUILD = [
  { x: 0, w: 120, h: 260 },
  { x: 150, w: 90, h: 340 },
  { x: 260, w: 130, h: 210 },
  { x: 420, w: 100, h: 300 },
  { x: 540, w: 140, h: 380 },
  { x: 700, w: 110, h: 240 },
  { x: 840, w: 120, h: 330 },
  { x: 990, w: 90, h: 280 },
  { x: 1100, w: 150, h: 360 },
  { x: 1270, w: 120, h: 220 },
];

const Skyline: React.FC<{ off: number; color: string; base: number; win: string }> = ({ off, color, base, win }) => {
  const o = off % 1400;
  return (
    <g>
      {[0, 1].map((c) => (
        <g key={c} transform={`translate(${c * 1400 - o},0)`}>
          {BUILD.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={base - b.h} width={b.w} height={b.h} fill={color} />
              {Array.from({ length: Math.floor(b.h / 50) }).map((_, r) => (
                <g key={r}>
                  <rect x={b.x + 14} y={base - b.h + 18 + r * 50} width={16} height={22} fill={win} />
                  <rect x={b.x + b.w - 30} y={base - b.h + 18 + r * 50} width={16} height={22} fill={win} />
                </g>
              ))}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
};

const Bike: React.FC<{ x: number; g: number; color: string; deg: number }> = ({ x, g, color, deg }) => (
  <g transform={`translate(${x},${g})`}>
    {[-85, 85].map((wx) => (
      <g key={wx} transform={`translate(${wx},-62) rotate(${deg})`}>
        <circle r={62} fill="none" stroke="#1f2937" strokeWidth={8} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={0} y1={-60} x2={0} y2={60} stroke="#9ca3af" strokeWidth={2} transform={`rotate(${i * 30})`} />
        ))}
        <circle r={6} fill="#374151" />
      </g>
    ))}
    <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      <line x1={-85} y1={-62} x2={0} y2={-55} />
      <line x1={0} y1={-55} x2={-22} y2={-145} />
      <line x1={-85} y1={-62} x2={-22} y2={-145} />
      <line x1={-22} y1={-145} x2={62} y2={-135} />
      <line x1={0} y1={-55} x2={62} y2={-135} />
      <line x1={62} y1={-135} x2={85} y2={-62} />
      <line x1={62} y1={-135} x2={70} y2={-155} />
    </g>
    <line x1={60} y1={-156} x2={90} y2={-150} stroke="#1f2937" strokeWidth={8} strokeLinecap="round" />
    <line x1={-38} y1={-148} x2={-6} y2={-148} stroke="#1f2937" strokeWidth={10} strokeLinecap="round" />
    <g transform={`translate(0,-55) rotate(${deg * 1.5})`}>
      <line x1={-16} y1={0} x2={16} y2={0} stroke="#374151" strokeWidth={5} />
      <rect x={-24} y={-3} width={14} height={6} fill="#111827" />
      <rect x={10} y={-3} width={14} height={6} fill="#111827" />
    </g>
  </g>
);

const scrollAt = (f: number) =>
  f <= 210 ? 6 * f : f <= 225 ? 1260 + 6 * (f - 210) - 0.2 * (f - 210) * (f - 210) : 1305;

const BikeScene: React.FC = () => {
  const f = useCurrentFrame();
  const sc = scrollAt(f);
  const deg = (sc / 62) * 57.3;
  const G = 560;
  const moving = f < 210;
  const mx = interpolate(f, [210, 330], [1080, 560], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const my = interpolate(f, [210, 330], [90, 210], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const meteorOn = f >= 210;
  const rLook = f >= 210;
  const nTurn = f >= 240;
  const nUp = f >= 300;
  const lean = f < 210 ? 5 : interpolate(f, [210, 218, 240], [5, 14, 6], { extrapolateRight: 'clamp' });
  const keys: CamKey[] = [
    { t: 0, cx: 640, cy: 380, z: 1 },
    { t: 210, cx: 640, cy: 380, z: 1 },
    { t: 225, cx: 470, cy: 330, z: 1.55 },
    { t: 270, cx: 850, cy: 350, z: 1.55 },
    { t: 305, cx: 680, cy: 300, z: 1.15 },
  ];
  const cam = camAt(f, keys);
  const titleO = interpolate(f, [0, 10, 65, 85], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const RASYA_Y = 415 + 55 * 1.5;
  const NASITA_Y = 415 + 55 * 1.26;
  return (
    <Scn fin={8}>
      <Stage>
        <defs>
          <linearGradient id="fogSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfd9e2" />
            <stop offset="1" stopColor="#f1f4f7" />
          </linearGradient>
          <linearGradient id="fogV" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0.8} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="fogB">
            <stop offset="0" stopColor="#fff" stopOpacity={0.7} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="tail" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity={0.9} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CamG cam={cam}>
          <rect width={1280} height={720} fill="url(#fogSky)" />
          {meteorOn && (
            <g transform={`translate(${mx},${my})`}>
              <polygon points="0,-2 70,-30 70,-24 0,3" fill="url(#tail)" />
              <circle r={9} fill="#fff" opacity={0.35} />
              <circle r={4} fill="#fff" />
            </g>
          )}
          <Skyline off={sc * 0.12} color="#c3ced9" base={470} win="#d9e2ea" />
          <Skyline off={sc * 0.3} color="#a9b8c6" base={500} win="#c3ced9" />
          {[0, 1, 2, 3].map((i) => {
            const x = ((i * 420 - sc * 0.6) % 1680) - 160;
            return (
              <g key={i}>
                <rect x={x - 10} y={400} width={20} height={150} fill="#8a9a8c" />
                <circle cx={x} cy={380} r={70} fill="#9fb3a2" />
              </g>
            );
          })}
          <rect y={540} width={1280} height={180} fill="#a9bfa4" />
          <rect y={540} width={1280} height={110} fill="#d8d4c8" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={((i * 200 - sc) % 1600) - 100} y={600} width={90} height={8} fill="#f4f1e8" />
          ))}
          {/* sepeda & pengendara */}
          <Bike x={480} g={G} color="#ef4444" deg={deg} />
          <Character
            name="Rasya"
            x={458}
            y={RASYA_Y}
            pose="sit"
            walking={moving}
            lean={lean}
            armR={-55}
            armL={-38}
            lookDir={0.8}
            lookUp={rLook ? 1 : 0}
            headTilt={rLook ? -10 : 0}
            expr={rLook ? 'shock' : 'happy'}
            seed={2}
            outfit={{ top: '#111827', bottom: '#9ca3af', sleeves: 'short' }}
          />
          <Bike x={840} g={G} color="#a855f7" deg={deg} />
          <Character
            name="Nasita"
            x={818}
            y={NASITA_Y}
            pose="sit"
            walking={moving}
            lean={5}
            armR={-55}
            armL={-38}
            lookDir={nTurn && !nUp ? -1 : 0.8}
            lookUp={nUp ? 1 : 0}
            headTilt={nUp ? -10 : 0}
            expr={f >= 330 ? 'shock' : nTurn ? 'curious' : 'happy'}
            seed={5}
            outfit={{ top: '#111827', bottom: '#dc2626', sleeves: 'long', hijab: '#60a5fa' }}
          />
          {/* kabut tebal */}
          <rect y={230} width={1280} height={400} fill="url(#fogV)" />
          {[0, 1, 2, 3].map((i) => {
            const x = ((i * 460 - f * 0.9) % 1840) - 200;
            return <ellipse key={i} cx={x} cy={470 + (i % 2) * 40} rx={330} ry={90} fill="url(#fogB)" />;
          })}
        </CamG>
        <rect width={1280} height={720} fill="#fff" opacity={0.12} />
      </Stage>
      <div
        style={{
          position: 'absolute',
          left: 40,
          bottom: 36,
          opacity: titleO,
          fontFamily: FONT,
          fontWeight: 800,
          color: '#1f2937',
          textShadow: '0 2px 0 #fff',
        }}
      >
        <div style={{ fontSize: 40, letterSpacing: 2 }}>SEGITIGA MISTERIUS</div>
        <div style={{ fontSize: 30, color: '#be123c' }}>EPISODE 1</div>
      </div>
    </Scn>
  );
};

/* =============================== SCENE 2: METEOR =============================== */
const MeteorScene: React.FC = () => {
  const f = useCurrentFrame();
  const mx = interpolate(f, [0, 150], [900, 680]);
  const my = interpolate(f, [0, 150], [110, 330]);
  const sc = interpolate(f, [0, 150], [0.7, 1.6]);
  const sx = Math.sin(f * 2.3) * 5;
  const sy = Math.cos(f * 3.1) * 4;
  const redO = interpolate(f, [0, 150], [0, 0.35]);
  return (
    <Scn fout={6}>
      <Stage>
        <defs>
          <linearGradient id="space" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#050816" />
            <stop offset="1" stopColor="#1e3a8a" />
          </linearGradient>
          <radialGradient id="earth" cx="50%" cy="30%" r="80%">
            <stop offset="0" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#1d4ed8" />
          </radialGradient>
          <linearGradient id="flame" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#fde047" />
            <stop offset="0.5" stopColor="#f97316" />
            <stop offset="1" stopColor="#dc2626" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="redV" cx="50%" cy="50%" r="75%">
            <stop offset="0.4" stopColor="#ef4444" stopOpacity={0} />
            <stop offset="1" stopColor="#991b1b" stopOpacity={0.9} />
          </radialGradient>
        </defs>
        <g transform={`translate(${sx},${sy})`}>
          <rect x={-20} y={-20} width={1320} height={760} fill="url(#space)" />
          {Array.from({ length: 40 }).map((_, i) => (
            <circle key={i} cx={(i * 197) % 1280} cy={(i * 89) % 420} r={1 + (i % 3)} fill="#fff" opacity={0.5 + (i % 4) * 0.12} />
          ))}
          <circle cx={640} cy={1120} r={640} fill="none" stroke="#7dd3fc" strokeWidth={14} opacity={0.5} />
          <circle cx={640} cy={1120} r={620} fill="url(#earth)" />
          {[
            [420, 560, 120, 40],
            [820, 600, 150, 36],
            [640, 680, 110, 30],
          ].map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity={0.6} />
          ))}
          {[
            [520, 640, 90, 28],
            [760, 560, 70, 22],
          ].map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="#4ade80" opacity={0.85} />
          ))}
          {Array.from({ length: 16 }).map((_, i) => (
            <circle key={i} cx={430 + ((i * 53) % 420)} cy={600 + ((i * 37) % 90)} r={2.5} fill="#fde68a" />
          ))}
          <g transform={`translate(${mx},${my}) scale(${sc})`}>
            <polygon points="-20,-30 230,-190 200,-110 260,-120 120,-30 60,20" fill="url(#flame)" opacity={0.95} />
            {Array.from({ length: 8 }).map((_, i) => {
              const t = ((f * 3 + i * 17) % 60) / 60;
              return (
                <circle key={i} cx={40 + t * 170 + (i % 3) * 8} cy={-30 - t * 110 + (i % 2) * 14} r={4 + (i % 3) * 2} fill="#fde047" opacity={1 - t} />
              );
            })}
            <circle r={68} fill="none" stroke="#fb923c" strokeWidth={9} opacity={0.7} />
            <circle r={60} fill="#57534e" stroke="#292524" strokeWidth={4} />
            <circle cx={-18} cy={-14} r={12} fill="#44403c" />
            <circle cx={20} cy={16} r={16} fill="#44403c" />
            <circle cx={-6} cy={30} r={8} fill="#44403c" />
          </g>
        </g>
        <rect width={1280} height={720} fill="url(#redV)" opacity={redO + 0.2} />
      </Stage>
    </Scn>
  );
};

/* =============================== KELAS =============================== */
const WallClock: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g transform="translate(962,152)">
      <circle r={46} fill="#fff" stroke="#8b5e3c" strokeWidth={7} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-37} x2={0} y2={i % 3 === 0 ? -30 : -33} stroke="#475569" strokeWidth={i % 3 === 0 ? 3 : 2} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-21} stroke="#1f2937" strokeWidth={5} strokeLinecap="round" transform="rotate(275)" />
      <line x1={0} y1={0} x2={0} y2={-32} stroke="#1f2937" strokeWidth={3.5} strokeLinecap="round" transform="rotate(60)" />
      <line x1={0} y1={6} x2={0} y2={-34} stroke="#ef4444" strokeWidth={1.8} strokeLinecap="round" transform={`rotate(${(f * 0.2) % 360})`} />
      <circle r={4} fill="#1f2937" />
    </g>
  );
};

const WallCalendar: React.FC = () => (
  <g transform="translate(358,98)">
    <rect x={-42} y={0} width={84} height={116} rx={5} fill="#fff" stroke="#94a3b8" strokeWidth={3} />
    <rect x={-42} y={0} width={84} height={28} rx={5} fill="#ef4444" />
    <circle cx={-22} cy={2} r={4} fill="#475569" />
    <circle cx={22} cy={2} r={4} fill="#475569" />
    <text x={0} y={21} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff" fontFamily={FONT}>
      DES
    </text>
    {Array.from({ length: 20 }).map((_, i) => {
      const cx = -30 + (i % 5) * 15;
      const cy = 42 + Math.floor(i / 5) * 17;
      return <rect key={i} x={cx - 5} y={cy - 5} width={10} height={10} rx={2} fill={i === 12 ? '#ef4444' : '#cbd5e1'} />;
    })}
  </g>
);

const ClassBG: React.FC<{ board?: string[]; noBoard?: boolean }> = ({ board = ['Matematika Lanjut'], noBoard = false }) => (
  <g>
    <rect width={1280} height={720} fill="#fdf2dc" />
    <rect y={470} width={1280} height={250} fill="#d9b48a" />
    {Array.from({ length: 9 }).map((_, i) => (
      <line key={i} x1={0} x2={1280} y1={500 + i * 28} y2={500 + i * 28} stroke="#c49a6c" strokeWidth={2} />
    ))}
    <rect y={462} width={1280} height={10} fill="#b98a5b" />
    <rect x={70} y={90} width={230} height={200} rx={8} fill="#bfe3ff" stroke="#8b6b4a" strokeWidth={8} />
    <line x1={185} y1={90} x2={185} y2={290} stroke="#8b6b4a" strokeWidth={6} />
    <line x1={70} y1={190} x2={300} y2={190} stroke="#8b6b4a" strokeWidth={6} />
    {!noBoard && (
      <>
    <rect x={420} y={70} width={470} height={230} fill="#fff" stroke="#94a3b8" strokeWidth={10} />
    {board.map((t, i) => (
      <text key={i} x={655} y={125 + i * 55} textAnchor="middle" fontSize={i === 0 ? 34 : 28} fontWeight={i === 0 ? 800 : 400} fill={i === 0 ? '#1d4ed8' : '#334155'} fontFamily={FONT}>
        {t}
      </text>
    ))}
      </>
    )}
    <WallCalendar />
    <WallClock />
    {/* pintu + papan nama kelas */}
    <rect x={1040} y={130} width={140} height={340} rx={6} fill="#b9835a" stroke="#8b5e3c" strokeWidth={6} />
    <circle cx={1160} cy={310} r={7} fill="#fde68a" />
    <rect x={1030} y={64} width={160} height={46} rx={8} fill="#8b5e3c" stroke="#5a3520" strokeWidth={3} />
    <text x={1110} y={98} textAnchor="middle" fontSize={32} fontWeight={800} fill="#fff" fontFamily={FONT}>
      XI.2
    </text>
  </g>
);

const Table: React.FC<{ x0: number; x1: number; top: number }> = ({ x0, x1, top }) => (
  <g>
    <rect x={x0} y={top} width={x1 - x0} height={24} rx={6} fill="#c08a52" stroke="#8a5a2b" strokeWidth={4} />
    <rect x={x0 + 24} y={top + 24} width={x1 - x0 - 48} height={40} fill="#a8733f" />
    <rect x={x0 + 36} y={top + 64} width={22} height={72} fill="#8a5a2b" />
    <rect x={x1 - 58} y={top + 64} width={22} height={72} fill="#8a5a2b" />
  </g>
);

const TRIO: Pl = {
  Hafizh: { x: 330, y: 585 + 55 * 1.45, pose: 'sit' },
  Hessam: { x: 640, y: 585 + 55 * 1.3, pose: 'sit' },
  Hirzi: { x: 950, y: 585 + 55 * 1.3, pose: 'sit' },
};

const WaBanner: React.FC<{ f: number }> = ({ f }) => {
  const y = interpolate(f, [0, 10, 110, 125], [-130, 40, 40, -130], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        right: 40,
        top: y,
        width: 420,
        background: '#fff',
        borderLeft: '10px solid #22c55e',
        borderRadius: 18,
        padding: '14px 20px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
        fontFamily: FONT,
      }}
    >
      <div style={{ fontSize: 20, color: '#16a34a', fontWeight: 800 }}>💬 WhatsApp • sekarang</div>
      <div style={{ fontSize: 32, color: '#111827', fontWeight: 800 }}>Grup MTK TL</div>
    </div>
  );
};

// scene 3 & 5: Hafizh, Hessam, Hirzi duduk bertiga
const TrioScene: React.FC<{
  lines: Line[];
  intro: number;
  araWalk?: boolean;
  banner?: boolean;
  fin?: number;
  fout?: number;
}> = ({ lines, intro, araWalk, banner, fin, fout }) => {
  const { f, within, line, speaker, ex, idx } = useLine(lines, intro, 'tight');
  const starts = lineStarts(lines, intro, 'tight');
  const auto = ak(lines, intro, TRIO, { t: 0, cx: 640, cy: 400, z: 1 }, 1.35, 1.6).filter((k) => k.t > 105);

  // Ara masuk lewat pintu SEBELUM Hirzi bilang "ei si pink datang cok" (baris ke-5),
  // lalu berjalan pelan di belakang mereka bertiga sampai keluar layar kiri.
  const araStart = starts[3] + 15;
  const araEnd = totalLen(lines, intro, 'tight') - 20;
  const ax = interpolate(f, [araStart, araEnd], [1110, -230], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const doorOpen = araWalk
    ? interpolate(f, [araStart - 24, araStart - 4, araStart + 36, araStart + 56], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;

  let keys: CamKey[] = [{ t: 0, cx: 640, cy: 400, z: 1.12 }, { t: 105, cx: 640, cy: 400, z: 1.12 }, ...auto];
  if (araWalk) {
    // saat Ara masuk, kamera melebar supaya pintu & Ara terlihat
    keys = keys.filter((k) => !(k.t >= starts[3] && k.t < starts[4]));
    keys.push({ t: starts[3], cx: 724, cy: 405, z: 1.15 }, { t: starts[4] - 14, cx: 724, cy: 405, z: 1.15 });
    keys.sort((a, b) => a.t - b.t);
  }
  const cam = camAt(f, keys);

  const buzz = banner && f < 120 ? Math.sin(f * 3) * 3 : 0;
  const screen = banner ? '#22c55e' : '#e5e7eb';
  const fire = !banner && idx >= 1 && idx < 3;
  const leaf = 140 * (1 - doorOpen * 0.82);
  return (
    <Scn fin={fin} fout={fout}>
      <Stage>
        <CamG cam={cam}>
          <ClassBG board={['Matematika Lanjut']} />
          {/* pintu terbuka (Ara masuk) */}
          {araWalk && doorOpen > 0.01 && (
            <g>
              <rect x={1040} y={130} width={140} height={340} fill="#9fb6c7" />
              <polygon
                points={`1040,130 ${1040 + leaf},${130 - 14 * doorOpen} ${1040 + leaf},${470 + 14 * doorOpen} 1040,470`}
                fill="#b9835a"
                stroke="#8b5e3c"
                strokeWidth={6}
              />
            </g>
          )}
          {/* Ara digambar PALING BELAKANG (sebelum meja & murid) dan berjalan pelan */}
          {araWalk && f >= araStart - 5 && f < araEnd + 25 && (
            <Character name="Ara" x={ax} y={565} mul={0.78} walking={f < araEnd} lookDir={-1} expr="neutral" seed={1} />
          )}
          <Character name="Hafizh" {...TRIO.Hafizh!} lookDir={0.8} expr={ex('Hafizh')} speaking={speaker === 'Hafizh'} seed={3} />
          <Character name="Hessam" {...TRIO.Hessam!} lookDir={0} headTilt={8} expr={ex('Hessam')} speaking={speaker === 'Hessam' && !line?.thought} seed={5} />
          <Character name="Hirzi" {...TRIO.Hirzi!} lookDir={-0.8} expr={ex('Hirzi')} speaking={speaker === 'Hirzi'} seed={7} />
          {/* meja Hafizh dan Hessam dibuat terpisah tetapi saling berdempetan */}
          <Table x0={330} x1={650} top={585} />
          <Table x0={650} x1={970} top={585} />
          <g transform={`translate(${640 + buzz},583) rotate(-8)`}>
            <rect x={-26} y={-86} width={52} height={86} rx={8} fill="#111827" />
            <rect x={-21} y={-80} width={42} height={74} rx={4} fill={screen} />
            {fire && (
              <text x={0} y={-34} textAnchor="middle" fontSize={36}>
                🔥
              </text>
            )}
            {banner && (
              <text x={0} y={-34} textAnchor="middle" fontSize={32}>
                💬
              </text>
            )}
          </g>
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={TRIO} />
      {banner && <WaBanner f={f} />}
    </Scn>
  );
};

const ClassScene3: React.FC = () => <TrioScene lines={L3} intro={105} araWalk fin={6} />;
const NotifScene: React.FC = () => <TrioScene lines={L5} intro={60} banner fout={6} />;

/* ---- Scene 4: Rakha melihat segitiga di hijab Ara ---- */
const A4: Place = { x: 430, y: 585 + 55 * 1.1, pose: 'sit' };
const R4: Place = { x: 800, y: 585 + 55 * 1.3, pose: 'sit' };

const AraScene: React.FC = () => {
  const f = useCurrentFrame();
  // Rakha dua kali ngomong dalam hati (masing-masing 3 detik, tanpa jeda).
  // Kamera tetap di Rakha sampai ia selesai, BARU geser ke kiri dan zoom ke segitiga di hijab Ara.
  const keys: CamKey[] = [
    { t: 0, cx: 800, cy: 420, z: 1.15 },
    { t: 215, cx: 800, cy: 420, z: 1.15 },
    { t: 275, cx: 455, cy: 412, z: 2.2 },
  ];
  const cam = camAt(f, keys);
  const rExpr = f < 35 ? 'neutral' : f < 125 ? 'curious' : f < 215 ? 'worry' : 'shock';
  const glint = f >= 235 ? 0.7 + 0.3 * Math.sin(f * 0.4) : 0;
  return (
    <Scn>
      <Stage>
        <CamG cam={cam}>
          <ClassBG board={['Matematika Lanjut']} />
          <Character name="Ara" x={A4.x} y={A4.y} pose="sit" lookDir={0} expr="neutral" triangle seed={1} />
          <Character name="Rakha" {...R4} lookDir={f >= 30 ? -1 : 0} expr={rExpr} seed={6} />
          <Table x0={300} x1={560} top={585} />
          <Table x0={670} x1={930} top={585} />
          {glint > 0 && (
            <text x={482} y={392} fontSize={34 * glint} textAnchor="middle">
              ✨
            </text>
          )}
        </CamG>
      </Stage>
      {f >= 35 && f < 125 && <Bubble who="Rakha" text="apa yang di hijab ara tuh?" x={790} bottom={255} within={f - 35} thought />}
      {f >= 125 && f < 215 && <Bubble who="Rakha" text="mau nanya tapi ngga ah" x={790} bottom={255} within={f - 125} thought />}
    </Scn>
  );
};

/* ---- Scene 6: remake kerja kelompok MTK TL ---- */
const P6: Pl = {
  Ara: { x: 500, y: 655, pose: 'sit' },
  Hessam: { x: 735, y: 655, pose: 'sit' },
};

const Heart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={46} fill="#ff3b6b" opacity={0.25} />
    <path d="M0,18 C-42,-10 -30,-46 0,-24 C30,-46 42,-10 0,18 Z" fill="#ff3b6b" stroke="#ffb3c6" strokeWidth={3} />
  </g>
);

const RemakeScene: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L6, 60, 'tight');
  const ts = lineStarts(L6, 60, 'tight')[3];
  const cam = camAt(f, ak(L6, 60, P6, { t: 0, cx: 640, cy: 420, z: 1 }, 1.3, 1.5));
  // selama Hessam ngomong dalam hati: badannya menggelap + hati berdenyut tepat di dadanya
  const amt = interpolate(f, [ts, ts + 10, ts + SHOW - 12, ts + SHOW], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const beat = 1 + 0.14 * Math.sin(f * 0.35);
  const pop = spring({ frame: Math.max(0, f - ts), fps: 30, config: { damping: 9 } });
  const hx = P6.Hessam!.x;
  return (
    <Scn fin={6} fout={6}>
      <Stage>
        <defs>
          <filter id="bodyDark" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="linear" slope={1 - 0.88 * amt} />
              <feFuncG type="linear" slope={1 - 0.88 * amt} />
              <feFuncB type="linear" slope={1 - 0.88 * amt} />
            </feComponentTransfer>
          </filter>
        </defs>
        <CamG cam={cam}>
          <ClassBG board={['Matematika Lanjut']} />
          <rect x={325} y={480} width={110} height={130} rx={10} fill="#8b5e3c" />
          <Character name="Ara" {...P6.Ara!} lookDir={1} expr={ex('Ara')} speaking={speaker === 'Ara'} seed={1} />
          <g filter={amt > 0.001 ? 'url(#bodyDark)' : undefined}>
            <Character name="Hessam" {...P6.Hessam!} lookDir={-1} expr={ex('Hessam')} speaking={speaker === 'Hessam' && !line?.thought} seed={5} />
          </g>
          <Table x0={420} x1={820} top={582} />
          <g transform="translate(640,582)">
            <rect x={-18} y={-78} width={36} height={78} rx={8} fill="#111" />
            <rect x={-20} y={-88} width={40} height={14} rx={5} fill="#2b2b2b" />
            <rect x={-4} y={-96} width={8} height={8} rx={3} fill="#444" />
          </g>
          <rect x={-100} y={-100} width={1480} height={920} fill="#000" opacity={amt * 0.3} />
          {amt > 0 && <Heart x={hx - 8} y={524} s={1.1 * pop * beat} />}
          {amt > 0 &&
            Array.from({ length: 5 }).map((_, i) => {
              const t = ((f * 1.2 + i * 24) % 120) / 120;
              return (
                <text key={i} x={hx - 40 + i * 20 + Math.sin(t * 6 + i) * 10} y={470 - t * 150} fontSize={26} opacity={(1 - t) * amt} textAnchor="middle">
                  💗
                </text>
              );
            })}
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={P6} />
    </Scn>
  );
};

/* ---- Scene 7: depan kelas, bangku ---- */
const P7: Pl = {
  Raihan: { x: 350, y: 585 + 55 * 1.3, pose: 'sit' },
  Royan: { x: 640, y: 585 + 55 * 1.5, pose: 'sit' },
  Rasya: { x: 930, y: 585 + 55 * 1.5, pose: 'sit' },
};

const BenchScene: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L7, 60, 'tight');
  const cam0 = camAt(f, ak(L7, 60, P7, { t: 0, cx: 640, cy: 420, z: 1 }, 1.3, 1.5));
  const s7 = lineStarts(L7, 60, 'tight')[6];
  const t = f - s7;
  const s8 = lineStarts(L7, 60, 'tight')[7];
  const amp = f >= s8 ? 7 * Math.exp(-(f - s8) / 12) : 0;
  const cam = { ...cam0 };
  const shake = { x: Math.sin(f * 2.8) * amp, y: Math.cos(f * 3.3) * amp * 0.7 };
  const bowlShake = t >= 0 && t < 45 ? Math.sin(t * 1.5) * 5 : 0;
  return (
    <Scn fin={6}>
      <Stage>
        <CamG cam={cam} sx={shake.x} sy={shake.y}>
          <rect width={1280} height={720} fill="#f3e8d3" />
          <rect y={470} width={1280} height={250} fill="#cfc7b8" />
          {[540, 620, 700].map((yy) => (
            <line key={yy} x1={0} y1={yy} x2={1280} y2={yy} stroke="#bdb5a6" strokeWidth={3} />
          ))}
          <rect x={560} y={120} width={160} height={350} rx={6} fill="#b9835a" stroke="#8b5e3c" strokeWidth={6} />
          <circle cx={700} cy={300} r={7} fill="#fde68a" />
          <rect x={550} y={54} width={180} height={46} rx={8} fill="#8b5e3c" stroke="#5a3520" strokeWidth={3} />
          <text x={640} y={88} textAnchor="middle" fontSize={32} fontWeight={800} fill="#fff" fontFamily={FONT}>
            XI.2
          </text>
          <rect x={90} y={150} width={200} height={170} rx={8} fill="#bfe3ff" stroke="#94a3b8" strokeWidth={6} />
          <rect x={980} y={150} width={200} height={170} rx={8} fill="#bfe3ff" stroke="#94a3b8" strokeWidth={6} />
          {/* bangku panjang */}
          <rect x={230} y={585} width={820} height={18} rx={5} fill="#a0643a" stroke="#7a4a27" strokeWidth={3} />
          <rect x={260} y={603} width={14} height={60} fill="#6b4226" />
          <rect x={1006} y={603} width={14} height={60} fill="#6b4226" />
          <Character name="Raihan" {...P7.Raihan!} lookDir={0.6} expr={ex('Raihan')} speaking={speaker === 'Raihan'} seed={2} />
          <Character name="Royan" {...P7.Royan!} lookDir={0} expr={ex('Royan')} speaking={speaker === 'Royan'} seed={4} />
          <Character
            name="Rasya"
            {...P7.Rasya!}
            lookDir={-0.5}
            expr={ex('Rasya', 'happy')}
            seed={6}
            outfit={undefined}
          />
          {/* mangkuk mi */}
          <g transform={`translate(930,${566 + bowlShake})`}>
            <path d="M-46,0 L46,0 L36,42 Q0,52 -36,42 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth={3} />
            <ellipse cx={0} cy={0} rx={46} ry={13} fill="#fde68a" stroke="#7f1d1d" strokeWidth={3} />
            <path d="M-30,0 Q-15,-8 0,0 Q15,8 30,0" fill="none" stroke="#f59e0b" strokeWidth={3} />
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M${-18 + i * 18},-14 q8,-14 0,-28 q-8,-14 0,-28`}
                transform={`translate(0,${-((f * 0.6 + i * 12) % 30)})`}
                fill="none"
                stroke="#fff"
                strokeWidth={4}
                opacity={0.6}
              />
            ))}
          </g>
          {t > 0 && t < 45 && (
            <g>
              {Array.from({ length: 16 }).map((_, i) => {
                const vx = -(4 + (i % 5) * 1.5);
                const vy = -2 + (i % 3) * -0.8;
                return (
                  <circle key={i} cx={930 + vx * t} cy={407 + vy * t + 0.25 * t * t} r={4 + (i % 3) * 2} fill="#fcd34d" opacity={1 - t / 45} />
                );
              })}
              <text x={820} y={380} fontSize={46} fontWeight={900} fill="#dc2626" textAnchor="middle" fontFamily={FONT}>
                PFFFT!
              </text>
            </g>
          )}
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={P7} />
      <Narration items={[{ from: s7, dur: 100, text: '*Rasya menyemburkan kuah mi*' }]} />
    </Scn>
  );
};

/* ---- Scene 8: kantin ---- */
const CAN_STOP = lineStarts(L8, 60, 'tight')[3] + 25;
const canScroll = (f: number) => {
  let s = 0;
  for (let i = 0; i < f; i++) {
    s += i < CAN_STOP ? 4 : i < CAN_STOP + 10 ? 4 * (1 - (i - CAN_STOP) / 10) : 0;
  }
  return s;
};

const CanteenBG: React.FC<{ sc: number }> = ({ sc }) => {
  const o = sc % 1260;
  return (
    <g>
      <rect width={1280} height={720} fill="#fff1cc" />
      <rect y={470} width={1280} height={250} fill="#e3d3b4" />
      {Array.from({ length: 10 }).map((_, i) => (
        <line key={i} x1={i * 160 - (o % 160)} y1={470} x2={i * 160 - (o % 160) - 60} y2={720} stroke="#d1bf9b" strokeWidth={3} />
      ))}
      {[0, 1].map((c) => (
        <g key={c} transform={`translate(${c * 1260 - o},0)`}>
          {[0, 1, 2].map((i) => {
            const x = i * 420 + 40;
            const colors = ['#ef4444', '#22c55e', '#3b82f6'];
            return (
              <g key={i}>
                <rect x={x} y={170} width={340} height={300} fill="#f8e5b3" stroke="#c9a15b" strokeWidth={4} />
                <path d={`M${x - 10},170 L${x + 350},170 L${x + 320},120 L${x + 20},120 Z`} fill={colors[i]} />
                <rect x={x + 20} y={330} width={300} height={140} fill="#a8733f" />
                <rect x={x + 30} y={200} width={120} height={60} fill="#fff" stroke="#c9a15b" strokeWidth={3} />
                {[0, 1, 2, 3].map((k) => (
                  <rect key={k} x={x + 170 + k * 36} y={300} width={22} height={30} rx={4} fill={['#f59e0b', '#ef4444', '#3b82f6', '#22c55e'][k]} />
                ))}
              </g>
            );
          })}
        </g>
      ))}
      <rect x={440} y={20} width={400} height={60} rx={12} fill="#8b5e3c" stroke="#5a3520" strokeWidth={4} />
      <text x={640} y={64} textAnchor="middle" fontSize={40} fontWeight={800} fill="#fff" fontFamily={FONT}>
        KANTIN
      </text>
    </g>
  );
};

const P8: Pl = { Aril: { x: 470, y: 668 }, Khaliq: { x: 800, y: 668 } };

const CanteenScene: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L8, 60, 'tight');
  const cam = camAt(f, ak(L8, 60, P8, { t: 0, cx: 640, cy: 400, z: 1 }, 1.25, 1.45));
  const sc = canScroll(f);
  const walking = f < CAN_STOP + 8;
  return (
    <Scn>
      <Stage>
        <CamG cam={cam}>
          <CanteenBG sc={sc} />
          <Character name="Aril" {...P8.Aril!} walking={walking} expr={ex('Aril')} speaking={speaker === 'Aril'} seed={3} />
          <Character name="Khaliq" {...P8.Khaliq!} walking={walking} expr={ex('Khaliq')} speaking={speaker === 'Khaliq'} seed={8} />
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={P8} />
      <Narration items={[{ from: 5, dur: 50, text: 'Di kantin sekolah...' }]} />
    </Scn>
  );
};

/* ---- Scene 9: Syauqi di koperasi ---- */
const KopScene: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, [
    { t: 0, cx: 640, cy: 420, z: 1 },
    { t: 50, cx: 640, cy: 400, z: 1.25 },
    { t: 100, cx: 645, cy: 380, z: 2.2 },
  ]);
  const e = interpolate(f, [60, 100], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const armL = 5 + (-55) * e;
  const chestY = 690 - 1.58 * 165;
  return (
    <Scn>
      <Stage>
        <CamG cam={cam}>
          <rect width={1280} height={720} fill="#e8f0ff" />
          <rect y={470} width={1280} height={250} fill="#d6cdbf" />
          {/* rak alat tulis */}
          {[0, 1].map((r) => (
            <g key={r}>
              <rect x={60} y={170 + r * 130} width={1160} height={14} fill="#8b5e3c" />
              {Array.from({ length: 16 }).map((_, i) => (
                <rect
                  key={i}
                  x={80 + i * 71}
                  y={170 + r * 130 - 70 + (i % 3) * 8}
                  width={46}
                  height={70 - (i % 3) * 8}
                  rx={4}
                  fill={['#f59e0b', '#ef4444', '#3b82f6', '#22c55e', '#a855f7'][(i + r) % 5]}
                />
              ))}
            </g>
          ))}
          <rect x={380} y={40} width={520} height={64} rx={12} fill="#1d4ed8" stroke="#1e3a8a" strokeWidth={4} />
          <text x={640} y={85} textAnchor="middle" fontSize={38} fontWeight={800} fill="#fff" fontFamily={FONT}>
            KOPERASI SEKOLAH
          </text>
          <Character
            name="Syauqi"
            x={640}
            y={690}
            lookDir={f < 90 ? -0.5 : 0}
            expr={f < 80 ? 'neutral' : 'blush'}
            armL={armL}
            seed={4}
          />
          {e >= 1 && <circle cx={646} cy={chestY} r={15} fill="#f8e1cc" stroke="#e0b48f" strokeWidth={2} />}
          {f >= 100 &&
            [0, 1, 2].map((k) => {
              const t = ((f - 100 + k * 20) % 60) / 60;
              return <circle key={k} cx={646} cy={chestY} r={20 + t * 80} fill="none" stroke="#ff4d8d" strokeWidth={5} opacity={(1 - t) * 0.8} />;
            })}
          {f >= 100 && (
            <text x={720} y={300} fontSize={50 + Math.sin(f * 0.4) * 6} textAnchor="middle">
              💓
            </text>
          )}
          {/* meja koperasi */}
          <rect x={0} y={585} width={1280} height={135} fill="#a8733f" stroke="#8a5a2b" strokeWidth={4} />
          <rect x={0} y={575} width={1280} height={20} fill="#c08a52" stroke="#8a5a2b" strokeWidth={4} />
        </CamG>
      </Stage>
    </Scn>
  );
};

/* ---- Scene 10: Hirzi cemburu ---- */
const HIRZI10: Place = { x: 980, y: 585 + 55 * 1.3, pose: 'sit' };
const P10: Pl = { Hirzi: HIRZI10 };

const HirziScene: React.FC = () => {
  const { f, within, line, speaker, idx } = useLine(L10, 30, 'tight');
  const cam = camAt(f, ak(L10, 30, P10, { t: 0, cx: 640, cy: 400, z: 1 }, 1.5, 1.9));
  const s1 = lineStarts(L10, 30, 'tight')[1];
  const sinis = f >= s1 + SHOW + 30;
  const expr = sinis ? 'sinis' : idx >= 1 ? 'sad' : 'worry';
  const araTalk = Math.floor(f / 40) % 2 === 0;
  const pop = spring({ frame: Math.max(0, f - (s1 + SHOW + 30)), fps: 30, config: { damping: 8 } });
  return (
    <Scn>
      <Stage>
        <CamG cam={cam}>
          <ClassBG board={['Matematika Lanjut']} />
          {/* Ara & Hessam jauh di belakang */}
          <Character name="Ara" x={330} y={500 + 55 * 1.1 * 0.62} mul={0.62} pose="sit" lookDir={1} expr="blush" speaking={araTalk} seed={1} />
          <Character name="Hessam" x={560} y={500 + 55 * 1.3 * 0.62} mul={0.62} pose="sit" lookDir={-1} expr="happy" speaking={!araTalk} seed={5} />
          <Table x0={250} x1={640} top={500} />
          {/* Hirzi di depan */}
          <Character name="Hirzi" {...HIRZI10} lookDir={-1} expr={expr} speaking={speaker === 'Hirzi'} seed={3} />
          <Table x0={800} x1={1180} top={585} />
          {sinis && (
            <text x={HIRZI10.x + 70} y={HIRZI10.y - 1.3 * 245 + 40} fontSize={70 * pop} textAnchor="middle">
              😒
            </text>
          )}
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={P10} />
    </Scn>
  );
};

/* ======================= ADEGAN TAMBAHAN EPISODE 1 ======================= */
const NotifyPlaces: Pl = {
  Hirzi: { x: 440, y: 675 },
  Ara: { x: 850, y: 675 },
};
const NotifyLines: Line[] = [
  { who: 'Hirzi', text: 'Ara, kita disuruh ibunya bawa sampah botol', e: { Hirzi: 'neutral', Ara: 'curious' } },
  { who: 'Ara', text: 'owalah okedehh', e: { Ara: 'happy', Hirzi: 'neutral' } },
];
const NotifyScene: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(NotifyLines, 40, 'tight');
  const hx = interpolate(f, [0, 38], [-120, 440], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cam = camAt(f, [
    { t: 0, cx: 210, cy: 390, z: 1.3 },
    { t: 40, cx: 640, cy: 390, z: 1.2 },
    { t: 65, cx: 640, cy: 390, z: 1.2 },
    { t: 130, cx: 640, cy: 390, z: 1.2 },
  ]);
  return (
    <Scn>
      <Stage>
        <SilDefs />
        <CamG cam={cam}>
          <ClassBG board={['XI.2']} />
          <ClassSilhouettes />
          <Character name="Hirzi" x={hx} y={NotifyPlaces.Hirzi!.y} walking={f < 38} lookDir={1} expr={ex('Hirzi')} speaking={speaker === 'Hirzi'} seed={7} />
          <Character name="Ara" {...NotifyPlaces.Ara!} lookDir={-1} expr={ex('Ara')} speaking={speaker === 'Ara'} seed={1} />
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={NotifyPlaces} />
    </Scn>
  );
};

/* ---- Hirzi membantu Ara membawa plastik sampah botol (masih di kelas) ---- */
const GP: Pl = { Ara: { x: 560, y: 675 }, Hirzi: { x: 740, y: 675 } };
const A_REST = -8; // tangan kanan-layar Ara menenteng plastik
const A_LEFT = 6; // tangan kiri-layar Ara menenteng plastik kedua
const A_OFFER = -55; // Ara mengangkat plastik ke arah Hirzi
const offerHand = handPos('Ara', GP.Ara!.x, GP.Ara!.y, 1, A_OFFER);
const hirziShoulder = {
  x: GP.Hirzi!.x - 29 * CHARS.Hirzi.size * (CHARS.Hirzi.sw ?? 1),
  y: GP.Hirzi!.y - 192 * CHARS.Hirzi.size,
};
// sudut tangan kiri-layar Hirzi agar telapaknya sampai ke plastik di tangan Ara
const H_REACH = (Math.atan2(hirziShoulder.x - offerHand.x, offerHand.y - hirziShoulder.y) * 180) / Math.PI;

const GarbageScene: React.FC = () => {
  const f = useCurrentFrame();
  // 40-130 Hirzi: "eh, biar aku aja" | 130-215 animasi ambil pelan-pelan | 215-305 Ara membalas
  const GRAB = 165;
  const arm = seg(f, 130, GRAB) * (1 - seg(f, 182, 215));
  const angHirzi = 5 + (H_REACH - 5) * arm;
  const angAra = A_REST + (A_OFFER - A_REST) * arm;
  const hA = handPos('Ara', GP.Ara!.x, GP.Ara!.y, 1, angAra);
  const hH = handPos('Hirzi', GP.Hirzi!.x, GP.Hirzi!.y, -1, angHirzi);
  const p = seg(f, GRAB - 4, GRAB + 8); // plastik pindah tangan
  const bag2 = { x: hA.x + (hH.x - hA.x) * p, y: hA.y + (hH.y - hA.y) * p, k: CHARS.Ara.size + (CHARS.Hirzi.size - CHARS.Ara.size) * p };
  const bag1 = handPos('Ara', GP.Ara!.x, GP.Ara!.y, -1, A_LEFT);
  const cam = camAt(f, [
    { t: 0, cx: 650, cy: 415, z: 1.1 },
    { t: 120, cx: 650, cy: 415, z: 1.1 },
    { t: 150, cx: 650, cy: 455, z: 1.35 },
    { t: 205, cx: 650, cy: 455, z: 1.35 },
    { t: 235, cx: 650, cy: 420, z: 1.15 },
  ]);
  return (
    <Scn>
      <Stage>
        <SilDefs />
        <CamG cam={cam}>
          <ClassBG board={['XI.2']} />
          <ClassSilhouettes />
          <Character
            name="Ara"
            {...GP.Ara!}
            lookDir={1}
            expr={f >= 150 ? 'blush' : 'neutral'}
            speaking={f >= 215 && f < 305}
            armL={A_LEFT}
            armR={angAra}
            seed={1}
          />
          <Character
            name="Hirzi"
            {...GP.Hirzi!}
            lookDir={-1}
            expr={f >= GRAB ? 'happy' : 'neutral'}
            speaking={f >= 40 && f < 130}
            armL={angHirzi}
            seed={7}
          />
          <PBag x={bag1.x} y={bag1.y} k={CHARS.Ara.size} />
          <PBag x={bag2.x} y={bag2.y} k={bag2.k} />
        </CamG>
      </Stage>
      {f >= 40 && f < 130 && <Bubble who="Hirzi" text="eh, biar aku aja" within={f - 40} {...bubbleAt(cam, 'Hirzi', GP.Hirzi!)} />}
      {f >= 215 && f < 305 && <Bubble who="Ara" text="awww makasii yaa hirziii" within={f - 215} {...bubbleAt(cam, 'Ara', GP.Ara!)} />}
    </Scn>
  );
};

/* ---- Dua scene di kelas, TANPA papan tulis, langsung potong (tanpa transisi) ---- */
// Scene A: meja kiri Nayla, meja kanan Lucy
const NL_PL: Pl = {
  Nayla: { x: 420, y: 585 + 55 * 1.18, pose: 'sit' },
  Lucy: { x: 860, y: 585 + 55 * 1.18, pose: 'sit' },
};
const LNL: Line[] = [
  { who: 'Nayla', text: 'Ihh hirzi bisa gitu sekarang', e: { Nayla: 'happy', Lucy: 'happy' } },
  { who: 'Lucy', text: 'semoga langgeng yah', e: { Lucy: 'happy', Nayla: 'happy' } },
];
const NaylaLucyScene: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(LNL, 30, 'tight');
  const cam = camAt(f, ak(LNL, 30, NL_PL, { t: 0, cx: 640, cy: 400, z: 1.05 }, 1.2, 1.35));
  return (
    <Scn>
      <Stage>
        <CamG cam={cam}>
          <ClassBG noBoard />
          <Character name="Nayla" {...NL_PL.Nayla!} lookDir={0.8} expr={ex('Nayla', 'happy')} speaking={speaker === 'Nayla'} seed={2} />
          <Character name="Lucy" {...NL_PL.Lucy!} lookDir={-0.8} expr={ex('Lucy', 'happy')} speaking={speaker === 'Lucy'} seed={4} />
          <Table x0={270} x1={570} top={585} />
          <Table x0={710} x1={1010} top={585} />
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={NL_PL} />
    </Scn>
  );
};

// Scene B: meja kiri Hessam, meja kanan Azka. Azka teriak, Hessam murung dan ngomong dalam hati.
const HA_PL: Pl = {
  Hessam: { x: 420, y: 585 + 55 * 1.3, pose: 'sit' },
  Azka: { x: 860, y: 585 + 55 * 1.3, pose: 'sit' },
};
const LHA: Line[] = [
  { who: 'Azka', text: 'SHIP ZIRAH!!!', big: true, e: { Azka: 'happy', Hessam: 'neutral' } },
  { who: 'Hessam', text: 'ih kok aku cemburu sih', thought: true, e: { Hessam: 'sad', Azka: 'happy' }, zs: [1.6, 1.8] },
  { who: 'Hessam', text: 'aku kan ga suka sama ara!', thought: true, e: { Hessam: 'sad', Azka: 'happy' } },
];
const HessamAzkaScene: React.FC = () => {
  const { f, within, line, speaker, ex, idx } = useLine(LHA, 20, 'tight');
  const cam = camAt(f, ak(LHA, 20, HA_PL, { t: 0, cx: 640, cy: 400, z: 1.05 }, 1.2, 1.35));
  return (
    <Scn>
      <Stage>
        <CamG cam={cam}>
          <ClassBG noBoard />
          <Character name="Hessam" {...HA_PL.Hessam!} lookDir={idx >= 1 ? 0.2 : 0.8} headTilt={idx >= 1 ? 7 : 0} expr={ex('Hessam')} speaking={speaker === 'Hessam' && !line?.thought} seed={5} />
          <Character name="Azka" {...HA_PL.Azka!} lookDir={-0.8} expr={ex('Azka', 'happy')} speaking={speaker === 'Azka'} seed={8} />
          <Table x0={270} x1={570} top={585} />
          <Table x0={710} x1={1010} top={585} />
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={HA_PL} />
    </Scn>
  );
};

/* ---- Lorong: Ara & Hirzi berjalan membawa plastik; dinding berulang PINTU-JENDELA x3-PINTU ---- */
const HALL_LINES: Line[] = [
  { who: 'Ara', text: 'Ih zii, akuu tadii ngomong sama hessam!', e: { Ara: 'happy', Hirzi: 'neutral' } },
  { who: 'Hirzi', text: 'terus emangnya kenapa?', e: { Hirzi: 'curious', Ara: 'happy' } },
  { who: 'Ara', text: 'iiiihh kan aku suka cowo yang kacamataan 💗', e: { Ara: 'blush', Hirzi: 'neutral' } },
  { who: 'Hirzi', text: 'loh kamu gatau kah', e: { Hirzi: 'worry', Ara: 'curious' } },
  { who: 'Ara', text: 'hah, kenapa ada apa?!', e: { Ara: 'shock', Hirzi: 'worry' } },
  { who: 'Hirzi', text: 'dia udh punya deketan', e: { Hirzi: 'worry', Ara: 'shock' } },
];
const HALL_P: Pl = { Hirzi: { x: 820, y: 670 }, Ara: { x: 470, y: 670 } };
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

const HallwayScene: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(HALL_LINES, 30, 'tight');
  const endAt = totalLen(HALL_LINES, 30, 'tight');
  const cam = camAt(f, [{ t: 0, cx: 640, cy: 400, z: 1.1 }]); // kamera diam, tanpa zoom ke wajah Ara
  const sc = f * 3.2; // dinding bergeser ke kiri karena mereka berjalan
  const sad = f >= endAt - 20;
  return (
    <Scn>
      <Stage>
        <CamG cam={cam}>
          <HallWall sc={sc} />
          <Character name="Hirzi" {...HALL_P.Hirzi!} walking holdBag lookDir={-1} expr={ex('Hirzi')} speaking={speaker === 'Hirzi'} seed={7} />
          <Character name="Ara" {...HALL_P.Ara!} walking holdBag lookDir={1} expr={sad ? 'sad' : ex('Ara')} speaking={speaker === 'Ara'} seed={1} />
        </CamG>
      </Stage>
      <Say line={line} within={within} cam={cam} places={HALL_P} />
      {sad && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.08)' }} />}
    </Scn>
  );
};

/* ---- Penutup ---- */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, f - 4), fps: 30, config: { damping: 10 } });
  return (
    <Scn>
      <AbsoluteFill
        style={{
          background: 'linear-gradient(135deg,#0f172a,#4c1d95 70%,#9d174d)',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
        }}
      >
        <div style={{ transform: `scale(${pop})`, fontSize: 120, fontWeight: 800, color: '#fff', textShadow: '0 6px 0 #831843' }}>
          BERSAMBUNG
        </div>
        <div style={{ marginTop: 16, fontSize: 34, color: '#f9a8d4', fontWeight: 700 }}>Segitiga Misterius • Prolog</div>
      </AbsoluteFill>
    </Scn>
  );
};

/* =============================== VIDEO UTAMA =============================== */
const T_BIKE = sec(12);
const T_METEOR = sec(5);
const T_DARK = sec(2);
const T_DARK_SHORT = sec(1);
const T_CLASS = totalLen(L3, 105, 'tight');
const T_NOTIF = totalLen(L5, 60, 'tight');
const T_RAKHA = sec(10);
const T_REMAKE = totalLen(L6, 60, 'tight');
const T_BENCH = totalLen(L7, 60, 'tight');
const T_KOP = sec(5);
const T_CANTEEN = totalLen(L8, 60, 'tight');
const T_HIRZI = totalLen(L10, 30, 'tight') + sec(3); // + reaksi 😒
const T_NOTIFY = totalLen(NotifyLines, 40, 'tight');
const T_GARBAGE = sec(10.5);
const T_NL = totalLen(LNL, 30, 'tight');
const T_HA = totalLen(LHA, 20, 'tight');
const T_HALL = totalLen(HALL_LINES, 30, 'tight') + sec(2);

// "dark: true" = transisi gelap. Prinsipnya: scene sebelumnya memudar perlahan jadi hitam,
// lalu hitamnya memudar kembali menjadi scene berikutnya (masing-masing setengah durasi transisi).
type Segment = { key: string; duration: number; dark?: boolean; component?: React.FC };
const SEGMENTS: Segment[] = [
  { key: 'bike', duration: T_BIKE, component: BikeScene },
  { key: 'meteor', duration: T_METEOR, component: MeteorScene },
  { key: 'dark-a', duration: T_DARK, dark: true },
  { key: 'trio', duration: T_CLASS, component: ClassScene3 },
  { key: 'notif', duration: T_NOTIF, component: NotifScene },
  { key: 'rakha', duration: T_RAKHA, component: AraScene },
  { key: 'dark-b', duration: T_DARK, dark: true },
  { key: 'remake', duration: T_REMAKE, component: RemakeScene },
  { key: 'bench', duration: T_BENCH, component: BenchScene },
  { key: 'koperasi', duration: T_KOP, component: KopScene },
  { key: 'canteen', duration: T_CANTEEN, component: CanteenScene },
  { key: 'hirzi-jealous', duration: T_HIRZI, component: HirziScene },
  { key: 'dark-pre-notify', duration: T_DARK, dark: true },
  { key: 'notify', duration: T_NOTIFY, component: NotifyScene },
  { key: 'dark-c', duration: T_DARK_SHORT, dark: true },
  { key: 'garbage', duration: T_GARBAGE, component: GarbageScene },
  { key: 'nayla-lucy', duration: T_NL, component: NaylaLucyScene },
  { key: 'hessam-azka', duration: T_HA, component: HessamAzkaScene },
  { key: 'dark-d', duration: T_DARK, dark: true },
  { key: 'hallway', duration: T_HALL, component: HallwayScene },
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
export const TOTAL_FRAMES_PROLOG = frameCursor;

const FadeWrap: React.FC<{ fin: number; fout: number; children: React.ReactNode }> = ({ fin, fout, children }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = fin > 0 ? sm(Math.min(1, f / fin)) : 1;
  const b = fout > 0 ? sm(Math.min(1, (durationInFrames - f) / fout)) : 1;
  return <AbsoluteFill style={{ opacity: Math.min(a, b) }}>{children}</AbsoluteFill>;
};

export const PrologEpisode2: React.FC = () => (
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

export const VideoProlog2 = PrologEpisode2;
