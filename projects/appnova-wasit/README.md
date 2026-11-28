# إعلان برنامج وسطاء Appnova

فيديو عمودي 1080×1920 · 30fps · 28.8 ثانية · 100 BPM (كل مشهد = بارين = 4.8 ث).

| الوقت | المشهد | الفكرة |
|---|---|---|
| 0.0–4.8 | الصيد | رسائل «تعرف واحد يدير سيت ويب؟» |
| 4.8–9.6 | الفكرة | «ما تعطيهش نصيحة بلاش… عطيه رابطك» + رابط يُكتب ويُنسخ |
| 9.6–14.4 | الضربة | 10% من قيمة المشروع كامل |
| 14.4–19.2 | البرهان | لوحة الوسيط: زيارات، طلبات، عمولة (أرقام توضيحية) |
| 19.2–24.0 | الخطوات | سجّل · بارطاجي · اقبض + بلا رأس مال/خبرة/سقف |
| 24.0–28.8 | الختام | الشعار + رمز QR (appnovadz.com/#partners) + الدعوة |

## التشغيل
```bash
cd video && npm install
npx remotion render src/index.ts AppnovaWasit out/video.mp4 --codec=h264 --crf=18
cd ../../.. && python promo_voiceover.py projects/appnova-wasit/script.json \
  -i projects/appnova-wasit/video/out/video.mp4 -o projects/appnova-wasit/video/out/final.mp4
```
- `video/src/spec.json`: المقاس والإيقاع ونوافذ المشاهد.
- `script.json`: التعليق بالدارجة (ar-DZ-IsmaelNeural) والموسيقى المولّدة.
- `video/stills.mjs`: لقطات مراجعة سريعة دون رندر كامل.
- مُتحقَّق: -14 LUFS، الكلام أعلى من الموسيقى بـ 8–9 dB.
