/* Appnova — إعلان برنامج الوسطاء (المعمارية 2: قصة داخل هاتف، ثيم فاتح)
   قواعد الرسم الآمن: تحويلات ثنائية الأبعاد فقط (translate/scale/opacity) — بلا clip-path
   ولا mix-blend-mode ولا blur ولا 3D. التوقيت كله من cues.json (لحظة نطق كل كلمة). */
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

const C = {
  primary: '#1E90FF', accent: '#6FD2FF', deep: '#0B4BA8', navy: '#0A1F44', ink: '#14284B',
  muted: '#8A9BB8', line: '#E3EAF5', bg1: '#F5F9FF', bg2: '#E2EEFF', green: '#18B26B', gold: '#F2A33A',
  chat: '#EAF3FF', mine: '#1E90FF',
};
const AR = "'IBM Plex Sans Arabic', sans-serif";
const LAT = "'Sora', sans-serif";
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const lerp = (f: number, i: number[], o: number[], e = ease) =>
  interpolate(f, i, o, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
const LN = cues.lines;                       // 7 جمل: at / end / words[{w, at}]
const W = (li: number, wi: number) => LN[li].words[Math.min(wi, LN[li].words.length - 1)].at;
const pop = (f: number, at: number, fps: number, damping = 14) =>
  spring({ frame: f - at, fps, config: { damping, stiffness: 180, mass: 0.7 } });
const Ltr: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span dir="ltr" style={{ unicodeBidi: 'isolate', fontFamily: LAT, ...style }}>{children}</span>
);

/* مراحل الشاشة داخل الهاتف (بداية كل شاشة) */
const PH = {
  chat: 0,
  form: LN[2].at - 14,
  dash: LN[3].at - 12,
  qr: LN[5].at - 12,
};

