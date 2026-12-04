import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  Bubble,
  CamG,
  Character,
  FONT,
  Silhouette,
  Stage,
  headCenter,
  headTop,
  lineStarts,
  sec,
  totalLen,
  useLine,
} from './Characters';
import type { Cam, Expr, Line, Name, Pose } from './Characters';

/* =====================================================================
   SEGITIGA MISTERIUS - EPISODE 5 : COUNCILS CREATED  (1280x720, 30fps)
   ===================================================================== */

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

const BlackScene: React.FC = () => <AbsoluteFill style={{ backgroundColor: '#000' }} />;

const GY = 668;

/* =============================== OPENING =============================== */
const TitleCard5: React.FC = () => {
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
          Episode 5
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
          COUNCILS CREATED
        </div>
      </AbsoluteFill>
    </Scn>
  );
};

/* =============================== SHARED BACKGROUNDS =============================== */
const UksRoomBG: React.FC = () => (
  <g>
    <rect x={-400} width={2200} height={720} fill="#d9e3dd" />
    <rect x={-400} y={470} width={2200} height={250} fill="#c2ccc6" />
    {[540, 620, 700].map((yy) => (
      <line key={yy} x1={-400} y1={yy} x2={1800} y2={yy} stroke="#b0bab4" strokeWidth={3} />
    ))}
    {/* jendela + tirai cerah */}
    <rect x={70} y={95} width={220} height={200} rx={8} fill="#bae6fd" stroke="#8b9a94" strokeWidth={8} />
    <line x1={180} y1={95} x2={180} y2={295} stroke="#8b9a94" strokeWidth={5} />
    <rect x={70} y={95} width={60} height={200} fill="#f1f5f9" opacity={0.9} />
    <rect x={230} y={95} width={60} height={200} fill="#f1f5f9" opacity={0.9} />
    {/* lemari obat */}
    <rect x={1150} y={140} width={170} height={300} rx={6} fill="#eef3f0" stroke="#8b9a94" strokeWidth={5} />
    <rect x={1220} y={175} width={30} height={90} fill="#dc2626" />
    <rect x={1190} y={205} width={90} height={30} fill="#dc2626" />
    {/* pintu UKS di kanan */}
    <rect x={1360} y={130} width={150} height={340} rx={6} fill="#b9835a" stroke="#7c5233" strokeWidth={6} />
    <circle cx={1382} cy={310} r={8} fill="#fbbf24" />
    {/* kasur UKS di kiri */}
    <rect x={200} y={600} width={440} height={30} rx={8} fill="#7a5a3a" />
    <rect x={210} y={556} width={420} height={50} rx={14} fill="#6fae85" stroke="#4e8a64" strokeWidth={4} />
    <rect x={200} y={470} width={20} height={160} fill="#7a5a3a" />
    <rect x={310} y={500} width={150} height={44} rx={16} fill="#f3f4f6" stroke="#cbd5e1" strokeWidth={3} />
    {/* lemari kecil (nakas) samping kasur */}
    <rect x={655} y={530} width={115} height={138} rx={6} fill="#b48358" stroke="#7a5230" strokeWidth={4} />
    <rect x={667} y={546} width={91} height={42} rx={3} fill="#c6956a" stroke="#7a5230" strokeWidth={2} />
    <circle cx={712} cy={567} r={5} fill="#fef3c7" />
    <rect x={667} y={600} width={91} height={52} rx={3} fill="#c6956a" stroke="#7a5230" strokeWidth={2} />
    <circle cx={712} cy={626} r={5} fill="#fef3c7" />
  </g>
);

const TeaCup: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={14} rx={20} ry={5} fill="#cbd5e1" stroke="#64748b" strokeWidth={1.5} />
      <path d="M-13,-14 L13,-14 L10,12 L-10,12 Z" fill="#fef3c7" stroke="#92400e" strokeWidth={2} />
      <path d="M12,-10 Q21,-10 21,-1 Q21,8 11,8" fill="none" stroke="#92400e" strokeWidth={3} />
      <ellipse cx={0} cy={-14} rx={13} ry={3.5} fill="#b45309" />
      <path
        d={`M-4,-20 Q${Math.sin(f * 0.15) * 4},-30 -2,-38`}
        stroke="#fff"
        strokeWidth={2.5}
        fill="none"
        opacity={0.75}
        strokeLinecap="round"
      />
    </g>
  );
};

// menghitung posisi dunia ujung tangan kanan Character berdasarkan sudut armR
const rightHandWorld = (x: number, y: number, size: number, armR: number) => {
  const rad = (armR * Math.PI) / 180;
  const lx = 29 - 76 * Math.sin(rad);
  const ly = -192 + 76 * Math.cos(rad);
  return { x: x + size * lx, y: y + size * ly };
};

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

/* =============================== SCENE 1 : UKS =============================== */
const L1: Line[] = [
  /* 0 */ { who: 'Hessam', text: 'Syiefa?', e: { Hessam: 'curious', Syiefa: 'happy' } },
  /* 1 */ { who: 'Syiefa', text: 'ini minum dulu', e: { Hessam: 'neutral', Syiefa: 'happy' } },
  /* 2 */ { who: 'Syiefa', text: '', dur: 45, e: { Hessam: 'neutral', Syiefa: 'happy' } }, // taruh teh di nakas
  /* 3 */ { who: 'Udil', text: '', dur: 65, e: { Hessam: 'neutral', Syiefa: 'happy', Udil: 'happy', Nala: 'happy' } }, // Udil & Nala masuk
  /* 4 */ { who: 'Udil', text: 'weh mas, alhamdulillah udah bangun', e: { Udil: 'happy', Nala: 'happy', Hessam: 'neutral', Syiefa: 'happy' } },
  /* 5 */ { who: 'Nala', text: 'syiefa, kami urus hessam nya dulu ya', e: { Nala: 'happy', Udil: 'happy', Syiefa: 'happy', Hessam: 'neutral' } },
  /* 6 */ { who: 'Syiefa', text: 'iya gapapa', e: { Syiefa: 'happy', Nala: 'happy', Udil: 'happy', Hessam: 'neutral' } },
  /* 7 */ { who: 'Syiefa', text: '', dur: 95, e: { Syiefa: 'happy', Nala: 'happy', Udil: 'happy', Hessam: 'neutral' } }, // Syiefa keluar, Nala & Udil mendekat
];
const I1 = 24;
const T1 = lineStarts(L1, I1, 'tight');
const D1 = totalLen(L1, I1, 'tight');

