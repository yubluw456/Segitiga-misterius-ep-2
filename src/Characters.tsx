import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Audio, staticFile } from 'remotion';

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);
export const LINE = sec(6);
export const SHOW = sec(3);
export const FONT = "'Baloo 2', 'Comic Sans MS', 'Trebuchet MS', sans-serif";

export type Name =
  | 'Ara'
  | 'Hirzi'
  | 'Hessam'
  | 'Syiefa'
  | 'Yusuf'
  | 'Udil'
  | 'Rakha'
  | 'Naura'
  | 'Raihan'
  | 'Royan'
  | 'Rasya'
  | 'Niko'
  | 'Febri'
  | 'Hana'
  | 'Riri'
  | 'Azka'
  | 'Rifky'
  | 'Hafizh'
  | 'Syauqi'
  | 'Aril'
  | 'Khaliq'
  | 'Nasita'
  | 'Halwa'
  | 'Nayla'
  | 'Soraya'
  | 'Rizaldy'
  | 'Andre'
  | 'Daffa'
  | 'Nala'
  | 'Adel'
  | 'Reza'
  | 'Moreno'
  | 'Pesepakbola'
  | 'Pejabat'
  | 'Tentara'
  | 'PakJuju'
  | 'Fathan'
  | 'Irfan'
  | 'Balqis'
  | 'Ijah'
  | 'Hazky'
  | 'PaEko'
  | 'TungTungTungSahur'
  | 'NagaBiru'
  | 'Lucy'
  | 'Hasan'
  | 'AlienRobotik'
  | 'CR7'
  | 'TRex'
  | 'KaArif';

export type Expr =
  | 'neutral'
  | 'happy'
  | 'blush'
  | 'sad'
  | 'cry'
  | 'shock'
  | 'worry'
  | 'curious'
  | 'angry'
  | 'sinis'
  | 'mual'       // 🤢
  | 'pusing'     // 😵‍💫
  | 'ngejek'     // 😝
  | 'malas'      // 🙄
  | 'datar'      // 😑
  | 'kagum'      // 🤩
  | 'canggung';  // 😅

export type Pose = 'stand' | 'sit' | 'floor';
export type Place = { x: number; y: number; mul?: number; pose?: Pose };
export type Line = {
  who: Name;
  text: string;
  e?: Partial<Record<Name, Expr>>;
  dur?: number;
  big?: boolean;
  thought?: boolean;
  label?: string;
  zs?: [number, number];
};

const SHIFT: Record<Pose, number> = { stand: 0, sit: 55, floor: 98 };

export type Outfit = {
  top?: string;
  bottom?: string;
  sleeves?: 'long' | 'short';
  hijab?: string;
  stripes?: [string, string];
};

type CharDef = {
  skin: string;
  hair: string;
  size: number;
  headScale?: number;
  girl: boolean;
  glasses?: string;
  glassShape?: 'round' | 'square' | 'sun';
  sw?: number;
  taper?: number;
  armW?: number;
  hijab?: { fill: string; stroke: string };
  sleeve?: string;
  long?: boolean;
  coat?: { color: string; stroke: string; len: number };
  noTie?: boolean;
  suitTie?: string;
  flower?: boolean;
  tote?: boolean;
  armband?: boolean;
  bracelet?: string;
  shoes?: string;
  oval?: boolean;
  mask?: string;
  eyeMask?: string;
  cape?: string;
  archer?: boolean;
  uniform?: Outfit;
  isMonster?: boolean;
  boxingGloves?: boolean;
  hoodie?: boolean;
};

const WHITE = '#f8e1cc';
const TAN = '#dc9f7e';
const HALWA_SKIN = '#edd1b0';
const HIJAB_W = { fill: '#ffffff', stroke: '#cbd5e1' };

