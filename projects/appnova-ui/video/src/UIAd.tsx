/* Appnova — إعلان برنامج الوسطاء (المعمارية 4: واجهة واقعية بلا أشخاص)
   هاتف واقعي (إطار معدني، انعكاسات، ظل)، شريط حالة، محادثة، لوحة مفاتيح تُضغط حرفاً حرفاً،
   إشعار نظام ينزل ثم يفتح تطبيق Appnova. صوت متواصل؛ كل حركة على كلمتها (cues.json).
   رسم آمن: translate/scale/opacity فقط. */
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

const C = { primary: '#1E90FF', accent: '#6FD2FF', deep: '#0B4BA8', ink: '#111B2E', sub: '#5B6B84', muted: '#98A6BA', line: '#E6EBF2',
  green: '#16A864', bubbleIn: '#FFFFFF', bubbleOut: '#D9F0FF', chatBg: '#ECE5DD' };
const AR = "'IBM Plex Sans Arabic', sans-serif";
const LAT = "'Sora', sans-serif";
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const inout = Easing.bezier(0.45, 0, 0.55, 1);
const lerp = (f: number, i: number[], o: number[], e = ease) =>
  interpolate(f, i, o, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
const LN = cues.lines;
const W = (li: number, wi: number) => LN[li].words[Math.min(wi, LN[li].words.length - 1)].at;
const pop = (f: number, at: number, fps: number, damping = 15) =>
  spring({ frame: f - at, fps, config: { damping, stiffness: 190, mass: 0.7 } });
const Ltr: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span dir="ltr" style={{ unicodeBidi: 'isolate', fontFamily: LAT, ...style }}>{children}</span>
);

/* ───── مفاتيح التوقيت ───── */
const T = {
  khaled: W(0, 4),                 // رسالة خالد تصل
  kbUp: LN[1].at + 8,              // لوحة المفاتيح تصعد
  typeA: W(1, 4), typeB: W(1, 4) + 30,
  notif: LN[2].at,                 // إشعار الطلب
  tap: W(2, 2),                    // نقرة على الإشعار
  app: W(2, 2) + 6,                // فتح التطبيق
  team: W(2, 4),
  stages: [W(2, 7), W(2, 9), W(2, 10)],
  scroll: LN[3].at - 4,            // التمرير إلى المتابعة
  steps: [LN[3].at + 8, W(3, 6), W(3, 7), W(4, 1)],
  comm: W(4, 5), pct: W(4, 7),
  share: LN[5].at - 6,             // شاشة المشاركة (رمز QR)
};
const LINK = 'appnovadz.com/?ref=amine';

/* ───── خلفية استوديو + ظل الهاتف ───── */
const Studio: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #F3F5F9 0%, #E4E9F1 62%, #D7DEE9 100%)' }}>
      <AbsoluteFill style={{ background: `radial-gradient(55% 30% at ${50 + 8 * Math.sin(t * 0.3)}% 38%, rgba(255,255,255,.95), transparent 70%),
        radial-gradient(40% 22% at 85% 12%, rgba(30,144,255,.10), transparent 70%), radial-gradient(40% 22% at 10% 88%, rgba(111,210,255,.14), transparent 70%)` }} />
    </AbsoluteFill>
  );
};

/* ───── أيقونات شريط الحالة ───── */
const StatusBar: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const c = dark ? '#fff' : C.ink;
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 40px 0', zIndex: 50, direction: 'ltr' }}>
      <Ltr style={{ fontWeight: 700, fontSize: 22, color: c }}>14:32</Ltr>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 18 }}>{[7, 10, 14, 18].map((h, i) => <div key={i} style={{ width: 4, height: h, borderRadius: 1, background: c }} />)}</div>
        <svg width="24" height="18" viewBox="0 0 24 18"><path d="M12 16.5l3-3.6a4.6 4.6 0 0 0-6 0zM5 9.4l2.2 2.6a7.4 7.4 0 0 1 9.6 0L19 9.4a10.6 10.6 0 0 0-14 0zM1 5.2l2.2 2.6a13.6 13.6 0 0 1 17.6 0L23 5.2a17 17 0 0 0-22 0z" fill={c} /></svg>
        <div style={{ width: 38, height: 18, borderRadius: 5, border: `2px solid ${c}`, padding: 2, position: 'relative', opacity: 0.95 }}>
          <div style={{ width: '82%', height: '100%', borderRadius: 2, background: c }} />
          <div style={{ position: 'absolute', right: -5, top: 4, width: 3, height: 6, borderRadius: 1, background: c }} />
        </div>
      </div>
    </div>
  );
};