/* ─────────── خلفية فاتحة: تدرّج + هالات + نقاط ─────────── */
const Background: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, ${C.bg1} 0%, ${C.bg2} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(42% 26% at ${78 + 6 * Math.sin(t * 0.5)}% ${30 + 4 * Math.cos(t * 0.4)}%, rgba(30,144,255,.22), transparent 70%),
        radial-gradient(40% 24% at ${18 + 6 * Math.cos(t * 0.45)}% ${72 + 4 * Math.sin(t * 0.35)}%, rgba(111,210,255,.28), transparent 70%)` }} />
      <AbsoluteFill style={{ opacity: 0.55, backgroundImage: 'radial-gradient(rgba(10,31,68,.12) 2px, transparent 2px)', backgroundSize: '44px 44px',
        backgroundPosition: `0 ${(f * 0.4) % 44}px`, WebkitMaskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 70%, transparent)',
        maskImage: 'linear-gradient(180deg, transparent, #000 30%, #000 70%, transparent)' }} />
    </AbsoluteFill>
  );
};

/* ─────────── ترجمة كاريوكي: كل كلمة تضيء لحظة نطقها ─────────── */
const Captions: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const li = LN.findIndex((l, i) => f >= l.at - 8 && (i === LN.length - 1 || f < LN[i + 1].at - 8));
  if (li < 0) return null;
  const L = LN[li];
  const isUrl = li === LN.length - 1;
  const inP = lerp(f, [L.at - 8, L.at + 4], [0, 1]);
  const next = LN[li + 1];
  const outP = next ? lerp(f, [next.at - 14, next.at - 8], [0, 1]) : 0;
  return (
    <div style={{ position: 'absolute', top: 150, left: 70, right: 70, height: 270, display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 30 - outP * 30}px)` }}>
      <div dir={isUrl ? 'ltr' : 'rtl'} style={{ textAlign: 'center', lineHeight: 1.45, fontFamily: isUrl ? LAT : AR, fontWeight: 700, fontSize: isUrl ? 74 : 64 }}>
        {L.words.map((w, i) => {
          const p = pop(f, w.at, fps, 12);
          const spoken = f >= w.at;
          const active = spoken && (i === L.words.length - 1 ? f < L.end + 6 : f < L.words[i + 1].at);
          return (
            <span key={i} style={{ display: 'inline-block', margin: '0 9px', padding: '0 4px', borderRadius: 14,
              color: spoken ? (active ? '#fff' : C.navy) : 'rgba(10,31,68,.28)',
              background: active ? `linear-gradient(135deg, ${C.primary}, ${C.deep})` : 'transparent',
              transform: `scale(${spoken ? 1 + 0.08 * Math.max(0, 1 - p) : 1})` }}>
              {/[0-9A-Za-z]/.test(w.w) && !isUrl
                ? <bdi dir="ltr" style={{ fontFamily: LAT, fontWeight: 800 }}>{w.w.replace(/[.،!؟]$/, '')}</bdi>
                : w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

/* ─────────── شاشات الهاتف ─────────── */
const Bubble: React.FC<{ mine?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ mine, children, style }) => (
  <div style={{ alignSelf: mine ? 'flex-start' : 'flex-end', maxWidth: '86%', padding: '18px 24px', borderRadius: 30,
    borderBottomLeftRadius: mine ? 8 : 30, borderBottomRightRadius: mine ? 30 : 8,
    background: mine ? C.mine : '#fff', color: mine ? '#fff' : C.ink, fontFamily: AR, fontWeight: 600, fontSize: 32, lineHeight: 1.45,
    boxShadow: '0 4px 14px rgba(10,31,68,.08)', ...style }}>{children}</div>
);

const LINK = 'appnovadz.com/?ref=amine';
const ChatScreen: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const inAt = W(0, 2);                                   // رسالة الصديق تصل مع «على»
  const dots = f >= LN[0].at - 4 && f < inAt;
  const b1 = pop(f, inAt, fps);
  const typeA = W(1, 3), typeB = typeA + 30;              // كتابة الرابط مع «عطيه»
  const typed = Math.floor(lerp(f, [typeA, typeB], [0, LINK.length], Easing.linear));
  const sent = pop(f, typeB + 2, fps);
  const preview = pop(f, typeB + 10, fps);
  const read = f >= typeB + 24;
  return (
    <AbsoluteFill style={{ background: '#F2F6FC' }}>
      <div style={{ height: 150, paddingTop: 58, display: 'flex', alignItems: 'center', gap: 18, padding: '58px 30px 0', background: '#fff',
        borderBottom: `2px solid ${C.line}`, direction: 'rtl' }}>
        <div style={{ width: 70, height: 70, borderRadius: '50%', background: 'linear-gradient(135deg,#FF9F43,#FF6B6B)', display: 'grid', placeItems: 'center',
          color: '#fff', fontFamily: AR, fontWeight: 700, fontSize: 34 }}>خ</div>
        <div>
          <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 32, color: C.ink }}>خالد</div>
          <div style={{ fontFamily: AR, fontSize: 22, color: dots ? C.green : C.muted }}>{dots ? 'يكتب…' : 'متّصل'}</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 180, left: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 18, direction: 'rtl' }}>
        {dots && (
          <Bubble style={{ width: 120, display: 'flex', gap: 10, justifyContent: 'center' }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: C.muted,
              opacity: 0.35 + 0.65 * Math.max(0, Math.sin((f - i * 4) / 4)) }} />)}
          </Bubble>
        )}
        {f >= inAt && (
          <Bubble style={{ transform: `translateY(${(1 - b1) * 30}px) scale(${0.85 + 0.15 * b1})`, opacity: Math.min(1, b1 * 1.4), transformOrigin: '100% 100%' }}>
            تعرف واحد يدير سيت ويب؟ 🙏
          </Bubble>
        )}
        {f >= typeB + 2 && (
          <Bubble mine style={{ transform: `translateY(${(1 - sent) * 30}px)`, opacity: Math.min(1, sent * 1.4), padding: 14 }}>
            <div style={{ borderRadius: 20, overflow: 'hidden', background: '#fff', marginBottom: 12, opacity: Math.min(1, preview * 1.4),
              transform: `scale(${0.9 + 0.1 * preview})`, transformOrigin: '50% 0%' }}>
              <div style={{ height: 150, background: `linear-gradient(135deg, #04060C, ${C.deep})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                <Img src={staticFile('logo-mark.webp')} style={{ height: 80 }} />
                <Ltr style={{ color: '#fff', fontWeight: 800, fontSize: 40 }}>App<span style={{ color: C.accent }}>nova</span></Ltr>
              </div>
              <div style={{ padding: '14px 18px', fontFamily: AR, color: C.ink }}>
                <div style={{ fontWeight: 700, fontSize: 26 }}>Appnova — مواقع وتطبيقات</div>
                <Ltr style={{ fontSize: 20, color: C.muted, fontWeight: 600 }}>appnovadz.com</Ltr>
              </div>
            </div>
            <Ltr style={{ display: 'block', textAlign: 'left', fontWeight: 700, fontSize: 25, color: '#fff', padding: '0 8px' }}>{LINK}</Ltr>
            <div style={{ textAlign: 'left', fontSize: 22, color: read ? '#BFE6FF' : 'rgba(255,255,255,.6)', padding: '4px 8px 0', fontFamily: LAT }}>✓✓</div>
          </Bubble>
        )}
      </div>
      {/* شريط الكتابة */}
      <div style={{ position: 'absolute', bottom: 40, left: 24, right: 24, height: 96, borderRadius: 48, background: '#fff', display: 'flex', alignItems: 'center',
        padding: '0 26px', boxShadow: '0 4px 14px rgba(10,31,68,.08)', direction: 'ltr' }}>
        <Ltr style={{ fontSize: 26, fontWeight: 600, color: typed > 0 && f < typeB + 2 ? C.ink : C.muted }}>
          {typed > 0 && f < typeB + 2 ? LINK.slice(0, typed) + '|' : 'رسالة…'}
        </Ltr>
      </div>
    </AbsoluteFill>
  );
};

const FormScreen: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const s = PH.form + 14;
  const fields = [
    { l: 'الاسم', v: 'خالد', at: s + 4 },
    { l: 'الخدمة', v: 'موقع لمحلّي', at: s + 18 },
    { l: 'الهاتف', v: '••• ••• ••••', at: s + 32 },
  ];
  const press = lerp(f, [s + 46, s + 50, s + 56], [1, 0.92, 1]);
  const done = pop(f, s + 56, fps, 12);
  return (
    <AbsoluteFill style={{ background: '#fff', direction: 'rtl' }}>
      <div style={{ height: 210, background: `linear-gradient(135deg, #04060C, ${C.deep})`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 26, gap: 14 }}>
        <Img src={staticFile('logo-mark.webp')} style={{ height: 70 }} />
        <Ltr style={{ color: '#fff', fontWeight: 800, fontSize: 40 }}>App<span style={{ color: C.accent }}>nova</span></Ltr>
      </div>
      <div style={{ padding: '36px 34px', display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 40, color: C.ink }}>اطلب مشروعك</div>
        <div style={{ fontFamily: AR, fontSize: 22, color: C.muted, marginTop: -16 }}>جيت عن طريق: <Ltr style={{ fontWeight: 700, color: C.primary }}>amine</Ltr></div>
        {fields.map((x) => {
          const n = Math.floor(lerp(f, [x.at, x.at + 12], [0, x.v.length], Easing.linear));
          return (
            <div key={x.l}>
              <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 24, color: C.muted, marginBottom: 8 }}>{x.l}</div>
              <div style={{ height: 80, borderRadius: 20, border: `2px solid ${f >= x.at && f < x.at + 14 ? C.primary : C.line}`, display: 'flex', alignItems: 'center',
                padding: '0 22px', fontFamily: AR, fontWeight: 600, fontSize: 30, color: C.ink, background: '#FAFCFF' }}>{x.v.slice(0, n)}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 10, height: 96, borderRadius: 26, display: 'grid', placeItems: 'center', fontFamily: AR, fontWeight: 700, fontSize: 34, color: '#fff',
          background: done > 0.05 ? `linear-gradient(135deg, ${C.green}, #0E8F55)` : `linear-gradient(135deg, ${C.primary}, ${C.deep})`, transform: `scale(${press})`,
          boxShadow: '0 12px 30px -10px rgba(30,144,255,.6)' }}>{done > 0.05 ? '✓ تمّ إرسال الطلب' : 'أرسل الطلب'}</div>
      </div>
    </AbsoluteFill>
  );
};

const STEPS = ['طلب جديد', 'قيد الدراسة', 'تمّ التواصل', 'المشروع مؤكّد'];
const DashScreen: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  // كل خطوة تضيء مع كلمة من الجملة 3 ثم «مؤكّد» مع بداية الجملة 4
  const stepAt = [PH.dash + 14, W(3, 6), W(3, 7), W(4, 1)];
  const card = pop(f, W(4, 6), fps, 13);                   // بطاقة العمولة مع «عمولة»
  const pct = pop(f, W(4, 7), fps, 10);
  return (
    <AbsoluteFill style={{ background: '#F2F6FC', direction: 'rtl' }}>
      <div style={{ padding: '80px 30px 24px', background: '#fff', borderBottom: `2px solid ${C.line}` }}>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 38, color: C.ink }}>لوحة الوسيط</div>
        <div style={{ fontFamily: AR, fontSize: 22, color: C.muted }}>أمين · <Ltr style={{ fontWeight: 600 }}>?ref=amine</Ltr></div>
      </div>
      <div style={{ margin: 24, padding: 26, borderRadius: 30, background: '#fff', boxShadow: '0 4px 14px rgba(10,31,68,.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: AR, marginBottom: 18 }}>
          <span style={{ fontWeight: 700, fontSize: 30, color: C.ink }}>طلب خالد</span>
          <span style={{ fontSize: 22, color: C.muted }}>موقع لمحلّي</span>
        </div>
        {STEPS.map((s, i) => {
          const p = lerp(f, [stepAt[i], stepAt[i] + 8], [0, 1]);
          const on = p > 0.5;
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '12px 0' }}>
              <div style={{ position: 'relative', width: 46, height: 46 }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `3px solid ${C.line}`, background: '#fff' }} />
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: i === 3 ? C.green : C.primary, opacity: p,
                  transform: `scale(${0.6 + 0.4 * p})`, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 24, fontFamily: LAT, fontWeight: 800 }}>✓</div>
              </div>
              <span style={{ fontFamily: AR, fontWeight: on ? 700 : 500, fontSize: 30, color: on ? C.ink : C.muted }}>{s}</span>
            </div>
          );
        })}
      </div>
      <div style={{ margin: '0 24px', padding: 28, borderRadius: 30, background: `linear-gradient(135deg, ${C.primary}, ${C.deep})`, color: '#fff',
        opacity: Math.min(1, card * 1.4), transform: `translateY(${(1 - card) * 40}px) scale(${0.94 + 0.06 * card})` }}>
        <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 26, opacity: 0.9 }}>عمولتك على هذا المشروع</div>
        <Ltr style={{ display: 'block', textAlign: 'right', fontWeight: 800, fontSize: 120, lineHeight: 1.1, transform: `scale(${0.6 + 0.4 * pct})`, transformOrigin: '100% 50%' }}>10%</Ltr>
        <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 24, lineHeight: 1.5, background: 'rgba(255,255,255,.16)', borderRadius: 16, padding: '10px 16px' }}>
          تُحسب بعد الدفعة الأولى من الزبون
        </div>
      </div>
    </AbsoluteFill>
  );
};