const Scene1: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L1, I1, 'tight');
  const HX = 420;
  const HY = 560 + 55 * 1.3;

  // posisi Syiefa (tengah = 830, lalu keluar ke kanan)
  const syLeave = prog(f, T1[7], T1[7] + 95);
  const syX = lerp(830, 1480, syLeave);

  // sudut lengan kanan Syiefa memegang teh (positif = ke kiri menuju Hessam/nakas)
  const putP = prog(f, T1[2], T1[2] + 35);
  const syArmR = f < T1[2] ? 68 : f < T1[2] + 35 ? lerp(68, 42, putP) : undefined;
  const handPos = rightHandWorld(830, GY, 1.22, f < T1[2] ? 68 : lerp(68, 42, putP));
  const teaOnTable = f >= T1[2] + 22;
  const teaX = teaOnTable ? 712 : handPos.x;
  const teaY = teaOnTable ? 516 : handPos.y;

  // Udil & Nala masuk dari kanan ke belakang Syiefa (kanan = 1040 & 1170), lalu mendekat ke kasur (790 & 910)
  const enterP = prog(f, T1[3], T1[3] + 65);
  const approachP = prog(f, T1[7] + 15, T1[7] + 90);
  const udilX = f < T1[3] ? 1500 : f < T1[7] + 15 ? lerp(1460, 1040, eio(enterP)) : lerp(1040, 800, eio(approachP));
  const nalaX = f < T1[3] ? 1620 : f < T1[7] + 15 ? lerp(1580, 1170, eio(enterP)) : lerp(1170, 920, eio(approachP));
  const udilWalk = (f >= T1[3] && f < T1[3] + 65) || (f >= T1[7] + 15 && f < T1[7] + 90);
  const nalaWalk = udilWalk;

  // kamera: zoom in ke muka Hessam (tidak terlalu dekat), lalu zoom out setelah dialog pertama, center ke Syiefa saat Udil & Nala masuk
  const cam = camBlend(f, [
    { t: 0, fn: () => ({ cx: 455, cy: headCenter('Hessam', { x: HX, y: HY, pose: 'sit' }) + 15, z: 1.55 }) },
    { t: T1[1], fn: () => ({ cx: 650, cy: 420, z: 1.15 }), blend: 26 },
    { t: T1[3], fn: () => ({ cx: 830, cy: 425, z: 1.15 }), blend: 24 },
  ]);

  const pos = (who: Name) => {
    if (who === 'Hessam') return { x: HX, y: ht('Hessam', HX, HY, 1, 'sit') };
    if (who === 'Syiefa') return { x: syX, y: ht('Syiefa', syX, GY) };
    if (who === 'Udil') return { x: udilX, y: ht('Udil', udilX, GY) };
    return { x: nalaX, y: ht('Nala', nalaX, GY) };
  };

  return (
    <Scn fin={8} fout={6}>
      <Stage>
        <CamG cam={cam}>
          <UksRoomBG />
          <Character
            name="Hessam"
            x={HX}
            y={HY}
            pose="sit"
            lookDir={0.6}
            bruise
            expr={ex('Hessam', 'curious')}
            speaking={speaker === 'Hessam'}
            headTilt={3}
            seed={5}
          />
          {/* selimut biru */}
          <path d="M230,552 Q420,526 620,552 L630,610 L220,610 Z" fill="#6c8fd1" stroke="#4a6bb0" strokeWidth={3} />
          <path
            d="M280,560 Q300,590 280,610 M370,556 Q390,590 370,610 M480,556 Q500,590 480,610"
            stroke="#4a6bb0"
            strokeWidth={3}
            fill="none"
            opacity={0.6}
          />
          {/* Syiefa tampil penuh (bukan siluet) */}
          {syX < 1460 && (
            <Character
              name="Syiefa"
              x={syX}
              y={GY}
              walking={syLeave > 0}
              lookDir={syLeave > 0 ? 1 : f >= T1[4] ? 0.6 : -0.8}
              expr={ex('Syiefa', 'happy')}
              speaking={speaker === 'Syiefa'}
              armR={syArmR}
              seed={8}
            />
          )}
          {/* Teh menempel tepat di tangan Syiefa lalu ditaruh di nakas */}
          <TeaCup x={teaX} y={teaY} />
          {/* Udil & Nala */}
          {udilX < 1480 && (
            <Character
              name="Udil"
              x={udilX}
              y={GY}
              walking={udilWalk}
              lookDir={-0.8}
              expr={ex('Udil', 'happy')}
              speaking={speaker === 'Udil'}
              seed={2}
            />
          )}
          {nalaX < 1580 && (
            <Character
              name="Nala"
              x={nalaX}
              y={GY}
              walking={nalaWalk}
              lookDir={-0.8}
              expr={ex('Nala', 'happy')}
              speaking={speaker === 'Nala'}
              seed={11}
            />
          )}
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 2 : LUAR UKS =============================== */
const L2: Line[] = [
  /* 0 */ { who: 'Soraya', text: 'gimana hessam?', e: { Soraya: 'worry', Syiefa: 'happy', Hana: 'curious', Rakha: 'neutral', Halwa: 'worry' } },
  /* 1 */ { who: 'Syiefa', text: 'Alhamdulillah baik2 aja, tadi dia bangun', e: { Syiefa: 'happy', Soraya: 'happy', Hana: 'happy', Rakha: 'neutral', Halwa: 'happy' } },
  /* 2 */ { who: 'Hana', text: 'eh jelasin dong kenapa hessam babak belur rak', e: { Hana: 'curious', Rakha: 'worry', Syiefa: 'curious', Soraya: 'curious', Halwa: 'curious' } },
  /* 3 */ { who: 'Rakha', text: 'jadi gini', e: { Rakha: 'neutral', Hana: 'curious', Syiefa: 'curious', Soraya: 'curious', Halwa: 'curious' } },
  /* 4 */ { who: 'Rakha', text: 'aku sama hafizh lewat dibelakang karena ada suara berisik', e: { Rakha: 'neutral' } },
  /* 5 */ { who: 'Rakha', text: 'terus aku nyoba berhentiin hessam lwn hirzi', e: { Rakha: 'worry' } },
  /* 6 */ { who: 'Rakha', text: 'hirzi nya ngilang, hafizh sama ara nya juga hilang', e: { Rakha: 'worry', Hana: 'shock', Soraya: 'shock', Halwa: 'shock', Syiefa: 'shock' } },
  /* 7 */ { who: 'Rakha', text: 'jadi aku bawa hessam aja', e: { Rakha: 'neutral' } },
  /* 8 */ { who: 'Halwa', text: 'loh kalo gitu kemana mereka tuh', e: { Halwa: 'curious', Rakha: 'neutral' } },
  /* 9 */ { who: 'Halwa', text: 'hafizh kok ngga ngebantuin', e: { Halwa: 'worry' } },
  /* 10 */ { who: 'Rakha', text: 'rasanya dia amanin ara, tapi ntah dibawa kemana', e: { Rakha: 'worry', Halwa: 'curious' } },
  /* 11 */ { who: 'Soraya', text: 'loh anehnya si hafizh nih', e: { Soraya: 'curious', Hana: 'curious' } },
  /* 12 */ { who: 'Hana', text: 'aneh banget sumpah', e: { Hana: 'worry' } },
  /* 13 */ { who: 'Hana', text: 'tapi kenapa hessam hirzi bekelahi', e: { Hana: 'curious' } },
  /* 14 */ { who: 'Hana', text: 'mana ada ara disitu jua', e: { Hana: 'curious' } },
  /* 15 */ { who: 'Rakha', text: 'nah, itu aku kd thu', e: { Rakha: 'worry' } },
  /* 16 */ { who: 'Halwa', text: 'tanya ke hessam nya kah yu', e: { Halwa: 'curious', Soraya: 'worry' } },
  /* 17 */ { who: 'Soraya', text: 'tapi kan hessam masi kesakitan..', e: { Soraya: 'worry' } },
  /* 18 */ { who: 'Udil', text: '', dur: 45, e: { Udil: 'happy', Syiefa: 'curious', Hana: 'curious', Rakha: 'neutral', Soraya: 'curious', Halwa: 'curious' } }, // Udil keluar pintu
  /* 19 */ { who: 'Udil', text: 'man teman, hessam nya udah bisa ngobrol lancar, tapi aku saranin yang masuk 1 orang aja dulu', e: { Udil: 'happy', Syiefa: 'happy' } },
  /* 20 */ { who: 'Syiefa', text: 'kalo gitu biar aku aja yang masuk', e: { Syiefa: 'happy', Udil: 'happy' } },
  /* 21 */ { who: 'Syiefa', text: '', dur: 50, e: { Syiefa: 'happy', Udil: 'happy' } }, // Syiefa masuk pintu UKS
];
const I2 = 24;
const T2 = lineStarts(L2, I2, 'tight');
const D2 = totalLen(L2, I2, 'tight');

// Posisi 5 karakter (4 muat per frame kamera z=1.18): Udil(240), Syiefa(470), Hana(740), Rakha(1010), Soraya(1280), Halwa(1540)
const POS2_X: Partial<Record<Name, number>> = {
  Udil: 240,
  Syiefa: 470,
  Hana: 740,
  Rakha: 1010,
  Soraya: 1280,
  Halwa: 1540,
};

const Scene2: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L2, I2, 'tight');
  const syEnter = prog(f, 0, I2);
  const syGoIn = prog(f, T2[21], T2[21] + 50);
  const syX = f < I2 ? lerp(215, 470, eio(syEnter)) : f >= T2[21] ? lerp(470, 215, eio(syGoIn)) : 470;
  const udilOut = prog(f, T2[18], T2[18] + 45);
  const udilX = f < T2[18] ? -200 : lerp(215, 310, eio(udilOut));
  const syX2 = f >= T2[18] && f < T2[21] ? 520 : syX;

  // Kamera otomatis bergeser center ke pembicara (sehingga 4 dari 5 orang selalu terlihat pas)
  const targetCx = speaker && POS2_X[speaker] ? POS2_X[speaker]! : 960;
  const camSegs: CamSeg[] = [{ t: 0, fn: () => ({ cx: 980, cy: 415, z: 1.15 }) }];
  L2.forEach((l, idx) => {
    const px = POS2_X[l.who] ?? 960;
    camSegs.push({ t: T2[idx], fn: () => ({ cx: cl(px, 620, 1340), cy: 415, z: 1.15 }), blend: 16 });
  });
  const cam = camBlend(f, camSegs, 900);
  void targetCx;

  const pos = (who: Name) => {
    if (who === 'Syiefa') return { x: syX2, y: ht('Syiefa', syX2, GY) };
    if (who === 'Udil') return { x: udilX, y: ht('Udil', udilX, GY) };
    const x = POS2_X[who] ?? 900;
    return { x, y: ht(who, x, GY) };
  };

  return (
    <Scn fin={6} fout={6}>
      <Stage>
        <CamG cam={cam}>
          <OutsideUksBG />
          {udilX > 0 && (
            <Character
              name="Udil"
              x={udilX}
              y={GY}
              walking={f >= T2[18] && f < T2[18] + 45}
              lookDir={0.8}
              expr={ex('Udil', 'happy')}
              speaking={speaker === 'Udil'}
              seed={2}
            />
          )}
          {syGoIn < 0.95 && (
            <Character
              name="Syiefa"
              x={syX2}
              y={GY}
              walking={f < I2 || f >= T2[21]}
              lookDir={f >= T2[21] ? -1 : f >= T2[18] && f < T2[20] ? -0.7 : 0.8}
              expr={ex('Syiefa', 'happy')}
              speaking={speaker === 'Syiefa'}
              seed={8}
            />
          )}
          <Character name="Hana" x={740} y={GY} lookDir={speaker === 'Syiefa' || speaker === 'Udil' ? -0.7 : 0.4} expr={ex('Hana', 'curious')} speaking={speaker === 'Hana'} seed={12} />
          <Character name="Rakha" x={1010} y={GY} lookDir={speaker === 'Syiefa' || speaker === 'Hana' ? -0.7 : 0.5} expr={ex('Rakha', 'neutral')} speaking={speaker === 'Rakha'} seed={7} />
          <Character name="Soraya" x={1280} y={GY} lookDir={-0.7} expr={ex('Soraya', 'worry')} speaking={speaker === 'Soraya'} seed={13} />
          <Character name="Halwa" x={1540} y={GY} lookDir={-0.8} expr={ex('Halwa', 'worry')} speaking={speaker === 'Halwa'} seed={14} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 3 : UKS (BERDUA) =============================== */
const L3: Line[] = [
  /* 0 */ { who: 'Syiefa', text: 'sam? kamu oke aja kan?', e: { Syiefa: 'worry', Hessam: 'neutral' } },
  /* 1 */ { who: 'Hessam', text: 'amann', e: { Hessam: 'happy', Syiefa: 'worry' } },
  /* 2 */ { who: 'Syiefa', text: '', dur: 45, e: { Syiefa: 'worry', Hessam: 'neutral' } }, // Syiefa mendekat
  /* 3 */ { who: 'Syiefa', text: 'kenapa kamu bisa kelahi tadi?', e: { Syiefa: 'curious', Hessam: 'sad' } },
  /* 4 */ { who: 'Hessam', text: 'Agak ribet...', e: { Hessam: 'sad', Syiefa: 'curious' } },
  /* 5 */ { who: 'Hessam', text: 'jujur aja aku menyesal berat...', e: { Hessam: 'sad', Syiefa: 'worry' } },
  /* 6 */ { who: 'Syiefa', text: 'udah ceritain aja kok', e: { Syiefa: 'happy', Hessam: 'sad' } },
  /* 7 */ { who: 'Hessam', text: 'jadi, aku kelahi sama hirzi tu gegara mau rebutan ara aja..', e: { Hessam: 'worry', Syiefa: 'shock' } },
  /* 8 */ { who: 'Syiefa', text: 'kok..', e: { Syiefa: 'shock', Hessam: 'sad' } },
  /* 9 */ { who: 'Syiefa', text: 'kok bisa sih sam?', e: { Syiefa: 'shock', Hessam: 'sad' } },
  /* 10 */ { who: 'Hessam', text: 'aku jujur gatau, ntah kenapa pas mtk tl semalam tuh', e: { Hessam: 'worry', Syiefa: 'curious' } },
  /* 11 */ { who: 'Hessam', text: 'aku jatuh cinta', e: { Hessam: 'worry', Syiefa: 'curious' } },
  /* 12 */ { who: 'Hessam', text: 'padahal aku tuh gaada niatan awal mau dekatin dia', e: { Hessam: 'sad', Syiefa: 'curious' } },
  /* 13 */ { who: 'Hessam', text: 'seolah2 ada magnet gitu', e: { Hessam: 'worry', Syiefa: 'curious' } },
  /* 14 */ { who: 'Syiefa', text: 'hmm, yaudah deh lupakan', e: { Syiefa: 'neutral', Hessam: 'sad' } },
  /* 15 */ { who: 'Syiefa', text: 'tapi kamu masi suka sama ara?', e: { Syiefa: 'curious', Hessam: 'neutral' } },
  /* 16 */ { who: 'Hessam', text: 'dari awal aku kd ketuju, pasti ada sesuatu yang buat aku terhipnotis', e: { Hessam: 'worry', Syiefa: 'curious' } },
  /* 17 */ { who: 'Syiefa', text: 'yasudah hessammm, semoga cepat sembuh yaa', e: { Syiefa: 'happy', Hessam: 'happy' } },
  /* 18 */ { who: 'Hessam', text: 'makasii ya syiefa, aku minta maaf udah ngelakuin hal kyk gini..', e: { Hessam: 'sad', Syiefa: 'happy' } },
];
const I3 = 20;
const T3 = lineStarts(L3, I3, 'tight');
const D3 = totalLen(L3, I3, 'tight') + 30;
const CAM3: Cam = { cx: 640, cy: 420, z: 1.2 };

const Scene3: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L3, I3, 'tight');
  const HX = 420;
  const HY = 560 + 55 * 1.3;
  const walkIn = prog(f, 0, I3 + 25);
  const walkClose = prog(f, T3[2], T3[2] + 45);
  const syX = f < I3 + 25 ? lerp(1360, 1020, eio(walkIn)) : lerp(1020, 825, eio(walkClose));
  const syWalk = f < I3 + 25 || (f >= T3[2] && f < T3[2] + 45);

  const pos = (who: Name) =>
    who === 'Hessam' ? { x: HX, y: ht('Hessam', HX, HY, 1, 'sit') } : { x: syX, y: ht('Syiefa', syX, GY) };

  return (
    <Scn fin={6} fout={6}>
      <Stage>
        <CamG cam={CAM3}>
          <UksRoomBG />
          <Character
            name="Hessam"
            x={HX}
            y={HY}
            pose="sit"
            lookDir={0.7}
            bruise
            expr={ex('Hessam', 'neutral')}
            speaking={speaker === 'Hessam'}
            headTilt={3}
            seed={5}
          />
          <path d="M230,552 Q420,526 620,552 L630,610 L220,610 Z" fill="#6c8fd1" stroke="#4a6bb0" strokeWidth={3} />
          <TeaCup x={712} y={516} />
          <Character
            name="Syiefa"
            x={syX}
            y={GY}
            walking={syWalk}
            lookDir={-0.8}
            expr={ex('Syiefa', 'worry')}
            speaking={speaker === 'Syiefa'}
            seed={8}
          />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={CAM3} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 4 : LUAR UKS (DISKUSI HIPNOTIS) =============================== */
const DEADPAN: Partial<Record<Name, Expr>> = {
  Syiefa: 'neutral',
  Hana: 'neutral',
  Rakha: 'neutral',
  Soraya: 'neutral',
  Halwa: 'blush',
};

const L4: Line[] = [
  /* 0 */ { who: 'Syiefa', text: 'jadi, hessam tuh kyk dihipnotis', e: { Syiefa: 'worry', Hana: 'shock', Rakha: 'shock', Soraya: 'shock', Halwa: 'shock' } },
  /* 1 */ { who: 'Hana', text: 'Hipnotis???', e: { Hana: 'shock', Syiefa: 'worry', Rakha: 'shock', Soraya: 'shock', Halwa: 'shock' } },
  /* 2 */ { who: 'Soraya', text: 'hah kayak apa itu', e: { Soraya: 'shock', Syiefa: 'worry', Hana: 'shock', Rakha: 'curious', Halwa: 'shock' } },
  /* 3 */ { who: 'Syiefa', text: 'hessam tuh dari awal ngga suka sama ara, tapi ada sesuatu yang bikin dia jatuh cinta berat', e: { Syiefa: 'worry' } },
  /* 4 */ { who: 'Syiefa', text: 'jadi dia berkelahi sama hirzi gegara hipnotis cinta buta', e: { Syiefa: 'worry', Hana: 'worry', Soraya: 'worry' } },
  /* 5 */ { who: 'Halwa', text: 'apakah seperti aku yang terhipnotis sama fathan???', e: { Halwa: 'blush', Syiefa: 'neutral', Hana: 'neutral', Rakha: 'neutral', Soraya: 'neutral' } },
  /* 6 */ { who: 'Syiefa', text: '', dur: 55, e: DEADPAN }, // semua berekspresi 😐 selain Halwa
  /* 7 */ { who: 'Halwa', text: 'ayuja buhan kam', e: { Halwa: 'worry', Syiefa: 'neutral', Hana: 'neutral', Rakha: 'neutral', Soraya: 'neutral' } },
  /* 8 */ { who: 'Rakha', text: 'oh ini mulai masuk akal', e: { Rakha: 'curious', Hana: 'curious', Soraya: 'curious', Syiefa: 'curious', Halwa: 'curious' } },
  /* 9 */ { who: 'Soraya', text: 'masuk akal apa rak?', e: { Soraya: 'curious', Rakha: 'curious' } },
  /* 10 */ { who: 'Rakha', text: 'semalam waktu mtk tl tuh', e: { Rakha: 'neutral' } },
  /* 11 */ { who: 'Rakha', text: 'aku ada melihat sesuatu hal aneh di hijab ara', e: { Rakha: 'curious', Hana: 'shock', Soraya: 'shock' } },
  /* 12 */ { who: 'Rakha', text: 'sebuah segitiga misterius gitu', e: { Rakha: 'curious', Hana: 'shock', Soraya: 'shock', Syiefa: 'shock', Halwa: 'shock' } },
  /* 13 */ { who: 'Hana', text: 'oh jangan2...', e: { Hana: 'shock' } },
  /* 14 */ { who: 'Hana', text: 'alat itu yang ngehipnotis hessam sama hirzi supaya jatuh cinta sama ara???', e: { Hana: 'shock', Rakha: 'curious', Soraya: 'shock', Syiefa: 'shock' } },
  /* 15 */ { who: 'Rakha', text: 'nah bisa jadi tuh', e: { Rakha: 'neutral' } },
  /* 16 */ { who: 'Soraya', text: 'kalo bener kenapa cuman hirzi sama hessam? kenapa kam kd rak', e: { Soraya: 'curious', Rakha: 'curious' } },
  /* 17 */ { who: 'Rakha', text: 'nah aku kd tahu jua', e: { Rakha: 'worry' } },
  /* 18 */ { who: 'Rakha', text: 'tapi sebelum itu aku handak nemui Azka dulu', e: { Rakha: 'neutral' } },
  /* 19 */ { who: 'Rakha', text: 'biasanya kalo udah ga masuk akal ini Azka bisa beri penjelasan', e: { Rakha: 'happy' } },
  /* 20 */ { who: 'Rakha', text: 'yang lebih ga masuk akal lagi', e: { Rakha: 'happy' } },
];
const I4 = 20;
const T4 = lineStarts(L4, I4, 'tight');
const D4 = totalLen(L4, I4, 'tight') + 20;

const POS4_X: Partial<Record<Name, number>> = {
  Syiefa: 470,
  Hana: 740,
  Rakha: 1010,
  Soraya: 1280,
  Halwa: 1540,
};

const Scene4: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L4, I4, 'tight');
  const syOut = prog(f, 0, I4);
  const syX = lerp(220, 470, eio(syOut));

  const camSegs: CamSeg[] = [{ t: 0, fn: () => ({ cx: 880, cy: 415, z: 1.15 }) }];
  L4.forEach((l, idx) => {
    const px = POS4_X[l.who] ?? 960;
    camSegs.push({ t: T4[idx], fn: () => ({ cx: cl(px, 620, 1340), cy: 415, z: 1.15 }), blend: 16 });
  });
  const cam = camBlend(f, camSegs, 900);

  const pos = (who: Name) => {
    if (who === 'Syiefa') return { x: syX, y: ht('Syiefa', syX, GY) };
    const x = POS4_X[who] ?? 900;
    return { x, y: ht(who, x, GY) };
  };

  return (
    <Scn fin={6} fout={6}>
      <Stage>
        <CamG cam={cam}>
          <OutsideUksBG />
          <Character name="Syiefa" x={syX} y={GY} walking={f < I4} lookDir={0.8} expr={ex('Syiefa', 'worry')} speaking={speaker === 'Syiefa'} seed={8} />
          <Character name="Hana" x={740} y={GY} lookDir={speaker === 'Syiefa' ? -0.7 : 0.4} expr={ex('Hana', 'shock')} speaking={speaker === 'Hana'} seed={12} />
          <Character name="Rakha" x={1010} y={GY} lookDir={speaker === 'Soraya' || speaker === 'Halwa' ? 0.7 : -0.6} expr={ex('Rakha', 'neutral')} speaking={speaker === 'Rakha'} seed={7} />
          <Character name="Soraya" x={1280} y={GY} lookDir={-0.7} expr={ex('Soraya', 'shock')} speaking={speaker === 'Soraya'} seed={13} />
          <Character name="Halwa" x={1540} y={GY} lookDir={-0.8} expr={ex('Halwa', 'shock')} speaking={speaker === 'Halwa'} seed={14} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 5 : LABORATORIUM =============================== */
const LabBG: React.FC = () => (
  <g>
    <rect x={-300} width={1900} height={720} fill="#e6edf2" />
    <rect x={-300} y={0} width={1900} height={85} fill="#64748b" />
    {/* jendela besar menunjukkan cuaca cerah */}
    {[120, 440].map((wx) => (
      <g key={wx}>
        <rect x={wx} y={130} width={220} height={190} rx={8} fill="#7dd3fc" stroke="#94a3b8" strokeWidth={7} />
        <circle cx={wx + 170} cy={175} r={22} fill="#fde047" />
        <ellipse cx={wx + 75} cy={190} rx={42} ry={16} fill="#fff" opacity={0.9} />
        <line x1={wx + 110} y1={130} x2={wx + 110} y2={320} stroke="#94a3b8" strokeWidth={5} />
      </g>
    ))}
    {/* lemari alat kimia */}
    <rect x={1020} y={140} width={210} height={330} rx={6} fill="#cbd5e1" stroke="#64748b" strokeWidth={5} />
    {[220, 310, 400].map((sy, r) => (
      <g key={r}>
        <rect x={1034} y={sy} width={182} height={8} fill="#64748b" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={1048 + i * 42} y={sy - 38} width={24} height={38} rx={5} fill={['#38bdf8', '#4ade80', '#f472b6', '#facc15'][(i + r) % 4]} />
        ))}
      </g>
    ))}
    {/* lantai */}
    <rect x={-300} y={470} width={1900} height={250} fill="#cbd5e1" />
    {[540, 620, 700].map((yy) => (
      <line key={yy} x1={-300} y1={yy} x2={1600} y2={yy} stroke="#94a3b8" strokeWidth={3} />
    ))}
    {/* meja praktikum + mikroskop */}
    <rect x={680} y={485} width={330} height={20} rx={5} fill="#334155" />
    <rect x={700} y={505} width={290} height={163} fill="#475569" />
    {/* mikroskop */}
    <g transform="translate(830,485)">
      <rect x={-32} y={-10} width={64} height={10} rx={3} fill="#1e293b" />
      <path d="M12,-10 Q32,-45 8,-78" stroke="#334155" strokeWidth={10} fill="none" strokeLinecap="round" />
      <rect x={-18} y={-38} width={34} height={6} fill="#64748b" />
      <rect x={-8} y={-92} width={16} height={42} rx={3} transform="rotate(-22 0 -70)" fill="#0f172a" />
      <rect x={-12} y={-102} width={12} height={16} transform="rotate(-22 0 -70)" fill="#94a3b8" />
    </g>
  </g>
);