/* ───── لوحة مفاتيح حقيقية: كل حرف يُضغط ───── */
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const Keyboard: React.FC<{ f: number }> = ({ f }) => {
  const up = lerp(f, [T.kbUp, T.kbUp + 10], [0, 1]);
  const down = lerp(f, [T.typeB + 4, T.typeB + 14], [0, 1]);
  const y = (1 - up) * 100 + down * 100;
  if (y >= 100) return null;
  const i = Math.floor(lerp(f, [T.typeA, T.typeB], [0, LINK.length], Easing.linear));
  const ch = f >= T.typeA && f < T.typeB ? LINK[Math.min(i, LINK.length - 1)] : '';
  const key = (k: string, w = 1, label?: string) => {
    const on = ch === k || (k === 'sym' && /[./?=]/.test(ch));
    return (
      <div key={k + label} style={{ flex: w, height: 76, margin: '0 4px', borderRadius: 10, background: on ? '#C7CFDB' : (k.length > 1 ? '#AEB6C4' : '#FFFFFF'),
        boxShadow: '0 2px 0 rgba(0,0,0,.25)', display: 'grid', placeItems: 'center', fontFamily: LAT, fontWeight: 600, fontSize: label ? 22 : 30, color: C.ink, position: 'relative' }}>
        {label ?? k}
        {on && k.length === 1 && (
          <div style={{ position: 'absolute', bottom: 70, left: -8, right: -8, height: 92, borderRadius: 14, background: '#fff', boxShadow: '0 6px 18px rgba(0,0,0,.25)',
            display: 'grid', placeItems: 'center', fontSize: 46, fontWeight: 700 }}>{k}</div>
        )}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 430, background: '#D3D8E0', padding: '18px 6px 40px', transform: `translateY(${y}%)`, zIndex: 30, direction: 'ltr' }}>
      {ROWS.map((r, ri) => (
        <div key={ri} style={{ display: 'flex', marginBottom: 14, padding: ri === 1 ? '0 28px' : ri === 2 ? '0 0' : 0 }}>
          {ri === 2 && key('shift', 1.4, '⇧')}
          {r.split('').map((k) => key(k))}
          {ri === 2 && key('del', 1.4, '⌫')}
        </div>
      ))}
      <div style={{ display: 'flex' }}>{key('sym', 1.4, '?123')}{key('/', 1)}{key('space', 4.4, 'espace')}{key('.', 1)}{key('=', 1)}{key('go', 1.6, '↵')}</div>
    </div>
  );
};

