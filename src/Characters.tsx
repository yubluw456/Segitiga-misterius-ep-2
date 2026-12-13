import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);
export const LINE = sec(6); // 1 slot dialog = 6 detik
export const SHOW = sec(3); // bubble tampil 3 detik (sisanya jeda sampai slot 6 detik habis)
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
  | 'mual' // 🤢
  | 'pusing' // 😵‍💫
  | 'ngejek' // 😝
  | 'malas' // 🙄
  | 'datar' // 😑
  | 'kagum' // 🤩
  | 'canggung' // 😅
  | 'murung'; // box hitam menutupi mata, mulut tetap terlihat
export type Pose = 'stand' | 'sit' | 'floor';
export type Place = { x: number; y: number; mul?: number; pose?: Pose };
export type Line = {
  who: Name;
  text: string; // kosong = adegan tanpa bubble
  e?: Partial<Record<Name, Expr>>;
  dur?: number; // panjang slot (default 6 detik)
  big?: boolean; // bubble teriak
  thought?: boolean; // dialog dalam hati
  label?: string; // nama tampilan di bubble (mis. '?')
  zs?: [number, number]; // zoom kamera awal/akhir
};

const SHIFT: Record<Pose, number> = { stand: 0, sit: 55, floor: 98 };
const movingStep = (frame: number, walking: boolean, running: boolean, seed: number) =>
  walking || running ? Math.sin(frame * (running ? 0.5 : 0.2) + seed) : 0;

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
  girl: boolean;
  glasses?: string;
  glassShape?: 'round' | 'square' | 'sun';
  sw?: number; // lebar bahu
  taper?: number; // 1 = lurus, <1 = bentuk V
  armW?: number; // tebal lengan
  hijab?: { fill: string; stroke: string };
  sleeve?: string; // warna lengan (jas / jaket)
  long?: boolean; // lengan panjang
  coat?: { color: string; stroke: string; len: number }; // jas/jaket terbuka
  noTie?: boolean; // tanpa dasi
  suitTie?: string; // dasi warna (jas resmi)
  flower?: boolean; // bunga di hijab
  tote?: boolean; // tas kain di pundak
  armband?: boolean; // ban lengan PMR
  bracelet?: string; // gelang
  shoes?: string; // warna sepatu
  oval?: boolean; // kepala oval vertikal
  mask?: string; // masker mulut
  eyeMask?: string; // topeng mata
  cape?: string; // jubah belakang
  archer?: boolean; // quiver + busur
  uniform?: Outfit; // baju bawaan (bukan seragam sekolah)
  isMonster?: boolean; // digambar khusus (NagaBiru, TRex, AlienRobotik)
  boxingGloves?: boolean; // sarung tinju hitam
  hoodie?: boolean; // hoodie + tudung kepala
};

const WHITE = '#f8e1cc'; // kulit putih
const TAN = '#dc9f7e'; // kulit seperti Yusuf
const HALWA_SKIN = '#edd1b0';
const HIJAB_W = { fill: '#ffffff', stroke: '#cbd5e1' };

// Suara pop di bubble. Ubah ke false kalau file public/sfx/pop-message.mp3 belum ada / render error karena audio.
export const POP_SFX = true;

// karakter berbaju bebas: tanpa kerah, dasi & lencana OSIS
const NO_COLLAR: Name[] = ['Fathan', 'Hazky', 'TungTungTungSahur', 'Hasan', 'CR7', 'KaArif'];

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
  // ---- tokoh penting cerita ----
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
  Pejabat: { skin: '#f3c9a8', hair: '#111827', size: 1.3, girl: false, sw: 1.38, armW: 17, oval: true, suitTie: '#b08952', uniform: { top: '#f2e6cf', bottom: '#d8c7a8', sleeves: 'long' } },
  Tentara: { skin: TAN, hair: '#111111', size: 1.4, girl: false, uniform: { top: '#556b2f', bottom: '#4b5a2a', sleeves: 'long' } },
  PakJuju: { skin: '#e8bd98', hair: '#2a2a2a', size: 1.4, girl: false, glasses: '#111827', uniform: { top: '#a9783f', bottom: '#4a3b2c', sleeves: 'short' } },
  Fathan: { skin: '#e6b08c', hair: '#2b2118', size: 1.3, girl: false, noTie: true, shoes: '#dc2626' },
  Irfan: { skin: '#ffffff', hair: '#facc15', size: 1.3, girl: false },
  Balqis: { skin: '#f0c8a0', hair: '#3a2a20', size: 1.18, girl: true, hijab: { fill: '#fef08a', stroke: '#facc15' }, tote: true },
  Ijah: { skin: '#e6b08c', hair: '#3a2a20', size: 1.25, girl: true, hijab: { fill: '#ffffff', stroke: '#cbd5e1' } },
  Hazky: { skin: '#edd1b0', hair: '#1a1a1a', size: 1.3, girl: false, oval: true, noTie: true },
  PaEko: { skin: '#e6b08c', hair: '#4b5563', size: 1.45, girl: false, sw: 1.6, uniform: { top: '#a9783f', bottom: '#4a3b2c', sleeves: 'short' } },
  TungTungTungSahur: { skin: '#9a6338', hair: '#5b351f', size: 1.7, girl: false, noTie: true }, // Petung: badan kayu besar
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
const CAM_SPEED = 2.4; // makin besar = kamera makin cepat sampai di tujuan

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

// jeda antar bubble (mode smart): pembicara sama = 2 detik, ganti pembicara = 3 detik
export const GAP_SAME = sec(2);
export const GAP_CHANGE = sec(3);
export const slotLen = (lines: Line[], i: number, smart: boolean | 'tight') => {
  const l = lines[i];
  if (l.dur !== undefined) return l.dur;
  if (!smart) return LINE;
  if (smart === 'tight') return SHOW; // tanpa jeda antar bubble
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

// kamera otomatis menuju pembicara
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

// posisi bubble di layar: tepat di atas kepala pembicara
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
  const cf = useCurrentFrame();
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
      {/* Suara pop otomatis saat bubble muncul. Dibungkus Sequence supaya audio mulai dari detik 0 file-nya (bukan dari frame absolut video) */}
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

/* ============================== UTILITAS ============================== */
export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: 'absolute', inset: 0, ...style }}>
    {children}
  </svg>
);

