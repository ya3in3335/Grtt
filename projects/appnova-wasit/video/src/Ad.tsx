import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill, Easing, Img, Sequence, interpolate, random, spring, staticFile,
  continueRender, delayRender, useCurrentFrame, useVideoConfig,
} from 'remotion';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import '@fontsource/ibm-plex-sans-arabic/latin-600.css';
import '@fontsource/ibm-plex-sans-arabic/latin-700.css';
import '@fontsource/sora/latin-700.css';
import '@fontsource/sora/latin-800.css';
import spec from './spec.json';
import cues from './cues.json';

/* ─────────── هوية Appnova (من assets/css/style.css في مستودع الموقع) ─────────── */
const C = {
  primary: '#1E90FF', accent: '#6FD2FF', deep: '#0B4BA8', bg: '#04060C',
  silver: '#DDE7F4', text: '#E9EFF8', muted: '#8C9BB1', gold: '#FFD36E', green: '#3BE38A',
};
const AR = "'IBM Plex Sans Arabic', sans-serif";
const LAT = "'Sora', sans-serif";
const S = spec.scenes as unknown as Record<string, [number, number]>;
const BEAT = spec.framesPerBeat;
/* توقيت كل نص = لحظة نطقه (cues.json يبنيه build_cues.py من أطوال جمل الصوت) */
const CUE = cues.at as Record<string, number>;
const DUR = cues.dur as Record<string, number>;
const SCENE_OF: Record<string, string> = { h: 'hook', p: 'premise', s: 'slam', d: 'dash', t: 'steps', l: 'lockup' };
const L = (k: string) => CUE[k] - S[SCENE_OF[k[0]]][0] + (k[0] === 'h' ? 0 : 12); // إطار محلي داخل المشهد
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lerp = (f: number, i: number[], o: number[], e = ease) =>
  interpolate(f, i, o, { ...clamp, easing: e });

/* نص لاتيني معزول داخل سياق عربي */
const Ltr: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span dir="ltr" style={{ unicodeBidi: 'isolate', fontFamily: LAT, ...style }}>{children}</span>
);

/* ─────────── غلاف المشهد: مسح قطري نظيف على الإيقاع ───────────
   المشهد الجديد يُكشف بحافة قطرية تعبر من اليمين إلى اليسار (اتجاه القراءة)،
   والقديم يتراجع قليلاً ويخفت تحته. لا ضبابية ولا تشويش. */
const T = 12; // مدة الانتقال بالإطارات (ثلثا نبضة)
const wipeEase = Easing.bezier(0.77, 0, 0.18, 1);
const Scene: React.FC<{ at: [number, number]; first?: boolean; last?: boolean; children: (f: number) => React.ReactNode }> = ({ at, first, last, children }) => {
  const [a, b] = at;
  const from = first ? a : a - T;
  return (
    <Sequence from={from} durationInFrames={b - from + (last ? 0 : T)}>
      <SceneInner len={b - a} lead={a - from} from={from} first={first} last={last}>{children}</SceneInner>
    </Sequence>
  );
};
const SceneInner: React.FC<{ len: number; lead: number; from: number; first?: boolean; last?: boolean; children: (f: number) => React.ReactNode }> = ({ len, lead, from, first, last, children }) => {
  const f = useCurrentFrame() - lead; // 0 = بداية المشهد الفعلية
  // دخول: قناع قطري يكبر من اليمين
  const pin = first ? 1 : lerp(f, [-T, 0], [0, 1], wipeEase);
  const x = pin * 160 - 30; // موضع الحافة بالنسبة المئوية (مع ميلان 30%)
  const clip = pin >= 1 ? undefined : `polygon(${100 - x}% 0%, 100% 0%, 100% 100%, ${130 - x}% 100%)`;
  // خروج: تراجع وخفوت تحت المشهد التالي
  const pout = last ? 0 : lerp(f, [len - T, len + T], [0, 1], wipeEase);
  return (
    <AbsoluteFill style={{
      clipPath: clip, WebkitClipPath: clip,
      transform: `translateX(${-pout * 90}px) scale(${(1 - pout * 0.05) * (first ? 1 : lerp(f, [-T, 0], [1.05, 1], wipeEase))})`,
      filter: pout > 0.01 ? `brightness(${1 - pout * 0.6})` : undefined,
    }}>
      <Background offset={from} />
      {children(first ? f : f + T)}
    </AbsoluteFill>
  );
};