/* ───── شاشة المحادثة ───── */
const Chat: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const typing = f >= 18 && f < T.khaled;
  const m1 = pop(f, T.khaled, fps);
  const n = Math.floor(lerp(f, [T.typeA, T.typeB], [0, LINK.length], Easing.linear));
  const sentAt = T.typeB + 3; const sent = pop(f, sentAt, fps); const prev = pop(f, sentAt + 7, fps);
  const read = f >= sentAt + 20;
  const kb = lerp(f, [T.kbUp, T.kbUp + 10], [0, 1]) * (1 - lerp(f, [T.typeB + 4, T.typeB + 14], [0, 1]));
  return (
    <AbsoluteFill style={{ background: C.chatBg, direction: 'rtl', fontFamily: AR }}>
      {/* خلفية محادثة بنقش خفيف */}
      <AbsoluteFill style={{ opacity: 0.35, backgroundImage: 'radial-gradient(rgba(0,0,0,.10) 1.5px, transparent 1.5px), radial-gradient(rgba(0,0,0,.06) 1px, transparent 1px)',
        backgroundSize: '36px 36px, 22px 22px', backgroundPosition: '0 0, 11px 11px' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 170, background: '#FFFFFF', boxShadow: '0 1px 0 rgba(0,0,0,.08)', display: 'flex', alignItems: 'flex-end',
        gap: 16, padding: '0 26px 18px', zIndex: 10 }}>
        <span style={{ fontSize: 34, color: C.primary, fontFamily: LAT }}>›</span>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: 'linear-gradient(135deg,#FFB26B,#F0645A)', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 700, fontSize: 28 }}>خ</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 28, color: C.ink }}>خالد · الحانوت</div>
          <div style={{ fontSize: 20, color: typing ? C.green : C.muted }}>{typing ? 'يكتب…' : 'متّصل الآن'}</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 190, left: 22, right: 22, bottom: 120 + kb * 430, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 14, zIndex: 5 }}>
        <div style={{ alignSelf: 'center', fontSize: 18, color: C.sub, background: 'rgba(255,255,255,.8)', padding: '6px 16px', borderRadius: 12 }}>اليوم</div>
        {typing && (
          <div style={{ alignSelf: 'flex-end', background: '#fff', borderRadius: 22, padding: '18px 22px', display: 'flex', gap: 8, boxShadow: '0 1px 1px rgba(0,0,0,.12)' }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 12, height: 12, borderRadius: 6, background: C.muted, opacity: 0.35 + 0.65 * Math.max(0, Math.sin((f - i * 4) / 4)) }} />)}
          </div>
        )}
        {f >= T.khaled && (
          <div style={{ alignSelf: 'flex-end', maxWidth: '82%', background: C.bubbleIn, borderRadius: 22, borderTopRightRadius: 6, padding: '14px 18px 10px', boxShadow: '0 1px 1px rgba(0,0,0,.12)',
            opacity: Math.min(1, m1 * 1.4), transform: `translateY(${(1 - m1) * 16}px)` }}>
            <div style={{ fontWeight: 600, fontSize: 26, color: C.ink, lineHeight: 1.45 }}>السلام خويا، عندي حانوت وحاب ندير سيت ويب، تعرف واحد؟ 🙏</div>
            <Ltr style={{ display: 'block', textAlign: 'left', fontSize: 16, color: C.muted, marginTop: 4 }}>14:31</Ltr>
          </div>
        )}
        {f >= sentAt && (
          <div style={{ alignSelf: 'flex-start', width: '80%', background: C.bubbleOut, borderRadius: 22, borderTopLeftRadius: 6, padding: 8, boxShadow: '0 1px 1px rgba(0,0,0,.12)',
            opacity: Math.min(1, sent * 1.4), transform: `translateY(${(1 - sent) * 16}px)` }}>
            <div style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', opacity: Math.min(1, prev * 1.4) }}>
              <div style={{ height: 150, background: `linear-gradient(135deg,#04060C,${C.deep})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <Img src={staticFile('logo-mark.webp')} style={{ height: 78 }} />
                <Ltr style={{ color: '#fff', fontWeight: 800, fontSize: 36 }}>App<span style={{ color: C.accent }}>nova</span></Ltr>
              </div>
              <div style={{ padding: '10px 14px' }}>
                <div style={{ fontWeight: 700, fontSize: 22, color: C.ink }}>Appnova — مواقع وتطبيقات</div>
                <Ltr style={{ fontSize: 17, color: C.muted }}>appnovadz.com</Ltr>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 8px 2px', direction: 'ltr' }}>
              <Ltr style={{ fontWeight: 600, fontSize: 21, color: C.primary }}>{LINK}</Ltr>
              <Ltr style={{ fontSize: 16, color: read ? C.primary : C.muted }}>14:32 ✓✓</Ltr>
            </div>
          </div>
        )}
      </div>
      {/* شريط الكتابة */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: kb * 430, height: 110, background: '#F4F4F6', display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px 18px', zIndex: 20, direction: 'ltr' }}>
        <div style={{ flex: 1, height: 64, borderRadius: 32, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 22px', border: '1px solid #E2E5EA' }}>
          <Ltr style={{ fontSize: 23, fontWeight: 600, color: n > 0 && f < sentAt ? C.ink : C.muted }}>
            {n > 0 && f < sentAt ? LINK.slice(0, n) : 'Message'}{f >= T.kbUp && f < sentAt && Math.floor(f / 8) % 2 === 0 ? <span style={{ color: C.primary }}>|</span> : null}
          </Ltr>
        </div>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: C.primary, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 28,
          transform: `scale(${lerp(f, [T.typeB, T.typeB + 2, T.typeB + 6], [1, 0.86, 1])})` }}>➤</div>
      </div>
      <Keyboard f={f} />
    </AbsoluteFill>
  );
};

/* ───── إشعار النظام ───── */
const Notification: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  if (f < T.notif || f > T.app + 8) return null;
  const p = pop(f, T.notif, fps, 16);
  const tap = lerp(f, [T.tap, T.tap + 3, T.tap + 7], [1, 0.96, 1]);
  const ripple = lerp(f, [T.tap, T.tap + 10], [0, 1]);
  const out = lerp(f, [T.app, T.app + 8], [0, 1]);
  return (
    <div style={{ position: 'absolute', top: 70, left: 18, right: 18, zIndex: 60, transform: `translateY(${(1 - p) * -200}px) scale(${tap * (1 + out * 0.08)})`, opacity: 1 - out }}>
      <div style={{ borderRadius: 34, background: 'rgba(250,251,253,.97)', boxShadow: '0 12px 40px rgba(0,0,0,.28)', padding: '20px 24px', direction: 'rtl', fontFamily: AR, position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: `linear-gradient(135deg,#0A1222,${C.deep})`, display: 'grid', placeItems: 'center' }}>
            <Img src={staticFile('logo-mark.webp')} style={{ height: 26 }} />
          </div>
          <Ltr style={{ fontWeight: 700, fontSize: 20, color: C.sub }}>Appnova</Ltr>
          <span style={{ marginInlineStart: 'auto', fontSize: 18, color: C.muted }}>الآن</span>
        </div>
        <div style={{ fontWeight: 700, fontSize: 27, color: C.ink }}>🔔 طلب جديد من رابطك</div>
        <div style={{ fontSize: 22, color: C.sub }}>خالد أرسل طلب: موقع للحانوت</div>
        {f >= T.tap && <div style={{ position: 'absolute', left: '50%', top: '55%', width: 600 * ripple, height: 600 * ripple, marginLeft: -300 * ripple, marginTop: -300 * ripple,
          borderRadius: '50%', background: 'rgba(30,144,255,.12)', opacity: 1 - ripple }} />}
      </div>
    </div>
  );
};

/* ───── تطبيق Appnova: الطلب، المراحل، المتابعة، العمولة ───── */
const STEPS = ['طلب جديد', 'قيد الدراسة', 'تمّ التواصل', 'المشروع مؤكّد'];
const AppScreen: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const team = pop(f, T.team, fps);
  const scroll = lerp(f, [T.scroll, T.scroll + 18], [0, 1], inout);
  const comm = pop(f, T.comm, fps, 15); const pct = pop(f, T.pct, fps, 11);
  const card: React.CSSProperties = { background: '#fff', borderRadius: 30, padding: 26, boxShadow: '0 1px 2px rgba(17,27,46,.06), 0 8px 24px rgba(17,27,46,.06)' };
  return (
    <AbsoluteFill style={{ background: '#F3F6FA', direction: 'rtl', fontFamily: AR }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 190, background: `linear-gradient(135deg,#0A1222,${C.deep})`, padding: '82px 30px 0', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Img src={staticFile('logo-mark.webp')} style={{ height: 50 }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 30, color: '#fff' }}>لوحة الوسيط</div>
            <div style={{ fontSize: 19, color: 'rgba(255,255,255,.7)' }}>أمين · <Ltr style={{ fontWeight: 600 }}>?ref=amine</Ltr></div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 210, left: 20, right: 20, display: 'flex', flexDirection: 'column', gap: 18, transform: `translateY(${-scroll * 330}px)` }}>
        {/* بطاقة الطلب */}
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><div style={{ fontWeight: 700, fontSize: 28, color: C.ink }}>طلب خالد</div><div style={{ fontSize: 20, color: C.sub }}>موقع للحانوت · وصل الآن</div></div>
            <span style={{ fontWeight: 700, fontSize: 18, color: C.primary, background: '#E8F3FF', padding: '6px 14px', borderRadius: 999 }}>جديد</span>
          </div>
          <div style={{ marginTop: 16, padding: '14px 16px', borderRadius: 18, background: '#EEF8F2', color: '#0E7A47', fontWeight: 600, fontSize: 21,
            opacity: Math.min(1, team * 1.4), transform: `translateY(${(1 - team) * 12}px)` }}>✓ فريق Appnova استلم الطلب ويتكفّل بكلش</div>
          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center' }}>
            {['أول رسالة', 'التصميم', 'التسليم'].map((s, i) => {
              const p = lerp(f, [T.stages[i], T.stages[i] + 8], [0, 1]);
              return (
                <React.Fragment key={s}>
                  {i > 0 && <div style={{ flex: 1, height: 4, background: C.line, margin: '0 6px', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ width: `${p * 100}%`, height: '100%', background: C.primary, marginInlineStart: 0 }} /></div>}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 20, margin: '0 auto', background: p > 0.5 ? C.primary : '#fff', border: `3px solid ${p > 0.5 ? C.primary : C.line}`,
                      color: '#fff', display: 'grid', placeItems: 'center', fontFamily: LAT, fontWeight: 800, fontSize: 18 }}>{p > 0.5 ? '✓' : ''}</div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: p > 0.5 ? C.ink : C.muted, marginTop: 6 }}>{s}</div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
        {/* متابعة الطلب */}
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 26, color: C.ink, marginBottom: 8 }}>متابعة الطلب</div>
          {STEPS.map((s, i) => {
            const p = lerp(f, [T.steps[i], T.steps[i] + 8], [0, 1]);
            return (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '9px 0', position: 'relative' }}>
                <div style={{ width: 38, height: 38, borderRadius: 19, background: p > 0.5 ? (i === 3 ? C.green : C.primary) : '#fff', border: `3px solid ${p > 0.5 ? 'transparent' : C.line}`,
                  display: 'grid', placeItems: 'center', color: '#fff', fontFamily: LAT, fontWeight: 800, fontSize: 17, transform: `scale(${0.85 + 0.15 * p})` }}>{p > 0.5 ? '✓' : ''}</div>
                <span style={{ fontSize: 24, fontWeight: p > 0.5 ? 700 : 500, color: p > 0.5 ? C.ink : C.muted }}>{s}</span>
                {p > 0.5 && <Ltr style={{ marginInlineStart: 'auto', fontSize: 16, color: C.muted }}>{['14:32', '15:10', '16:45', '—'][i]}</Ltr>}
              </div>
            );
          })}
        </div>
        {/* بطاقة العمولة */}
        <div style={{ ...card, background: `linear-gradient(135deg, ${C.primary}, ${C.deep})`, color: '#fff', opacity: Math.min(1, comm * 1.4),
          transform: `translateY(${(1 - comm) * 60}px)`, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${lerp(f, [T.pct, T.pct + 24], [-20, 120])}%, rgba(255,255,255,.22) ${lerp(f, [T.pct, T.pct + 24], [-10, 130])}%, transparent ${lerp(f, [T.pct, T.pct + 24], [0, 140])}%)` }} />
          <div style={{ fontSize: 21, fontWeight: 600, opacity: 0.9 }}>عمولتك على هذا المشروع</div>
          <Ltr style={{ display: 'block', textAlign: 'right', fontWeight: 800, fontSize: 104, lineHeight: 1.1, transform: `scale(${0.6 + 0.4 * pct})`, transformOrigin: '100% 50%' }}>10%</Ltr>
          <div style={{ fontSize: 20, fontWeight: 600, background: 'rgba(255,255,255,.16)', borderRadius: 14, padding: '10px 14px', lineHeight: 1.45 }}>
            تُحسب بعد الدفعة الأولى من الزبون، على المشاريع المدفوعة فعلاً
          </div>
        </div>
      </div>
      {/* شريط التنقّل السفلي */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, background: '#fff', boxShadow: '0 -1px 0 rgba(0,0,0,.06)', display: 'flex', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 18, zIndex: 10 }}>
        {[['⌂', 'الرئيسية', true], ['☰', 'طلباتي', false], ['🔗', 'رابطي', false], ['◉', 'حسابي', false]].map(([ic, l, on]) => (
          <div key={l as string} style={{ textAlign: 'center', color: on ? C.primary : C.muted }}>
            <div style={{ fontSize: 30, lineHeight: 1 }}>{ic}</div><div style={{ fontSize: 17, fontWeight: 600 }}>{l}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ───── شاشة المشاركة: رمز QR ───── */
const ShareScreen: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const q = pop(f, W(5, 2) - 4, fps, 13);   // يظهر مع «سكاني»
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg,#0A1222,${C.deep})`, alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 36 }}>
        <Img src={staticFile('logo-mark.webp')} style={{ height: 80 }} />
        <Ltr style={{ color: '#fff', fontWeight: 800, fontSize: 46 }}>App<span style={{ color: C.accent }}>nova</span></Ltr>
      </div>
      <div style={{ borderRadius: 36, overflow: 'hidden', background: '#fff', transform: `scale(${0.7 + 0.3 * q})`, opacity: Math.min(1, q * 1.4), boxShadow: '0 0 0 10px rgba(111,210,255,.3)' }}>
        <Img src={staticFile('qr.png')} style={{ width: 420, height: 420, display: 'block' }} />
      </div>
      <div style={{ marginTop: 34, fontWeight: 700, fontSize: 36, color: '#fff' }}>برنامج الوسطاء</div>
      <div style={{ marginTop: 8, fontSize: 24, color: 'rgba(255,255,255,.75)' }}>سكاني وسجّل مجاناً</div>
    </AbsoluteFill>
  );
};

