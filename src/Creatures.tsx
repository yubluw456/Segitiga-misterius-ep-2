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
   MONSTER PINK V2  (mengikuti gambar referensi)
   - lebih tinggi & kurus dari V1, TULANG terlihat (tengkorak, tulang selangka, tulang rusuk,
     tulang belakang berongga, panggul), berambut panjang menjuntai
   - tengkorak bermata merah menyala, rahang menganga, kepala sesekali tersentak (creepy)
   - sepasang lengan bilah berbentuk "M" + sepasang cakar di panggul
   Titik (x, y) = tanah di bawah tengah badan.
   ===================================================================== */
const BONE = '#efe8d6';
const BONE_D = '#8a826e';
const VERT = '#fbe3e0';
const VERT_D = '#c79b9b';
const LIMB = '#a96f84';
const LIMB_D = '#6e3f52';
const PELVIS = '#a88b88';

// (desain dalam kanvas 660 x 1130, sumbu badan di x=330, tanah di y=1112)
const V2_ARM_BLADE = 'M55,565 L100,742 L134,834 L110,884 L92,1004 L84,1110 L62,1090 L50,960 L48,742 Z';
const V2_ARM_STRUT = 'M196,486 L216,492 L158,822 L136,842 L118,816 Z';
const V2_LEG_CLAW = 'M212,898 C250,930 254,990 246,1012 L236,1034 C226,1064 202,1092 182,1094 C186,1040 190,960 212,898 Z';