/* حافة ضوئية تعبر مع كل مسح */
const WipeEdges: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = [S.premise[0], S.slam[0], S.dash[0], S.steps[0], S.lockup[0]];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {cuts.map((c) => {
        if (f < c - T || f > c + 2) return null;
        const p = lerp(f, [c - T, c], [0, 1], wipeEase);
        const x = p * 160 - 30;
        const left = (100 - x) / 100 * 1080; // أعلى الحافة
        return (
          <div key={c} style={{ position: 'absolute', top: -200, left: left - 40 - 34, width: 80, height: 2320,
            transform: 'skewX(9.58deg)', transformOrigin: '50% 0%',
            background: `linear-gradient(90deg, transparent, rgba(111,210,255,.0) 20%, ${C.accent} 50%, rgba(255,255,255,.9) 52%, rgba(30,144,255,.0) 80%, transparent)`,
            opacity: f > c ? lerp(f, [c, c + 2], [1, 0]) : 1, boxShadow: `0 0 80px 20px rgba(30,144,255,.45)`, mixBlendMode: 'screen' }} />
        );
      })}
    </AbsoluteFill>
  );
};

/* ─────────── خلفية: فراغ داكن + شبكة + هالات تتحرّك ─────────── */
const Background: React.FC<{ offset?: number }> = ({ offset = 0 }) => {
  const f = useCurrentFrame() + offset; // زمن عام حتى لا تقفز الخلفية عند القطع
  const t = f / spec.fps;
  const pulse = 0.5 + 0.5 * Math.cos(((f % BEAT) / BEAT) * Math.PI * 2);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <AbsoluteFill style={{
        background: `radial-gradient(60% 38% at ${70 + 15 * Math.sin(t * 0.4)}% ${8 + 6 * Math.cos(t * 0.3)}%, rgba(30,144,255,.38), transparent 70%),
          radial-gradient(55% 35% at ${10 + 10 * Math.cos(t * 0.35)}% 58%, rgba(111,210,255,.13), transparent 70%),
          radial-gradient(90% 40% at 50% 108%, rgba(11,75,168,${0.45 + 0.1 * pulse}), transparent 70%)`,
      }} />
      <AbsoluteFill style={{
        opacity: 0.32,
        backgroundImage: 'linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px)',
        backgroundSize: '72px 72px', backgroundPosition: `0 ${(f * 0.6) % 72}px`,
        WebkitMaskImage: 'radial-gradient(ellipse at 50% 30%, #000 10%, transparent 70%)',
        maskImage: 'radial-gradient(ellipse at 50% 30%, #000 10%, transparent 70%)',
        transform: 'perspective(900px) rotateX(18deg) scale(1.3)', transformOrigin: '50% 0%',
      }} />
      <Dust f={f} />
    </AbsoluteFill>
  );
};

const DUST = Array.from({ length: 46 }, (_, i) => ({
  x: random(`dx${i}`) * 1080, y: random(`dy${i}`) * 1920, r: 1 + random(`dr${i}`) * 2.6,
  s: 0.15 + random(`ds${i}`) * 0.6, o: 0.15 + random(`do${i}`) * 0.5,
}));
const Dust: React.FC<{ f: number }> = ({ f }) => {
  return (
    <AbsoluteFill>
      {DUST.map((d, i) => (
        <div key={i} style={{
          position: 'absolute', left: d.x, top: ((d.y - f * d.s * 2) % 1920 + 1920) % 1920,
          width: d.r * 2, height: d.r * 2, borderRadius: '50%', background: C.accent, opacity: d.o,
          boxShadow: `0 0 ${d.r * 6}px ${C.primary}`,
        }} />
      ))}
    </AbsoluteFill>
  );
};