const L5: Line[] = [
  /* 0 */ { who: 'Rakha', text: 'Az', e: { Rakha: 'worry', Azka: 'neutral' } },
  /* 1 */ { who: 'Rakha', text: 'kam tahulah hessam lwn hirzi bekelahi', e: { Rakha: 'worry', Azka: 'curious' } },
  /* 2 */ { who: 'Azka', text: 'hah, gimana ceritanya jir', e: { Azka: 'shock', Rakha: 'neutral' } },
  /* 3 */ { who: 'Rakha', text: 'intinya, kelahi ngerebutin ara', e: { Rakha: 'neutral', Azka: 'shock' } },
  /* 4 */ { who: 'Azka', text: 'kegilaan, kd percaya aku', e: { Azka: 'sinis', Rakha: 'neutral' } },
  /* 5 */ { who: 'Rakha', text: 'mau kam kd percaya kdpp', e: { Rakha: 'neutral', Azka: 'sinis' } },
  /* 6 */ { who: 'Rakha', text: 'hessam nya aja di uks', e: { Rakha: 'worry', Azka: 'shock' } },
  /* 7 */ { who: 'Azka', text: 'yaudah deh aku percaya', e: { Azka: 'neutral', Rakha: 'neutral' } },
  /* 8 */ { who: 'Rakha', text: 'nah, kami punya teori', e: { Rakha: 'curious', Azka: 'curious' } },
  /* 9 */ { who: 'Rakha', text: 'kalo si ara ini punya alat tertentu ngebuat orang disekitarnya jadi suka sama dia', e: { Rakha: 'curious', Azka: 'curious' } },
  /* 10 */ { who: 'Azka', text: 'masuk akal, tapi ada yang kureng disitu', e: { Azka: 'curious', Rakha: 'curious' } },
  /* 11 */ { who: 'Azka', text: 'harusnya kamu juga suka, kok engga?', e: { Azka: 'curious', Rakha: 'curious' } },
  /* 12 */ { who: 'Azka', text: 'oh jangan2, alat yang dipake itu kayak ada settingannya', e: { Azka: 'shock', Rakha: 'curious' } },
  /* 13 */ { who: 'Azka', text: 'mungkin, ara mau cowo jomblo', e: { Azka: 'curious', Rakha: 'shock' } },
  /* 14 */ { who: 'Azka', text: 'dan yang dia dapat hampir semua cowo jomblo, ya gasih?', e: { Azka: 'happy', Rakha: 'curious' } },
  /* 15 */ { who: 'Rakha', text: 'kd tau', e: { Rakha: 'worry', Azka: 'happy' } },
  /* 16 */ { who: 'Azka', text: 'berarti iya to', e: { Azka: 'happy', Rakha: 'neutral' } },
  /* 17 */ { who: 'Azka', text: 'kita harus bikin council', e: { Azka: 'angry', Rakha: 'shock' } },
  /* 18 */ { who: 'Azka', text: 'bahaya kalo cowo2 jomblo meratukan 1 cewe', e: { Azka: 'worry', Rakha: 'worry' } },
  /* 19 */ { who: 'Azka', text: 'Rak, ikut aku. kita rapat dadakan sama rifky', e: { Azka: 'angry', Rakha: 'shock' } },
  /* 20 */ { who: 'Rakha', text: 'wow sekarang banget yah', e: { Rakha: 'shock', Azka: 'angry' } },
];
const I5 = 35;
const T5 = lineStarts(L5, I5, 'tight');
const D5 = totalLen(L5, I5, 'tight');

