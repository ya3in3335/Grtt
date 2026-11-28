/* Appnova — إعلان برنامج الوسطاء (المعمارية 3: لقطات واقعية + واجهة مركّبة)
   - صور فوتوغرافية 16:9 تتحرّك عليها «كاميرا» عمودية (تحريك + تقريب) بدل القطع.
   - واجهة الهاتف تُركّب على شاشة الهاتف الحقيقية في الصورة (إحداثيات مقاسة بالبكسل).
   - تعليق صوتي متواصل؛ توقيت كل كلمة من Whisper (cues.json).
   - رسم آمن: translate/scale/opacity فقط. */
import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill, Easing, Img, interpolate, spring, staticFile,
  continueRender, delayRender, useCurrentFrame, useVideoConfig,
} from 'remotion';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import '@fontsource/ibm-plex-sans-arabic/latin-600.css';
import '@fontsource/sora/latin-700.css';
import '@fontsource/sora/latin-800.css';
import cues from './cues.json';

const C = { primary: '#1E90FF', accent: '#6FD2FF', deep: '#0B4BA8', ink: '#14284B', muted: '#8A9BB8', line: '#E3EAF5', green: '#18B26B', gold: '#F2A33A' };
const AR = "'IBM Plex Sans Arabic', sans-serif";
const LAT = "'Sora', sans-serif";
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const inout = Easing.bezier(0.45, 0, 0.55, 1);
const lerp = (f: number, i: number[], o: number[], e = ease) =>
  interpolate(f, i, o, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
const LN = cues.lines;
const W = (li: number, wi: number) => LN[li].words[Math.min(wi, LN[li].words.length - 1)].at;
const pop = (f: number, at: number, fps: number, damping = 14) =>
  spring({ frame: f - at, fps, config: { damping, stiffness: 170, mass: 0.75 } });
const Ltr: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span dir="ltr" style={{ unicodeBidi: 'isolate', fontFamily: LAT, ...style }}>{children}</span>
);
const SRC_W = 2048, SRC_H = 1152;

/* ─────────── لقطة: صورة + كاميرا (مركز أفقي cx بالبكسل الأصلي + تقريب z) ─────────── */
type Key = { f: number; cx: number; cy?: number; z: number };
const Shot: React.FC<{ src: string; from: number; to: number; keys: Key[]; children?: React.ReactNode }> = ({ src, from, to, keys, children }) => {
  const f = useCurrentFrame();
  if (f < from - 14 || f > to + 14) return null;
  const fs = keys.map((k) => k.f);
  const cx = interpolate(f, fs, keys.map((k) => k.cx), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inout });
  const cy = interpolate(f, fs, keys.map((k) => k.cy ?? SRC_H / 2), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inout });
  const z = interpolate(f, fs, keys.map((k) => k.z), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inout });
  const s = (1920 / SRC_H) * z;
  const left = Math.min(0, Math.max(1080 - SRC_W * s, 540 - cx * s));
  const top = Math.min(0, Math.max(1920 - SRC_H * s, 960 - cy * s));
  const op = Math.min(lerp(f, [from - 14, from], [0, 1], inout), lerp(f, [to, to + 14], [1, 0], inout));
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: SRC_W, height: SRC_H, transformOrigin: '0 0',
        transform: `translate(${left}px, ${top}px) scale(${s})` }}>
        <Img src={staticFile(src)} style={{ width: SRC_W, height: SRC_H, display: 'block' }} />
        {children}
      </div>
    </AbsoluteFill>
  );
};