/* ─────────── HUD: علامة، تقدّم، رابط ─────────── */
const CHAPTERS = ['hook', 'premise', 'slam', 'dash', 'steps', 'lockup'];
const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const op = lerp(f, [6, 24], [0, 1]) * lerp(f, [S.lockup[0], S.lockup[0] + 20], [1, 0.0]);
  return (
    <AbsoluteFill style={{ opacity: op, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <Img src={staticFile('logo-mark.webp')} style={{ height: 64 }} />
        <Ltr style={{ fontWeight: 800, fontSize: 40, letterSpacing: -0.5, color: C.text }}>
          App<span style={{ color: C.accent }}>nova</span>
        </Ltr>
      </div>
      <div style={{ position: 'absolute', bottom: 150, left: 120, right: 120, display: 'flex', gap: 10, direction: 'rtl' }}>
        {CHAPTERS.map((k) => {
          const [a, b] = S[k];
          const p = lerp(f, [a, b], [0, 1], Easing.linear);
          return (
            <div key={k} style={{ flex: 1, height: 6, borderRadius: 6, background: 'rgba(255,255,255,.14)', overflow: 'hidden' }}>
              <div style={{ width: `${p * 100}%`, height: '100%', marginInlineStart: 0, background: `linear-gradient(90deg, ${C.accent}, ${C.primary})` }} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ─────────── عناصر مشتركة ─────────── */
const glass: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(255,255,255,.085), rgba(255,255,255,.025))',
  border: '1.5px solid rgba(255,255,255,.13)',
  boxShadow: '0 2px 10px rgba(0,0,0,.4), 0 28px 70px -18px rgba(0,0,0,.8), inset 0 1px 0 rgba(255,255,255,.14)',
  borderRadius: 40,
};
const gradText = (a = C.accent, b = C.primary): React.CSSProperties => ({
  background: `linear-gradient(100deg, ${a}, ${b})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
});
const pop = (f: number, at: number, fps: number, damping = 13) =>
  spring({ frame: f - at, fps, config: { damping, stiffness: 170, mass: 0.8 } });

const Headline: React.FC<{ f: number; at: number; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, at, size = 76, children, style }) => {
  const p = lerp(f, [at, at + 16], [0, 1]);
  return (
    <div style={{ overflow: 'hidden', padding: '0.2em 0' }}>
      <div style={{
        fontFamily: AR, fontWeight: 700, fontSize: size, lineHeight: 1.35, color: C.text, textAlign: 'center',
        transform: `translateY(${(1 - p) * 70}%)`, opacity: p, ...style,
      }}>{children}</div>
    </div>
  );
};

/* ═════════════ المشهد 1: الصيد — رسائل يسمعها كل واحد ═════════════ */
const BUBBLES = [
  { at: L('h1'), text: 'تعرف واحد يدير سيت ويب؟ 🙏', who: 'خالد' },
  { at: L('h2'), text: 'حاب ندير تطبيق لمحلّي…', who: 'سارة' },
  { at: L('h3'), text: 'شكون يقدر يديرلي موقع؟', who: 'ياسين' },
];
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const squeeze = lerp(f, [L('h4') - 6, L('h4') + 20], [0, 1]);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', direction: 'rtl' }}>
      <div style={{ position: 'absolute', top: 330, width: '100%' }}>
        <Headline f={f} at={L('h0')} size={70}>كل يوم تسمع هاذي…</Headline>
      </div>
      <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 34, marginTop: 120,
        transform: `scale(${1 - squeeze * 0.08})`, opacity: 1 - squeeze * 0.6 }}>
        {BUBBLES.map((b, i) => {
          const s = pop(f, b.at, fps, 11);
          const notif = lerp(f, [b.at, b.at + 4, b.at + 14], [0, 1, 0]);
          return (
            <div key={i} style={{ display: 'flex', gap: 22, alignItems: 'flex-end', alignSelf: i === 1 ? 'flex-end' : 'flex-start',
              transform: `translateY(${(1 - s) * 60}px) scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.4), transformOrigin: i === 1 ? '0% 100%' : '100% 100%' }}>
              <div style={{ width: 92, height: 92, borderRadius: '50%', flex: 'none', display: 'grid', placeItems: 'center',
                fontFamily: AR, fontWeight: 700, fontSize: 40, color: '#fff',
                background: [`linear-gradient(135deg,#FF9F43,#FF6B6B)`, `linear-gradient(135deg,#A66CFF,#6C8CFF)`, `linear-gradient(135deg,#3BE38A,#16A085)`][i],
                boxShadow: `0 0 0 ${notif * 10}px rgba(111,210,255,${0.35 * notif})` }}>{b.who[0]}</div>
              <div style={{ ...glass, borderRadius: 34, borderBottomRightRadius: 8, padding: '24px 34px', maxWidth: 680 }}>
                <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 25, color: C.accent, marginBottom: 4 }}>{b.who}</div>
                <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 46, color: C.text, lineHeight: 1.4 }}>{b.text}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', top: 1330, width: '100%' }}>
        <Headline f={f} at={L('h4')} size={80} style={gradText(C.gold, '#FF9F43')}>وانت… واش ربحت منها؟</Headline>
      </div>
    </AbsoluteFill>
  );
};

