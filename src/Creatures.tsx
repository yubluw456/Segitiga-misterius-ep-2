import React from 'react';
import { useCurrentFrame } from 'remotion';

/* =====================================================================
   MONSTER PINK  (digambar mengikuti gambar referensi)
   - leher 4 segmen yang melengkung sendiri-sendiri
   - kepala bisa miring, pupil putih bisa bergerak, TIDAK bisa kedip
   - mulut bisa terbuka panjang sampai ke leher + laser ke langit
   - sepasang lengan menancap ke tanah, 1 pasang kaki kecil menghadap belakang
   Titik (x, y) = tanah di bawah tengah badan.
   ===================================================================== */
const SEGS = [
  { h: 73, wb: 176, wt: 183 },
  { h: 102, wb: 183, wt: 150 },
  { h: 90, wb: 150, wt: 118 },
  { h: 117, wb: 118, wt: 60 },
];
const NECK = '#cf8aa5';
const NECK_D = '#a8607d';
const ARM = '#d04567';
const HEAD = '#ffcbe6';

const LEFT_ARM =
  'M500,708 C440,720 380,716 330,650 C310,620 300,598 288,598 C240,610 200,690 188,760 C176,850 180,1000 205,1130 L222,1232 C240,1180 290,1000 320,780 C335,762 360,770 400,785 C440,792 470,790 500,780 Z';
const LEFT_LEG =
  'M478,1130 L478,1052 C470,1020 440,1000 405,1002 C360,1015 345,1070 348,1150 L352,1232 C380,1160 430,1130 500,1130 Z';