const QrScreen: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const q = pop(f, PH.qr + 10, fps, 13);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #04060C, ${C.deep})`, alignItems: 'center', justifyContent: 'center', direction: 'rtl' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 40 }}>
        <Img src={staticFile('logo-mark.webp')} style={{ height: 90 }} />
        <Ltr style={{ color: '#fff', fontWeight: 800, fontSize: 50 }}>App<span style={{ color: C.accent }}>nova</span></Ltr>
      </div>
      <div style={{ borderRadius: 40, overflow: 'hidden', background: '#fff', transform: `scale(${0.7 + 0.3 * q})`, opacity: Math.min(1, q * 1.4),
        boxShadow: '0 0 0 10px rgba(111,210,255,.35)' }}>
        <Img src={staticFile('qr.png')} style={{ width: 430, height: 430, display: 'block' }} />
      </div>
      <div style={{ marginTop: 40, fontFamily: AR, fontWeight: 700, fontSize: 40, color: '#fff' }}>برنامج الوسطاء</div>
    </AbsoluteFill>
  );
};

/* ─────────── الهاتف: الكاميرا تتحرّك حوله بحركة ثنائية الأبعاد ─────────── */
const PHONE_W = 600, PHONE_H = 1200;
const Phone: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const enter = pop(f, 0, fps, 16);
  const float = Math.sin(f / 24) * 8;
  // «كاميرا»: تقترب عند الكتابة واللوحة، وتبتعد في الختام لتترك مكان الدعوة
  const zoom = interpolate(f, [0, PH.form, PH.dash, LN[4].at, PH.qr, PH.qr + 20], [1, 1.03, 1, 1.05, 1.05, 0.8],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const lift = lerp(f, [PH.qr, PH.qr + 20], [0, -70]);
  const screens: [number, number, (f: number) => React.ReactNode][] = [
    [PH.chat, PH.form, (x) => <ChatScreen f={x} />],
    [PH.form, PH.dash, (x) => <FormScreen f={x} />],
    [PH.dash, PH.qr, (x) => <DashScreen f={x} />],
    [PH.qr, 99999, (x) => <QrScreen f={x} />],
  ];
  return (
    <div style={{ position: 'absolute', left: (1080 - PHONE_W) / 2, top: 470, width: PHONE_W, height: PHONE_H,
      transform: `translateY(${(1 - enter) * 300 + float + lift}px) scale(${zoom})`, transformOrigin: '50% 0%', opacity: Math.min(1, enter * 1.5) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 86, background: 'linear-gradient(160deg, #1B2A44, #0A1222)',
        boxShadow: '0 4px 12px rgba(10,31,68,.25), 0 50px 100px -30px rgba(10,31,68,.55), inset 0 2px 0 rgba(255,255,255,.18)' }} />
      <div style={{ position: 'absolute', inset: 18, borderRadius: 70, overflow: 'hidden', background: '#fff' }}>
        {screens.map(([a, b, render], i) => {
          if (f < a - 1 || f > b + 12) return null;
          // تنقّل كتطبيق حقيقي: الشاشة الجديدة تنزلق من اليسار وتغطّي القديمة (معتمة)، والقديمة تتراجع قليلاً
          const pin = i === 0 ? 1 : lerp(f, [a, a + 12], [0, 1], Easing.bezier(0.65, 0, 0.35, 1));
          const pout = lerp(f, [b, b + 12], [0, 1], Easing.bezier(0.65, 0, 0.35, 1));
          return (
            <AbsoluteFill key={i} style={{ transform: `translateX(${-(1 - pin) * 100 + pout * 30}%)`, zIndex: i,
              boxShadow: pin < 1 ? '0 0 40px rgba(10,31,68,.25)' : undefined }}>{render(f)}</AbsoluteFill>
          );
        })}
        <div style={{ position: 'absolute', top: 18, left: '50%', marginLeft: -70, width: 140, height: 38, borderRadius: 20, background: '#0A1222' }} />
      </div>
    </div>
  );
};