/* ───── الهاتف الواقعي ───── */
const PW = 640, PH = 1300;
const Phone: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const enter = pop(f, 0, fps, 18);
  // كاميرا: تقترب من لوحة المفاتيح ثم من الإشعار، وتبتعد في الختام
  const z = interpolate(f, [0, T.typeA - 6, T.typeB + 8, T.notif, T.app + 10, T.scroll, T.comm, T.share, T.share + 22],
    [1, 1.04, 1.04, 1.07, 1.0, 1.0, 1.04, 1.04, 0.74], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inout });
  const oy = interpolate(f, [0, T.typeA - 6, T.typeB + 8, T.notif, T.app + 10, T.comm, T.share, T.share + 22],
    [0, 10, 10, 90, 0, 0, 0, -90], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inout });
  const float = Math.sin(f / 30) * 6;
  const appIn = lerp(f, [T.app, T.app + 12], [0, 1], inout);
  const shareIn = lerp(f, [T.share, T.share + 12], [0, 1], inout);
  const glare = 30 + 40 * Math.sin(f / 90);
  return (
    <div style={{ position: 'absolute', left: (1080 - PW) / 2, top: 450, width: PW, height: PH,
      transform: `translateY(${(1 - enter) * 400 + oy + float}px) scale(${z})`, transformOrigin: '50% 40%', opacity: Math.min(1, enter * 1.6) }}>
      {/* ظل التلامس */}
      <div style={{ position: 'absolute', left: 40, right: 40, bottom: -50, height: 90, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(17,27,46,.35), transparent)' }} />
      {/* أزرار جانبية */}
      <div style={{ position: 'absolute', left: -5, top: 260, width: 6, height: 90, borderRadius: 3, background: 'linear-gradient(90deg,#5B616C,#9BA1AB)' }} />
      <div style={{ position: 'absolute', left: -5, top: 370, width: 6, height: 90, borderRadius: 3, background: 'linear-gradient(90deg,#5B616C,#9BA1AB)' }} />
      <div style={{ position: 'absolute', right: -5, top: 320, width: 6, height: 140, borderRadius: 3, background: 'linear-gradient(270deg,#5B616C,#9BA1AB)' }} />
      {/* إطار معدني + حافة لامعة */}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 96, background: 'linear-gradient(145deg,#C9CDD4 0%,#6E747E 22%,#2A2E35 55%,#8A9099 85%,#D4D7DC 100%)',
        boxShadow: '0 2px 6px rgba(17,27,46,.25), 0 40px 90px -20px rgba(17,27,46,.55), 0 90px 140px -60px rgba(17,27,46,.35)' }} />
      <div style={{ position: 'absolute', inset: 6, borderRadius: 90, background: '#07090D' }} />
      {/* الشاشة */}
      <div style={{ position: 'absolute', inset: 22, borderRadius: 76, overflow: 'hidden', background: '#000' }}>
        {f < T.app + 14 && <AbsoluteFill style={{ transform: `translateX(${appIn * -25}%)` }}><Chat f={f} /></AbsoluteFill>}
        {f >= T.app && f < T.share + 14 && <AbsoluteFill style={{ transform: `translateX(${(1 - appIn) * 100 - shareIn * 25}%)`, boxShadow: '0 0 40px rgba(0,0,0,.3)' }}><AppScreen f={f} /></AbsoluteFill>}
        {f >= T.share && <AbsoluteFill style={{ transform: `translateX(${(1 - shareIn) * 100}%)`, boxShadow: '0 0 40px rgba(0,0,0,.3)' }}><ShareScreen f={f} /></AbsoluteFill>}
        <StatusBar dark={f >= T.app} />
        <Notification f={f} />
        {/* الجزيرة */}
        <div style={{ position: 'absolute', top: 18, left: '50%', marginLeft: -78, width: 156, height: 44, borderRadius: 22, background: '#000', zIndex: 70 }} />
        {/* وهج الزجاج */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 80, background: `linear-gradient(120deg, rgba(255,255,255,0) ${glare - 20}%, rgba(255,255,255,.10) ${glare}%, rgba(255,255,255,0) ${glare + 18}%)` }} />
      </div>
    </div>
  );
};