const Scene5: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L5, I5, 'tight');
  const runP = prog(f, 0, I5);
  const rkX = lerp(-120, 520, eio(runP));
  const stopped = f >= I5;

  // kamera terpusat ke Rakha di dialog terakhir agar pas saat cut mendadak ke Scene 6
  const cam = camBlend(f, [
    { t: 0, fn: () => ({ cx: 700, cy: 410, z: 1.15 }) },
    { t: T5[20], fn: () => ({ cx: 530, cy: 405, z: 1.55 }), blend: 12 },
  ]);

  const pos = (who: Name) =>
    who === 'Rakha' ? { x: rkX, y: ht('Rakha', rkX, GY) } : { x: 920, y: ht('Azka', 920, GY) };

  return (
    <Scn fin={6} fout={0}>
      <Stage>
        <CamG cam={cam}>
          <LabBG />
          <Character
            name="Rakha"
            x={rkX}
            y={GY}
            running={!stopped}
            lean={!stopped ? 8 : 0}
            lookDir={0.8}
            expr={ex('Rakha', 'worry')}
            speaking={speaker === 'Rakha'}
            seed={7}
          />
          <Character
            name="Azka"
            x={920}
            y={GY}
            lookDir={f < T5[1] ? 0 : -0.8}
            headTilt={f < T5[1] ? 12 : 0}
            armL={f < T5[1] ? 52 : undefined}
            expr={ex('Azka', 'neutral')}
            speaking={speaker === 'Azka'}
            seed={15}
          />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 6 : RUANG RAPAT DETEKTIF (SUDDENLY) =============================== */
const L6: Line[] = [
  /* 0 */ { who: 'Rifky', text: 'Jadi Az, ini beapa', e: { Rifky: 'curious', Azka: 'neutral', Rakha: 'neutral', Andre: 'curious' } },
  /* 1 */ { who: 'Azka', text: 'kyk yg kubilang tadi', e: { Azka: 'neutral', Rifky: 'curious', Rakha: 'neutral', Andre: 'curious' } },
  /* 2 */ { who: 'Rifky', text: 'ya apa anjir', e: { Rifky: 'angry', Azka: 'neutral', Rakha: 'neutral', Andre: 'worry' } },
  /* 3 */ { who: 'Andre', text: 'sorry nih rasya rasyid, kok aku ikutan juga ya..?', e: { Andre: 'worry', Azka: 'happy', Rifky: 'neutral', Rakha: 'neutral' } },
  /* 4 */ { who: 'Azka', text: 'gapapa biar tambah seru', e: { Azka: 'happy', Andre: 'worry', Rifky: 'neutral', Rakha: 'neutral' } },
  /* 5 */ { who: 'Rifky', text: 'oke aku paham, pasti masalahnya besar ya', e: { Rifky: 'curious', Azka: 'worry', Andre: 'curious', Rakha: 'worry' } },
  /* 6 */ { who: 'Azka', text: 'banget, karena semua cowo jomblo pada meratukan ara', e: { Azka: 'angry', Rifky: 'shock', Andre: 'shock', Rakha: 'worry' } },
  /* 7 */ { who: 'Rifky', text: '', dur: 45, e: { Rifky: 'shock', Andre: 'shock', Azka: 'angry', Rakha: 'worry' } }, // Rifky & Andre kaget
  /* 8 */ { who: 'Rifky', text: 'waduh gimana yah', e: { Rifky: 'worry', Andre: 'worry', Azka: 'neutral', Rakha: 'neutral' } },
  /* 9 */ { who: 'Rifky', text: 'apa yang harus dilakukan', e: { Rifky: 'curious', Andre: 'worry' } },
  /* 10 */ { who: 'Azka', text: 'atau kita harus ngelawan mereka', e: { Azka: 'angry', Rifky: 'worry', Andre: 'shock' } },
  /* 11 */ { who: 'Rifky', text: 'gila ai lagi, habis tenaga kita bedahulu', e: { Rifky: 'worry', Azka: 'neutral', Andre: 'worry' } },
  /* 12 */ { who: 'Rakha', text: 'oh atau kita pake mata2, targetin ara untuk ambil alat segitiga misterius di hijabnya', e: { Rakha: 'happy', Azka: 'curious', Rifky: 'curious', Andre: 'curious' } },
  /* 13 */ { who: 'Rifky', text: 'eee yaudah deh, tapi siapa', e: { Rifky: 'curious', Andre: 'curious', Azka: 'happy', Rakha: 'happy' } },
  /* 14 */ { who: 'Andre', text: 'siapa tuh', e: { Andre: 'curious', Azka: 'happy', Rifky: 'neutral', Rakha: 'happy' } },
  /* 15 */ { who: 'Azka', text: 'Andre', e: { Azka: 'happy', Andre: 'shock', Rifky: 'happy', Rakha: 'happy' } },
  /* 16 */ { who: 'Azka', text: 'selamat yah', e: { Azka: 'happy', Andre: 'shock', Rifky: 'happy', Rakha: 'happy' } },
  /* 17 */ { who: 'Andre', text: 'aduh ai kena lagi aku 😭', e: { Andre: 'cry', Azka: 'happy', Rifky: 'happy', Rakha: 'happy' } },
  /* 18 */ { who: 'Rakha', text: 'tapi kalo misal nih', e: { Rakha: 'worry', Azka: 'curious', Rifky: 'curious', Andre: 'sad' } },
  /* 19 */ { who: 'Rakha', text: 'buhan jomblo nyerang gimana', e: { Rakha: 'worry', Azka: 'curious', Rifky: 'curious', Andre: 'worry' } },
  /* 20 */ { who: 'Rifky', text: 'kita bikin prajurit', e: { Rifky: 'happy', Azka: 'curious', Rakha: 'curious', Andre: 'curious' } },
  /* 21 */ { who: 'Azka', text: 'siapa aja..?', e: { Azka: 'curious', Rifky: 'happy' } },
  /* 22 */ { who: 'Rifky', text: 'nahhh...', e: { Rifky: 'happy', Azka: 'curious', Rakha: 'curious', Andre: 'curious' } },
];
const T6 = lineStarts(L6, 0, 'tight');
const D6 = totalLen(L6, 0, 'tight');

// Meja bundar dengan 4 anggota: kamera z=1.22 memuat 3 orang & terpusat ke pembicara aktif
const POS6_X: Partial<Record<Name, number>> = {
  Rakha: 360,
  Azka: 650,
  Andre: 940,
  Rifky: 1230,
};

const Scene6: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L6, 0, 'tight');
  const camSegs: CamSeg[] = [{ t: 0, fn: () => ({ cx: 950, cy: 405, z: 1.22 }) }];
  L6.forEach((l, idx) => {
    const px = POS6_X[l.who] ?? 780;
    camSegs.push({ t: T6[idx], fn: () => ({ cx: cl(px, 520, 1080), cy: 405, z: 1.22 }), blend: 14 });
  });
  const cam = camBlend(f, camSegs, 700);

  const pos = (who: Name) => {
    const x = POS6_X[who] ?? 780;
    return { x, y: ht(who, x, GY, 1, 'sit') };
  };

  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <defs>
          <radialGradient id="detectiveCone" cx="50%" cy="15%" r="75%">
            <stop offset="0" stopColor="#fef08a" stopOpacity={0.38} />
            <stop offset="0.55" stopColor="#fde047" stopOpacity={0.1} />
            <stop offset="1" stopColor="#000" stopOpacity={0} />
          </radialGradient>
        </defs>
        <CamG cam={cam}>
          {/* ruang gelap ala detektif */}
          <rect x={-400} width={2400} height={720} fill="#0b0d13" />
          <rect x={-400} y={530} width={2400} height={190} fill="#141821" />
          {/* lampu gantung tunggal di atas tengah */}
          <line x1={795} y1={0} x2={795} y2={115} stroke="#475569" strokeWidth={5} />
          <path d="M745,145 Q795,105 845,145 Z" fill="#334155" stroke="#64748b" strokeWidth={3} />
          <ellipse cx={795} cy={147} rx={22} ry={8} fill="#fef9c3" />
          <polygon points="750,145 840,145 1420,720 170,720" fill="url(#detectiveCone)" />

          {/* 4 anggota duduk mengelilingi meja */}
          <Character name="Rakha" x={360} y={GY} pose="sit" lookDir={0.8} expr={ex('Rakha', 'neutral')} speaking={speaker === 'Rakha'} seed={7} />
          <Character name="Azka" x={650} y={GY} pose="sit" lookDir={speaker === 'Rifky' || speaker === 'Andre' ? 0.6 : -0.5} expr={ex('Azka', 'neutral')} speaking={speaker === 'Azka'} seed={15} />
          <Character name="Andre" x={940} y={GY} pose="sit" lookDir={speaker === 'Rifky' ? 0.6 : -0.6} expr={ex('Andre', 'curious')} speaking={speaker === 'Andre'} seed={16} />
          <Character name="Rifky" x={1230} y={GY} pose="sit" lookDir={-0.8} expr={ex('Rifky', 'curious')} speaking={speaker === 'Rifky'} seed={17} />

          {/* meja bundar cokelat di depan */}
          <ellipse cx={795} cy={535} rx={540} ry={58} fill="#7c4a26" stroke="#4a2a12" strokeWidth={5} />
          <ellipse cx={795} cy={527} rx={525} ry={48} fill="#9a5f34" />
          <rect x={765} y={575} width={60} height={145} fill="#4a2a12" />
          {/* berkas & foto segitiga di atas meja */}
          <rect x={680} y={512} width={75} height={26} rx={3} transform="rotate(-6 715 525)" fill="#f8fafc" stroke="#cbd5e1" strokeWidth={2} />
          <polygon points="717,517 708,532 726,532" fill="#9ca3af" />
          <rect x={830} y={515} width={80} height={24} rx={3} transform="rotate(8 870 525)" fill="#fef3c7" stroke="#d97706" strokeWidth={1.5} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 7 : LORONG KELAS ATAS (SUDDENLY) =============================== */