/* إشعار يطفو فوق الهاتف عندما يصل الطلب */
const Notice: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const at = PH.form + 14 + 60;
  const p = pop(f, at, fps, 13); const out = lerp(f, [PH.dash + 6, PH.dash + 16], [0, 1]);
  if (f < at) return null;
  return (
    <div style={{ position: 'absolute', top: 440, left: 120, right: 120, padding: '24px 30px', borderRadius: 30, background: 'rgba(255,255,255,.96)',
      boxShadow: '0 20px 50px -14px rgba(10,31,68,.35)', display: 'flex', alignItems: 'center', gap: 20, direction: 'rtl',
      transform: `translateY(${(1 - p) * -80 - out * 40}px)`, opacity: Math.min(1, p * 1.4) * (1 - out) }}>
      <div style={{ width: 70, height: 70, borderRadius: 20, background: `linear-gradient(135deg, ${C.primary}, ${C.deep})`, display: 'grid', placeItems: 'center' }}>
        <Img src={staticFile('logo-mark.webp')} style={{ height: 46 }} />
      </div>
      <div>
        <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 32, color: C.ink }}>🔔 طلب جديد من رابطك</div>
        <div style={{ fontFamily: AR, fontSize: 24, color: C.muted }}>خالد · موقع لمحلّي</div>
      </div>
    </div>
  );
};