/* ═════════════ المشهد 2: الفكرة — أعطه رابطك ═════════════ */
const LINK = 'appnovadz.com/?ref=amine';
const Premise: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const typed = Math.floor(lerp(f, [L('p1') + 22, L('p1') + 58], [0, LINK.length], Easing.linear));
  const cardIn = pop(f, L('p1') + 10, fps, 14);
  const copied = f >= L('p1') + 66;
  const press = lerp(f, [L('p1') + 60, L('p1') + 64, L('p1') + 70], [1, 0.9, 1]);
  const caret = Math.floor(f / 8) % 2 === 0 && !copied;
  return (
    <AbsoluteFill style={{ alignItems: 'center', direction: 'rtl' }}>
      <div style={{ position: 'absolute', top: 400, width: '100%' }}>
        <Headline f={f} at={L('p0')} size={64} style={{ color: C.muted }}>ما تعطيهش نصيحة بلاش…</Headline>
        <Headline f={f} at={L('p1')} size={128} style={{ ...gradText(), fontWeight: 700 }}>عطيه رابطك.</Headline>
      </div>
      <div style={{ position: 'absolute', top: 900, width: 900, ...glass, padding: 40,
        transform: `translateY(${(1 - cardIn) * 120}px) rotateX(${(1 - cardIn) * 30}deg)`, opacity: cardIn }}>
        <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 32, color: C.muted, marginBottom: 20 }}>🔗 رابطك الخاص</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div dir="ltr" style={{ flex: 1, fontFamily: LAT, fontWeight: 700, fontSize: 40, color: C.text, textAlign: 'left',
            background: 'rgba(0,0,0,.35)', borderRadius: 22, padding: '26px 28px', border: `1.5px solid ${copied ? C.green : 'rgba(111,210,255,.35)'}`,
            whiteSpace: 'nowrap', overflow: 'hidden' }}>
            {LINK.slice(0, Math.min(typed, LINK.length - 5))}<span style={{ color: C.accent }}>{typed > LINK.length - 5 ? LINK.slice(LINK.length - 5, typed) : ''}</span>
            <span style={{ opacity: caret ? 1 : 0, color: C.accent }}>|</span>
          </div>
          <div style={{ transform: `scale(${press})`, flex: 'none', width: 190, height: 100, borderRadius: 24, display: 'grid', placeItems: 'center',
            fontFamily: AR, fontWeight: 700, fontSize: 34, color: '#fff',
            background: copied ? `linear-gradient(135deg, ${C.green}, #16A085)` : `linear-gradient(135deg, ${C.primary}, ${C.deep})`,
            boxShadow: `0 14px 40px -10px ${copied ? C.green : C.primary}` }}>{copied ? 'تنسخ ✓' : 'انسخ'}</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1260, width: '100%' }}>
        <Headline f={f} at={L('p2')} size={52} style={{ color: C.silver }}>وحنا نتكفّلو بالباقي 🤝</Headline>
      </div>
    </AbsoluteFill>
  );
};