export const CHARS: Record<Name, CharDef> = {
  Ara: { skin: '#f3cfae', hair: '#3a2a20', size: 1.1, girl: true, hijab: { fill: '#f4b6c9', stroke: '#e58fae' } },
  Hirzi: { skin: '#f1c9a5', hair: '#1f1f1f', size: 1.3, girl: false, noTie: true },
  Hessam: { skin: '#f3d0ad', hair: '#2b2118', size: 1.3, girl: false, glasses: '#111827', noTie: true },
  Syiefa: { skin: '#f6d5b8', hair: '#3b2a20', size: 1.22, girl: true, glasses: '#9d174d', hijab: HIJAB_W },
  Yusuf: { skin: TAN, hair: '#151515', size: 1.45, girl: false },
  Udil: { skin: '#f1c9a5', hair: '#1a1a1a', size: 1.28, girl: false, glasses: '#111827', armband: true },
  Rakha: { skin: '#e8bd98', hair: '#151515', size: 1.3, girl: false, sw: 1.25 },
  Naura: { skin: '#f6d5b8', hair: '#3a2a20', size: 1.18, girl: true, glasses: '#374151', hijab: HIJAB_W },
  Raihan: { skin: TAN, hair: '#1a1a1a', size: 1.3, girl: false },
  Royan: { skin: WHITE, hair: '#1a1a1a', size: 1.5, girl: false, noTie: true },
  Rasya: { skin: WHITE, hair: '#1a1a1a', size: 1.5, girl: false, sw: 1.25, noTie: true, glasses: '#0f172a', glassShape: 'sun' },
  Niko: { skin: WHITE, hair: '#111111', size: 1.45, girl: false, sw: 0.85, mask: '#111827' },
  Febri: { skin: TAN, hair: '#2a2a2a', size: 1.3, girl: false, sw: 1.25 },
  Hana: { skin: WHITE, hair: '#3a2a20', size: 1.26, girl: true, glasses: '#c2a878', hijab: HIJAB_W, flower: true },
  Riri: { skin: WHITE, hair: '#3a2a20', size: 1.3, girl: true, hijab: HIJAB_W, tote: true },
  Azka: { skin: WHITE, hair: '#1f1f1f', size: 1.3, girl: false, glasses: '#111827', coat: { color: '#ffffff', stroke: '#cbd5e1', len: 56 }, long: true, sleeve: '#ffffff' },
  Rifky: { skin: WHITE, hair: '#1f1f1f', size: 1.5, girl: false, cape: '#b91c1c' },
  Hafizh: { skin: '#c98a68', hair: '#1f1f1f', size: 1.45, girl: false, sw: 1.5, taper: 0.7, armW: 20, noTie: true },
  Syauqi: { skin: WHITE, hair: '#1a1a1a', size: 1.58, girl: false, glasses: '#111827', glassShape: 'square' },
  Aril: { skin: WHITE, hair: '#1a1a1a', size: 1.5, girl: false, sw: 1.35, noTie: true },
  Khaliq: { skin: TAN, hair: '#1a1a1a', size: 1.5, girl: false, sw: 1.35 },
  Nasita: { skin: WHITE, hair: '#3a2a20', size: 1.26, girl: true, hijab: { fill: '#93c5fd', stroke: '#60a5fa' } },
  Halwa: { skin: HALWA_SKIN, hair: '#3a2a20', size: 1.22, girl: true, hijab: HIJAB_W, shoes: '#dc2626' },
  Nayla: { skin: WHITE, hair: '#3a2a20', size: 1.18, girl: true, hijab: HIJAB_W },
  Soraya: { skin: WHITE, hair: '#3a2a20', size: 1.22, girl: true, hijab: HIJAB_W, bracelet: '#f1e2b8' },
  Rizaldy: { skin: WHITE, hair: '#1a1a1a', size: 1.4, girl: false, archer: true, coat: { color: '#b8892b', stroke: '#8a6420', len: 60 }, long: true, sleeve: '#b8892b' },
  Andre: { skin: '#e6b08c', hair: '#1a1a1a', size: 1.3, girl: false },
  Daffa: { skin: '#c68662', hair: '#151515', size: 1.5, girl: false, oval: true, noTie: true },
  Nala: { skin: WHITE, hair: '#3a2a20', size: 1.26, girl: true, hijab: HIJAB_W, armband: true },
  Adel: { skin: WHITE, hair: '#3a2a20', size: 1.18, girl: true, hijab: HIJAB_W, armband: true },
  Reza: { skin: '#e9bb98', hair: '#1a1a1a', size: 1.3, girl: false, glasses: '#111827', coat: { color: '#111827', stroke: '#000000', len: 95 }, long: true, sleeve: '#111827' },
  Moreno: { skin: TAN, hair: '#1a1a1a', size: 1.3, girl: false, sw: 1.35, eyeMask: '#7c3aed' },
  Pesepakbola: { skin: '#f1c9a5', hair: '#3b2a20', size: 1.35, girl: false, noTie: true, uniform: { top: '#1d4ed8', bottom: '#1e3a8a', sleeves: 'short', stripes: ['#1d4ed8', '#9f1239'] } },
  Pejabat: { skin: '#f3c9a8', hair: '#9ca3af', size: 1.4, girl: false, suitTie: '#dc2626', uniform: { top: '#1f2937', bottom: '#1f2937', sleeves: 'long' } },
  Tentara: { skin: TAN, hair: '#111111', size: 1.4, girl: false, uniform: { top: '#556b2f', bottom: '#4b5a2a', sleeves: 'long' } },
  PakJuju: { skin: '#e8bd98', hair: '#2a2a2a', size: 1.4, girl: false, glasses: '#111827', uniform: { top: '#a9783f', bottom: '#4a3b2c', sleeves: 'short' } },
  Fathan: { skin: '#e6b08c', hair: '#2b2118', size: 1.3, girl: false, noTie: true, shoes: '#dc2626' },
  Irfan: { skin: '#ffffff', hair: '#facc15', size: 1.3, girl: false },
  Balqis: { skin: '#f0c8a0', hair: '#3a2a20', size: 1.18, girl: true, hijab: { fill: '#fef08a', stroke: '#facc15' }, tote: true },
  Ijah: { skin: '#e6b08c', hair: '#3a2a20', size: 1.25, girl: true, hijab: { fill: '#ffffff', stroke: '#cbd5e1' } },
  Hazky: { skin: '#edd1b0', hair: '#1a1a1a', size: 1.3, girl: false, oval: true, noTie: true },
  PaEko: { skin: '#e6b08c', hair: '#4b5563', size: 1.45, girl: false, sw: 1.6, uniform: { top: '#a9783f', bottom: '#4a3b2c', sleeves: 'short' } },
  TungTungTungSahur: { skin: '#f1c9a5', hair: '#111111', size: 1.5, girl: false, noTie: true },
  NagaBiru: { skin: '#3b82f6', hair: '#1e40af', size: 2.2, girl: false, isMonster: true },
  Lucy: { skin: WHITE, hair: '#3a2a20', size: 1.18, girl: true, oval: true, hijab: HIJAB_W },
  Hasan: { skin: '#edd1b0', hair: '#2b2118', size: 1.5, girl: false, noTie: true, boxingGloves: true },
  AlienRobotik: { skin: '#76d3b7', hair: '#38bdf8', size: 1.3, girl: false, isMonster: true },
  CR7: { skin: '#f3c9a8', hair: '#151515', size: 1.35, girl: false, noTie: true, uniform: { top: '#facc15', bottom: '#1e3a8a', sleeves: 'short', stripes: ['#facc15', '#3b82f6'] } },
  TRex: { skin: '#ef4444', hair: '#991b1b', size: 2.3, girl: false, isMonster: true },
  KaArif: { skin: '#e6b08c', hair: '#1a1a1a', size: 1.5, girl: false, oval: true, noTie: true, hoodie: true, glasses: '#111827' },
};