/* الختام: الدعوة + الرابط + الشرط بوضوح */
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const chip = pop(f, W(5, 0), fps, 12);
  const url = lerp(f, [LN[6].at - 4, LN[6].at + 8], [0, 1]);
  const terms = lerp(f, [LN[6].at + 6, LN[6].at + 20], [0, 1]);
  if (f < W(5, 0)) return null;
  return (
    <div style={{ position: 'absolute', top: 1430, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div style={{ fontFamily: AR, fontWeight: 700, fontSize: 44, color: '#fff', padding: '16px 46px', borderRadius: 999,
        background: `linear-gradient(135deg, ${C.primary}, ${C.deep})`, boxShadow: '0 16px 40px -12px rgba(30,144,255,.7)', transform: `scale(${chip})` }}>
        التسجيل مجاني
      </div>
      <Ltr style={{ fontWeight: 800, fontSize: 56, color: C.navy, opacity: url }}>appnovadz.com</Ltr>
      <div style={{ fontFamily: AR, fontWeight: 600, fontSize: 32, lineHeight: 1.55, color: C.ink, textAlign: 'center', opacity: terms, maxWidth: 940 }}>
        العمولة تُحسب على المشاريع المدفوعة فعلاً، بعد الدفعة الأولى من الزبون. الشروط كاملة في الموقع.
      </div>
    </div>
  );
};

const Brand: React.FC = () => (
  <div style={{ position: 'absolute', top: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
    <Img src={staticFile('logo-mark.webp')} style={{ height: 52 }} />
    <Ltr style={{ fontWeight: 800, fontSize: 36, color: C.navy }}>App<span style={{ color: C.primary }}>nova</span></Ltr>
  </div>
);

export const PhoneAd: React.FC = () => {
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
    <AbsoluteFill>
      <Background />
      <Brand />
      <Phone />
      <Notice />
      <Captions />
      <EndCard />
    </AbsoluteFill>
  );
};