const L7: Line[] = [
  /* 0 */ { who: 'Niko', text: 'febri, kamu ngerasa ada aura2 yang memanggil nama kita kd', e: { Niko: 'curious', Febri: 'neutral' } },
  /* 1 */ { who: 'Febri', text: 'hmm apa yah', e: { Febri: 'curious', Niko: 'curious' } },
  /* 2 */ { who: 'Febri', text: 'eee aku mah ga ngerasain apa-apa', e: { Febri: 'happy', Niko: 'curious' } },
];
const T7 = lineStarts(L7, 0, 'tight');
const D7 = totalLen(L7, 0, 'tight') + 20;
const CAM7: Cam = { cx: 640, cy: 405, z: 1.15 };

const Scene7: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L7, 0, 'tight');
  const pos = (who: Name) =>
    who === 'Niko' ? { x: 480, y: ht('Niko', 480, GY) } : { x: 800, y: ht('Febri', 800, GY) };

  return (
    <Scn fin={0} fout={0}>
      <Stage>
        <defs>
          <radialGradient id="auraNiko" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#818cf8" stopOpacity={0.5} />
            <stop offset="1" stopColor="#6366f1" stopOpacity={0} />
          </radialGradient>
        </defs>
        <CamG cam={CAM7}>
          {/* langit cerah lorong lantai atas */}
          <rect x={-300} width={1900} height={720} fill="#7dd3fc" />
          {/* atap bangunan seberang */}
          <polygon points="720,330 1380,330 1440,410 660,410" fill="#dc2626" />
          <rect x={700} y={410} width={700} height={140} fill="#fef3c7" />
          {/* dinding kelas atas */}
          <rect x={-300} y={0} width={960} height={470} fill="#f5ebe0" />
          <rect x={80} y={120} width={115} height={350} rx={6} fill="#b9835a" stroke="#7c5233" strokeWidth={6} />
          <rect x={260} y={150} width={130} height={150} rx={6} fill="#bae6fd" stroke="#94a3b8" strokeWidth={6} />
          <rect x={450} y={150} width={130} height={150} rx={6} fill="#bae6fd" stroke="#94a3b8" strokeWidth={6} />
          <rect x={-300} y={0} width={1900} height={92} fill="#7c6f64" />
          {/* tiang & railing koridor atas */}
          <rect x={630} y={92} width={36} height={378} fill="#d6c7b8" stroke="#a89888" strokeWidth={3} />
          <rect x={666} y={395} width={900} height={12} fill="#64748b" />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={690 + i * 70} y={395} width={8} height={75} fill="#64748b" />
          ))}
          {/* lantai */}
          <rect x={-300} y={470} width={1900} height={250} fill="#e2dcd2" />
          {[540, 620, 700].map((yy) => (
            <line key={yy} x1={-300} y1={yy} x2={1600} y2={yy} stroke="#cbc3b6" strokeWidth={3} />
          ))}

          {/* aura ungu halus di sekitar Niko */}
          <ellipse cx={480} cy={470} rx={125 + Math.sin(f * 0.25) * 12} ry={190} fill="url(#auraNiko)" />

          <Character name="Niko" x={480} y={GY} lookDir={0.8} expr={ex('Niko', 'curious')} speaking={speaker === 'Niko'} seed={18} />
          <Character name="Febri" x={800} y={GY} lookDir={-0.8} expr={ex('Febri', 'neutral')} speaking={speaker === 'Febri'} seed={19} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={CAM7} pos={pos} />
    </Scn>
  );
};