export const PinkMonster: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lookX?: number; // -1 kiri .. 1 kanan (pupil)
  lookY?: number;
  neckBend?: number; // derajat total lengkung leher (negatif = ke kiri)
  headTilt?: number;
  mouthOpen?: number; // 0..1 (1 = rahang sampai leher)
  laser?: number; // 0..1 sinar laser ke langit
  armLift?: number; // derajat angkat/serang lengan
  walk?: boolean;
  seed?: number;
}> = ({
  x,
  y,
  scale = 0.4,
  lookX = 0,
  lookY = 0,
  neckBend = 0,
  headTilt = 0,
  mouthOpen = 0,
  laser = 0,
  armLift = 0,
  walk = false,
  seed = 0,
}) => {
  const f = useCurrentFrame();
  const angs = SEGS.map((_, i) => neckBend / 4 + Math.sin(f * 0.045 + i * 0.9 + seed) * 3.2);
  const headExtra = headTilt + Math.sin(f * 0.07 + seed) * 2;

  // posisi kepala (untuk laser)
  let ang = 0;
  let px = 640;
  let py = 700;
  SEGS.forEach((s, i) => {
    ang += angs[i];
    const r = (ang * Math.PI) / 180;
    px += Math.sin(r) * s.h;
    py -= Math.cos(r) * s.h;
  });
  const hr = ((ang + headExtra) * Math.PI) / 180;
  const dy = 300 * mouthOpen;
  const ly = -72 + dy * 0.55;
  const mxW = px - ly * Math.sin(hr);
  const myW = py + ly * Math.cos(hr);

  const jx = Math.sin(f * 1.3 + seed) * 0.6;
  const px1 = lookX * 9 + jx;
  const py1 = lookY * 9;

  const eye = (cx: number) => (
    <g>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * 40}
            y1={-130 + Math.sin(a) * 48}
            x2={cx + Math.cos(a) * 56}
            y2={-130 + Math.sin(a) * 66}
            stroke="#c0304f"
            strokeWidth={1.8}
            opacity={0.55}
          />
        );
      })}
      <ellipse cx={cx} cy={-130} rx={34} ry={42} fill="#050505" />
      <circle cx={cx} cy={-130} r={19} fill="none" stroke="#fff" strokeWidth={2} />
      <circle cx={cx + px1} cy={-130 + py1} r={7} fill={laser > 0.2 ? '#ff6b8b' : '#fff'} />
    </g>
  );

  const y0 = -72 + dy;
  const head = (
    <g transform={`rotate(${headExtra})`}>
      <ellipse cx={0} cy={-113} rx={95} ry={118} fill={HEAD} stroke="#e29bc0" strokeWidth={2} />
      <ellipse cx={-45} cy={-92} rx={40} ry={13} fill="#c46a97" opacity={0.35} />
      <ellipse cx={46} cy={-92} rx={40} ry={13} fill="#c46a97" opacity={0.35} />
      {eye(-45)}
      {eye(46)}
      {mouthOpen < 0.03 ? (
        <path d="M-75,-72 Q0,-20 77,-72 Q76,-30 0,-13 Q-72,-30 -75,-72 Z" fill="#050505" />
      ) : (
        <g>
          <polygon points={`-75,-72 77,-72 62,${y0} -62,${y0}`} fill="#1a0510" />
          {Array.from({ length: 7 }).map((_, i) => (
            <polygon
              key={i}
              points={`${-66 + i * 22},-72 ${-48 + i * 22},-72 ${-57 + i * 22},-44`}
              fill="#f3e8d0"
            />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <polygon
              key={i}
              points={`${-55 + i * 22},${y0} ${-37 + i * 22},${y0} ${-46 + i * 22},${y0 - 30}`}
              fill="#f3e8d0"
            />
          ))}
          <path
            d={`M-66,${y0} Q-72,${y0 + 62} 0,${y0 + 92} Q72,${y0 + 62} 66,${y0} Z`}
            fill={HEAD}
            stroke="#e29bc0"
            strokeWidth={2}
          />
        </g>
      )}
    </g>
  );

  const neck = (i: number): React.ReactNode => {
    if (i >= SEGS.length) return head;
    const s = SEGS[i];
    return (
      <g transform={`rotate(${angs[i]})`}>
        <polygon
          points={`${-s.wb / 2},0 ${s.wb / 2},0 ${s.wt / 2},${-s.h} ${-s.wt / 2},${-s.h}`}
          fill={NECK}
          stroke={NECK_D}
          strokeWidth={2}
        />
        {i < 3 && (
          <>
            <polygon points={`${-s.wt / 2},${-s.h} ${-s.wt / 2 - 16},${-s.h} ${-s.wt / 2 + 2},${-s.h + 18}`} fill={NECK} />
            <polygon points={`${s.wt / 2},${-s.h} ${s.wt / 2 + 16},${-s.h} ${s.wt / 2 - 2},${-s.h + 18}`} fill={NECK} />
          </>
        )}
        <g transform={`translate(0,${-s.h})`}>{neck(i + 1)}</g>
      </g>
    );
  };

  const legY = walk ? Math.sin(f * 0.5 + seed) * 6 : 0;

  return (
    <g transform={`translate(${x},${y}) scale(${scale}) translate(-640,-1230)`}>
      <ellipse cx={640} cy={1236} rx={400} ry={22} fill="#000" opacity={0.2} />
      {/* kaki kecil (menghadap belakang) */}
      <g transform={`translate(0,${legY})`}>
        <path d={LEFT_LEG} fill={ARM} />
        <g transform="translate(1280,0) scale(-1,1)">
          <path d={LEFT_LEG} fill={ARM} />
        </g>
      </g>
      {/* lengan penopang (menancap ke tanah) */}
      <g transform={`rotate(${armLift} 500 745)`}>
        <path d={LEFT_ARM} fill={ARM} />
      </g>
      <g transform="translate(1280,0) scale(-1,1)">
        <g transform={`rotate(${armLift} 500 745)`}>
          <path d={LEFT_ARM} fill={ARM} />
        </g>
      </g>
      {/* leher 4 segmen + kepala */}
      <g transform="translate(640,700)">{neck(0)}</g>
      {/* badan */}
      <rect x={475} y={700} width={327} height={432} rx={38} fill={NECK} stroke={NECK_D} strokeWidth={2} />
      {[
        [540, 790, 14],
        [740, 900, 18],
        [600, 1040, 12],
        [700, 760, 9],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#b5738f" opacity={0.5} />
      ))}
      {laser > 0 && (
        <g opacity={laser}>
          <polygon points={`${mxW - 26},${myW} ${mxW + 26},${myW} ${mxW + 80},-3000 ${mxW - 80},-3000`} fill="#ff2d55" opacity={0.55} />
          <polygon points={`${mxW - 10},${myW} ${mxW + 10},${myW} ${mxW + 26},-3000 ${mxW - 26},-3000`} fill="#fff" />
          <circle cx={mxW} cy={myW} r={46 + Math.sin(f) * 6} fill="#ff2d55" opacity={0.6} />
        </g>
      )}
    </g>
  );
};

/* =====================================================================
   ALIEN
   ===================================================================== */