/* ═════════════ المشهد 3: الضربة — 10% ═════════════ */
const ORBS = Array.from({ length: 70 }, (_, i) => ({
  a: random(`oa${i}`) * Math.PI * 2, r: 330 + random(`or${i}`) * 260, sp: (random(`os${i}`) - 0.5) * 0.05,
  z: random(`oz${i}`), sz: 3 + random(`osz${i}`) * 7,
}));
const Slam: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - L('s1'), fps, config: { damping: 9, stiffness: 120, mass: 1 } });
  const flash = f < L('s1') ? 0 : lerp(f, [L('s1'), L('s1') + 8], [0.3, 0], Easing.out(Easing.quad));
  
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', direction: 'rtl' }}>
      {[0, 10, 20].map((d, i) => {
        const p = f < L('s1') + d ? 0 : lerp(f, [L('s1') + d, L('s1') + 44 + d], [0, 1], Easing.out(Easing.cubic));
        return <div key={i} style={{ position: 'absolute', top: 960 - 60, left: 540, width: 0, height: 0 }}>
          <div style={{ position: 'absolute', left: -p * 700, top: -p * 700, width: p * 1400, height: p * 1400, borderRadius: '50%',
            border: `${6 - i * 1.5}px solid rgba(111,210,255,${(1 - p) * 0.7})` }} />
        </div>;
      })}
      {ORBS.map((o, i) => {
        const ang = o.a + f * o.sp + (1 - s) * 2;
        const rr = o.r * (0.4 + 0.6 * s);
        return <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(ang) * rr, top: 900 + Math.sin(ang) * rr * 0.45,
          width: o.sz, height: o.sz, borderRadius: '50%', background: o.z > 0.5 ? C.accent : C.primary, opacity: (0.3 + o.z * 0.7) * s,
          boxShadow: `0 0 14px ${C.primary}` }} />;
      })}
      <div style={{ position: 'absolute', top: 470, width: '100%' }}>
        <Headline f={f} at={L('s0')} size={70} style={{ color: C.silver }}>عمولتك</Headline>
      </div>
      <div dir="ltr" style={{ position: 'absolute', top: 640, fontFamily: LAT, fontWeight: 800, fontSize: 380, lineHeight: 1, letterSpacing: -12,
        transform: `scale(${0.2 + 0.8 * s})`, opacity: Math.min(1, s * 2),
        filter: 'drop-shadow(0 20px 70px rgba(30,144,255,.75))',
        ...gradText('#FFFFFF', C.accent), backgroundImage: `linear-gradient(180deg,#fff 20%, ${C.accent})` }}>10%</div>
      <div style={{ position: 'absolute', top: 1110, width: '100%' }}>
        <Headline f={f} at={L('s2')} size={60}>على كل مشروع يجي من رابطك</Headline>
      </div>
      <div style={{ position: 'absolute', top: 1260, width: '100%', display: 'flex', justifyContent: 'center' }}>
        {(() => { const p = pop(f, L('s3'), fps, 12); return (
          <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 46, color: C.bg, background: `linear-gradient(135deg, ${C.gold}, #FF9F43)`,
            padding: '18px 44px', borderRadius: 999, transform: `scale(${p})`, boxShadow: '0 18px 50px -12px rgba(255,180,80,.7)' }}>
            من قيمة المشروع كامل 💰</div>); })()}
      </div>
      <AbsoluteFill style={{ background: C.primary, opacity: flash * 0.8, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};

/* ═════════════ المشهد 4: البرهان — لوحتك تحسب ═════════════ */
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const Dash: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const card = pop(f, L('d0') + 6, fps, 15);
  const k = (to: number, a: number, b: number) => lerp(f, [a, b], [0, to], Easing.out(Easing.cubic));
  const tiles = [
    { icon: '👀', label: 'زيارات', v: fmt(k(248, L('d0') + 20, L('d1'))), c: C.accent },
    { icon: '📩', label: 'طلبات', v: fmt(k(7, L('d0') + 28, L('d1') + 8)), c: C.primary },
  ];
  const money = k(45000, L('d0') + 36, L('d2') + 16);
  const toast = (at: number) => { const p = pop(f, at, fps, 14); return { transform: `translateX(${(1 - p) * -700}px)`, opacity: p }; };
  return (
    <AbsoluteFill style={{ alignItems: 'center', direction: 'rtl' }}>
      <div style={{ position: 'absolute', top: 330, width: '100%' }}>
        <Headline f={f} at={0} size={72}>لوحتك تحسب <span style={gradText()}>كلش</span> مباشرة</Headline>
      </div>
      <div style={{ position: 'absolute', top: 560, width: 900, ...glass, padding: 44,
        transform: `perspective(1400px) rotateX(${(1 - card) * 25}deg) translateY(${(1 - card) * 150}px)`, opacity: card }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 34 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 84, height: 84, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 40, fontFamily: AR, fontWeight: 700,
              background: `linear-gradient(135deg, ${C.primary}, ${C.deep})`, color: '#fff' }}>أ</div>
            <div>
              <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 40, color: C.text }}>أمين</div>
              <Ltr style={{ fontSize: 24, color: C.muted, fontWeight: 700 }}>?ref=amine</Ltr>
            </div>
          </div>
          <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 26, color: C.green, background: 'rgba(59,227,138,.12)', padding: '8px 22px', borderRadius: 999,
            border: '1.5px solid rgba(59,227,138,.35)' }}>● مباشر</div>
        </div>
        <div style={{ display: 'flex', gap: 24 }}>
          {tiles.map((t) => (
            <div key={t.label} style={{ flex: 1, background: 'rgba(0,0,0,.3)', borderRadius: 28, padding: '28px 30px', border: '1.5px solid rgba(255,255,255,.08)' }}>
              <div style={{ fontFamily: AR, fontSize: 30, color: C.muted, fontWeight: 600 }}>{t.icon} {t.label}</div>
              <Ltr style={{ display: 'block', textAlign: 'right', fontWeight: 800, fontSize: 84, color: t.c, lineHeight: 1.2 }}>{t.v}</Ltr>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, borderRadius: 28, padding: '30px 34px', background: 'linear-gradient(135deg, rgba(255,211,110,.16), rgba(255,159,67,.06))',
          border: '1.5px solid rgba(255,211,110,.35)' }}>
          <div style={{ fontFamily: AR, fontSize: 32, color: C.gold, fontWeight: 600 }}>💰 عمولتك</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, justifyContent: 'flex-start' }}>
            <Ltr style={{ fontWeight: 800, fontSize: 116, color: '#fff', lineHeight: 1.15 }}>{fmt(money)}</Ltr>
            <span style={{ fontFamily: AR, fontWeight: 700, fontSize: 48, color: C.gold }}>دج</span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 90, marginTop: 10, direction: 'ltr' }}>
            {Array.from({ length: 14 }, (_, i) => {
              const h = (0.25 + 0.75 * (i / 13) ** 1.4 + 0.15 * random(`bar${i}`)) * lerp(f, [L('d0') + 36 + i * 4, L('d0') + 56 + i * 4], [0, 1]);
              return <div key={i} style={{ flex: 1, height: `${Math.min(100, h * 100)}%`, borderRadius: 8, background: `linear-gradient(180deg, ${C.gold}, rgba(255,159,67,.4))` }} />;
            })}
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1390, width: 900, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {[{ at: L('d1'), t: '🔔 طلب جديد جا من رابطك' }, { at: L('d2'), t: '✅ مشروع تأكّد — العمولة تحسبت' }].map((x) => (
          <div key={x.at} style={{ ...glass, borderRadius: 26, padding: '20px 30px', fontFamily: AR, fontWeight: 600, fontSize: 36, color: C.text, ...toast(x.at) }}>{x.t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 1640, width: '100%', textAlign: 'center', fontFamily: AR, fontSize: 24, color: C.muted, opacity: lerp(f, [20, 40], [0, 0.8]) }}>
        * أرقام توضيحية
      </div>
    </AbsoluteFill>
  );
};