/* =============================== SCENE 8 : BELAKANG SEKOLAH - ARA LOVERS COUNCIL =============================== */
const GY8 = 660;
const L8: Line[] = [
  /* 0 */ { who: 'Ara', text: 'ini kenapa aku diratukan ya?', e: { Ara: 'worry', Hafizh: 'happy', Raihan: 'blush', Syauqi: 'happy', Aril: 'blush' } },
  /* 1 */ { who: 'Hafizh', text: 'Araa~', e: { Hafizh: 'blush', Ara: 'worry' } },
  /* 2 */ { who: 'Hafizh', text: 'lihat otot tangan abang', e: { Hafizh: 'happy', Ara: 'sinis' } },
  /* 3 */ { who: 'Ara', text: 'ih paansi', e: { Ara: 'sinis', Hafizh: 'happy' } },
  /* 4 */ { who: 'Hafizh', text: 'ih jangan gitu dong', e: { Hafizh: 'worry', Ara: 'sinis' } },
  /* 5 */ { who: 'Hafizh', text: 'nih liat, abang berhasil bikin mereka tidak saling bertarung', e: { Hafizh: 'happy', Ara: 'curious' } },
  /* 6 */ { who: 'Hafizh', text: 'walaupun mereka semua suka sama kamu aja', e: { Hafizh: 'happy', Ara: 'worry' } },
  /* 7 */ { who: 'Raihan', text: 'Araaa aku sukaa kamuu plis jawab akuu', e: { Raihan: 'blush', Ara: 'shock' } },
  /* 8 */ { who: 'Syauqi', text: '', dur: 55, e: { Syauqi: 'happy', Ara: 'worry' } }, // Syauqi melambai
  /* 9 */ { who: 'Aril', text: 'Ara-channnn~~~!!!!', big: true, e: { Aril: 'blush', Ara: 'shock' } },
  /* 10 */ { who: 'Aril', text: 'Kawaiiii desuneee~~~!!!!!', big: true, e: { Aril: 'blush', Ara: 'shock' } },
  /* 11 */ { who: 'Hafizh', text: 'keknya kita dirikan sebuah council yang keren', e: { Hafizh: 'happy', Ara: 'worry' } },
  /* 12 */ { who: 'Hafizh', text: 'Yakni...', e: { Hafizh: 'happy', Ara: 'worry' } },
  /* 13 */ { who: 'Hafizh', text: 'ARA LOVERS COUNCILLL!!!', big: true, e: { Hafizh: 'happy', Ara: 'shock', Raihan: 'happy', Syauqi: 'happy', Aril: 'happy' } },
  /* 14 */ { who: 'Ara', text: 'plis stop deh..', e: { Ara: 'cry', Hafizh: 'happy' } },
];
const I8 = 75; // 2.5 detik kamera zoom-out dulu memperlihatkan kerumunan, lalu zoom-in dan dialog mulai
const T8 = lineStarts(L8, I8, 'tight');
const D8 = totalLen(L8, I8, 'tight') + 20;