export const BUBBLE_COLOR: Record<Name, string> = {
  Ara: '#f9a8d4',
  Hirzi: '#93c5fd',
  Hessam: '#86efac',
  Syiefa: '#c4b5fd',
  Yusuf: '#fdba74',
  Udil: '#fde68a',
  Rakha: '#fca5a5',
  Naura: '#a5f3fc',
  Raihan: '#fdba74',
  Royan: '#bae6fd',
  Rasya: '#fecaca',
  Niko: '#c7d2fe',
  Febri: '#fed7aa',
  Hana: '#fbcfe8',
  Riri: '#ddd6fe',
  Azka: '#a7f3d0',
  Rifky: '#fca5a5',
  Hafizh: '#fcd34d',
  Syauqi: '#99f6e4',
  Aril: '#d9f99e',
  Khaliq: '#fda4af',
  Nasita: '#a5d8ff',
  Halwa: '#fecdd3',
  Nayla: '#e9d5ff',
  Soraya: '#fef3c7',
  Rizaldy: '#fde68a',
  Andre: '#bbf7d0',
  Daffa: '#fdba74',
  Nala: '#fbcfe8',
  Adel: '#bae6fd',
  Reza: '#d1d5db',
  Moreno: '#ddd6fe',
  Pesepakbola: '#bfdbfe',
  Pejabat: '#e5e7eb',
  Tentara: '#bef264',
  PakJuju: '#d6b98c',
  Fathan: '#fed7aa',
  Irfan: '#e0f2fe',
  Balqis: '#fef08a',
  Ijah: '#fed7aa',
  Hazky: '#fde68a',
  PaEko: '#d6b98c',
  TungTungTungSahur: '#fbcfe8',
  NagaBiru: '#60a5fa',
  Lucy: '#e9d5ff',
  Hasan: '#fed7aa',
  AlienRobotik: '#76d3b7',
  CR7: '#fef08a',
  TRex: '#f87171',
  KaArif: '#374151',
};

export const headTop = (n: Name, p: Place) =>
  p.y - CHARS[n].size * (p.mul ?? 1) * (300 - SHIFT[p.pose ?? 'stand']);
export const headCenter = (n: Name, p: Place) =>
  p.y - CHARS[n].size * (p.mul ?? 1) * (245 - SHIFT[p.pose ?? 'stand']);

/* ============================== KAMERA ============================== */
export type CamKey = { t: number; cx: number; cy: number; z: number };
export type Cam = { cx: number; cy: number; z: number };

export const focus = (t: number, n: Name, p: Place, z: number): CamKey => ({
  t,
  cx: p.x,
  cy: headCenter(n, p) - 30 / z,
  z,
});

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const CAM_SPEED = 2.4;

export function camAt(f: number, keys: CamKey[]): Cam {
  let a = keys[0];
  let b = keys[0];
  let p = 0;
  if (f >= keys[keys.length - 1].t) {
    a = b = keys[keys.length - 1];
  } else if (f > keys[0].t) {
    for (let i = 0; i < keys.length - 1; i++) {
      if (f >= keys[i].t && f < keys[i + 1].t) {
        a = keys[i];
        b = keys[i + 1];
        p = ease(Math.min(1, ((f - a.t) / (b.t - a.t)) * CAM_SPEED));
        break;
      }
    }
  }
  const z = a.z + (b.z - a.z) * p;
  let cx = a.cx + (b.cx - a.cx) * p;
  let cy = a.cy + (b.cy - a.cy) * p;
  cx = Math.max(640 / z, Math.min(1280 - 640 / z, cx));
  cy = Math.max(360 / z, Math.min(720 - 360 / z, cy));
  return { cx, cy, z };
}

export const CamG: React.FC<{ cam: Cam; sx?: number; sy?: number; children: React.ReactNode }> = ({
  cam,
  sx = 0,
  sy = 0,
  children,
}) => (
  <g transform={`translate(${640 + sx},${360 + sy}) scale(${cam.z}) translate(${-cam.cx},${-cam.cy})`}>
    {children}
  </g>
);

export const GAP_SAME = sec(2);
export const GAP_CHANGE = sec(3);
export const slotLen = (lines: Line[], i: number, smart: boolean | 'tight') => {
  const l = lines[i];
  if (l.dur !== undefined) return l.dur;
  if (!smart) return LINE;
  if (smart === 'tight') return SHOW;
  const nx = lines[i + 1];
  return SHOW + (nx && nx.text && nx.who === l.who ? GAP_SAME : GAP_CHANGE);
};
export const lineStarts = (lines: Line[], intro: number, smart: boolean | 'tight' = false) => {
  let s = intro;
  return lines.map((_, i) => {
    const a = s;
    s += slotLen(lines, i, smart);
    return a;
  });
};
export const totalLen = (lines: Line[], intro: number, smart: boolean | 'tight' = false) =>
  lines.reduce((a, _, i) => a + slotLen(lines, i, smart), intro);

export function autoKeys(
  lines: Line[],
  intro: number,
  places: Partial<Record<Name, Place>>,
  first: CamKey,
  zA = 1.35,
  zB = 1.6,
  smart: boolean | 'tight' = false,
): CamKey[] {
  const st = lineStarts(lines, intro, smart);
  const keys: CamKey[] = [first];
  let last: Name | null = null;
  lines.forEach((l, i) => {
    const p = places[l.who];
    if (!l.text || !p) return;
    const [a, b] = l.zs ?? [zA, zB];
    const sameRun = smart && last === l.who;
    if (!sameRun) keys.push(focus(st[i], l.who, p, a));
    keys.push(focus(st[i] + SHOW, l.who, p, sameRun ? Math.max(b, keys[keys.length - 1].z) : b));
    last = l.who;
  });
  return keys;
}

export function bubbleAt(cam: Cam, n: Name, p: Place) {
  const x = 640 + (p.x - cam.cx) * cam.z;
  const top = 360 + (headTop(n, p) - cam.cy) * cam.z;
  return { x, bottom: Math.max(210, top - 26) };
}

/* ============================== DIALOG ============================== */
export function useLine(lines: Line[], intro: number, smart: boolean | 'tight' = false) {
  const f = useCurrentFrame();
  const st = lineStarts(lines, intro, smart);
  let idx = -1;
  st.forEach((s, i) => {
    if (f >= s) idx = i;
  });
  const cur = idx >= 0 ? lines[idx] : undefined;
  const within = idx >= 0 ? f - st[idx] : 0;
  const dur = cur ? slotLen(lines, idx, smart) : 0;
  const active = !!cur && !!cur.text && within < Math.min(SHOW, dur);
  const ex = (n: Name, base: Expr = 'neutral'): Expr => cur?.e?.[n] ?? base;
  return {
    f,
    idx,
    within,
    line: active ? cur : undefined,
    speaker: active ? cur!.who : undefined,
    ex,
  };
}