export const PinkMonsterV2: React.FC<{
  x: number;
  y: number;
  scale?: number;
  lookX?: number; // -1 kiri .. 1 kanan (cahaya mata)
  lookY?: number;
  headTilt?: number; // derajat
  jawOpen?: number; // 0..1 (rahang menganga)
  armLift?: number; // derajat, mengangkat/menyerang dengan lengan bilah
  walk?: boolean;
  seed?: number;
}> = ({ x, y, scale = 0.6, lookX = 0, lookY = 0, headTilt = 0, jawOpen = 0.18, armLift = 0, walk = false, seed = 0 }) => {
  const f = useCurrentFrame();
  const breathe = Math.sin(f * 0.06 + seed) * 2.2;
  // sesekali kepala tersentak
  const phase = (f + seed * 23) % 150;
  const twitch = phase < 6 ? Math.sin(phase * 2.6) * 7 : 0;
  const flick = phase < 3 ? 1 : 0;
  const glow = 0.7 + 0.3 * Math.sin(f * 0.22 + seed);
  const bob = walk ? Math.sin(f * 0.35 + seed) * 5 : 0;
  const armSway = Math.sin(f * 0.05 + seed) * 2.2;

  // ---------- rambut: helai panjang menjuntai, bergoyang pelan ----------
  const strand = (i: number, back: boolean) => {
    const t = i / 17;
    const x0 = -34 + t * 68;
    const y0 = -92 + Math.abs(x0) * 0.16;
    const len = (back ? 150 : 118) + ((i * 37) % 46);
    const sw = Math.sin(f * 0.045 + i * 0.7 + seed) * (6 + (i % 4) * 2);
    const out = x0 * (back ? 1.9 : 1.45) + sw;
    return (
      <path
        key={(back ? 'b' : 'f') + i}
        d={`M${x0},${y0} C${x0 * 1.15 + sw * 0.4},${y0 + len * 0.35} ${out},${y0 + len * 0.55} ${out + sw * 0.5},${y0 + len}`}
        stroke="#0b0b0b"
        strokeWidth={back ? 2.2 : 1.6}
        fill="none"
        strokeLinecap="round"
        opacity={back ? 0.9 : 0.95}
      />
    );
  };
  // beberapa helai menjulur ke atas lalu melengkung (seperti di referensi)
  const crownStrand = (i: number) => {
    const x0 = -22 + i * 11;
    const sw = Math.sin(f * 0.06 + i + seed) * 4;
    return (
      <path
        key={'c' + i}
        d={`M${x0},-96 C${x0 + 6 + sw},-118 ${x0 - 10 + sw},-128 ${x0 + 14 + sw},-136`}
        stroke="#0b0b0b"
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
      />
    );
  };

  // ---------- tengkorak ----------
  const px = lookX * 3;
  const py = lookY * 3;
  const jaw = jawOpen * 26;
  const skull = (
    <g transform={`rotate(${headTilt + twitch + Math.sin(f * 0.05 + seed) * 2.2})`}>
      {Array.from({ length: 18 }).map((_, i) => strand(i, true))}
      {/* tengkorak */}
      <ellipse cx={0} cy={-60} rx={41} ry={45} fill={BONE} stroke={BONE_D} strokeWidth={2} />
      <path d="M-26,-30 Q-40,-50 -34,-72" stroke="#d6cdb6" strokeWidth={5} fill="none" opacity={0.6} />
      <path d="M-12,-98 Q-2,-106 8,-100" stroke="#cfc5ac" strokeWidth={2.5} fill="none" />
      {/* rongga mata */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * 16} cy={-56} rx={11} ry={14} fill="#050505" />
          <circle cx={s * 16 + px} cy={-54 + py} r={3.6} fill="#ff2d3d" opacity={glow} />
          <circle cx={s * 16 + px} cy={-54 + py} r={9} fill="#ff2d3d" opacity={0.18 * glow} />
        </g>
      ))}
      {/* rongga hidung */}
      <path d="M0,-44 L-5,-31 L5,-31 Z" fill="#050505" />
      {/* gigi atas */}
      <rect x={-22} y={-27} width={44} height={8} rx={2} fill="#f6f0df" stroke={BONE_D} strokeWidth={1.2} />
      {[-15, -7, 1, 9, 17].map((tx) => (
        <line key={tx} x1={tx} y1={-27} x2={tx} y2={-19} stroke={BONE_D} strokeWidth={1.2} />
      ))}
      {/* rahang bawah (menganga) */}
      <g transform={`translate(0,${jaw * 0.5}) rotate(${jawOpen * 6} 0 -22)`}>
        <path d={`M-27,-22 L-23,${-2 + jaw} Q0,${10 + jaw} 23,${-2 + jaw} L27,-22 Z`} fill={BONE} stroke={BONE_D} strokeWidth={2} />
        {[-15, -7, 1, 9, 17].map((tx) => (
          <polygon key={tx} points={`${tx - 3},-22 ${tx + 3},-22 ${tx},${-12 + jaw * 0.2}`} fill="#f6f0df" stroke={BONE_D} strokeWidth={0.8} />
        ))}
        <path d={`M-18,-22 L-14,${jaw - 4} L14,${jaw - 4} L18,-22 Z`} fill="#1a0508" opacity={0.85} />
      </g>
      {Array.from({ length: 18 }).map((_, i) => strand(i, false))}
      {[0, 1, 2, 3, 4].map(crownStrand)}
      {flick > 0 && <ellipse cx={0} cy={-56} rx={50} ry={52} fill="#ff2d3d" opacity={0.12} />}
    </g>
  );

  // ---------- leher: 3 ruas tulang belakang yang menyambung ----------
  const NECK = [
    { h: 48, wb: 72, wt: 58 },
    { h: 42, wb: 58, wt: 46 },
    { h: 36, wb: 46, wt: 36 },
  ];
  const nang = NECK.map((_, i) => Math.sin(f * 0.05 + i * 0.9 + seed) * 2.6 + headTilt / 6);
  const neck = (i: number): React.ReactNode => {
    if (i >= NECK.length) return skull;
    const s = NECK[i];
    return (
      <g transform={`rotate(${nang[i]})`}>
        <polygon
          points={`${-s.wb / 2},0 ${s.wb / 2},0 ${s.wt / 2},${-s.h} ${-s.wt / 2},${-s.h}`}
          fill={VERT}
          stroke={VERT_D}
          strokeWidth={2}
        />
        <line x1={-s.wb / 2 + 8} y1={-s.h * 0.5} x2={s.wb / 2 - 8} y2={-s.h * 0.5} stroke={VERT_D} strokeWidth={1.2} opacity={0.6} />
        <g transform={`translate(0,${-s.h})`}>{neck(i + 1)}</g>
      </g>
    );
  };

  // ---------- tulang rusuk ----------
  const ribs = Array.from({ length: 7 }).map((_, i) => {
    const ry = 502 + i * 33;
    const w = 98 - Math.abs(i - 2) * 6 - (i > 4 ? (i - 4) * 12 : 0);
    return (
      <g key={i}>
        {[-1, 1].map((s) => (
          <path
            key={s}
            d={`M${330 + s * 6},${ry} Q${330 + s * w},${ry - 22} ${330 + s * (w + 6)},${ry + 22} Q${330 + s * (w - 2)},${ry + 52} ${330 + s * 44},${ry + 56}`}
            stroke={BONE}
            strokeWidth={9}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        {[-1, 1].map((s) => (
          <path
            key={'o' + s}
            d={`M${330 + s * 6},${ry} Q${330 + s * w},${ry - 22} ${330 + s * (w + 6)},${ry + 22} Q${330 + s * (w - 2)},${ry + 52} ${330 + s * 44},${ry + 56}`}
            stroke={BONE_D}
            strokeWidth={1.4}
            fill="none"
            strokeLinecap="round"
            opacity={0.8}
          />
        ))}
      </g>
    );
  });

  return (
    <g transform={`translate(${x},${y + bob}) scale(${scale}) translate(-330,-1112)`}>
      <ellipse cx={330} cy={1114} rx={300} ry={20} fill="#000" opacity={0.22} />

      {/* cakar kaki di panggul */}
      {[0, 1].map((m) => (
        <g key={m} transform={m ? 'translate(660,0) scale(-1,1)' : undefined}>
          <g transform={`translate(0,${walk ? Math.sin(f * 0.35 + seed + m * 3) * 6 : 0})`}>
            <path d={V2_LEG_CLAW} fill={LIMB} stroke={LIMB_D} strokeWidth={2} />
          </g>
        </g>
      ))}

      {/* lengan bilah berbentuk "M" yang menopang badan */}
      {[0, 1].map((m) => (
        <g key={m} transform={m ? 'translate(660,0) scale(-1,1)' : undefined}>
          <g transform={`rotate(${armLift + armSway} 205 488)`}>
            <path d={V2_ARM_BLADE} fill={LIMB} stroke={LIMB_D} strokeWidth={2} />
            <path d={V2_ARM_STRUT} fill={LIMB} stroke={LIMB_D} strokeWidth={2} />
          </g>
        </g>
      ))}

      {/* tulang belakang bawah (ruas merah muda) sampai panggul */}
      {[
        { y: 752, h: 50, wt: 38, wb: 52 },
        { y: 800, h: 52, wt: 52, wb: 66 },
        { y: 850, h: 56, wt: 66, wb: 80 },
        { y: 904, h: 42, wt: 80, wb: 90 },
      ].map((s, i) => (
        <polygon
          key={i}
          points={`${330 - s.wt / 2},${s.y} ${330 + s.wt / 2},${s.y} ${330 + s.wb / 2},${s.y + s.h} ${330 - s.wb / 2},${s.y + s.h}`}
          fill={VERT}
          stroke={VERT_D}
          strokeWidth={2}
        />
      ))}
      <polygon points="275,940 392,940 430,982 392,1024 275,1024 245,982" fill={PELVIS} stroke="#7a6460" strokeWidth={3} />
      <ellipse cx={330} cy={982} rx={30} ry={18} fill="#8a6f6b" opacity={0.6} />

      {/* tulang belakang di antara rusuk */}
      {Array.from({ length: 11 }).map((_, i) => (
        <ellipse key={i} cx={330} cy={470 + i * 27} rx={10} ry={9} fill={BONE} stroke={BONE_D} strokeWidth={1.4} />
      ))}

      {/* tulang rusuk (naik-turun seperti bernapas) */}
      <g transform={`translate(0,${breathe * 0.5}) translate(330,600) scale(${1 + breathe * 0.004},1) translate(-330,-600)`}>
        {ribs}
        {/* tulang dada */}
        <rect x={322} y={468} width={16} height={190} rx={7} fill={BONE} stroke={BONE_D} strokeWidth={1.6} />
        <path d="M330,658 L322,690 L338,690 Z" fill={BONE} stroke={BONE_D} strokeWidth={1.4} />
        {/* tulang selangka + bahu */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M${330 + s * 6},462 Q${330 + s * 70},446 ${330 + s * 122},482`} stroke={BONE} strokeWidth={13} fill="none" strokeLinecap="round" />
            <path d={`M${330 + s * 6},462 Q${330 + s * 70},446 ${330 + s * 122},482`} stroke={BONE_D} strokeWidth={1.6} fill="none" strokeLinecap="round" opacity={0.8} />
            <circle cx={330 + s * 124} cy={486} r={16} fill={BONE} stroke={BONE_D} strokeWidth={2} />
          </g>
        ))}
      </g>

      {/* leher + kepala bertengkorak */}
      <g transform="translate(330,420)">{neck(0)}</g>
    </g>
  );
};

/* =====================================================================
   RAJA IKAN TODAK  (mengikuti konsep gambar)
   - manusia ikan biru berparuh panjang (todak), sirip di kepala, punggung, dan ekor
   - memegang TRISULA di tangan
   Titik (x, y) = tanah di bawah tengah badan. Default menghadap KIRI (flip untuk menghadap kanan).
   ===================================================================== */
export const RajaTodak: React.FC<{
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