const SIMPS = [
  { x: 350, y: 515, s: 0.42, seed: 1 },
  { x: 430, y: 520, s: 0.45, seed: 2 },
  { x: 520, y: 512, s: 0.4, seed: 3 },
  { x: 610, y: 522, s: 0.46, seed: 4 },
  { x: 700, y: 514, s: 0.42, seed: 5 },
  { x: 790, y: 520, s: 0.45, seed: 6 },
  { x: 880, y: 512, s: 0.41, seed: 7 },
  { x: 960, y: 522, s: 0.46, seed: 8 },
  { x: 1050, y: 516, s: 0.43, seed: 9 },
  { x: 1140, y: 520, s: 0.45, seed: 10 },
  { x: 1230, y: 514, s: 0.42, seed: 11 },
  { x: 1320, y: 522, s: 0.45, seed: 12 },
];

const SunnyAlleyBG: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="skySunny8" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#38bdf8" />
        <stop offset="1" stopColor="#bae6fd" />
      </linearGradient>
    </defs>
    <rect x={-800} width={2900} height={720} fill="url(#skySunny8)" />
    {/* matahari & awan cerah */}
    <circle cx={1120} cy={95} r={44} fill="#fde047" />
    <ellipse cx={260} cy={85} rx={75} ry={24} fill="#fff" opacity={0.9} />
    <ellipse cx={740} cy={75} rx={85} ry={26} fill="#fff" opacity={0.9} />
    {/* bangunan belakang sekolah */}
    <rect x={-800} y={135} width={2900} height={385} fill="#d6d3d1" />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={-700 + i * 220} y={175} width={110} height={120} fill="#93c5fd" stroke="#78716c" strokeWidth={4} />
    ))}
    <rect x={-800} y={470} width={2900} height={14} fill="#a8a29e" />
    {Array.from({ length: 40 }).map((_, i) => (
      <rect key={i} x={-800 + i * 70} y={400} width={6} height={80} fill="#78716c" />
    ))}
    <rect x={-800} y={410} width={2900} height={6} fill="#78716c" />
    <rect x={-800} y={500} width={2900} height={220} fill="#a8a29e" />
  </g>
);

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