export const Bubble: React.FC<{
  who: Name;
  text: string;
  x: number;
  bottom: number;
  within: number;
  big?: boolean;
  thought?: boolean;
  label?: string;
}> = ({ who, text, x, bottom, within, big, thought, label }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, within), fps, config: { damping: 12, stiffness: 140 } });
  const fadeOut = interpolate(within, [SHOW - 8, SHOW], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cx = Math.max(320, Math.min(960, x));
  const color = big ? '#dc2626' : BUBBLE_COLOR[who] || '#fff';
  const jitter = big ? Math.sin(within * 1.7) * 1.2 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: bottom,
        transform: `translate(-50%,-100%) rotate(${jitter}deg) scale(${0.6 + 0.4 * pop})`,
        transformOrigin: '50% 100%',
        opacity: Math.min(1, pop * 1.5) * fadeOut,
        maxWidth: 600,
        minWidth: 200,
        background: thought ? '#f5f3ff' : '#fff',
        border: `5px ${thought ? 'dashed' : 'solid'} ${color}`,
        borderRadius: 28,
        padding: '22px 28px 18px',
        fontSize: big ? 54 : 36,
        fontWeight: big ? 900 : 800,
        fontStyle: thought ? 'italic' : 'normal',
        lineHeight: 1.2,
        color: big ? '#b91c1c' : thought ? '#4c1d95' : '#1f2937',
        textAlign: 'center',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
        fontFamily: FONT,
      }}
    >
      {/* Suara Pop Otomatis Saat Bubble Muncul */}
      {within < 5 && (
        <Audio src={staticFile('sfx/pop-message.mp3')} volume={0.8} />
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
          left: `calc(50% + ${x - cx - 14}px)`,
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

export type Narr = { from: number; dur: number; text: string };
export const Narration: React.FC<{ items: Narr[] }> = ({ items }) => {
  const f = useCurrentFrame();
  const it = items.find((i) => f >= i.from && f < i.from + i.dur);
  if (!it) return null;
  const o = interpolate(f, [it.from, it.from + 10, it.from + it.dur - 10, it.from + it.dur], [0, 1, 1, 0]);
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        bottom: 40,
        transform: 'translateX(-50%)',
        maxWidth: 900,
        background: 'rgba(0,0,0,0.78)',
        color: '#fff',
        fontSize: 30,
        fontStyle: 'italic',
        fontWeight: 700,
        padding: '12px 28px',
        borderRadius: 16,
        textAlign: 'center',
        opacity: o,
        fontFamily: FONT,
      }}
    >
      <span
        style={{
          background: '#fbbf24',
          color: '#1f2937',
          fontStyle: 'normal',
          fontSize: 20,
          fontWeight: 800,
          padding: '2px 12px',
          borderRadius: 10,
          marginRight: 12,
        }}
      >
        Narator
      </span>
      {it.text}
    </div>
  );
};

/* ============================== KARAKTER UTAMA ============================== */
export type CharProps = {
  name: Name;
  x: number;
  y: number;
  mul?: number;
  pose?: Pose;
  expr?: Expr;
  speaking?: boolean;
  walking?: boolean;
  lookDir?: number;
  seed?: number;
  fury?: number;
  frozen?: boolean;
  armL?: number;
  armR?: number;
  lean?: number;
  crossed?: boolean;
  outfit?: Outfit;
  mode?: 'leo';
  lookUp?: number;
  headTilt?: number;
  triangle?: boolean;
  running?: boolean;
  bruise?: boolean;
  holdBag?: boolean;
};

