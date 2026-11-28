---
name: darja-ad-studio
description: Build a finished vertical (9:16) Arabic/Algerian-Darja video ad end to end — voice-first timeline (ElevenLabs), every on-screen text spoken at the moment it appears, motion SFX instead of music, ad-policy compliance (TikTok/Meta financial claims), and a glitch-proof Remotion render with automatic broken-frame repair. Use for "فيديو اعلاني", "إعلان", "ريلز", "promo video", "ad video", voiceover in Darja, or when a previous ad was rejected by an ad platform.
---

# Darja Ad Studio

Produces a rendered MP4 (1080×1920) plus its source. Every rule below was learned
from a real failure — follow the order, do not skip the checks.

## 1. Facts and compliance first (before any design)

- Use only facts from the client's site/repo: prices, commission, URLs, conditions.
  Never invent numbers, testimonials or earnings.
- **Financial claims get ads rejected** (TikTok "Financial Misrepresentation", DZ):
  - Never show money amounts the viewer could "earn" (no earnings counters, no
    "45,000 دج", even with an "illustrative" footnote).
  - Never say «بلا سقف», «بلا خبرة», «بلا راس مال», «اربح بسهولة», «واش ربحت».
  - A percentage (10%) is fine **only with its condition attached and spoken**:
    «على المشاريع المدفوعة فعلاً، بعد الدفعة الأولى».
  - End card carries the condition in readable text (≥ 34px, high contrast, ≥ 3 s).
  - Dashboards show activity (visits, requests, statuses), not money.
- Write the claim checklist into the README and re-check it before delivery.

## 1b. Read "realistic" correctly — and ask before spending
- «واقعي» from this user means **realistic UI and cards** (a believable phone, status bar,
  keyboard, system notification, app screens, light/shadow), **not photos of people**.
  Do not generate people/scene imagery unless explicitly asked.
- Any paid generation beyond the voiceover (images ~818 credits each, video ~14k per 5 s):
  run `estimate_only` first and ask the user with the numbers.
- Seedream returns 16:9 even when the prompt says vertical — plan crops/pans or pick a
  model whose aspect can be set.

## 2. Voice first, then the timeline

The voice decides the timing; the visuals follow it — never squeeze speech into fixed scenes.

1. Script = exactly the texts that will appear on screen, in order. Skip only tiny
   UI labels (button text, names above chat bubbles, footnotes).
2. Pick the voice with `creative_list_voices` (languages=['ar'], accent algerian).
   Proven: **Amin – Algerian Darija** `wZ6E1XvJnMjmRvpvp2vY`, model `eleven_v4`.
3. Generate the **whole script in ONE generation** (`generations_count: 1`). Never retry
   a generation call; it charges again.
   **Smoothest result: keep the take continuous** — no `[long pause]`, no cutting into
   clips, no inserted gaps. Place the whole file once and drive the visuals from
   faster-whisper `word_timestamps` (map script words to Whisper words by cumulative
   character position). Cutting + re-spacing lines is what made earlier versions choppy.
4. Split: `silencedetect` (noise=-40dB, d=0.2) + faster-whisper `word_timestamps`
   to pick the true line boundaries (some `[long pause]` come out short).
   Cut with `-ss/-t` **before** `-i` and `asetpts=PTS-STARTPTS`, else fades land
   outside the clip and it comes out silent.
5. Build `cues.json`: `{at: {key: frame}, dur: {key: frames}, clips: [...]}` and the
   scene windows from measured durations (gap 0.22 s, scene lead 0.12 s, hold 0.35 s,
   end hold ≥ 1.6 s). Add minimum spacing where an animation needs time (typing).
6. Fix a single line later by regenerating only it and mapping it in `OVERRIDES`.

### Darja pronunciation (spoken text only — on-screen text stays normal)
- Add tashkeel exactly where the user corrects you: «تَخْلَصْ» (get paid, no shadda)
  vs «يخلّص» (pays); «سْكَانِي» (open kaf, not «سكّاني»).
- French loanwords as pronounced, without ال: لِيَانْ، بَارْطَاجِي، سِيتْ وِيبْ.
- URLs/brand names: never in the Arabic voice. Use a matching English voice
  (Douglas `9dOAtmZTvILoncEvsUKb`): "Appnova D Z dot com".
- Verify each clip with faster-whisper `small` (language='ar'); it cannot see
  shadda/fatha, so ask the user to listen to corrected words.

## 3. Render safety (Remotion + headless Chromium)

These produce random **tiled/strip frames** (logo repeated, cards cut into squares):
- ❌ `clip-path` wipes, `mix-blend-mode`, CSS `filter: blur()` on large layers,
  `perspective`/`rotateX`/3D transforms, huge skewed light bars.
- ✅ 2D only: `translate`, `scale`, `opacity`. Transitions = fade + 60px slide (10 f).
- ✅ Each scene owns an opaque background if scenes overlap during a transition.
- ✅ `chromiumOptions: { gl: 'swangle' }`, concurrency 2.
- ✅ Always render with `scripts/render_safe.mjs`: frames → `scripts/glitchscan.py`
  (block-level one-frame anomaly detector) → re-render only broken frames → encode.
  Counters changing digits flag 2–4 blocks; real breakage flags ≥ 6.
- Bidi: never put `#1` next to Arabic («1# طلب»); write «الطلب 1». Isolate Latin runs
  with `dir="ltr"` + `unicodeBidi: 'isolate'`. No `letter-spacing` on Arabic.

## 4. Sound

- Default is **voice + motion SFX, no music** (users found the music bed intrusive).
- Generate SFX procedurally from `cues.json` (whoosh on transitions, pop on bubbles,
  key ticks while typing, click+chime on copy, riser→impact on the hero number,
  chime on notifications). No coin/cash sounds in financial-adjacent ads.
- Mix: voice chain (highpass 80, compressor 3:1, +2 dB @ 3 kHz), SFX −7 dB with light
  sidechain (2.5:1), `loudnorm I=-13.6 TP=-1.5` → measure ≈ −14 LUFS.
- Verify: speech ≥ 6 dB above non-speech, peak ≤ −1 dBFS, duration = video.

## 5. QA budget

- One contact sheet per round (6–8 stills, `montage`), two rounds max.
- Check transitions frame-by-frame (consecutive frames), not just mid-scene stills.
- Sync check: measure voice onset vs cue on the **voice-only stem** (0.03–0.2 s is right).
- Deliver: MP4 via SendUserFile, commit source + scripts (exclude `node_modules`,
  `out/`, `*.wav`), report credits spent and anything not verified.

## Files

- `scripts/glitchscan.py <video|pattern> [--json]` — broken-frame detector.
- `scripts/render_safe.mjs <out.mp4> [--reuse]` — render + auto-repair + encode
  (expects `glitchscan.py` next to it and composition id in the file).
- Reference project: `projects/appnova-wasit/` (build_cues.py, sfx_gen.py, mix_cues.py).