/* ═════════════ المشهد 5: الخطوات ═════════════ */
const STEPS = [
  { n: '1', icon: '📲', t: 'سجّل بلاش', d: 'في دقيقة، بالإيميل ولا Google' },
  { n: '2', icon: '📤', t: 'بارطاجي رابطك', d: 'واتساب، فيسبوك، ستوري…' },
  { n: '3', icon: '💸', t: 'اقبض عمولتك', d: 'كي يخلّص الزبون، تخلّص نتا' },
];
const Steps: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: 'center', direction: 'rtl' }}>
      <div style={{ position: 'absolute', top: 340, width: '100%' }}>
        <Headline f={f} at={L('t0')} size={84}><span style={gradText()}>3 خطوات</span> برك</Headline>
      </div>
      <div style={{ position: 'absolute', top: 560, width: 900, display: 'flex', flexDirection: 'column', gap: 30 }}>
        {STEPS.map((s, i) => {
          const p = pop(f, L(`t${i + 1}`), fps, 13);
          return (
            <div key={s.n} style={{ ...glass, display: 'flex', alignItems: 'center', gap: 34, padding: '34px 40px',
              transform: `translateX(${(1 - p) * 900}px) rotate(${(1 - p) * 6}deg)`, opacity: Math.min(1, p * 1.5) }}>
              <div style={{ flex: 'none', width: 120, height: 120, borderRadius: 34, display: 'grid', placeItems: 'center', fontSize: 62,
                background: `linear-gradient(135deg, rgba(30,144,255,.35), rgba(111,210,255,.08))`, border: '1.5px solid rgba(111,210,255,.35)', position: 'relative' }}>
                {s.icon}
                <Ltr style={{ position: 'absolute', top: -14, right: -14, width: 50, height: 50, borderRadius: '50%', display: 'grid', placeItems: 'center',
                  fontWeight: 800, fontSize: 26, color: '#fff', background: `linear-gradient(135deg, ${C.primary}, ${C.deep})` }}>{s.n}</Ltr>
              </div>
              <div>
                <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 56, color: C.text, lineHeight: 1.3 }}>{s.t}</div>
                <div style={{ fontFamily: AR, fontWeight: 400, fontSize: 34, color: C.muted, lineHeight: 1.5 }}>{s.d}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', top: 1340, width: '100%', display: 'flex', justifyContent: 'center', gap: 18 }}>
        {['بلا رأس مال', 'بلا خبرة', 'بلا سقف'].map((t, i) => {
          const p = pop(f, L('t4') + Math.round(i * DUR.t4 / 3), fps, 11);
          return <div key={t} style={{ fontFamily: AR, fontWeight: 600, fontSize: 38, color: C.text, padding: '16px 30px', borderRadius: 999,
            border: '1.5px solid rgba(59,227,138,.45)', background: 'rgba(59,227,138,.1)', transform: `scale(${p})` }}>
            <span style={{ color: C.green }}>✓</span> {t}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ═════════════ المشهد 6: الختام — الرمز والدعوة ═════════════ */
const Lockup: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const mark = pop(f, 0, fps, 12);
  const qr = pop(f, L('l0') + 12, fps, 14);
  const sweep = lerp(f, [10, 40], [-120, 220], Easing.inOut(Easing.cubic));
  const glow = 0.55 + 0.45 * Math.sin(f / 6);
  return (
    <AbsoluteFill style={{ alignItems: 'center', direction: 'rtl' }}>
      <div style={{ position: 'absolute', top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center',
        transform: `scale(${0.5 + 0.5 * mark})`, opacity: mark }}>
        <div style={{ position: 'relative', overflow: 'hidden', padding: 10 }}>
          <Img src={staticFile('logo-mark.webp')} style={{ height: 150 }} />
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${sweep - 30}%, rgba(255,255,255,.75) ${sweep}%, transparent ${sweep + 30}%)`, mixBlendMode: 'overlay' }} />
        </div>
        <Ltr style={{ fontWeight: 800, fontSize: 64, color: C.text, letterSpacing: -1 }}>App<span style={{ color: C.accent }}>nova</span></Ltr>
      </div>
      <div style={{ position: 'absolute', top: 520, width: '100%' }}>
        <Headline f={f} at={L('l0')} size={84}>سكاني وسجّل <span style={gradText()}>ضرك</span></Headline>
      </div>
      <div style={{ position: 'absolute', top: 720, transform: `translateY(${(1 - qr) * 260}px) scale(${0.7 + 0.3 * qr})`, opacity: qr }}>
        <div style={{ borderRadius: 54, overflow: 'hidden', background: '#fff',
          boxShadow: `0 0 0 10px rgba(30,144,255,${0.35 + 0.25 * glow}), 0 40px 120px -20px rgba(30,144,255,${0.6 + 0.3 * glow})` }}>
          <Img src={staticFile('qr.png')} style={{ width: 560, height: 560, display: 'block' }} />
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1370, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        {(() => { const p = pop(f, L('l1'), fps, 12); return (
          <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 46, color: '#fff', padding: '18px 48px', borderRadius: 999,
            background: `linear-gradient(135deg, ${C.primary}, ${C.deep})`, boxShadow: `0 18px 50px -10px ${C.primary}`, transform: `scale(${p})` }}>
            برنامج الوسطاء · التسجيل بلاش</div>); })()}
        <Ltr style={{ fontWeight: 700, fontSize: 56, color: C.text, opacity: lerp(f, [L('l2'), L('l2') + 10], [0, 1]) }}>appnovadz.com</Ltr>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────── تشطيب: حبيبات + تظليل ─────────── */
const Finish: React.FC = () => {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.4) 100%)' }} />
    </AbsoluteFill>
  );
};

export const Ad: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('700 60px "IBM Plex Sans Arabic"', 'عربي'),
      document.fonts.load('600 60px "IBM Plex Sans Arabic"', 'عربي'),
      document.fonts.load('400 60px "IBM Plex Sans Arabic"', 'عربي'),
      document.fonts.load('800 60px "Sora"', 'App10%'),
      document.fonts.load('700 60px "Sora"', 'appnovadz'),
    ]).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Background />
      <Scene at={S.hook} first>{(f) => <Hook f={f} />}</Scene>
      <Scene at={S.premise}>{(f) => <Premise f={f} />}</Scene>
      <Scene at={S.slam}>{(f) => <Slam f={f} />}</Scene>
      <Scene at={S.dash}>{(f) => <Dash f={f} />}</Scene>
      <Scene at={S.steps}>{(f) => <Steps f={f} />}</Scene>
      <Scene at={S.lockup} last>{(f) => <Lockup f={f} />}</Scene>
      <WipeEdges />
      <Hud />
      <Finish />
    </AbsoluteFill>
  );
};