export const Character: React.FC<CharProps> = ({
  name,
  x,
  y,
  mul = 1,
  pose = 'stand',
  expr = 'neutral',
  speaking = false,
  walking = false,
  lookDir = 0,
  seed = 0,
  fury = 0,
  frozen = false,
  armL,
  armR,
  lean = 0,
  crossed = false,
  outfit: outfitProp,
  mode,
  lookUp = 0,
  headTilt = 0,
  triangle = false,
  running = false,
  bruise = false,
  holdBag = false,
}) => {
  const cf = useCurrentFrame();
  const f = frozen ? 0 : cf;
  const leo = mode === 'leo';
  const base = CHARS[name] || CHARS['Hirzi'];

  if (base.isMonster) {
    if (name === 'NagaBiru') {
      return (
        <g transform={`translate(${x},${y}) scale(${base.size * mul})`}>
          <ellipse cx={0} cy={10} rx={120} ry={25} fill="#000" opacity={0.3} />
          <path d="M-80,-120 Q0,-180 80,-120 L60,0 L-60,0 Z" fill="#3b82f6" stroke="#1d4ed8" strokeWidth={4} />
          <path d={`M-60,-80 Q-180,-150 ${-160 + Math.sin(f*0.2)*20},-60 Q-100,-20 -60,-40 Z`} fill="#60a5fa" stroke="#1e40af" strokeWidth={3} />
          <path d={`M60,-80 Q180,-150 ${160 - Math.sin(f*0.2)*20},-60 Q100,-20 60,-40 Z`} fill="#60a5fa" stroke="#1e40af" strokeWidth={3} />
          <circle cx={0} cy={-140} r={45} fill="#3b82f6" stroke="#1d4ed8" strokeWidth={3} />
          <path d="M-20,-160 L-40,-190 L-10,-175 Z" fill="#1e40af" />
          <path d="M20,-160 L40,-190 L10,-175 Z" fill="#1e40af" />
          <ellipse cx={-15} cy={-145} rx={8} ry={5} fill="#fef08a" />
          <ellipse cx={15} cy={-145} rx={8} ry={5} fill="#fef08a" />
        </g>
      );
    }
    if (name === 'TRex') {
      return (
        <g transform={`translate(${x},${y}) scale(${base.size * mul})`}>
          <ellipse cx={0} cy={15} rx={140} ry={28} fill="#000" opacity={0.35} />
          <path d="M-90,-100 Q-110,-180 -40,-200 Q20,-210 70,-150 L90,-40 L-60,-20 Z" fill="#ef4444" stroke="#991b1b" strokeWidth={4} />
          <path d="M-90,-80 Q-160,-60 -210,-30 Q-150,-70 -90,-80 Z" fill="#dc2626" stroke="#991b1b" strokeWidth={3} />
          <path d="M60,-200 Q120,-210 140,-170 Q120,-140 60,-150 Z" fill="#ef4444" stroke="#991b1b" strokeWidth={3} />
          <polygon points="100,-150 115,-155 105,-165" fill="#fef08a" />
          <circle cx={100} cy={-185} r={8} fill="#fef08a" />
          <circle cx={102} cy={-185} r={3} fill="#000" />
          <rect x={-20} y={-40} width={22} height={45} rx={8} fill="#dc2626" stroke="#991b1b" strokeWidth={3} />
          <rect x={30} y={-40} width={22} height={45} rx={8} fill="#dc2626" stroke="#991b1b" strokeWidth={3} />
        </g>
      );
    }
    if (name === 'AlienRobotik') {
      return (
        <g transform={`translate(${x},${y}) scale(${base.size * mul})`}>
          <ellipse cx={0} cy={10} rx={60} ry={15} fill="#000" opacity={0.3} />
          <rect x={-35} y={-140} width={70} height={140} rx={12} fill="#334155" stroke="#76d3b7" strokeWidth={3} />
          <line x1={-35} y1={-90} x2={35} y2={-90} stroke="#76d3b7" strokeWidth={2} />
          <line x1={-35} y1={-40} x2={35} y2={-40} stroke="#76d3b7" strokeWidth={2} />
          <circle cx={0} cy={-180} r={42} fill="#1e293b" stroke="#76d3b7" strokeWidth={4} />
          <rect x={-25} y={-192} width={50} height={12} rx={4} fill="#76d3b7" />
          <circle cx={0} cy={-185} r={5} fill="#fef08a" />
        </g>
      );
    }
  }

  const c = leo ? { ...base, hair: '#2563eb' } : base;
  const outfit = outfitProp ?? c.uniform;
  const eyeCol = leo ? '#38bdf8' : '#1f2937';
  const shoeCol = leo ? '#2563eb' : c.shoes ?? '#1f2937';
  const hj = outfit?.hijab ? { fill: outfit.hijab, stroke: 'rgba(0,0,0,0.2)' } : c.hijab;
  const sw = c.sw ?? 1;
  const shift = SHIFT[pose];
  const sitting = pose === 'sit';
  const onFloor = pose === 'floor';
  const faceR = hj ? 34 : 37;

  const headUniformScale = 1;

  const moving = walking || running;
  const swingCycle = moving ? Math.sin(f * (running ? 0.6 : 0.25) + seed) : 0;
  
  const bob = moving ? -Math.abs(swingCycle) * (running ? 9 : 3) : Math.sin(f * 0.08 + seed) * 1.5;
  const talk = speaking ? (Math.sin(f * 0.9 + seed) + 1) / 2 : 0;
  const mouthOpen = 1.5 + talk * 8;
  const blink = (f + seed * 13) % 105 < 5;
  const sadish = expr === 'sad' || expr === 'cry' || expr === 'worry';
  const angry = expr === 'angry';
  const gest = speaking && !moving ? Math.sin(f * 0.18 + seed) : 0;

  let angL = moving ? swingCycle * 35 : 5;
  let angR = moving ? -swingCycle * 35 : -5;
  
  if (speaking && !moving) angR = -(38 + 22 * gest);
  if (armL !== undefined) angL = armL;
  if (armR !== undefined) angR = armR;
  if (crossed) {
    angL = -62;
    angR = 62;
  }

  const tilt = (speaking ? Math.sin(f * 0.12 + seed) * 2.5 : expr === 'sad' || expr === 'cry' ? 4 : 0) + headTilt;
  const dip = expr === 'sad' || expr === 'cry' ? 3 : 0;
  const look = lookDir * 5;
  const pants = outfit?.bottom ?? (c.girl ? '#f8fafc' : '#6b7280');
  const topFill = c.hoodie ? '#1f2937' : (outfit?.top ?? '#fff');
  const mk = { stroke: '#7f1d1d', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' as const };
  const skirtBottom = onFloor ? -92 : sitting ? -58 : -46;
  const taper = c.taper ?? 1;
  const tw = 28 * sw;
  const bw = tw * taper;
  const torsoD = `M${-tw},-190 Q${-tw},-202 ${-tw + 12},-202 L${tw - 12},-202 Q${tw},-202 ${tw},-190 L${bw},-118 Q${bw},-106 ${bw - 12},-106 L${-bw + 12},-106 Q${-bw},-106 ${-bw},-118 Z`;

  const eye = (s: number) => {
    const cx = s * 15;
    const cy = -248;

    if (expr === 'pusing') {
      return (
        <text key={s} x={cx - 8} y={cy + 6} fontSize={18} fontFamily={FONT}>
          💫
        </text>
      );
    }
    if (expr === 'kagum') {
      return (
        <text key={s} x={cx - 9} y={cy + 6} fontSize={18} fontFamily={FONT}>
          ✨
        </text>
      );
    }
    if (expr === 'datar') {
      return (
        <line key={s} x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} stroke="#1f2937" strokeWidth={3} strokeLinecap="round" />
      );
    }
    if (expr === 'malas') {
      return (
        <g key={s}>
          <ellipse cx={cx} cy={cy - 4} rx={5} ry={6.5} fill={eyeCol} />
          <circle cx={cx + 1} cy={cy - 6} r={1.5} fill="#fff" />
        </g>
      );
    }

    if (expr === 'happy' || expr === 'blush' || expr === 'ngejek') {
      return (
        <path
          key={s}
          d={`M${cx - 7},${cy + 3} Q${cx},${cy - 8} ${cx + 7},${cy + 3}`}
          stroke="#1f2937"
          strokeWidth={3.5}
          fill="none"
          strokeLinecap="round"
        />
      );
    }
    if (expr === 'shock' && !blink) {
      return (
        <g key={s}>
          <circle cx={cx} cy={cy} r={8} fill="#fff" stroke="#1f2937" strokeWidth={2} />
          <circle cx={cx} cy={cy} r={3} fill={eyeCol} />
        </g>
      );
    }
    if (expr === 'sinis') {
      return (
        <g key={s}>
          <ellipse cx={cx + lookDir * 1.5} cy={cy} rx={5} ry={6.5} fill={eyeCol} />
          <rect x={cx - 8} y={cy - 9} width={16} height={9.5} fill={c.skin} />
          <line x1={cx - 7} y1={cy + 0.5} x2={cx + 7} y2={cy + 0.5} stroke="#1f2937" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g key={s}>
        <ellipse cx={cx} cy={cy + (sadish ? 1.5 : 0)} rx={5} ry={blink ? 0.8 : angry ? 5 : 6.5} fill={eyeCol} />
        {!blink && <circle cx={cx + 1.6} cy={cy - 2} r={1.7} fill="#fff" />}
      </g>
    );
  };

  const brow = (s: number) => {
    const by = -262;
    let io = 0;
    let oo = 0;
    if (sadish || expr === 'pusing') { io = -4; oo = 2; }
    else if (angry) { io = 5; oo = -3; }
    else if (expr === 'sinis' || expr === 'malas') { io = 3; oo = -1; }
    else if (expr === 'happy' || expr === 'blush' || expr === 'kagum') { io = oo = -2; }
    else if (expr === 'shock') { io = oo = -8; }
    else if (expr === 'curious' && s === -1) { io = oo = -6; }
    return (
      <path
        key={s}
        d={`M${s * 22},${by + oo} L${s * 8},${by + io}`}
        stroke={c.hair}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
    );
  };

  const mouth = () => {
    if (speaking) {
      return (
        <ellipse
          cx={0}
          cy={-228}
          rx={expr === 'sad' || expr === 'cry' ? 6 : angry ? 9 : 8}
          ry={mouthOpen}
          fill="#7f1d1d"
        />
      );
    }
    switch (expr) {
      case 'mual':
        return <path d="M-8,-225 Q-4,-230 0,-225 Q4,-220 8,-225" stroke="#15803d" strokeWidth={3} fill="none" strokeLinecap="round" />;
      case 'ngejek':
        return (
          <g>
            <path d="M-7,-228 Q0,-224 7,-228" {...mk} />
            <path d="M-3,-225 L-3,-215 Q0,-210 3,-215 L3,-225 Z" fill="#f43f5e" />
          </g>
        );
      case 'canggung':
        return (
          <g>
            <path d="M-6,-227 Q0,-222 7,-229" {...mk} />
            <ellipse cx={10} cy={-236} rx={3} ry={5} fill="#38bdf8" opacity={0.8} />
          </g>
        );
      case 'datar':
        return <line x1={-6} y1={-227} x2={6} y2={-227} stroke="#7f1d1d" strokeWidth={2.5} strokeLinecap="round" />;
      case 'kagum':
        return <ellipse cx={0} cy={-226} rx={7} ry={10} fill="#7f1d1d" />;
      case 'happy':
      case 'blush':
        return <path d="M-10,-231 Q0,-217 10,-231 Z" fill="#7f1d1d" stroke="#7f1d1d" strokeWidth={2} strokeLinejoin="round" />;
      case 'sad':
        return <path d="M-8,-225 Q0,-232 8,-225" {...mk} />;
      case 'cry':
        return <path d="M-9,-224 Q0,-235 9,-224" {...mk} />;
      case 'shock':
        return <ellipse cx={0} cy={-226} rx={6} ry={9} fill="#7f1d1d" />;
      case 'worry':
        return <path d="M-8,-227 Q-4,-231 0,-227 Q4,-223 8,-227" {...mk} />;
      case 'curious':
        return <path d="M-7,-228 Q0,-225 8,-231" {...mk} />;
      case 'sinis':
        return <path d="M-6,-226 L6,-229" {...mk} />;
      case 'angry':
        return (
          <g>
            <rect x={-9} y={-232} width={18} height={9} rx={2} fill="#fff" stroke="#7f1d1d" strokeWidth={2.5} />
            <line x1={-3} y1={-232} x2={-3} y2={-223} stroke="#7f1d1d" strokeWidth={1.5} />
            <line x1={3} y1={-232} x2={3} y2={-223} stroke="#7f1d1d" strokeWidth={1.5} />
          </g>
        );
      default:
        return <path d="M-7,-228 Q0,-224 7,-228" {...mk} />;
    }
  };

  const flatHair = <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-268 0,-268 Q-36,-268 -40,-247 Z" fill={c.hair} />;
  const quiffHair = <path d="M-40,-247 A40,40 0 0 1 40,-247 Q38,-266 22,-270 Q18,-298 -8,-296 Q-30,-290 -34,-266 Q-40,-258 -40,-247 Z" fill={c.hair} />;
  const neatHair = <path d="M-40,-247 A40,40 0 0 1 40,-247 Q34,-264 12,-268 Q-14,-266 -34,-258 Q-40,-254 -40,-247 Z" fill={c.hair} />;
  const thickQuiff = <path d="M-42,-245 A42,42 0 0 1 42,-245 Q40,-262 24,-268 Q24,-306 -10,-304 Q-38,-298 -40,-266 Q-42,-258 -42,-245 Z" fill={c.hair} />;

  const hairFront = () => {
    switch (name) {
      case 'Fathan':
      case 'Hazky':
      case 'Hasan':
        return thickQuiff;
      case 'Irfan':
        return <path d="M-40,-247 A40,40 0 0 1 40,-247 Q38,-264 22,-274 Q0,-280 -22,-274 Q-38,-264 -40,-247 Z" fill={c.hair} />;
      case 'Hirzi':
        return <path d="M-40,-247 A40,40 0 0 1 40,-247 Q38,-262 24,-266 Q8,-268 0,-256 Q-8,-268 -24,-266 Q-38,-262 -40,-247 Z" fill={c.hair} />;
      case 'Hessam':
        return <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-268 0,-268 Q-36,-268 -40,-247 Z" fill={c.hair} />;
      case 'Yusuf':
        return <path d="M-42,-245 A42,42 0 0 1 42,-245 Q38,-262 20,-268 Q0,-256 -18,-268 Q-36,-262 -42,-245 Z" fill={c.hair} />;
      case 'Udil':
        return <path d="M-42,-245 A42,42 0 0 1 42,-245 L42,-230 L37,-230 L37,-267 L-37,-267 L-37,-230 L-42,-230 Z" fill={c.hair} />;
      case 'Rakha':
        return <path d="M-41,-247 Q-47,-298 -22,-304 Q0,-312 22,-304 Q47,-298 41,-247 Q36,-268 0,-268 Q-36,-268 -41,-247 Z" fill={c.hair} />;
      case 'Syauqi':
      case 'Rasya':
      case 'Andre':
      case 'Moreno':
      case 'CR7':
        return thickQuiff;
      case 'Khaliq':
      case 'Pesepakbola':
        return neatHair;
      case 'Rifky':
      case 'Rizaldy':
        return <path d="M-41,-247 Q-45,-290 -20,-294 Q0,-300 20,-294 Q45,-290 41,-247 Q36,-268 0,-268 Q-36,-268 -41,-247 Z" fill={c.hair} />;
      case 'Reza':
      case 'Pejabat':
        return flatHair;
      case 'Niko':
        return (
          <g fill={c.hair}>
            <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-266 0,-268 Q-36,-266 -40,-247 Z" />
            <polygon points="-38,-262 -58,-282 -30,-276" />
            <polygon points="-30,-276 -40,-310 -8,-284" />
          </g>
        );
      case 'Azka':
        return <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-266 0,-268 Q-36,-266 -40,-247 Z" fill={c.hair} />;
      case 'Febri':
        return <path d="M-36,-267 Q0,-293 36,-267 Q0,-279 -36,-267 Z" fill={c.hair} />;
      case 'Hafizh':
        return <path d="M-30,-268 Q0,-284 30,-268 Q0,-276 -30,-268 Z" fill={c.hair} opacity={0.6} />;
      case 'Daffa':
      case 'KaArif':
        return <path d="M-37,-250 Q-40,-298 -16,-308 Q0,-320 16,-308 Q40,-298 37,-250 Z" fill={c.hair} />;
      case 'PaEko':
        return <path d="M-38,-262 Q0,-280 38,-262 Z" fill={c.hair} opacity={0.7} />;
      default:
        return null;
    }
  };

  const aw = c.armW ?? 12;
  const shortSleeve = !c.girl && !c.long && outfit?.sleeves !== 'long';
  const sleeveFill = c.sleeve ?? topFill;
  const sleeveStroke = c.sleeve || outfit ? 'rgba(0,0,0,0.2)' : '#cbd5e1';

  const arm = (s: number, ang: number, sc = 1) => (
    <g key={s} transform={`translate(${s * 29 * sw},-192) rotate(${ang}) scale(1,${sc})`}>
      {shortSleeve ? (
        <>
          <rect x={-(aw - 2) / 2} y={20} width={aw - 2} height={52} rx={(aw - 2) / 2} fill={c.skin} stroke="#e0b48f" strokeWidth={1.5} />
          <rect x={-aw / 2} y={-4} width={aw} height={34} rx={aw / 2} fill={topFill} stroke={sleeveStroke} strokeWidth={2} />
        </>
      ) : (
        <rect x={-aw / 2} y={-4} width={aw} height={74} rx={aw / 2} fill={sleeveFill} stroke={sleeveStroke} strokeWidth={2} />
      )}
      {c.armband && s === -1 && (
        <g>
          <rect x={-aw / 2 - 1.5} y={4} width={aw + 3} height={16} rx={2} fill="#dc2626" />
          <rect x={-1.5} y={7} width={3} height={10} fill="#fff" />
        </g>
      )}
      {c.bracelet && s === 1 && (
        <rect x={-aw / 2 - 1} y={62} width={aw + 2} height={6} rx={3} fill={c.bracelet} stroke="#c9ad6e" strokeWidth={1} />
      )}
      {c.boxingGloves ? (
        <circle cx={0} cy={76} r={16} fill="#111827" stroke="#000" strokeWidth={2} />
      ) : (
        <circle cx={0} cy={76} r={8 + (aw - 12) / 4} fill={c.skin} />
      )}
      {holdBag && s === 1 && (
        <g transform={`translate(0,80) rotate(${-ang})`}>
          <path d="M-8,0 Q0,-8 8,0" stroke="#7e22ce" strokeWidth={3} fill="none" />
          <rect x={-9} y={22} width={8} height={22} rx={3} fill="#bae6fd" opacity={0.85} />
          <path d="M-6,2 L6,2 L22,18 Q28,52 16,70 L-16,70 Q-28,52 -22,18 Z" fill="#a855f7" stroke="#7e22ce" strokeWidth={2} opacity={0.92} />
        </g>
      )}
    </g>
  );

  return (
    <g transform={`translate(${x},${y}) rotate(${lean}) scale(${c.size * mul})`}>
      {!onFloor &&
        [-1, 1].map((s) => {
          const hx = s * 14;
          const legSwing = moving ? s * swingCycle * 18 : 0;
          return (
            <g key={s} transform={`translate(0,0) rotate(${legSwing}, ${hx}, -110)`}>
              <rect
                x={hx - 8}
                y={sitting ? -55 : -112}
                width={16}
                height={sitting ? 43 : 102}
                rx={6}
                fill={c.hoodie ? '#1f2937' : pants}
                stroke={outfit ? 'rgba(0,0,0,0.25)' : c.girl ? '#cbd5e1' : '#4b5563'}
                strokeWidth={1.5}
              />
              <rect x={hx - 11} y={-13} width={24} height={13} rx={6} fill={shoeCol} />
            </g>
          );
        })}

      <g transform={`translate(0,${bob + shift})`}>
        {c.cape && (
          <g>
            <path d="M-34,-206 Q-94,-120 -108,10 Q0,40 108,10 Q94,-120 34,-206 Z" fill={c.cape} stroke="#7f1d1d" strokeWidth={2} />
            <path d="M-40,-160 Q-52,-90 -72,20 M40,-160 Q52,-90 72,20 M0,-196 L0,25" stroke="#7f1d1d" strokeWidth={2} fill="none" opacity={0.6} />
          </g>
        )}

        <path d={torsoD} fill={topFill} stroke={outfit ? "rgba(0,0,0,0.25)" : "#cbd5e1"} strokeWidth={2} />

        {/* Hoodie Ka Arif / Penutup Kepala */}
        {c.hoodie && (
          <path d="M-35,-202 Q-52,-250 -35,-292 Q0,-305 35,-292 Q52,-250 35,-202 Z" fill="#1f2937" stroke="#111827" strokeWidth={2} />
        )}

        {outfit?.stripes && (
          <>
            <clipPath id={`tc-${name}`}>
              <path d={torsoD} />
            </clipPath>
            <g clipPath={`url(#tc-${name})`}>
              {Array.from({ length: 8 }).map((_, i) => (
                <rect key={i} x={-tw + i * ((2 * tw) / 8)} y={-204} width={(2 * tw) / 8} height={100} fill={outfit.stripes![i % 2]} />
              ))}
            </g>
          </>
        )}
        
        {name === 'Ijah' && (
          <g transform="translate(0,-305)">
            <ellipse cx={0} cy={0} rx={44} ry={12} fill="#3f6212" stroke="#365314" strokeWidth={2} />
            <rect x={-28} y={-20} width={56} height={22} rx={10} fill="#4d7c0f" />
          </g>
        )}

        {!outfit && name !== 'Fathan' && name !== 'Hazky' && name !== 'TungTungTungSahur' && name !== 'Hasan' && name !== 'CR7' && name !== 'KaArif' && (
          <>
            <path d="M-12,-202 L0,-186 L12,-202 Z" fill="#e5e7eb" />
            {!c.noTie && (
              <>
                <path d="M-5,-198 L5,-198 L7,-190 L-7,-190 Z" fill="#6b7280" stroke="#4b5563" strokeWidth={1} />
                <path d="M-7,-190 L7,-190 L9,-150 L0,-140 L-9,-150 Z" fill="#6b7280" stroke="#4b5563" strokeWidth={1.2} />
              </>
            )}
          </>
        )}

        {outfit?.bottom ? null : c.girl ? (
          <path d={`M-30,-118 L30,-118 L40,${skirtBottom} L-40,${skirtBottom} Z`} fill="#6b7280" stroke="#4b5563" strokeWidth={1.5} />
        ) : (
          <rect x={-bw} y={-114} width={2 * bw} height={10} rx={3} fill={c.hoodie ? '#111827' : '#4b5563'} />
        )}
        <rect x={-8} y={-216} width={16} height={18} fill={c.skin} />

        {arm(-1, angL)}
        {arm(1, angR)}

        <g transform={`rotate(${tilt}, 0, -210) translate(0,${dip}) scale(${headUniformScale})`}>
          {hj && (
            <path
              d="M-50,-248 Q-52,-302 0,-302 Q52,-302 50,-248 Q56,-210 42,-186 Q0,-176 -42,-186 Q-56,-210 -50,-248 Z"
              fill={hj.fill}
              stroke={hj.stroke}
              strokeWidth={2}
            />
          )}
          {!hj &&
            [-1, 1].map((s) => (
              <circle key={s} cx={s * 37} cy={-245} r={7} fill={c.skin} stroke="#e0b48f" strokeWidth={1.5} />
            ))}
          {c.oval ? (
            <ellipse cx={0} cy={-249} rx={35} ry={43} fill={c.skin} stroke="#e0b48f" strokeWidth={1.5} />
          ) : (
            <circle cx={0} cy={-245} r={faceR} fill={c.skin} stroke="#e0b48f" strokeWidth={1.5} />
          )}

          <g transform={`translate(${look},${-lookUp * 7})`}>
            {[-1, 1].map(eye)}
            {[-1, 1].map(brow)}
            <path d="M-2,-240 Q0,-237 2,-240" stroke="#c9946b" strokeWidth={2} fill="none" />
            {mouth()}
            {bruise && (
              <g>
                <ellipse cx={-17} cy={-246} rx={13} ry={10} fill="#6d28d9" opacity={0.55} />
                <ellipse cx={23} cy={-232} rx={10} ry={8} fill="#7c3aed" opacity={0.5} />
              </g>
            )}
            {/* Kacamata Bulat Ka Arif / Karakter Berkacamata Bulat */}
            {name === 'KaArif' && (
              <g>
                <circle cx={-15} cy={-248} r={11} fill="none" stroke="#111827" strokeWidth={2.5} />
                <circle cx={15} cy={-248} r={11} fill="none" stroke="#111827" strokeWidth={2.5} />
                <line x1={-4} y1={-248} x2={4} y2={-248} stroke="#111827" strokeWidth={2.5} />
              </g>
            )}
          </g>

          {!c.hoodie && hairFront()}
          {hj && (
            <path
              d="M-37,-246 Q-38,-288 0,-288 Q38,-288 37,-246 Q32,-270 0,-270 Q-32,-270 -37,-246 Z"
              fill={hj.fill}
              stroke={hj.stroke}
              strokeWidth={2}
            />
          )}

          {triangle && (
            <g>
              <circle cx={24} cy={-276} r={16} fill="rgba(255,255,255,0.35)" />
              <polygon points="24,-292 35,-270 13,-270" fill="#9ca3af" stroke="#4b5563" strokeWidth={2} />
            </g>
          )}
        </g>
      </g>

      {onFloor && (
        <g>
          <path d="M-54,-16 Q-54,-36 -30,-36 L30,-36 Q54,-36 54,-16 Q54,0 30,0 L-30,0 Q-54,0 -54,-16 Z" fill="#6b7280" stroke="#4b5563" strokeWidth={1.5} />
          <ellipse cx={-30} cy={-7} rx={14} ry={8} fill={shoeCol} />
          <ellipse cx={30} cy={-7} rx={14} ry={8} fill={shoeCol} />
        </g>
      )}
    </g>
  );
};