export const Fade: React.FC<{ children: React.ReactNode; inF?: number; outF?: number }> = ({
  children,
  inF = 5,
  outF = 5,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const a = inF > 0 ? Math.min(1, f / inF) : 1;
  const b = outF > 0 ? Math.min(1, (durationInFrames - f) / outF) : 1;
  return <AbsoluteFill style={{ opacity: Math.max(0, Math.min(a, b)) }}>{children}</AbsoluteFill>;
};

export const Defs: React.FC = () => (
  <defs>
    <pattern id="bricks" width={60} height={56} patternUnits="userSpaceOnUse">
      <rect width={60} height={56} fill="#b5533c" />
      <path
        d="M0,0 H60 M0,28 H60 M0,56 H60 M30,0 V28 M0,28 V56 M60,28 V56"
        stroke="#e0c9ad"
        strokeWidth={3}
        fill="none"
      />
    </pattern>
    <radialGradient id="vig" cx="50%" cy="50%" r="75%">
      <stop offset="0.45" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.8} />
    </radialGradient>
    <radialGradient id="glowG">
      <stop offset="0" stopColor="#fffbe0" stopOpacity={0.95} />
      <stop offset="1" stopColor="#fffbe0" stopOpacity={0} />
    </radialGradient>
  </defs>
);

export const Rain: React.FC<{ intensity?: number; x0?: number; x1?: number }> = ({
  intensity = 1,
  x0 = 0,
  x1 = 1280,
}) => {
  const f = useCurrentFrame();
  const n = Math.floor(70 * intensity);
  return (
    <g stroke="#dbeafe" strokeWidth={2} opacity={0.5} strokeLinecap="round">
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + ((i * 97 + f * 7) % (x1 - x0));
        const y = ((i * 53 + f * 38) % 780) - 40;
        return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 34} />;
      })}
    </g>
  );
};

export const Lightning: React.FC<{ at: number[]; x?: number }> = ({ at, x = 720 }) => {
  const f = useCurrentFrame();
  const fl = (T: number) => (f >= T && f < T + 9 ? 1 - (f - T) / 9 : 0);
  const v = Math.max(0, ...at.map((T) => Math.max(fl(T), 0.6 * fl(T + 12))));
  if (v <= 0.01) return null;
  return (
    <g>
      <polyline
        points={`${x},0 ${x - 40},180 ${x + 10},200 ${x - 60},420`}
        stroke="#fef9c3"
        strokeWidth={9}
        fill="none"
        opacity={v}
      />
      <rect width={1280} height={720} fill="#fff" opacity={v * 0.55} />
    </g>
  );
};

// siluet orang abu-abu (perempuan selalu berhijab)
export const Silhouette: React.FC<{
  x: number;
  y: number;
  s?: number;
  girl?: boolean;
  walking?: boolean;
  seed?: number;
}> = ({ x, y, s = 0.55, girl = false, walking = false, seed = 0 }) => {
  const f = useCurrentFrame();
  const w = walking ? Math.sin(f * 0.2 + seed) : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} fill="#6b7280" opacity={0.55}>
      {[-1, 1].map((k) => (
        <rect
          key={k}
          x={k * 13 - 8}
          y={-112}
          width={16}
          height={112}
          rx={7}
          transform={`translate(0,${-Math.max(0, k * w) * 6})`}
        />
      ))}
      {girl ? (
        <path d="M-30,-205 L30,-205 L44,-60 L-44,-60 Z" />
      ) : (
        <rect x={-28} y={-205} width={56} height={100} rx={14} />
      )}
      {[-1, 1].map((k) => (
        <rect
          key={'a' + k}
          x={k * 33 - 6}
          y={-198}
          width={12}
          height={78}
          rx={6}
          transform={`translate(${k * 33},-196) scale(1,${1 - 0.16 * Math.max(0, -k * w)}) translate(${-k * 33},196)`}
        />
      ))}
      {girl ? (
        <>
          <ellipse cx={0} cy={-232} rx={42} ry={46} />
          <path d="M-42,-228 Q-48,-185 -34,-168 L34,-168 Q48,-185 42,-228 Z" />
        </>
      ) : (
        <>
          <circle cx={0} cy={-236} r={32} />
          <path d="M-32,-240 Q0,-282 32,-240 Z" />
        </>
      )}
    </g>
  );
};