const Scene8: React.FC = () => {
  const { f, within, line, speaker, ex } = useLine(L8, I8, 'tight');

  // kamera: awal zoom-out memperlihatkan area penuh jomblo, lalu zoom-in saat dialog dimulai
  const cam = camBlend(f, [
    { t: 0, fn: () => ({ cx: 680, cy: 380, z: 0.88 }) },
    { t: I8 - 15, fn: () => ({ cx: 430, cy: 405, z: 1.25 }), blend: 25 },
    { t: T8[7], fn: () => ({ cx: 920, cy: 425, z: 1.25 }), blend: 16 },
    { t: T8[11], fn: () => ({ cx: 470, cy: 405, z: 1.25 }), blend: 16 },
  ]);

  const syWave = f >= T8[8] && f < T8[9];
  const syArmL = syWave ? 150 + 22 * Math.sin(f * 0.5) : undefined;
  const hafizhFlex = f >= T8[2] && f < T8[3];

  const pos = (who: Name) => {
    if (who === 'Ara') return { x: 350, y: ht('Ara', 350, GY8 - 40, 1, 'sit') };
    if (who === 'Hafizh') return { x: 540, y: ht('Hafizh', 540, GY8) };
    if (who === 'Raihan') return { x: 820, y: ht('Raihan', 820, GY8) };
    if (who === 'Syauqi') return { x: 1010, y: ht('Syauqi', 1010, GY8) };
    return { x: 1200, y: ht('Aril', 1200, GY8) };
  };

  return (
    <Scn fin={0} fout={6}>
      <Stage>
        <CamG cam={cam}>
          <SunnyAlleyBG />

          {/* kerumunan siluet pria SMA abu-abu hitam yang melompat & mengangkat tangan */}
          {SIMPS.map((s, idx) => {
            const jump = Math.abs(Math.sin(f * 0.22 + s.seed)) * 18;
            return (
              <g key={idx} transform={`translate(0,${-jump})`} style={{ filter: 'brightness(0.45)' }}>
                <Silhouette x={s.x} y={s.y} s={s.s} girl={false} seed={s.seed} />
                {/* tangan terangkat menyerukan Ara */}
                <rect
                  x={s.x - 16 * s.s}
                  y={s.y - 265 * s.s}
                  width={9 * s.s}
                  height={62 * s.s}
                  rx={4}
                  fill="#4b5563"
                  opacity={0.75}
                />
                <rect
                  x={s.x + 8 * s.s}
                  y={s.y - 265 * s.s}
                  width={9 * s.s}
                  height={62 * s.s}
                  rx={4}
                  fill="#4b5563"
                  opacity={0.75}
                />
              </g>
            );
          })}

          {/* Tiang + Hirzi terikat di kiri jauh */}
          <rect x={112} y={240} width={26} height={420} rx={4} fill="#6b4226" stroke="#3e2412" strokeWidth={3} />
          <Character name="Hirzi" x={125} y={GY8} expr="angry" armL={-15} armR={15} lookDir={0.8} seed={3} />
          {/* tali melilit tiang & Hirzi */}
          {[430, 465, 500, 535].map((ry) => (
            <rect key={ry} x={84} y={ry} width={82} height={10} rx={4} fill="#d97706" stroke="#78350f" strokeWidth={2} />
          ))}

          {/* Singgasana megah + Ara (dengan segitiga misterius di hijab) */}
          <Throne x={350} y={GY8} />
          <Character
            name="Ara"
            x={350}
            y={GY8 - 40}
            pose="sit"
            lookDir={0.5}
            triangle
            expr={ex('Ara', 'worry')}
            speaking={speaker === 'Ara'}
            seed={1}
          />

          {/* Hafizh berdiri di samping Ara */}
          <Character
            name="Hafizh"
            x={540}
            y={GY8}
            lookDir={-0.6}
            armL={hafizhFlex ? 125 : undefined}
            armR={hafizhFlex ? -125 : undefined}
            expr={ex('Hafizh', 'happy')}
            speaking={speaker === 'Hafizh'}
            seed={6}
          />

          {/* Raihan, Syauqi, Aril di barisan depan pengagum */}
          <Character name="Raihan" x={820} y={GY8} lookDir={-0.9} expr={ex('Raihan', 'blush')} speaking={speaker === 'Raihan'} seed={10} />
          <Character name="Syauqi" x={1010} y={GY8} lookDir={-0.9} armL={syArmL} expr={ex('Syauqi', 'happy')} seed={4} />
          <Character name="Aril" x={1200} y={GY8} lookDir={-0.9} armL={135} armR={-135} expr={ex('Aril', 'blush')} speaking={speaker === 'Aril'} seed={20} />
        </CamG>
      </Stage>
      <Talk line={line} within={within} cam={cam} pos={pos} />
    </Scn>
  );
};

/* =============================== END CARD =============================== */
const EndCard5: React.FC = () => {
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
        <div style={{ marginTop: 16, fontSize: 34, color: '#86efac', fontWeight: 700 }}>Segitiga Misterius • Episode 5</div>
      </AbsoluteFill>
    </Scn>
  );
};

/* =============================== TIMELINE =============================== */
type K = 'title' | 'b1' | 's1' | 's2' | 's3' | 's4' | 'b2' | 's5' | 's6' | 's7' | 's8' | 'end';
const order: K[] = ['title', 'b1', 's1', 's2', 's3', 's4', 'b2', 's5', 's6', 's7', 's8', 'end'];
const D: Record<K, number> = {
  title: sec(4),
  b1: sec(2), // jeda gelap 2 detik setelah opening
  s1: D1,
  s2: D2,
  s3: D3,
  s4: D4,
  b2: sec(2), // jeda gelap 2 detik sebelum scene 5 (lab)
  s5: D5,
  s6: D6,
  s7: D7,
  s8: D8,
  end: sec(3),
};
const START = {} as Record<K, number>;
let acc = 0;
for (const k of order) {
  START[k] = acc;
  acc += D[k];
}
export const TOTAL_FRAMES_EP5 = acc;

export const Episode5: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: FONT }}>
    <Sequence from={START.title} durationInFrames={D.title}>
      <TitleCard5 />
    </Sequence>
    <Sequence from={START.b1} durationInFrames={D.b1}>
      <BlackScene />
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
    <Sequence from={START.b2} durationInFrames={D.b2}>
      <BlackScene />
    </Sequence>
    <Sequence from={START.s5} durationInFrames={D.s5}>
      <Scene5 />
    </Sequence>
    <Sequence from={START.s6} durationInFrames={D.s6}>
      <Scene6 />
    </Sequence>
    <Sequence from={START.s7} durationInFrames={D.s7}>
      <Scene7 />
    </Sequence>
    <Sequence from={START.s8} durationInFrames={D.s8}>
      <Scene8 />
    </Sequence>
    <Sequence from={START.end} durationInFrames={D.end}>
      <EndCard5 />
    </Sequence>
  </AbsoluteFill>
);