/* ───── ترجمة كاريوكي أعلى الشاشة ───── */
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const li = LN.findIndex((l, i) => f >= l.at - 8 && (i === LN.length - 1 || f < LN[i + 1].at - 8));
  if (li < 0) return null;
  const L = LN[li]; const isUrl = li === LN.length - 1;
  const inP = lerp(f, [L.at - 8, L.at + 4], [0, 1]); const nx = LN[li + 1]; const outP = nx ? lerp(f, [nx.at - 14, nx.at - 8], [0, 1]) : 0;
  return (
    <div style={{ position: 'absolute', top: 120, left: 60, right: 60, height: 290, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
      opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 24 - outP * 24}px)` }}>
      <div dir={isUrl ? 'ltr' : 'rtl'} style={{ textAlign: 'center', lineHeight: 1.45, fontFamily: isUrl ? LAT : AR, fontWeight: 700, fontSize: isUrl ? 72 : 60 }}>
        {L.words.map((w, i) => {
          const spoken = f >= w.at; const active = spoken && (i === L.words.length - 1 ? f < L.end + 6 : f < L.words[i + 1].at); const p = pop(f, w.at, fps, 12);
          return (
            <span key={i} style={{ display: 'inline-block', margin: '0 8px', padding: '0 8px', borderRadius: 14, color: spoken ? (active ? '#fff' : C.ink) : 'rgba(17,27,46,.25)',
              background: active ? `linear-gradient(135deg,${C.primary},${C.deep})` : 'transparent', transform: `scale(${spoken ? 1 + 0.08 * Math.max(0, 1 - p) : 1})` }}>
              {/[0-9A-Za-z]/.test(w.w) && !isUrl ? <bdi dir="ltr" style={{ fontFamily: LAT, fontWeight: 800 }}>{w.w.replace(/[.،!؟]$/, '')}</bdi> : w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < W(5, 0)) return null;
  const chip = pop(f, W(5, 0), fps, 12); const url = lerp(f, [LN[6].at - 4, LN[6].at + 8], [0, 1]); const terms = lerp(f, [LN[6].at + 4, LN[6].at + 18], [0, 1]);
  return (
    <div style={{ position: 'absolute', top: 1480, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, zIndex: 90 }}>
      <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 42, color: '#fff', padding: '14px 44px', borderRadius: 999, background: `linear-gradient(135deg,${C.primary},${C.deep})`,
        boxShadow: '0 16px 40px -12px rgba(30,144,255,.7)', transform: `scale(${chip})` }}>التسجيل مجاني</div>
      <Ltr style={{ fontWeight: 800, fontSize: 52, color: C.ink, opacity: url }}>appnovadz.com</Ltr>
      <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 30, lineHeight: 1.55, color: C.ink, textAlign: 'center', opacity: terms, maxWidth: 940 }}>
        العمولة تُحسب على المشاريع المدفوعة فعلاً، بعد الدفعة الأولى من الزبون. الشروط كاملة في الموقع.
      </div>
    </div>
  );
};

export const UIAd: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('700 60px "IBM Plex Sans Arabic"', 'عربي'), document.fonts.load('600 60px "IBM Plex Sans Arabic"', 'عربي'),
      document.fonts.load('400 60px "IBM Plex Sans Arabic"', 'عربي'), document.fonts.load('800 60px "Sora"', 'App10%'), document.fonts.load('700 60px "Sora"', 'appnovadz'),
      document.fonts.load('600 60px "Sora"', 'qwerty'),
    ]).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill>
      <Studio />
      <Phone />
      <Captions />
      <EndCard />
    </AbsoluteFill>
  );
};