/* ─────────── واجهة على شاشة الهاتف الحقيقية (hand.png: x 841–1232، y 122–1013) ─────────── */
const SCR = { x: 843, y: 124, w: 388, h: 888, r: 30 };
const LINK = 'appnovadz.com/?ref=amine';
const ChatUI: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const msgAt = LN[1].at - 6;
  const b1 = pop(f, msgAt, fps);
  const ta = W(1, 4), tb = ta + 26;                       // كتابة الرابط مع «عطيه»
  const n = Math.floor(lerp(f, [ta, tb], [0, LINK.length], Easing.linear));
  const sent = pop(f, tb + 2, fps); const prev = pop(f, tb + 9, fps);
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#EEF3FA', direction: 'rtl', fontFamily: AR }}>
      <div style={{ height: 92, background: '#fff', display: 'flex', alignItems: 'flex-end', gap: 10, padding: '0 16px 12px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ width: 40, height: 40, borderRadius: 20, background: 'linear-gradient(135deg,#FF9F43,#FF6B6B)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 20 }}>خ</div>
        <div><div style={{ fontWeight: 700, fontSize: 18, color: C.ink }}>خالد</div><div style={{ fontSize: 12, color: C.green }}>متّصل</div></div>
      </div>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ alignSelf: 'flex-end', background: '#fff', borderRadius: 18, borderBottomRightRadius: 5, padding: '10px 14px', fontWeight: 600, fontSize: 17, color: C.ink,
          opacity: Math.min(1, b1 * 1.4), transform: `translateY(${(1 - b1) * 14}px)`, boxShadow: '0 2px 6px rgba(0,0,0,.06)' }}>تعرف واحد يدير سيت ويب للحانوت؟ 🙏</div>
        {f >= tb + 2 && (
          <div style={{ alignSelf: 'flex-start', width: '84%', background: C.primary, borderRadius: 18, borderBottomLeftRadius: 5, padding: 8,
            opacity: Math.min(1, sent * 1.4), transform: `translateY(${(1 - sent) * 14}px)` }}>
            <div style={{ borderRadius: 12, overflow: 'hidden', background: '#fff', opacity: Math.min(1, prev * 1.4) }}>
              <div style={{ height: 84, background: `linear-gradient(135deg,#04060C,${C.deep})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Img src={staticFile('logo-mark.webp')} style={{ height: 46 }} />
                <Ltr style={{ color: '#fff', fontWeight: 800, fontSize: 22 }}>App<span style={{ color: C.accent }}>nova</span></Ltr>
              </div>
              <div style={{ padding: '7px 10px', fontWeight: 700, fontSize: 14, color: C.ink }}>Appnova — مواقع وتطبيقات</div>
            </div>
            <Ltr style={{ display: 'block', textAlign: 'left', color: '#fff', fontWeight: 700, fontSize: 13.5, padding: '6px 4px 0' }}>{LINK}</Ltr>
          </div>
        )}
      </div>
      <div style={{ position: 'absolute', bottom: 18, left: 12, right: 12, height: 52, borderRadius: 26, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 14px', direction: 'ltr' }}>
        <Ltr style={{ fontSize: 14, fontWeight: 600, color: n > 0 && f < tb + 2 ? C.ink : C.muted }}>{n > 0 && f < tb + 2 ? LINK.slice(0, n) + '|' : 'رسالة…'}</Ltr>
      </div>
    </div>
  );
};
const QrUI: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const q = pop(f, LN[5].at + 2, fps, 13);
  return (
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg,#04060C,${C.deep})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Img src={staticFile('logo-mark.webp')} style={{ height: 52 }} />
        <Ltr style={{ color: '#fff', fontWeight: 800, fontSize: 28 }}>App<span style={{ color: C.accent }}>nova</span></Ltr>
      </div>
      <div style={{ borderRadius: 22, overflow: 'hidden', background: '#fff', transform: `scale(${0.7 + 0.3 * q})`, opacity: Math.min(1, q * 1.4) }}>
        <Img src={staticFile('qr.png')} style={{ width: 280, height: 280, display: 'block' }} />
      </div>
      <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 22, color: '#fff' }}>برنامج الوسطاء</div>
    </div>
  );
};
const Screen: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: SCR.x, top: SCR.y, width: SCR.w, height: SCR.h, borderRadius: SCR.r, overflow: 'hidden' }}>
    {children}
    {/* انعكاس خفيف للزجاج حتى تندمج الواجهة مع الصورة */}
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,0) 38%)' }} />
  </div>
);

/* ─────────── بطاقات زجاجية تطفو فوق اللقطات ─────────── */
const glass: React.CSSProperties = {
  background: 'rgba(255,255,255,.93)', borderRadius: 34, boxShadow: '0 4px 14px rgba(0,0,0,.18), 0 30px 70px -20px rgba(0,0,0,.45)',
  direction: 'rtl', fontFamily: AR, color: C.ink,
};
const Float: React.FC<{ at: number; out: number; top: number; children: React.ReactNode }> = ({ at, out, top, children }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < at || f > out + 14) return null;
  const p = pop(f, at, fps, 15); const o = lerp(f, [out, out + 12], [0, 1]);
  return (
    <div style={{ position: 'absolute', top, left: 80, right: 80, ...glass, padding: 34, opacity: Math.min(1, p * 1.4) * (1 - o),
      transform: `translateY(${(1 - p) * 60 - o * 30}px) scale(${0.95 + 0.05 * p})` }}>{children}</div>
  );
};

const OrderCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const team = pop(f, W(2, 4), fps, 14);                // «وحنا نتكفّلو»
  const stages = ['أول رسالة', 'التصميم', 'التسليم'];
  const sAt = [W(2, 7), W(2, 9), W(2, 11)];             // «أول رسالة … حتى التسليم»
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 64, height: 64, borderRadius: 18, background: `linear-gradient(135deg,${C.primary},${C.deep})`, display: 'grid', placeItems: 'center' }}>
          <Img src={staticFile('logo-mark.webp')} style={{ height: 42 }} />
        </div>
        <div><div style={{ fontWeight: 700, fontSize: 34 }}>🔔 طلب جديد من رابطك</div><div style={{ fontSize: 24, color: C.muted }}>خالد · موقع للحانوت</div></div>
      </div>
      <div style={{ marginTop: 22, padding: '16px 20px', borderRadius: 22, background: '#EEF6FF', fontWeight: 600, fontSize: 28, color: C.deep,
        opacity: Math.min(1, team * 1.4), transform: `translateY(${(1 - team) * 16}px)` }}>✓ فريق Appnova استلم الطلب ويتكفّل بكلش</div>
      <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
        {stages.map((s, i) => { const p = lerp(f, [sAt[i], sAt[i] + 8], [0, 1]); return (
          <div key={s} style={{ flex: 1, textAlign: 'center', padding: '12px 0', borderRadius: 18, fontWeight: 700, fontSize: 26,
            background: p > 0.5 ? C.primary : '#F1F4F9', color: p > 0.5 ? '#fff' : C.muted, transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI)})` }}>{s}</div>); })}
      </div>
    </>
  );
};