/* ============================== KARAKTER ============================== */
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
  fury?: number; // 0..1 muka memerah + asap
  frozen?: boolean; // diam total (tanpa animasi)
  armL?: number; // paksa sudut lengan kiri (positif = keluar)
  armR?: number; // paksa sudut lengan kanan (negatif = keluar)
  lean?: number; // miring badan (derajat), untuk bersandar di dinding
  crossed?: boolean; // tangan dilipat di dada (gaya cool)
  outfit?: Outfit; // baju bebas (bukan seragam)
  mode?: 'leo'; // Ankara Leo (Hirzi): rambut/mata/sepatu biru + petir
  lookUp?: number; // 0..1 menengadah melihat ke atas
  headTilt?: number; // miringkan kepala (derajat)
  triangle?: boolean; // segitiga misterius di hijab
  running?: boolean; // berlari (lebih cepat dari walking)
  bruise?: boolean; // wajah lebam + plester
  holdBag?: boolean; // menenteng kantong plastik ungu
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

  if (name === 'TungTungTungSahur') {
    // ===== Petung: badan kayu besar (tinggi & agak lebar), tangan-kaki bergerak seperti manusia, memegang tongkat kayu =====
    const K = base.size * mul;
    const run = running;
    const moving = walking || running;
    const step = movingStep(f, walking, running, seed);
    const amp = run ? 36 : 24;
    const bob = moving ? Math.abs(step) * (run ? 10 : 5) : Math.sin(f * 0.06 + seed) * 1.2;
    const lookX = Math.max(-1, Math.min(1, lookDir)) * 4;
    const mouthOpen = speaking ? (Math.sin(f * 0.8) + 1) * 0.5 : 0;
    // lengan kiri-layar (s=-1): positif = keluar. lengan kanan-layar (s=1): negatif = keluar, memegang tongkat.
    const aL = armL !== undefined ? armL : 8 + step * amp * 0.95;
    const aR = armR !== undefined ? armR : -30 + (moving ? step * 8 : 0);
    const WOOD = '#a66b3f';
    const WOOD_D = '#5e371c';
    const WOOD_L = '#c58f58';
    const leg = (s: number) => {
      const sw = s * step * amp;
      const lift = moving ? Math.max(0, s * step) * 10 : 0;
      return (
        <g transform={`translate(${s * 20},${-118 - lift}) rotate(${sw})`}>
          <rect x={-15} y={0} width={30} height={112} rx={11} fill="#8f5a33" stroke={WOOD_D} strokeWidth={4} />
          <path d="M-5,14 L-5,90" stroke="#b07a4a" strokeWidth={3} opacity={0.7} />
          <rect x={-22} y={100} width={46} height={18} rx={9} fill="#7a4a27" stroke={WOOD_D} strokeWidth={4} />
        </g>
      );
    };
    const brow = expr === 'angry' ? 1 : expr === 'shock' ? -1 : 0;
    const eyeR = expr === 'shock' ? 15 : expr === 'sinis' || expr === 'sad' ? 8 : 12;
    return (
      <g transform={`translate(${x},${y - bob * K}) rotate(${lean}) scale(${K})`}>
        <ellipse cx={0} cy={4 + bob * K * 0.5} rx={66} ry={11} fill="#000" opacity={0.24} />
        {leg(-1)}
        {leg(1)}
        {/* badan kayu (kepala menyatu di bagian atas balok) */}
        <path d="M-46,-292 Q-48,-308 -30,-312 L30,-312 Q48,-308 46,-292 L40,-124 Q38,-104 0,-102 Q-38,-104 -40,-124 Z" fill={WOOD} stroke={WOOD_D} strokeWidth={5} />
        <path d="M-36,-286 Q-8,-296 34,-284 L28,-132 Q0,-120 -30,-132 Z" fill={WOOD_L} opacity={0.5} />
        <ellipse cx={0} cy={-310} rx={44} ry={12} fill={WOOD_L} stroke={WOOD_D} strokeWidth={4} />
        <ellipse cx={0} cy={-310} rx={30} ry={7.5} fill="none" stroke="#8a5a30" strokeWidth={2} />
        <ellipse cx={0} cy={-310} rx={16} ry={4} fill="none" stroke="#8a5a30" strokeWidth={2} />
        {/* serat & mata kayu */}
        <path d="M-26,-210 Q-16,-176 -25,-142 M24,-214 Q14,-180 23,-146 M-4,-190 Q4,-160 -3,-128" stroke="#6f4326" strokeWidth={3} fill="none" opacity={0.65} />
        <ellipse cx={-22} cy={-164} rx={9} ry={13} fill="#7a4a27" stroke="#5e371c" strokeWidth={2} />
        <ellipse cx={24} cy={-138} rx={7} ry={10} fill="#7a4a27" stroke="#5e371c" strokeWidth={2} />
        <path d="M-40,-196 L40,-196 M-39,-150 L39,-150" stroke="#8a5a30" strokeWidth={3} opacity={0.35} />
        {/* wajah */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <ellipse cx={s * 19} cy={-268} rx={eyeR} ry={eyeR + 2} fill="#fff8e8" stroke="#3a1f0e" strokeWidth={3} />
            <circle cx={s * 19 + lookX} cy={-267} r={Math.max(4, eyeR * 0.5)} fill="#171717" />
            <path d={`M${s * 34},${-286 - brow * 3} L${s * 8},${-284 + brow * 9}`} stroke="#3a1f0e" strokeWidth={5} strokeLinecap="round" />
          </g>
        ))}
        <path d="M0,-262 L-6,-243 L6,-243" stroke="#6f4326" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {mouthOpen > 0.05 || expr === 'shock' ? (
          <ellipse cx={0} cy={-226} rx={13} ry={Math.max(5, mouthOpen * 15 + (expr === 'shock' ? 9 : 0))} fill="#3a120a" stroke="#2a0d07" strokeWidth={3} />
        ) : (
          <path d={expr === 'happy' || expr === 'blush' ? 'M-14,-230 Q0,-216 14,-230' : expr === 'angry' || expr === 'sad' ? 'M-14,-222 Q0,-234 14,-222' : 'M-12,-226 L12,-226'} stroke="#3a120a" strokeWidth={5} fill="none" strokeLinecap="round" />
        )}
        {/* lengan kiri */}
        <g transform={`translate(-52,-250) rotate(${aL})`}>
          <rect x={-12} y={-6} width={24} height={110} rx={11} fill="#986039" stroke={WOOD_D} strokeWidth={4} />
          <path d="M-4,12 L-4,88" stroke="#c18a58" strokeWidth={3} opacity={0.7} />
          <circle cx={0} cy={106} r={15} fill="#b9784a" stroke={WOOD_D} strokeWidth={3} />
        </g>
        <circle cx={-52} cy={-250} r={15} fill="#986039" stroke={WOOD_D} strokeWidth={4} />
        {/* lengan kanan memegang tongkat kayu: telapak tepat di gagang */}
        <circle cx={52} cy={-250} r={15} fill="#986039" stroke={WOOD_D} strokeWidth={4} />
        <g transform={`translate(52,-250) rotate(${aR})`}>
          <rect x={-12} y={-6} width={24} height={110} rx={11} fill="#986039" stroke={WOOD_D} strokeWidth={4} />
          <path d="M4,12 L4,88" stroke="#c18a58" strokeWidth={3} opacity={0.7} />
          <g transform={`translate(0,106) rotate(${16 - aR})`}>
            <path d="M-8,24 L8,24 L10,-64 Q19,-88 20,-122 Q18,-166 0,-170 Q-18,-166 -20,-122 Q-19,-88 -10,-64 Z" fill="#c8883a" stroke="#6b3d12" strokeWidth={4} strokeLinejoin="round" />
            <path d="M-9,-8 L9,-8 M-9,-24 L9,-24 M-9,-40 L9,-40" stroke="#6b3d12" strokeWidth={4} />
            <path d="M-5,-70 Q-12,-110 -11,-150" stroke="#e8b469" strokeWidth={3} fill="none" opacity={0.7} />
            <circle cx={-9} cy={-134} r={3.5} fill="#6b3d12" />
            <circle cx={10} cy={-112} r={3.5} fill="#6b3d12" />
            <rect x={-9} y={20} width={18} height={9} rx={4} fill="#4a2a10" />
          </g>
          {/* jari menggenggam gagang */}
          <circle cx={0} cy={106} r={16} fill="#b9784a" stroke={WOOD_D} strokeWidth={3} />
          <path d="M-12,100 Q0,92 12,100" stroke={WOOD_D} strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M-12,110 Q0,118 12,110" stroke={WOOD_D} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      </g>
    );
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

  const moving = walking || running;
  const w = moving ? Math.sin(f * (running ? 0.5 : 0.2) + seed) : 0;
  const bob = moving ? -Math.abs(w) * (running ? 9 : 3) : Math.sin(f * 0.08 + seed) * 1.5;
  const talk = speaking ? (Math.sin(f * 0.9 + seed) + 1) / 2 : 0;
  const mouthOpen = 1.5 + talk * 8;
  const blink = (f + seed * 13) % 105 < 5;
  const sadish = expr === 'sad' || expr === 'cry' || expr === 'worry';
  const angry = expr === 'angry';
  const gest = speaking && !moving ? Math.sin(f * 0.18 + seed) : 0;

  // ayunan tangan berlawanan: satu tangan memendek (ke depan) saat yang lain memanjang (ke belakang)
  const sAmp = running ? 0.38 : 0.16;
  let angL = running ? 16 : 6;
  let angR = running ? -16 : -6;
  let scL = moving ? 1 - sAmp * Math.max(0, w) : 1;
  let scR = moving ? 1 - sAmp * Math.max(0, -w) : 1;
  if (!moving) {
    angL = 5;
    angR = -5;
  }
  if (speaking && !moving) angR = -(38 + 22 * gest);
  if (armL !== undefined) angL = armL;
  if (armR !== undefined) angR = armR;
  if (crossed) {
    angL = -62;
    angR = 62;
  }

  const tilt =
    (speaking ? Math.sin(f * 0.12 + seed) * 2.5 : expr === 'sad' || expr === 'cry' ? 4 : 0) + headTilt;
  const dip = expr === 'sad' || expr === 'cry' ? 3 : 0;
  const look = lookDir * 5;
  const pants = outfit?.bottom ?? (c.girl ? '#f8fafc' : '#6b7280');
  const topFill = c.hoodie ? '#1f2937' : outfit?.top ?? '#fff';
  const mk = { stroke: '#7f1d1d', strokeWidth: 3, fill: 'none', strokeLinecap: 'round' as const };
  const skirtBottom = onFloor ? -92 : sitting ? -58 : -46;
  const taper = c.taper ?? 1;
  const tw = 28 * sw;
  const bw = tw * taper;
  const torsoD = `M${-tw},-190 Q${-tw},-202 ${-tw + 12},-202 L${tw - 12},-202 Q${tw},-202 ${tw},-190 L${bw},-118 Q${bw},-106 ${bw - 12},-106 L${-bw + 12},-106 Q${-bw},-106 ${-bw},-118 Z`;

  const eye = (s: number) => {
    if (expr === 'murung') return null; // mata tertutup box hitam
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
      return <line key={s} x1={cx - 6} y1={cy} x2={cx + 6} y2={cy} stroke="#1f2937" strokeWidth={3} strokeLinecap="round" />;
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
    if (expr === 'murung') return null;
    const by = -262;
    let io = 0;
    let oo = 0;
    if (sadish || expr === 'pusing') {
      io = -4;
      oo = 2;
    } else if (angry) {
      io = 5;
      oo = -3;
    } else if (expr === 'sinis' || expr === 'malas') {
      io = 3;
      oo = -1;
    } else if (expr === 'happy' || expr === 'blush' || expr === 'kagum') {
      io = oo = -2;
    } else if (expr === 'shock') {
      io = oo = -8;
    } else if (expr === 'curious' && s === -1) {
      io = oo = -6;
    }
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
        return (
          <path d="M-10,-231 Q0,-217 10,-231 Z" fill="#7f1d1d" stroke="#7f1d1d" strokeWidth={2} strokeLinejoin="round" />
        );
      case 'murung':
        return <path d="M-9,-221 Q0,-232 9,-221" {...mk} strokeWidth={4.5} />;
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

  // rambut dibuat mengikuti lingkar kepala (radius 40 di pusat kepala)
  const flatHair = (
    <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-268 0,-268 Q-36,-268 -40,-247 Z" fill={c.hair} />
  );
  // gaya quiff: alas rambut menutupi kulit kepala, jambul menyatu di atasnya, dan diturunkan agar tidak terlihat melayang
  const qShift = c.oval ? -5 : 4;
  const quiffHair = (
    <g fill={c.hair} transform={`translate(0,${qShift})`}>
      <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-266 18,-269 Q0,-267 -18,-267 Q-34,-263 -40,-247 Z" />
      <path d="M-36,-266 Q-38,-295 -8,-297 Q22,-298 30,-274 Q10,-275 -12,-271 Q-30,-269 -36,-266 Z" />
    </g>
  );
  const neatHair = (
    <path
      d="M-40,-247 A40,40 0 0 1 40,-247 Q34,-264 12,-268 Q-14,-266 -34,-258 Q-40,-254 -40,-247 Z"
      fill={c.hair}
    />
  );
  const curlyHair = (
    <g fill={c.hair}>
      <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-262 0,-264 Q-36,-262 -40,-247 Z" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = Math.PI * (1.1 + i * 0.13);
        return <circle key={i} cx={Math.cos(a) * 38} cy={-247 + Math.sin(a) * 38} r={11} />;
      })}
    </g>
  );
  const thickQuiff = (
    <g fill={c.hair} transform={`translate(0,${qShift})`}>
      <path d="M-42,-245 A42,42 0 0 1 42,-245 Q40,-262 24,-266 Q0,-264 -24,-264 Q-40,-260 -42,-245 Z" />
      <path d="M-40,-262 Q-42,-300 -10,-304 Q24,-307 28,-270 Q6,-270 -16,-266 Q-32,-264 -40,-262 Z" />
    </g>
  );
  const rakhaShort = (
    <path
      d="M-41,-247 Q-45,-290 -20,-294 Q0,-300 20,-294 Q45,-290 41,-247 Q36,-268 0,-268 Q-36,-268 -41,-247 Z"
      fill={c.hair}
    />
  );
  const hairFront = () => {
    switch (name) {
      case 'Hirzi': // belah tengah
        return (
          <path
            d="M-40,-247 A40,40 0 0 1 40,-247 Q38,-262 24,-266 Q8,-268 0,-256 Q-8,-268 -24,-266 Q-38,-262 -40,-247 Z"
            fill={c.hair}
          />
        );
      case 'Hessam':
        return <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-268 0,-268 Q-36,-268 -40,-247 Z" fill={c.hair} />;
      case 'Yusuf':
        return (
          <path
            d="M-42,-245 A42,42 0 0 1 42,-245 Q38,-262 20,-268 Q0,-256 -18,-268 Q-36,-262 -42,-245 Z"
            fill={c.hair}
          />
        );
      case 'Udil': // rambut mangkok
        return (
          <path
            d="M-42,-245 A42,42 0 0 1 42,-245 L42,-230 L37,-230 L37,-267 L-37,-267 L-37,-230 L-42,-230 Z"
            fill={c.hair}
          />
        );
      case 'Rakha': // tebal & tegak
        return (
          <path
            d="M-41,-247 Q-47,-298 -22,-304 Q0,-312 22,-304 Q47,-298 41,-247 Q36,-268 0,-268 Q-36,-268 -41,-247 Z"
            fill={c.hair}
          />
        );
      case 'Royan':
        return flatHair;
      case 'Syauqi':
        return quiffHair;
      case 'Rasya':
      case 'Andre':
      case 'Moreno':
      case 'Fathan':
      case 'Hazky':
      case 'Hasan':
      case 'CR7':
        return thickQuiff;
      case 'Khaliq':
      case 'Pesepakbola':
        return neatHair;
      case 'Rifky':
      case 'Rizaldy':
        return rakhaShort;
      case 'Reza':
        return flatHair;
      case 'Pejabat': // peci hitam
        return (
          <g>
            <path d="M-39,-266 Q-40,-288 0,-289 Q40,-288 39,-266 Z" fill="#111827" stroke="#030712" strokeWidth={2} />
            <path d="M-41,-266 Q0,-259 41,-266" stroke="#374151" strokeWidth={3} fill="none" />
          </g>
        );
      case 'Raihan':
        return curlyHair;
      case 'Niko': // spiky ala Naruto
        return (
          <g fill={c.hair}>
            <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-266 0,-268 Q-36,-266 -40,-247 Z" />
            <polygon points="-38,-262 -58,-282 -30,-276" />
            <polygon points="-30,-276 -40,-310 -8,-284" />
            <polygon points="-12,-284 -6,-316 14,-284" />
            <polygon points="10,-284 28,-312 34,-278" />
            <polygon points="30,-276 60,-290 40,-260" />
            <polygon points="-40,-256 -64,-250 -42,-240" />
          </g>
        );
      case 'Azka': // agak berduri
        return (
          <g fill={c.hair}>
            <path d="M-40,-247 A40,40 0 0 1 40,-247 Q36,-266 0,-268 Q-36,-266 -40,-247 Z" />
            <polygon points="-30,-272 -34,-292 -16,-278" />
            <polygon points="-14,-278 -8,-298 6,-278" />
            <polygon points="6,-278 20,-296 26,-274" />
            <polygon points="24,-272 42,-286 36,-262" />
          </g>
        );
      case 'Febri': // rambut tipis
        return <path d="M-36,-267 Q0,-293 36,-267 Q0,-279 -36,-267 Z" fill={c.hair} />;
      case 'Hafizh': // hampir botak
        return <path d="M-30,-268 Q0,-284 30,-268 Q0,-276 -30,-268 Z" fill={c.hair} opacity={0.6} />;
      case 'Aril': // keriting + topi SMA
        return (
          <g>
            {[-1, 1].map((k) => (
              <circle key={k} cx={k * 38} cy={-254} r={9} fill={c.hair} />
            ))}
            <path d="M-43,-268 Q-44,-306 0,-304 Q44,-306 43,-268 Z" fill="#6b7280" stroke="#4b5563" strokeWidth={2} />
            <path d="M-44,-270 L44,-270 Q48,-264 40,-260 L-40,-260 Q-48,-264 -44,-270 Z" fill="#4b5563" />
          </g>
        );
      case 'Daffa': // naik vertikal
        return (
          <path
            d="M-37,-250 Q-40,-298 -16,-308 Q0,-320 16,-308 Q40,-298 37,-250 Q34,-272 0,-274 Q-34,-272 -37,-250 Z"
            fill={c.hair}
          />
        );
      case 'PakJuju': // botak, rambut tipis di samping
        return (
          <g>
            <ellipse cx={-38} cy={-246} rx={7} ry={14} fill={c.hair} />
            <ellipse cx={38} cy={-246} rx={7} ry={14} fill={c.hair} />
            <ellipse cx={-12} cy={-278} rx={14} ry={6} fill="#fff" opacity={0.28} />
          </g>
        );
      case 'Tentara': // helm
        return (
          <g>
            <path d="M-44,-250 Q-46,-308 0,-306 Q46,-308 44,-250 Q0,-262 -44,-250 Z" fill="#556b2f" stroke="#3b4a1f" strokeWidth={2} />
            <circle cx={-18} cy={-288} r={9} fill="#3f5220" />
            <circle cx={14} cy={-280} r={11} fill="#6b7f3a" />
            <circle cx={28} cy={-296} r={7} fill="#3f5220" />
          </g>
        );
      case 'Irfan':
        return <path d="M-40,-247 A40,40 0 0 1 40,-247 Q38,-264 22,-274 Q0,-280 -22,-274 Q-38,-264 -40,-247 Z" fill={c.hair} />;
      case 'PaEko':
        return <path d="M-38,-262 Q0,-280 38,-262 Z" fill={c.hair} opacity={0.7} />;
      case 'KaArif': // setengah lingkaran, hanya menutupi jenong (dahi atas) di bawah tudung hoodie
        return <path d="M-32,-266 A32,26 0 0 1 32,-266 Z" fill={c.hair} />;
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
          <rect x={-5} y={10.5} width={10} height={3} fill="#fff" />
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
          <rect x={3} y={26} width={8} height={20} rx={3} fill="#bbf7d0" opacity={0.85} />
          <path d="M-6,2 L6,2 L22,18 Q28,52 16,70 L-16,70 Q-28,52 -22,18 Z" fill="#a855f7" stroke="#7e22ce" strokeWidth={2} opacity={0.92} />
        </g>
      )}
    </g>
  );

  return (
    <g transform={`translate(${x},${y}) rotate(${lean}) scale(${c.size * mul})`}>
      {leo && (
        <g>
          <defs>
            <radialGradient id="leoGlow">
              <stop offset="0" stopColor="#7dd3fc" stopOpacity={0.55} />
              <stop offset="1" stopColor="#2563eb" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={0} cy={-150} rx={130 + Math.sin(f * 0.4) * 10} ry={210 + Math.sin(f * 0.4) * 10} fill="url(#leoGlow)" />
          {[0, 1, 2, 3].map((i) => {
            const flick = (f + i * 5) % 9 < 5;
            const sx = (i % 2 ? 1 : -1) * (70 + (i >> 1) * 25);
            return flick ? (
              <polyline
                key={i}
                points={`${sx},-300 ${sx - 14},-240 ${sx + 10},-232 ${sx - 8},-170 ${sx + 12},-160 ${sx - 6},-90`}
                stroke="#e0f2fe"
                strokeWidth={5}
                fill="none"
                strokeLinejoin="round"
              />
            ) : null;
          })}
        </g>
      )}
      {/* kaki */}
      {!onFloor &&
        [-1, 1].map((s) => {
          const hx = s * 14;
          const lift = moving ? Math.max(0, s * w) * (running ? 14 : 7) : 0;
          return (
            <g
              key={s}
              transform={`translate(0,${-lift}) rotate(${moving ? s * w * (running ? 12 : 5) : 0}, ${hx}, -110)`}
            >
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
              {c.shoes && !leo && (
                <>
                  <path d={`M${hx - 8},-5 Q${hx},0 ${hx + 10},-10`} stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
                  <path d={`M${hx - 9},-11 L${hx + 9},-11`} stroke="#fff" strokeWidth={1.5} />
                </>
              )}
            </g>
          );
        })}

      <g transform={`translate(0,${bob + shift})`}>
        {c.cape && (
          <g>
            <path d="M-34,-206 Q-84,-150 -96,-26 Q0,-6 96,-26 Q84,-150 34,-206 Z" fill={c.cape} stroke="#7f1d1d" strokeWidth={2} />
            <path d="M-40,-160 Q-52,-90 -62,-26 M40,-160 Q52,-90 62,-26 M0,-196 L0,-14" stroke="#7f1d1d" strokeWidth={2} fill="none" opacity={0.6} />
          </g>
        )}
        {c.archer && (
          <g>
            <rect x={22} y={-236} width={28} height={110} rx={6} transform="rotate(18 36 -182)" fill="#7a4a27" stroke="#4a2c14" strokeWidth={2} />
            {[0, 1, 2].map((k) => (
              <g key={k} transform={`rotate(${18 + k * 4} 36 -182)`}>
                <line x1={26 + k * 9} y1={-236} x2={26 + k * 9} y2={-276} stroke="#d6c7a1" strokeWidth={3} />
                <polygon points={`${22 + k * 9},-276 ${30 + k * 9},-276 ${26 + k * 9},-262`} fill="#ef4444" />
              </g>
            ))}
          </g>
        )}

        {/* badan + dasi abu-abu */}
        <path d={torsoD} fill={topFill} stroke={outfit ? "rgba(0,0,0,0.25)" : "#cbd5e1"} strokeWidth={2} />
        {/* tudung hoodie (Ka Arif) */}
        {c.hoodie && (
          <g transform={`translate(0,-245) scale(${1.3 / c.size}) translate(0,245)`}>
            <path d="M-35,-202 Q-52,-250 -35,-292 Q0,-305 35,-292 Q52,-250 35,-202 Z" fill="#1f2937" stroke="#111827" strokeWidth={2} />
          </g>
        )}
        {/* topi Ijah */}
        {name === 'Ijah' && (
          <g transform="translate(0,-305)">
            <ellipse cx={0} cy={0} rx={44} ry={12} fill="#3f6212" stroke="#365314" strokeWidth={2} />
            <rect x={-28} y={-20} width={56} height={22} rx={10} fill="#4d7c0f" />
          </g>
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
        {c.suitTie && (
          <>
            <path d="M-14,-202 L0,-168 L14,-202 Z" fill="#fff" />
            <path d="M-6,-196 L6,-196 L8,-186 L-8,-186 Z" fill={c.suitTie} />
            <path d="M-8,-186 L8,-186 L10,-140 L0,-130 L-10,-140 Z" fill={c.suitTie} />
          </>
        )}
        {!outfit && !NO_COLLAR.includes(name) && (
          <>
        <path d="M-12,-202 L0,-186 L12,-202 Z" fill="#e5e7eb" />
        {!c.noTie && (
          <>
            <path d="M-5,-198 L5,-198 L7,-190 L-7,-190 Z" fill="#6b7280" stroke="#4b5563" strokeWidth={1} />
            <path d="M-7,-190 L7,-190 L9,-150 L0,-140 L-9,-150 Z" fill="#6b7280" stroke="#4b5563" strokeWidth={1.2} />
          </>
        )}
        {/* lencana OSIS: tameng coklat */}
        <g transform={`translate(${18 * sw},-172)`}>
          <path d="M0,-9 L8,-6 L8,3 Q8,9 0,13 Q-8,9 -8,3 L-8,-6 Z" fill="#8b5a2b" stroke="#5a3a1a" strokeWidth={1.5} />
          <path d="M0,-5 L4.5,-3.5 L4.5,2 Q4.5,5.5 0,8 Q-4.5,5.5 -4.5,2 L-4.5,-3.5 Z" fill="#d9a35f" />
        </g>
          </>
        )}
        {outfit?.bottom ? null : c.girl ? (
          <path
            d={`M-30,-118 L30,-118 L40,${skirtBottom} L-40,${skirtBottom} Z`}
            fill="#6b7280"
            stroke="#4b5563"
            strokeWidth={1.5}
          />
        ) : (
          <rect x={-bw} y={-114} width={2 * bw} height={10} rx={3} fill={c.hoodie ? '#111827' : '#4b5563'} />
        )}
        <rect x={-8} y={-216} width={16} height={18} fill={c.skin} />
        {c.coat && (
          <g>
            <path d={`M${-tw - 6},-204 L-9,-204 L-14,${-c.coat.len} L${-tw - 6},${-c.coat.len} Z`} fill={c.coat.color} stroke={c.coat.stroke} strokeWidth={2} />
            <path d={`M${tw + 6},-204 L9,-204 L14,${-c.coat.len} L${tw + 6},${-c.coat.len} Z`} fill={c.coat.color} stroke={c.coat.stroke} strokeWidth={2} />
            <rect x={-tw} y={-150} width={14} height={16} fill="none" stroke={c.coat.stroke} strokeWidth={2} />
          </g>
        )}
        {c.cape && (
          <g>
            <path d="M-10,-212 L-38,-206 L-44,-244 L-20,-226 Z" fill={c.cape} stroke="#7f1d1d" strokeWidth={2} />
            <path d="M10,-212 L38,-206 L44,-244 L20,-226 Z" fill={c.cape} stroke="#7f1d1d" strokeWidth={2} />
          </g>
        )}
        {c.archer && <path d="M-26,-202 L32,-118" stroke="#4a2c14" strokeWidth={6} fill="none" />}
        {c.tote && (
          <g>
            <path d="M-26,-204 Q-40,-150 -46,-124" stroke="#111827" strokeWidth={5} fill="none" />
            <path d="M-62,-124 Q-46,-152 -30,-124" stroke="#111827" strokeWidth={4} fill="none" />
            <rect x={-66} y={-124} width={44} height={56} rx={4} fill="#111827" stroke="#000" strokeWidth={1.5} />
          </g>
        )}

        {arm(-1, angL, scL)}
        {arm(1, angR, scR)}

        {/* kepala: ukuran dinormalisasi ke ukuran kepala Hessam/Hirzi (size 1.3) */}
        <g transform={`translate(0,-245) scale(${1.3 / c.size}) translate(0,245)`}>
        <g transform={`rotate(${tilt}, 0, -210) translate(0,${dip})`}>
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
            name === 'Pejabat' ? (
              <ellipse cx={0} cy={-245} rx={40} ry={35} fill={c.skin} stroke="#e0b48f" strokeWidth={1.5} />
            ) : (
              <ellipse cx={0} cy={-249} rx={35} ry={43} fill={c.skin} stroke="#e0b48f" strokeWidth={1.5} />
            )
          ) : (
            <circle cx={0} cy={-245} r={faceR} fill={c.skin} stroke="#e0b48f" strokeWidth={1.5} />
          )}
          {fury > 0 && <circle cx={0} cy={-245} r={faceR} fill="#ef4444" opacity={fury * 0.72} />}

          <g transform={`translate(${look},${-lookUp * 7})`}>
            {(expr === 'blush' || expr === 'happy') && (
              <>
                <ellipse cx={-25} cy={-234} rx={8} ry={5} fill="#fb7185" opacity={expr === 'blush' ? 0.7 : 0.18} />
                <ellipse cx={25} cy={-234} rx={8} ry={5} fill="#fb7185" opacity={expr === 'blush' ? 0.7 : 0.18} />
              </>
            )}
            {[-1, 1].map(eye)}
            {[-1, 1].map(brow)}
            {c.eyeMask && expr !== 'murung' && (
              <path
                fillRule="evenodd"
                d="M-34,-258 Q0,-266 34,-258 Q36,-246 30,-240 Q15,-236 6,-243 Q0,-246 -6,-243 Q-15,-236 -30,-240 Q-36,-246 -34,-258 Z M-23,-248 a8,6 0 1,0 16,0 a8,6 0 1,0 -16,0 Z M7,-248 a8,6 0 1,0 16,0 a8,6 0 1,0 -16,0 Z"
                fill={c.eyeMask}
                stroke="#4c1d95"
                strokeWidth={1.5}
              />
            )}
            <path d="M-2,-240 Q0,-237 2,-240" stroke="#c9946b" strokeWidth={2} fill="none" />
            {mouth()}
            {bruise && (
              <g>
                <ellipse cx={-17} cy={-246} rx={13} ry={10} fill="#6d28d9" opacity={0.55} />
                <ellipse cx={23} cy={-232} rx={10} ry={8} fill="#7c3aed" opacity={0.5} />
                <ellipse cx={4} cy={-222} rx={7} ry={4} fill="#4c1d95" opacity={0.45} />
                <rect x={-4} y={-276} width={24} height={9} rx={2} fill="#f5d0a9" stroke="#c9946b" strokeWidth={1} transform="rotate(-8 8 -272)" />
                <path d="M-8,-232 L-4,-224" stroke="#991b1b" strokeWidth={2} strokeLinecap="round" />
              </g>
            )}
            {c.mask && (
              <g>
                <path d="M-34,-241 L34,-241 Q36,-222 0,-205 Q-36,-222 -34,-241 Z" fill={c.mask} stroke="#000" strokeWidth={1.5} />
                <line x1={-34} y1={-240} x2={-46} y2={-246} stroke={c.mask} strokeWidth={2} />
                <line x1={34} y1={-240} x2={46} y2={-246} stroke={c.mask} strokeWidth={2} />
              </g>
            )}
            {expr === 'cry' &&
              [-1, 1].map((s) => {
                const t = (f * 1.2 + (s > 0 ? 20 : 0)) % 40;
                return (
                  <ellipse key={s} cx={s * 17} cy={-240 + t} rx={3} ry={5} fill="#7dd3fc" opacity={1 - t / 40} />
                );
              })}
            {expr === 'worry' && (
              <path
                d={`M34,${-272 + Math.sin(f * 0.2) * 2} Q30,${-262 + Math.sin(f * 0.2) * 2} 34,${-258 + Math.sin(f * 0.2) * 2} Q38,${-262 + Math.sin(f * 0.2) * 2} 34,${-272 + Math.sin(f * 0.2) * 2} Z`}
                fill="#7dd3fc"
              />
            )}
          </g>

          {hairFront()}
          {hj && (
            <path
              d={`M-37,-246 Q-38,${c.oval ? -297 : -288} 0,${c.oval ? -297 : -288} Q38,${c.oval ? -297 : -288} 37,-246 Q32,-270 0,-270 Q-32,-270 -37,-246 Z`}
              fill={hj.fill}
              stroke={hj.stroke}
              strokeWidth={2}
            />
          )}

          {c.flower && (
            <g transform="translate(-26,-279)">
              {[0, 1, 2, 3, 4].map((i) => (
                <circle key={i} cx={Math.cos(i * 1.2566) * 6} cy={Math.sin(i * 1.2566) * 6} r={5} fill="#f472b6" stroke="#be185d" strokeWidth={0.8} />
              ))}
              <circle r={4} fill="#fde047" />
            </g>
          )}

          {triangle && (
            <g>
              <circle cx={24} cy={-276} r={16 + Math.sin(f * 0.2) * 3} fill="rgba(255,255,255,0.35)" />
              <polygon points="24,-292 35,-270 13,-270" fill="#9ca3af" stroke="#4b5563" strokeWidth={2} />
            </g>
          )}

          {c.glasses && expr !== 'murung' && (
            <g transform={`translate(${look},${-lookUp * 7})`} stroke={c.glasses} strokeWidth={3} fill="rgba(186,230,253,0.25)">
              {c.glassShape === 'sun' ? (
                <>
                  <rect x={-29} y={-257} width={27} height={17} rx={5} fill="#0f172a" />
                  <rect x={2} y={-257} width={27} height={17} rx={5} fill="#0f172a" />
                </>
              ) : c.glassShape === 'square' ? (
                <>
                  <rect x={-28} y={-258} width={26} height={20} rx={3} />
                  <rect x={2} y={-258} width={26} height={20} rx={3} />
                </>
              ) : (
                <>
                  <circle cx={-15} cy={-248} r={12} />
                  <circle cx={15} cy={-248} r={12} />
                </>
              )}
              <line x1={-3} y1={-249} x2={3} y2={-249} />
              <line x1={-27} y1={-250} x2={-37} y2={-252} />
              <line x1={27} y1={-250} x2={37} y2={-252} />
            </g>
          )}

          {/* murung: box hitam menutupi area mata (mulut tetap terlihat) */}
          {expr === 'murung' && (
            <rect
              x={c.oval ? -32 : -Math.floor(Math.sqrt(faceR * faceR - 17 * 17))}
              y={-262}
              width={c.oval ? 64 : 2 * Math.floor(Math.sqrt(faceR * faceR - 17 * 17))}
              height={29}
              rx={2}
              fill="#000"
              opacity={0.9}
            />
          )}

          {/* asap dari telinga saat marah */}
          {fury > 0.3 &&
            [-1, 1].flatMap((s) =>
              [0, 1, 2].map((i) => {
                const t = ((f * 1.5 + i * 15 + (s > 0 ? 7 : 0)) % 45) / 45;
                return (
                  <circle
                    key={`${s}${i}`}
                    cx={s * (42 + t * 20 + i * 4)}
                    cy={-262 - t * 62}
                    r={7 + t * 12}
                    fill="#e5e7eb"
                    opacity={(1 - t) * 0.9 * fury}
                  />
                );
              }),
            )}
        </g>
        </g>
      </g>

      {/* duduk bersila di lantai */}
      {onFloor && (
        <g>
          <path
            d="M-54,-16 Q-54,-36 -30,-36 L30,-36 Q54,-36 54,-16 Q54,0 30,0 L-30,0 Q-54,0 -54,-16 Z"
            fill="#6b7280"
            stroke="#4b5563"
            strokeWidth={1.5}
          />
          <ellipse cx={-30} cy={-7} rx={14} ry={8} fill={shoeCol} />
          <ellipse cx={30} cy={-7} rx={14} ry={8} fill={shoeCol} />
          <path d="M-10,-36 Q0,-18 10,-36" stroke="#4b5563" fill="none" strokeWidth={2} />
        </g>
      )}
    </g>
  );
};