export const Alien: React.FC<{
  x: number;
  y: number;
  scale?: number;
  speaking?: boolean;
  seed?: number;
}> = ({ x, y, scale = 1, speaking = false, seed = 0 }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f * 0.1 + seed) * 4;
  const blink = (f + seed * 17) % 120 < 5;
  const mo = speaking ? 2 + (Math.sin(f * 0.8) + 1) * 4 : 2;
  const G = '#7ddc8a';
  const GD = '#4aa65a';
  return (
    <g transform={`translate(${x},${y + bob}) scale(${scale})`}>
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={s * 14 - 6} y={-100} width={12} height={92} rx={6} fill={G} stroke={GD} strokeWidth={2} />
          <ellipse cx={s * 14 + s * 4} cy={-6} rx={14} ry={7} fill="#94a3b8" />
        </g>
      ))}
      <path d="M-30,-205 L30,-205 L22,-100 L-22,-100 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth={2} />
      <rect x={-22} y={-130} width={44} height={8} fill="#94a3b8" />
      {[-10, 0, 10].map((k) => (
        <circle key={k} cx={k} cy={-170} r={3} fill="#38bdf8" />
      ))}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 30},-196 Q${s * 60},-170 ${s * 62},-124`} stroke={G} strokeWidth={10} fill="none" strokeLinecap="round" />
          <circle cx={s * 62} cy={-118} r={8} fill={G} />
          {[-1, 0, 1].map((k) => (
            <line key={k} x1={s * 62} y1={-114} x2={s * 62 + k * 7} y2={-96} stroke={G} strokeWidth={4} strokeLinecap="round" />
          ))}
        </g>
      ))}
      <rect x={-7} y={-218} width={14} height={18} fill={G} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <line x1={s * 18} y1={-322} x2={s * 36} y2={-372} stroke={GD} strokeWidth={3} />
          <circle cx={s * 36} cy={-374} r={7} fill="#fde047" />
        </g>
      ))}
      <ellipse cx={0} cy={-262} rx={54} ry={64} fill={G} stroke={GD} strokeWidth={2} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s},1)`}>
          <path d="M-46,-270 Q-24,-300 -8,-262 Q-28,-246 -46,-270 Z" fill="#050505" transform={blink ? 'translate(0,-262) scale(1,0.1) translate(0,262)' : undefined} />
          {!blink && <ellipse cx={-30} cy={-268} rx={4} ry={2.5} fill="#fff" opacity={0.8} />}
        </g>
      ))}
      <circle cx={-4} cy={-240} r={1.6} fill={GD} />
      <circle cx={4} cy={-240} r={1.6} fill={GD} />
      <ellipse cx={0} cy={-226} rx={9} ry={mo} fill="#14532d" />
    </g>
  );
};

/* =====================================================================
   SEGITIGA MISTERIUS (detail seperti gambar referensi)
   ===================================================================== */
export const MysteryTriangle: React.FC<{
  x: number;
  y: number;
  size?: number; // lebar kira-kira dalam piksel
  glow?: number; // 0..1 cahaya mint
  rot?: number;
}> = ({ x, y, size = 200, glow = 0, rot = 0 }) => {
  const f = useCurrentFrame();
  const MINT = '#76d3b7';
  const DARK = '#667d75';
  const pulse = 0.6 + 0.4 * Math.sin(f * 0.2);
  const sc = size / 1040;
  const ch = (d: string, w: number) => (
    <>
      <path d={d} stroke={MINT} strokeWidth={w} fill="none" strokeLinecap="butt" />
      <path d={d} stroke={DARK} strokeWidth={w - 24} fill="none" strokeLinecap="butt" />
    </>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${sc}) rotate(${rot}) translate(-640,-640)`}>
      {glow > 0 &&
        [110, 70, 36].map((w, i) => (
          <polygon
            key={w}
            points="638,222 1148,1048 128,1048"
            fill="none"
            stroke={MINT}
            strokeWidth={w}
            strokeLinejoin="round"
            opacity={glow * pulse * (0.1 + i * 0.07)}
          />
        ))}
      <polygon points="638,222 1148,1048 128,1048" fill={DARK} stroke={MINT} strokeWidth={22} strokeLinejoin="miter" />
      {/* garis penghubung node atas -> node kiri bawah */}
      {ch('M598,540 L418,852', 40)}
      {/* batang ke sisi */}
      {ch('M548,402 L600,440', 44)}
      {ch('M925,712 L880,740', 44)}
      {ch('M375,950 L375,1048', 70)}
      {/* node cincin */}
      <circle cx={640} cy={470} r={76} fill={DARK} stroke={MINT} strokeWidth={26} />
      <circle cx={822} cy={776} r={68} fill={DARK} stroke={MINT} strokeWidth={26} />
      <circle cx={375} cy={912} r={68} fill={DARK} stroke={MINT} strokeWidth={26} />
    </g>
  );
};