const STEPS = ['طلب جديد', 'قيد الدراسة', 'تمّ التواصل', 'المشروع مؤكّد'];
const TrackCard: React.FC = () => {
  const f = useCurrentFrame();
  const at = [LN[3].at + 4, W(3, 6), W(3, 7), W(4, 1)];
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <span style={{ fontWeight: 700, fontSize: 36 }}>لوحة الوسيط</span>
        <span style={{ fontSize: 24, color: C.muted }}>طلب خالد</span>
      </div>
      {STEPS.map((s, i) => { const p = lerp(f, [at[i], at[i] + 8], [0, 1]); return (
        <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '10px 0' }}>
          <div style={{ width: 44, height: 44, borderRadius: 22, border: `3px solid ${p > 0.5 ? 'transparent' : C.line}`, background: p > 0.5 ? (i === 3 ? C.green : C.primary) : '#fff',
            display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800, fontSize: 22, fontFamily: LAT, transform: `scale(${0.85 + 0.15 * p})` }}>{p > 0.5 ? '✓' : ''}</div>
          <span style={{ fontWeight: p > 0.5 ? 700 : 500, fontSize: 32, color: p > 0.5 ? C.ink : C.muted }}>{s}</span>
        </div>); })}
    </>
  );
};

const CommissionCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const pct = pop(f, W(4, 7), fps, 10);
  return (
    <>
      <div style={{ fontWeight: 600, fontSize: 28, color: C.muted }}>عمولتك على المشروع</div>
      <Ltr style={{ display: 'block', textAlign: 'right', fontWeight: 800, fontSize: 150, lineHeight: 1.1, color: C.primary,
        transform: `scale(${0.5 + 0.5 * pct})`, transformOrigin: '100% 50%', opacity: Math.min(1, pct * 1.5) }}>10%</Ltr>
      <div style={{ fontWeight: 600, fontSize: 28, lineHeight: 1.5, padding: '12px 18px', borderRadius: 18, background: '#FFF6E8', color: '#8A5300' }}>
        تُحسب بعد الدفعة الأولى من الزبون، على المشاريع المدفوعة فعلاً
      </div>
    </>
  );
};

/* ─────────── ترجمة كاريوكي أسفل الشاشة ─────────── */
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const li = LN.findIndex((l, i) => f >= l.at - 8 && (i === LN.length - 1 || f < LN[i + 1].at - 8));
  if (li < 0) return null;
  const L = LN[li]; const isUrl = li === LN.length - 1;
  const inP = lerp(f, [L.at - 8, L.at + 4], [0, 1]);
  const nx = LN[li + 1]; const outP = nx ? lerp(f, [nx.at - 14, nx.at - 8], [0, 1]) : 0;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1300, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 24 - outP * 24}px)` }}>
      <div dir={isUrl ? 'ltr' : 'rtl'} style={{ textAlign: 'center', lineHeight: 1.5, fontFamily: isUrl ? LAT : AR, fontWeight: 700, fontSize: isUrl ? 70 : 60,
        textShadow: '0 3px 12px rgba(0,0,0,.65)' }}>
        {L.words.map((w, i) => {
          const spoken = f >= w.at;
          const active = spoken && (i === L.words.length - 1 ? f < L.end + 6 : f < L.words[i + 1].at);
          const p = pop(f, w.at, fps, 12);
          return (
            <span key={i} style={{ display: 'inline-block', margin: '0 8px', padding: '0 8px', borderRadius: 14,
              color: spoken ? '#fff' : 'rgba(255,255,255,.45)', background: active ? C.primary : 'transparent',
              textShadow: active ? 'none' : undefined, transform: `scale(${spoken ? 1 + 0.08 * Math.max(0, 1 - p) : 1})` }}>
              {/[0-9A-Za-z]/.test(w.w) && !isUrl ? <bdi dir="ltr" style={{ fontFamily: LAT, fontWeight: 800 }}>{w.w.replace(/[.،!؟]$/, '')}</bdi> : w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ─────────── الختام: الدعوة والشرط ─────────── */
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const at = W(5, 0); if (f < at) return null;
  const chip = pop(f, at, fps, 12); const url = lerp(f, [LN[6].at - 4, LN[6].at + 8], [0, 1]); const terms = lerp(f, [LN[6].at + 4, LN[6].at + 18], [0, 1]);
  return (
    <div style={{ position: 'absolute', top: 70, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 46, color: '#fff', padding: '14px 46px', borderRadius: 999, background: `linear-gradient(135deg,${C.primary},${C.deep})`,
        boxShadow: '0 16px 40px -12px rgba(0,0,0,.6)', transform: `scale(${chip})` }}>التسجيل مجاني</div>
      <div style={{ ...glass, padding: '18px 26px', textAlign: 'center', opacity: terms, borderRadius: 26 }}>
        <Ltr style={{ display: 'block', fontWeight: 800, fontSize: 46, color: C.ink, opacity: url }}>appnovadz.com</Ltr>
        <div style={{ fontWeight: 600, fontSize: 28, lineHeight: 1.5, marginTop: 6 }}>العمولة تُحسب على المشاريع المدفوعة فعلاً، بعد الدفعة الأولى من الزبون. الشروط كاملة في الموقع.</div>
      </div>
    </div>
  );
};

/* تظليل سفلي وعلوي لقراءة النصوص فوق الصور */
const Grade: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 58%, rgba(0,0,0,.72) 100%)' }} />
);

export const RealAd: React.FC = () => {
  const f = useCurrentFrame();
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('700 60px "IBM Plex Sans Arabic"', 'عربي'), document.fonts.load('600 60px "IBM Plex Sans Arabic"', 'عربي'),
      document.fonts.load('400 60px "IBM Plex Sans Arabic"', 'عربي'), document.fonts.load('800 60px "Sora"', 'App10%'), document.fonts.load('700 60px "Sora"', 'appnovadz'),
    ]).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
  // حدود اللقطات (بالإطارات) مأخوذة من جمل التعليق
  const B = [0, LN[1].at - 10, LN[2].at - 6, LN[3].at - 6, LN[4].at - 6, W(5, 2) - 14, cues.durationInFrames]; // الرمز يظهر مع «سكاني»
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {/* 1) المقهى: الكاميرا تبدأ على خالد وهو يسأل ثم تنتقل إلى أمين */}
      <Shot src="shots/cafe.png" from={B[0]} to={B[1]} keys={[{ f: 0, cx: 640, z: 1.12 }, { f: 40, cx: 700, z: 1.1 }, { f: B[1], cx: 1520, z: 1.04 }]} />
      {/* 2) يد تحمل الهاتف: محادثة خالد ثم إرسال الرابط */}
      <Shot src="shots/hand.png" from={B[1]} to={B[2]} keys={[{ f: B[1], cx: 1036, cy: 560, z: 1.0 }, { f: B[2], cx: 1036, cy: 560, z: 1.12 }]}>
        <Screen><ChatUI f={f} /></Screen>
      </Shot>
      {/* 3) خالد في حانوته يبعث الطلب */}
      <Shot src="shots/shop.png" from={B[2]} to={B[3]} keys={[{ f: B[2], cx: 1120, cy: 520, z: 1.02 }, { f: B[3], cx: 1000, cy: 600, z: 1.14 }]} />
      {/* 4) أمين في الشارع يتابع الطلب */}
      <Shot src="shots/street.png" from={B[3]} to={B[4]} keys={[{ f: B[3], cx: 1120, cy: 560, z: 1.0 }, { f: B[4], cx: 1040, cy: 520, z: 1.1 }]} />
      {/* 5) أمين في الشرفة مساءً: العمولة */}
      <Shot src="shots/balcony.png" from={B[4]} to={B[5]} keys={[{ f: B[4], cx: 800, cy: 560, z: 1.02 }, { f: B[5], cx: 760, cy: 520, z: 1.12 }]} />
      {/* 6) الختام: نفس الهاتف في اليد يعرض رمز QR */}
      <Shot src="shots/hand.png" from={B[5]} to={B[6] + 20} keys={[{ f: B[5], cx: 1036, cy: 600, z: 1.2 }, { f: B[6], cx: 1036, cy: 640, z: 1.05 }]}>
        <Screen><QrUI f={f} /></Screen>
      </Shot>
      <Grade />
      <Float at={LN[2].at + 2} out={B[3] - 8} top={600}><OrderCard /></Float>
      <Float at={LN[3].at + 2} out={B[4] - 8} top={640}><TrackCard /></Float>
      <Float at={W(4, 5)} out={B[5] - 6} top={660}><CommissionCard /></Float>
      <EndCard />
      <Captions />
    </AbsoluteFill>
  );
};
