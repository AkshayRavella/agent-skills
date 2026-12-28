# Processing scenes, agent pipelines and showcase motion

Reference skeletons for the "something is working" moments of an AI product: uploads being
read, multi-agent jobs running, decks or documents being built and reviewed, and the
landing-page animations that explain those flows. Harvested from three shipped products
(a sales-coaching analytics app, an AI deck builder and an AI RFP responder) and converted
to plain CSS + React using the theme tokens from `foundation.css`, so they re-colour with
the brand. Tweak the shapes, copy and timings; keep the principles.

Contents

1. Principles for progress UI
2. Shared keyframes (`scenes.css`)
3. Stage bar (segmented steps + elapsed)
4. Source → output scene (sheets, scan, flow, slide)
5. Focus + filmstrip build scene (write, build, template, review)
6. Agent pipeline (vertical, with parallel fan-out, ring, activity log)
7. Agent thought panel + heartbeat icon
8. Liquid-fill brand loader (SVG turbulence)
9. Landing: looping pipeline card with mini wireframe slides
10. Landing: tilt mockup + floating status chips
11. Landing: agent chain, numbered steps, hairline bento with intro sweep
12. Ambient backgrounds: drifting orbs + film grain
13. Isometric stacked-card logo/illustration
14. Affordance hint nudge
15. Icon vocabulary for agents and states

---

## 1. Principles for progress UI

- **Drive animation from real state, never a fake timer.** Map backend stage messages to
  step indices; each step lights up only when the backend reports it. Pure demo loops are
  for marketing pages only.
- **Progress only moves forward.** Keep the furthest stage reached in a ref; an unknown or
  transitional status line must not send the UI back to step one.
- **Separate matching strings from display copy.** Match on the backend's exact stage
  strings, show friendlier copy ("Reading every page"). Parse sub-progress suffixes such as
  `"Summarizing sections (2 of 5 parts done)"` into a muted detail after the step line.
- **Always show elapsed time** (`m:ss`, tabular), and an ETA only when it's trustworthy.
  When waiting on the user, say so ("Waiting on you") instead of a time.
- **Each stage gets its own visual verb:** drop (arrive), scan (read), flow (extract),
  grow (write), deal/stack (assemble), shine (polish/build), sweep (in progress),
  ring (review/check). The user should be able to tell the stage from the motion alone.
- **Scenes are decorative** (`aria-hidden`); the stage bar carries the accessible text
  (`aria-live="polite"`, `aria-current="step"`, `sr-only` "done/in progress").
- **Reduced motion:** entrance animations stop; looping indicators (scan, flow, shine,
  sweep) are hidden, the static state stays readable.
- **Never let the layout grow with the data:** filmstrips are fixed-size windows that
  glide; step grids are fixed columns.

---

## 2. Shared keyframes (`scenes.css`)

Uses `--g-accent`, `--g-accent-soft`, `--g-accent-tint` (see the THEME block) and neutral
tokens. Add once; every scene below uses these classes.

```css
/* Arrive: a sheet drops in and settles at its own angle (--r) */
@keyframes sc-drop { from { opacity: 0; transform: translateY(-28px) rotate(var(--r, 0deg)); } to { opacity: 1; transform: rotate(var(--r, 0deg)); } }
/* Read: a highlight band travels down the page */
@keyframes sc-scan { 0% { top: 4%; opacity: 0; } 12%, 88% { opacity: 1; } 100% { top: 92%; opacity: 0; } }
/* Read: lines light up one after another (stagger with animation-delay) */
@keyframes sc-read { 0%, 100% { background-color: var(--g-fill-2); } 35% { background-color: color-mix(in srgb, var(--g-accent) 55%, transparent); } }
/* Extract: fragments stretch and travel right */
@keyframes sc-flow { 0% { transform: translateX(0) scaleX(0.55); opacity: 0; } 18%, 80% { opacity: 1; } 100% { transform: translateX(260%) scaleX(1); opacity: 0; } }
/* Assemble: cards deal out behind the focus card (--dx, --dy) */
@keyframes sc-deal { from { transform: translateY(-50%); opacity: 0; } to { transform: translate(var(--dx), calc(-50% + var(--dy))); } }
/* Write: a bar of text grows from the left */
@keyframes sc-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
/* Build/polish: a skewed light passes across */
@keyframes sc-shine { 0% { transform: translateX(-140%) skewX(-18deg); } 55%, 100% { transform: translateX(340%) skewX(-18deg); } }
/* Indeterminate: a short bar sweeps through a track */
@keyframes sc-sweep { 0% { transform: translateX(-100%); } 100% { transform: translateX(260%); } }
/* Text swap when a stage line changes */
@keyframes sc-rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
/* Gentle bob for floating chips and glass cards */
@keyframes sc-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
/* Heartbeat line draws, holds, undraws */
@keyframes sc-beat { 0% { stroke-dashoffset: 60; } 40%, 70% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 60; } }

.sc-drop  { animation: sc-drop 700ms var(--ease-glide) both; }
.sc-scan  { position: absolute; left: 0; right: 0; height: 14%; translate: 0 -50%;
            background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--g-accent) 14%, transparent), transparent);
            animation: sc-scan 2.4s ease-in-out infinite; }
.sc-scan::after { content: ''; position: absolute; inset: 50% 0 auto; height: 1px; background: color-mix(in srgb, var(--g-accent) 70%, transparent); }
.sc-read  { animation: sc-read 2.4s ease-in-out infinite; }
.sc-flow  { animation: sc-flow 2.2s cubic-bezier(0.45, 0, 0.25, 1) infinite; }
.sc-deal  { transform: translate(var(--dx), calc(-50% + var(--dy))); animation: sc-deal 700ms var(--ease-glide) both; }
.sc-grow  { transform-origin: left; animation: sc-grow 900ms var(--ease-glide) both; }
.sc-shine { position: absolute; inset: 0 auto 0 0; width: 33%; pointer-events: none;
            background: linear-gradient(90deg, transparent, rgba(var(--g-light-rgb), 0.18), transparent);
            animation: sc-shine 3.2s ease-in-out infinite; }
.sc-sweep { animation: sc-sweep 1.6s ease-in-out infinite; }
.sc-rise  { animation: sc-rise 400ms ease-out; }
.sc-float { animation: sc-float 7s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .sc-drop, .sc-deal, .sc-grow, .sc-rise, .sc-float { animation: none; }
  .sc-scan, .sc-read, .sc-flow, .sc-shine, .sc-sweep { animation: none; opacity: 0; }
}
```

---

## 3. Stage bar

One segment per step: done = solid accent, active = a short accent bar sweeping through the
track, pending = empty track. Above it: the current step in words (re-keyed so it rises
in), an optional muted detail, and elapsed time on the right.

```jsx
export function StageBar({ steps, stage, line, detail, elapsed, label }) {
  const t = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`
  return (
    <div className="sb">
      <div className="sb-head" aria-live="polite">
        <p key={stage} className="sb-line sc-rise">{line}{detail && <span className="sb-detail">{detail}</span>}</p>
        <span className="sb-time">{t}</span>
      </div>
      <ol className="sb-steps" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }} aria-label={label}>
        {steps.map((name, i) => {
          const done = i < stage, active = i === stage
          return (
            <li key={name} aria-current={active ? 'step' : undefined}>
              <div className="sb-track">
                {done && <div className="sb-fill" />}
                {active && <div className="sb-run sc-sweep" />}
              </div>
              <span className={`sb-name${done ? ' is-done' : active ? ' is-active' : ''}`}>
                {name}<span className="sr-only">{done ? ', done' : active ? ', in progress' : ''}</span>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

// Elapsed seconds since mount
export function useElapsedSeconds() {
  const [s, setS] = useState(0)
  useEffect(() => { const id = setInterval(() => setS((v) => v + 1), 1000); return () => clearInterval(id) }, [])
  return s
}

// Forward-only stage from backend messages
const STAGES = ['Uploading your document', 'Parsing your document', 'Summarizing document sections', 'Writing your outline', 'Checking your outline']
function useForwardStage(message) {
  const furthest = useRef(0)
  const idx = STAGES.findIndex((s) => message?.startsWith(s))
  if (idx > furthest.current) furthest.current = idx
  const stage = furthest.current
  const detail = idx === stage && message !== STAGES[stage]
    ? message.slice(STAGES[stage].length).trim().replace(/^\((.*)\)$/, '$1') : ''
  return { stage, detail }
}
```

```css
.sb { width: 100%; max-width: 560px; display: flex; flex-direction: column; gap: 16px; }
.sb-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
.sb-line { font-size: 15px; font-weight: 500; color: var(--g-ink); }
.sb-detail { margin-left: 8px; font-size: 12px; font-weight: 400; color: var(--g-ink-3); }
.sb-time { font-size: 12px; color: var(--g-ink-4); font-variant-numeric: tabular-nums; }
.sb-steps { display: grid; gap: 6px; list-style: none; margin: 0; padding: 0; }
.sb-steps li { display: flex; flex-direction: column; gap: 8px; }
.sb-track { position: relative; height: 4px; border-radius: 999px; background: var(--g-fill-2); overflow: hidden; }
.sb-fill { position: absolute; inset: 0; background: var(--g-accent); }
.sb-run { position: absolute; inset: 0 auto 0 0; width: 40%; border-radius: 999px; background: var(--g-accent); }
.sb-name { font-size: 11px; line-height: 1.25; color: var(--g-ink-4); }
.sb-name.is-done { color: var(--g-ink-3); }
.sb-name.is-active { color: var(--g-ink); font-weight: 600; }
```

Page layout: centred column (max 720px), title + "source name, about N pages" subtitle,
the scene, then the stage bar, with `gap: clamp(18px, 3.4vh, 36px)` so it fits short screens.

---

## 4. Source → output scene

Left: up to three source "sheets" (file type label in the corner) fanned like papers.
Middle: a dashed guide line with fragments travelling right. Right: the output card,
which goes empty-dashed → light with bullets → dark "outline deck" with stacked cards dealt
behind it → a shine and check badge when verified.

```jsx
const UPLOAD = 0, READ = 1, SUMMARIZE = 2, OUTLINE = 3, CHECK = 4
const SHEET_LINES = [88, 72, 94, 60, 84, 68, 90, 54]
const FRAGMENTS = [{ top: 18, d: 0 }, { top: 38, d: 0.55 }, { top: 58, d: 1.1 }, { top: 76, d: 1.65 }, { top: 28, d: 0.85 }, { top: 66, d: 1.4 }]

function Sheet({ ext, index, count, reading }) {
  const r = index === 0 ? -2 : index === 1 ? -9 : 6          // front upright, others fan out
  return (
    <div className="ss-sheet sc-drop" style={{
      '--r': `${r}deg`,
      translate: index ? `${index === 1 ? -14 : 16}px ${index * 4}px` : undefined,
      animationDelay: `${(count - 1 - index) * 120}ms`, zIndex: count - index,
    }}>
      <div className="ss-lines">
        <div className="ss-title" />
        {SHEET_LINES.map((w, i) => (
          <div key={i} className={`ss-line${index === 0 && reading ? ' sc-read' : ''}`} style={{ width: `${w}%`, animationDelay: `${i * 0.24}s` }} />
        ))}
      </div>
      {index === 0 && reading && <div className="sc-scan" />}
      <span className="ss-ext">{ext}</span>
    </div>
  )
}

export function SourceScene({ stage, extensions }) {
  const sheets = extensions.length ? extensions.slice(0, 3) : ['DOC']
  const dark = stage >= OUTLINE
  return (
    <div className="ss" aria-hidden="true">
      <div className="ss-stack">{sheets.map((e, i) => <Sheet key={i} ext={e} index={i} count={sheets.length} reading={stage === READ} />)}</div>

      <div className="ss-lane">
        <div className="ss-guide" />
        {(stage === SUMMARIZE || stage === OUTLINE) && FRAGMENTS.map((f, i) => (
          <div key={i} className="ss-frag sc-flow" style={{ top: `${f.top}%`, animationDelay: `${f.d}s` }} />
        ))}
        {stage === UPLOAD && <div className="ss-upload"><div className="sc-sweep" /></div>}
      </div>

      {dark && [2, 1].map((n) => (
        <div key={n} className="ss-out ss-ghost sc-deal" style={{ '--dx': `${n * 14}px`, '--dy': `${n * -12}px`, opacity: n === 2 ? 0.45 : 0.7, animationDelay: `${(2 - n) * 160}ms` }} />
      ))}

      <div className={`ss-out ${dark ? 'is-dark' : stage >= SUMMARIZE ? 'is-light' : 'is-empty'}`}>
        {dark ? (
          <div className="ss-cover">
            <div className="ss-kicker sc-grow" />
            <div className="ss-head sc-grow" style={{ width: '78%', animationDelay: '150ms' }} />
            <div className="ss-head sc-grow" style={{ width: '52%', animationDelay: '300ms' }} />
            <div className="ss-sub sc-grow" style={{ width: '64%', animationDelay: '450ms' }} />
          </div>
        ) : stage >= SUMMARIZE ? (
          <div className="ss-points">
            <div className="ss-title" />
            {[78, 64, 70].map((w, i) => (
              <div key={i} className="ss-point"><i /><b className="sc-grow" style={{ width: `${w}%`, animationDelay: `${0.4 + i * 0.7}s` }} /></div>
            ))}
          </div>
        ) : <span className="ss-placeholder">Your story</span>}
        {stage === CHECK && <><div className="sc-shine" /><span className="ss-check"><FiCheck /></span></>}
      </div>
    </div>
  )
}
```

```css
.ss { position: relative; width: 100%; aspect-ratio: 16 / 7.5; user-select: none; }
.ss-stack { position: absolute; left: 6%; top: 50%; translate: 0 -50%; width: 23%; aspect-ratio: 3 / 4; }
.ss-sheet { position: absolute; inset: 0; transform-origin: bottom; border-radius: 8px; overflow: hidden;
            background: var(--g-white); border: 1px solid var(--g-line-2); box-shadow: 0 14px 30px -10px rgba(var(--g-ink-rgb), 0.25); }
.ss-lines { position: absolute; inset: 0; padding: 11%; display: flex; flex-direction: column; gap: 6%; }
.ss-title { height: 5%; width: 50%; border-radius: 999px; background: var(--g-ink-5); }
.ss-line { height: 3.2%; border-radius: 999px; background: var(--g-fill-2); }
.ss-ext { position: absolute; right: 8%; bottom: 6%; font-size: 9px; font-weight: 700; letter-spacing: 0.04em; color: var(--g-accent); opacity: 0.7; }
.ss-lane { position: absolute; left: 33%; width: 22%; top: 18%; bottom: 18%; }
.ss-guide { position: absolute; left: 0; right: 0; top: 50%; border-top: 1px dashed var(--g-line-2); }
.ss-frag { position: absolute; left: 0; height: 7%; width: 30%; border-radius: 999px; transform-origin: left; background: color-mix(in srgb, var(--g-accent) 45%, transparent); }
.ss-upload { position: absolute; left: 0; right: 0; top: 50%; height: 2px; translate: 0 -50%; overflow: hidden; border-radius: 999px; }
.ss-upload > div { height: 100%; width: 40%; border-radius: 999px; background: color-mix(in srgb, var(--g-accent) 50%, transparent); }
.ss-out { position: absolute; right: 2%; top: 50%; translate: 0 -50%; width: 42%; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; border: 1px solid transparent;
          transition: background-color 0.7s, border-color 0.7s, box-shadow 0.7s; }
.ss-ghost { translate: none; background: var(--g-accent); border-color: rgba(var(--g-light-rgb), 0.1); }
.ss-out.is-empty { background: rgba(var(--g-light-rgb), 0.4); border: 1px dashed var(--g-line-2); }
.ss-out.is-light { background: var(--g-white); border-color: var(--g-line-2); box-shadow: 0 16px 34px -14px rgba(var(--g-ink-rgb), 0.25); }
.ss-out.is-dark { background: var(--g-accent-lo); border-color: var(--g-accent-lo); box-shadow: 0 28px 50px -16px rgba(var(--g-ink-rgb), 0.55); }
.ss-cover { position: absolute; inset: 0; padding: 8%; display: flex; flex-direction: column; justify-content: flex-end; gap: 8px; }
.ss-kicker { position: absolute; top: 8%; left: 8%; width: 36px; height: 4px; border-radius: 999px; background: var(--g-accent-soft); }
.ss-head { height: 12px; border-radius: 999px; background: rgba(var(--g-light-rgb), 0.9); }
.ss-sub { height: 6px; margin-top: 8px; border-radius: 999px; background: rgba(var(--g-light-rgb), 0.3); }
.ss-points { padding: 8%; display: flex; flex-direction: column; gap: 12px; }
.ss-point { display: flex; align-items: center; gap: 10px; }
.ss-point i { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; background: color-mix(in srgb, var(--g-accent) 60%, transparent); }
.ss-point b { height: 6px; border-radius: 999px; background: var(--g-accent-tint); }
.ss-placeholder { position: absolute; inset: 0; display: grid; place-items: center; font-size: 11px; color: var(--g-ink-3); }
.ss-check { position: absolute; top: 8%; right: 6%; display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%;
            font-size: 12px; background: var(--g-accent-soft); color: var(--g-accent-lo); animation: g-pop 0.3s var(--ease-liquid); }
```

Adapt by changing the "sheet" (photo, spreadsheet grid, audio waveform) and the "output"
(slide, matrix, report, email). Keep the left → middle → right reading order.

---

## 5. Focus + filmstrip build scene

A large "current" card plus a fixed window of ~7 thumbnails centred on it. The strip glides
(`transform` 700ms glide) as work moves; it never grows with the item count. Edges fade with
a mask. Stages: write (thumbnails fill in one by one, the writing one has a sweep), build
(shine across card and strip), template (everything flips to the light branded style with a
45ms-per-item stagger), review (scan band on the card; flagged items get a warn ring and the
card cycles through them every 2.6s).

```jsx
const WRITE = 0, BUILD = 1, TEMPLATE = 2, REVIEW = 3
const THUMB_W = 60, GAP = 12, VISIBLE = 7, FIX_CYCLE_MS = 2600

export function FilmstripScene({ items, stage, written, flagged }) {
  const total = items.length
  const templated = stage >= TEMPLATE
  const fixing = stage === REVIEW ? flagged : []
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    setTurn(0)
    if (fixing.length < 2) return undefined
    const id = setInterval(() => setTurn((t) => t + 1), FIX_CYCLE_MS)
    return () => clearInterval(id)
  }, [fixing.join(',')])
  const focus = Math.max(0, stage === WRITE ? Math.min(written, total - 1) : fixing.length ? fixing[turn % fixing.length] - 1 : 0)
  const cur = items[focus]
  // Clamp so the window is never half empty; small sets sit centred
  const half = (VISIBLE - 1) / 2
  const center = total <= VISIBLE ? (total - 1) / 2 : Math.min(Math.max(focus, half), total - 1 - half)
  const isFlag = (n) => stage === REVIEW && flagged.includes(n)

  return (
    <div className="fs" aria-hidden="true">
      <div className="fs-focus">
        <div className={`fs-back${templated ? ' is-light' : ''}`} />
        <div className={`fs-card${templated ? ' is-light' : ''}${cur && isFlag(cur.number) ? ' is-flagged' : ''}`}>
          {templated && <div className="fs-band sc-grow" />}
          <div key={`${cur?.number}-${templated}`} className="fs-body sc-rise">
            <span className="fs-count">{String(cur?.number ?? 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
            <p className="fs-title">{cur?.title ?? 'Your document'}</p>
            <div className="fs-bullets">
              {[82, 68, 74].map((w, i) => <div key={i}><i /><b className="sc-grow" style={{ width: `${w}%`, animationDelay: `${150 + i * 180}ms` }} /></div>)}
            </div>
          </div>
          {stage === BUILD && <div className="sc-shine" />}
          {stage === REVIEW && <div className="sc-scan" />}
        </div>
      </div>

      <div className="fs-window">
        <div className="fs-strip" style={{ gap: GAP, transform: `translate(${-(center * (THUMB_W + GAP) + THUMB_W / 2)}px, -50%)` }}>
          {items.map((s, i) => {
            const done = stage > WRITE || i < written
            const writing = stage === WRITE && i === focus
            const cls = isFlag(s.number) ? 'is-flag' : done ? (templated ? 'is-light' : 'is-dark') : writing ? 'is-writing' : 'is-todo'
            return (
              <div key={s.number} className={`fs-thumb ${cls}${i === focus ? ' is-focus' : ''}`}
                   style={{ width: THUMB_W, transitionDelay: templated ? `${i * 45}ms` : '0ms' }}>
                {done && <><span className="fs-t1" /><span className="fs-t2" /></>}
                {writing && <div className="fs-writing sc-sweep" />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
```

```css
.fs { width: 100%; display: flex; flex-direction: column; align-items: center; gap: clamp(18px, 3.2vh, 32px); user-select: none; }
.fs-focus { position: relative; width: min(460px, 72%); aspect-ratio: 16 / 9; }
.fs-back { position: absolute; inset: 0; translate: 12px -12px; border-radius: 12px; background: color-mix(in srgb, var(--g-accent) 45%, transparent); transition: background-color 0.7s; }
.fs-back.is-light { background: rgba(var(--g-light-rgb), 0.7); border: 1px solid var(--g-line-2); }
.fs-card { position: absolute; inset: 0; border-radius: 12px; overflow: hidden; color: var(--g-on-accent);
           background: var(--g-accent-lo); box-shadow: 0 28px 50px -16px rgba(var(--g-ink-rgb), 0.55); transition: background-color 0.7s, box-shadow 0.7s; }
.fs-card.is-light { color: var(--g-ink); background: var(--g-white); border: 1px solid var(--g-line-2); box-shadow: 0 24px 48px -18px rgba(var(--g-ink-rgb), 0.35); }
.fs-card.is-flagged { outline: 2px solid var(--g-warn); outline-offset: 2px; }
.fs-band { position: absolute; inset: 0 0 auto; height: 9%; background: var(--g-accent); }
.fs-body { position: relative; height: 100%; padding: 7%; display: flex; flex-direction: column; }
.fs-count { font-size: 10px; opacity: 0.6; font-variant-numeric: tabular-nums; }
.fs-title { margin-top: 8px; font-weight: 700; font-size: clamp(1rem, 1.6vw, 1.375rem); line-height: 1.15;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.fs-bullets { margin-top: auto; display: flex; flex-direction: column; gap: 10px; }
.fs-bullets > div { display: flex; align-items: center; gap: 8px; }
.fs-bullets i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: 0.5; }
.fs-bullets b { height: 6px; border-radius: 999px; background: currentColor; opacity: 0.25; }
.fs-window { position: relative; width: min(520px, 82%); height: 52px; overflow: hidden;
             -webkit-mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent);
             mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); }
.fs-strip { position: absolute; left: 50%; top: 50%; display: flex; align-items: center; transition: transform 0.7s var(--ease-glide); }
.fs-thumb { position: relative; flex-shrink: 0; aspect-ratio: 16 / 9; border-radius: 5px; overflow: hidden; border: 1px solid transparent;
            padding: 12% 12% 0; display: flex; flex-direction: column; gap: 10%; transition: background-color 0.5s, border-color 0.5s, transform 0.5s; }
.fs-thumb.is-focus { transform: scale(1.14); }
.fs-thumb.is-todo { border: 1px dashed var(--g-line-2); }
.fs-thumb.is-writing { background: var(--g-white); border-color: var(--g-accent); }
.fs-thumb.is-dark { background: var(--g-accent-lo); }
.fs-thumb.is-light { background: var(--g-white); border-color: var(--g-line-2); }
.fs-thumb.is-flag { background: var(--g-warn-soft); border-color: var(--g-warn); }
.fs-t1, .fs-t2 { display: block; height: 14%; width: 75%; border-radius: 999px; background: currentColor; opacity: 0.6; }
.fs-t2 { height: 9%; width: 50%; opacity: 0.25; }
.fs-thumb.is-dark { color: var(--g-white); }
.fs-thumb.is-light { color: var(--g-accent); }
.fs-writing { position: absolute; inset: 0 auto 0 0; width: 40%; background: var(--g-accent-tint); }
@media (prefers-reduced-motion: reduce) { .fs-strip { transition: none; } }
```

---

## 6. Agent pipeline (live job view)

Header card: job title, "Agent orchestration pipeline · Job #abc123", Elapsed and ETA
blocks (icon + 12px label over an 18px semibold value), a Cancel button, and a completion
ring (r 52, stroke 10, round cap, `-rotate-90`) with `3/7` in accent and "agents" below.

Below, a vertical chain of agent cards joined by 2px × 32px connectors whose style encodes
the hand-off:

| From → to | Connector |
|---|---|
| either failed | dashed, risk-tinted |
| either cancelled | dashed, warn-tinted |
| next is running/waiting | dashed accent, pulsing |
| previous completed | dashed, positive |
| otherwise | dashed, line-2 |

Parallel steps sit in a **fan-out group**: a rounded panel labelled with a branch icon
("Parallel research"), containing equal-width mini cards; a running one pulses with a 3px
accent halo and swaps its icon for a spinner. A dark **activity log** card (mono 11px,
`[hh:mm:ss] agent: message`, accent timestamps, max-height 192px, auto-scrolls to the end)
closes the page.

```jsx
const STATUS = {
  completed: { tone: 'pos',   icon: FiCheck,      label: 'Completed' },
  running:   { tone: 'accent', icon: Spinner,     label: 'Running' },
  waiting:   { tone: 'warn',  icon: FiClock,      label: 'Waiting' },
  failed:    { tone: 'risk',  icon: FiXCircle,    label: 'Failed' },
  cancelled: { tone: 'warn',  icon: FiSlash,      label: 'Cancelled' },
  skipped:   { tone: 'muted', icon: null,         label: 'Skipped' },
  queued:    { tone: 'muted', icon: FiClock,      label: 'Queued' },
}
const Spinner = () => <span className="g-spinner" />

function StatusBadge({ status }) {
  const s = STATUS[status] ?? STATUS.queued
  const Icon = s.icon
  return <span className={`ap-badge is-${s.tone}`}>{Icon && <Icon />}{s.label}</span>
}

function connectorTone(from, to) {
  if (from.status === 'failed' || to.status === 'failed') return 'is-risk'
  if (from.status === 'cancelled' || to.status === 'cancelled') return 'is-warn'
  if (to.status === 'running' || to.status === 'waiting') return 'is-live'
  if (from.status === 'completed') return 'is-pos'
  return ''
}

export function AgentCard({ icon: Icon, name, description, state, error, action }) {
  const tone = (STATUS[state.status] ?? STATUS.queued).tone
  const showBar = ['running', 'completed', 'failed', 'cancelled'].includes(state.status)
  return (
    <div className={`g-card ap-card${['queued', 'skipped'].includes(state.status) ? ' is-idle' : ''}`}>
      <div className="ap-row">
        <span className={`ap-icon is-${tone}`}><Icon /></span>
        <div className="ap-text"><strong>{name}</strong><span>{description}</span></div>
        <StatusBadge status={state.status} />
      </div>
      {showBar && (
        <>
          <div className="g-bar"><div className={`ap-bar is-${tone}`} style={{ width: `${state.progress}%` }} /></div>
          {state.subtext && <span className="ap-sub">{state.subtext}</span>}
          {state.status === 'failed' && error && <span className="ap-err">{error}</span>}
          {action && <button type="button" className="btn btn-secondary btn-sm" onClick={action.onClick}><action.icon /> {action.label}</button>}
        </>
      )}
    </div>
  )
}

export const Connector = ({ from, to }) => <div className={`ap-link ${connectorTone(from, to)}`} />

// fmtTime(ts): "hh:mm:ss" via toLocaleTimeString
export function ActivityLog({ entries }) {
  const ref = useRef(null)
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight }) }, [entries.length])
  return (
    <div className="g-card g-card-dark ap-log">
      <div className="ap-log-head"><FiTerminal /> Processing steps <span>{entries.length} entries</span></div>
      <div ref={ref} className="ap-log-body">
        {entries.map((e, i) => (
          <div key={`${e.ts}-${i}`}><em>[{fmtTime(e.ts)}]</em> <b>{e.agent}:</b> {e.message}</div>
        ))}
      </div>
    </div>
  )
}
```

```css
@keyframes ap-pulse { 50% { opacity: 0.5; } }
.ap-card { width: 100%; padding: 16px; display: flex; flex-direction: column; gap: 12px; transition: opacity 0.3s; }
.ap-card.is-idle { opacity: 0.6; }
.ap-row { display: flex; align-items: center; gap: 12px; }
.ap-icon { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; font-size: 18px; flex-shrink: 0; }
.ap-icon.is-pos { background: var(--g-pos-soft); color: var(--g-pos); }
.ap-icon.is-accent { background: var(--g-accent-tint); color: var(--g-accent); }
.ap-icon.is-warn { background: var(--g-warn-soft); color: var(--g-warn); }
.ap-icon.is-risk { background: var(--g-risk-soft); color: var(--g-risk); }
.ap-icon.is-muted { background: var(--g-fill-2); color: var(--g-ink-3); }
.ap-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.ap-text strong { font-size: 0.88rem; font-weight: 600; }
.ap-text span { font-size: 0.76rem; color: var(--g-ink-3); }
.ap-badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px; font-size: 0.74rem; font-weight: 600; white-space: nowrap; }
.ap-badge.is-pos { background: var(--g-pos-soft); color: var(--g-pos); }
.ap-badge.is-accent { background: var(--g-accent-tint); color: var(--g-accent); }
.ap-badge.is-warn { background: var(--g-warn-soft); color: var(--g-warn); }
.ap-badge.is-risk { background: var(--g-risk-soft); color: var(--g-risk); }
.ap-badge.is-muted { background: var(--g-fill-2); color: var(--g-ink-3); }
.ap-bar { height: 100%; border-radius: inherit; transition: width 0.3s ease; background: var(--g-ink-5); }
.ap-bar.is-pos { background: var(--g-pos); } .ap-bar.is-accent { background: var(--g-accent); }
.ap-bar.is-warn { background: var(--g-warn); } .ap-bar.is-risk { background: var(--g-risk); }
.ap-sub { font-size: 0.74rem; color: var(--g-ink-3); }
.ap-err { font-size: 0.74rem; color: var(--g-risk); }
.ap-link { width: 0; height: 32px; margin: 0 auto; border-left: 2px dashed var(--g-line-2); }
.ap-link.is-pos { border-color: var(--g-pos); }
.ap-link.is-live { border-color: var(--g-accent); animation: ap-pulse 2s ease-in-out infinite; }
.ap-link.is-warn { border-color: var(--g-warn); }
.ap-link.is-risk { border-color: var(--g-risk); }
.ap-fan { width: 100%; padding: 16px; border-radius: 18px; border: 1px solid var(--g-line-2); background: var(--g-fill-1); display: flex; flex-direction: column; gap: 12px; }
.ap-fan.is-live { border-color: color-mix(in srgb, var(--g-accent) 25%, transparent); background: var(--g-accent-tint); }
.ap-fan-head { display: flex; align-items: center; gap: 8px; font-size: 0.76rem; font-weight: 600; color: var(--g-ink-3); }
.ap-fan.is-live .ap-fan-head { color: var(--g-accent); }
.ap-fan-row { display: flex; gap: 12px; }
.ap-fan-row > * { flex: 1; min-width: 0; }
.ap-mini.is-running { box-shadow: 0 0 0 3px color-mix(in srgb, var(--g-accent) 15%, transparent), var(--g-shadow); animation: ap-pulse 2s ease-in-out infinite; }
.ap-log { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.ap-log-head { display: flex; align-items: center; gap: 8px; font-size: 0.86rem; font-weight: 600; }
.ap-log-head svg { color: var(--g-accent-soft); }
.ap-log-head span { margin-left: auto; font-size: 0.74rem; font-weight: 400; opacity: 0.4; }
.ap-log-body { max-height: 192px; overflow-y: auto; font-family: var(--font-mono); font-size: 11px; line-height: 1.6; color: rgba(var(--g-light-rgb), 0.8); }
.ap-log-body em { font-style: normal; color: var(--g-accent-soft); }
.ap-log-body b { font-weight: 400; color: rgba(var(--g-light-rgb), 0.5); }
@media (prefers-reduced-motion: reduce) { .ap-link.is-live, .ap-mini.is-running { animation: none; } }
```

Derive each agent's `{ status, progress, subtext }` from the job payload in one pure
function (`deriveAgentStates(job)`) so the page is just a render of state. Poll the job
(2–3s) while it is queued/processing; stop on a terminal status.

---

## 7. Agent thought panel + heartbeat icon

A tinted panel titled "Agent thought process" with a "Live updates" heartbeat on the right.
Each thought row (small icon tile + bold title + muted text) fades and slides in with a
150ms stagger and pulses softly at slightly different speeds (2s + 0.5s × index) so the
panel feels alive without being busy. The "writing now" row is highlighted (accent tile,
accent title, stronger border).

```jsx
export function Heartbeat() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="2,12 6,12 8,8 10,16 12,10 14,14 16,12 22,12" strokeDasharray="60" style={{ animation: 'sc-beat 2.5s linear infinite' }} />
    </svg>
  )
}

export function ThoughtPanel({ thoughts }) {
  return (
    <div className="tp">
      <div className="tp-head"><span>Agent thought process</span><span className="tp-live"><Heartbeat /> Live updates</span></div>
      {thoughts.map((t, i) => (
        <div key={i} className={`tp-row${t.current ? ' is-current' : ''}`}
             style={{ animationDelay: `${i * 150}ms, ${i * 150}ms`, animationDuration: `0.7s, ${2 + i * 0.5}s` }}>
          <span className="tp-icon"><t.icon /></span>
          <div><strong>{t.title}</strong><p>{t.text}</p></div>
        </div>
      ))}
    </div>
  )
}
```

```css
@keyframes tp-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes tp-breathe { 50% { opacity: 0.6; } }
.tp { padding: 20px; border-radius: 18px; background: var(--g-accent-tint); border: 1px solid color-mix(in srgb, var(--g-accent) 20%, transparent); display: flex; flex-direction: column; gap: 16px; }
.tp-head { display: flex; justify-content: space-between; font-size: 0.76rem; font-weight: 600; color: var(--g-accent); }
.tp-live { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }
.tp-row { display: flex; gap: 12px; animation-name: tp-in, tp-breathe; animation-fill-mode: both, none; animation-iteration-count: 1, infinite; animation-timing-function: ease-out, ease-in-out; }
.tp-row + .tp-row { padding-top: 16px; border-top: 1px solid color-mix(in srgb, var(--g-accent) 12%, transparent); }
.tp-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0; font-size: 14px; background: var(--g-white); color: var(--g-accent); }
.tp-row strong { font-size: 0.86rem; font-weight: 600; }
.tp-row p { font-size: 0.86rem; color: var(--g-ink-3); }
.tp-row.is-current { padding: 14px; border-radius: 12px; background: rgba(var(--g-light-rgb), 0.6); border: 1px solid color-mix(in srgb, var(--g-accent) 30%, transparent); }
.tp-row.is-current .tp-icon { background: var(--g-accent); color: var(--g-on-accent); }
.tp-row.is-current strong { color: var(--g-accent); }
@media (prefers-reduced-motion: reduce) { .tp-row { animation: none; } .tp-live polyline { animation: none !important; stroke-dashoffset: 0; } }
```

---

## 8. Liquid-fill brand loader

The brand mark as a "glass" that fills with moving liquid: a 30%-opacity ghost of the logo,
then the same shape used as a `clipPath` over three gradient rectangles that drift
vertically at different speeds, two of them distorted by animated `feTurbulence` +
`feDisplacementMap` (the wobble), a diagonal mask that reveals the fill once on mount,
expanding "bubble" rings and rising specks. Pure SVG SMIL, no JS. Use for full-page waits
and long AI operations (draft generation, indexing). Ids come from `useId` so several
loaders can coexist.

```jsx
import { useId } from 'react'

// LOGO_PATHS: the brand mark's path data (any filled shape works: a circle, a letter, an icon)
export function LiquidLoader({ size = 120, paths = LOGO_PATHS, viewBox = '0 0 48 45', w = 48, h = 45 }) {
  const id = useId().replace(/:/g, '')
  const c = (n) => `${n}-${id}`
  const grad = (name, stops) => (
    <linearGradient id={c(name)} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={h}>
      {stops.map(([o, op]) => <stop key={o} offset={o} stopColor="var(--g-accent)" stopOpacity={op} />)}
    </linearGradient>
  )
  return (
    <svg width={size} height={size} viewBox={viewBox} role="img" aria-label="Loading">
      <defs>
        <filter id={c('t1')}>
          <feTurbulence type="turbulence" baseFrequency="0.02 0.05" numOctaves={3} seed={1} result="n">
            <animate attributeName="baseFrequency" values="0.02 0.05;0.04 0.08;0.02 0.05" dur="3s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale={3} />
        </filter>
        <filter id={c('t2')}>
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.03" numOctaves={2} seed={2} result="n">
            <animate attributeName="baseFrequency" values="0.01 0.03;0.02 0.05;0.01 0.03" dur="2.5s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale={2} />
        </filter>
        {grad('g1', [['0%', 0.8], ['50%', 0.6], ['100%', 0.8]])}
        {grad('g2', [['0%', 0.4], ['50%', 0.6], ['100%', 0.4]])}
        {grad('g3', [['0%', 0.3], ['50%', 0.5], ['100%', 0.3]])}
        <clipPath id={c('shape')}>{paths.map((d) => <path key={d} d={d} />)}</clipPath>
        <mask id={c('reveal')}>
          <rect x={-w} y={-h} width={w * 2} height={h * 2} fill="white">
            <animateTransform attributeName="transform" type="translate" values={`0,0; ${w},${h}`} dur="3s" repeatCount="1" fill="freeze" />
          </rect>
        </mask>
      </defs>
      {/* Ghost of the mark */}
      <g opacity="0.3">{paths.map((d) => <path key={d} d={d} fill="var(--g-ink-3)" />)}</g>
      {/* Liquid */}
      <g clipPath={`url(#${c('shape')})`} mask={`url(#${c('reveal')})`}>
        <g filter={`url(#${c('t1')})`}>
          <rect width={w} height={h} fill={`url(#${c('g1')})`}><animate attributeName="y" values={`-${h};0`} dur="3s" repeatCount="indefinite" /></rect>
        </g>
        <g filter={`url(#${c('t2')})`}>
          <rect width={w} height={h} fill={`url(#${c('g2')})`}><animate attributeName="y" values={`0;-${h}`} dur="2.5s" repeatCount="indefinite" /></rect>
        </g>
        <rect width={w} height={h} fill={`url(#${c('g3')})`}><animate attributeName="y" values={`-${h / 2};${h / 2};-${h / 2}`} dur="4s" repeatCount="indefinite" /></rect>
        {/* Bubbles: rings that expand and fade */}
        {[[24, 22.5, 5, 2], [12, 30, 4, 2.5], [36, 15, 3, 1.5]].map(([cx, cy, r, d]) => (
          <circle key={cx} cx={cx} cy={cy} r="1" fill="white" opacity="0.3">
            <animate attributeName="r" values={`1;${r};1`} dur={`${d}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.3;0;0.3" dur={`${d}s`} repeatCount="indefinite" />
          </circle>
        ))}
        {/* Specks rising */}
        {[[20, 0, 4, 1], [30, 10, 3, 0.8], [15, 5, 3.5, 0.6]].map(([cx, top, d, r]) => (
          <circle key={cx} cx={cx} cy={h} r={r} fill="white" opacity="0.4">
            <animate attributeName="cy" values={`${h};${top};${h}`} dur={`${d}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </svg>
  )
}
```

`stop-color="var(--g-accent)"` works in modern browsers when the SVG is inline; for a
two-tone liquid, use `--g-accent` and `--g-accent-soft` in alternate stops. Pair it with one
line of copy underneath ("Drafting your response…") and the stage bar if stages are known.

---

## 9. Landing: looping pipeline card with mini wireframe slides

A glass card that tells the product story on a loop: file header (gradient icon tile, file
name, "Agent pipeline · 3/6 complete", status dot "Building" → "Ready"), a row of step tiles
(icon tile + label + status icon: clock → spinner → check), and a row of mini "slides" that
switch from dashed placeholders to finished wireframes as steps complete. Two floating chips
sit on the corners: the current status (spinner + "Building charts…") and, near the end,
a success chip ("13 slides generated") that slides up.

```jsx
const STEPS = [
  { label: 'Extract', icon: FiFileText, status: 'Reading your source…' },
  { label: 'Insights', icon: FiZap, status: 'Finding the key insights…' },
  { label: 'Storyline', icon: FiList, status: 'Drafting the storyline…' },
  { label: 'Layout', icon: FiLayout, status: 'Laying out slides…' },
  { label: 'Charts', icon: FiBarChart2, status: 'Building charts…' },
  { label: 'Export', icon: FiDownload, status: 'Packaging…' },
]
const TOTAL = STEPS.length
const MINIS = ['cover', 'bullets', 'trend', 'donut']
const TREND = 'M4 32 L22 25 L40 28 L58 16 L76 19 L96 6'

function Mini({ kind }) {
  if (kind === 'cover') return <><span className="ms-kicker" /><span className="ms-h" /><span className="ms-h is-short" /><span className="ms-meta"><i /><b /></span></>
  if (kind === 'bullets') return <><span className="ms-title" /><span className="ms-list">{[88, 70, 52].map((w, i) => <span key={w} className="ms-row" style={{ '--i': i }}><i /><b style={{ width: `${w}%` }} /></span>)}</span></>
  if (kind === 'trend') return <><span className="ms-title" /><svg className="ms-chart" viewBox="0 0 100 40"><path className="ms-area" d={`${TREND} L96 40 L4 40 Z`} /><path className="ms-line" d={TREND} pathLength={1} /><circle className="ms-pt" cx="96" cy="6" r="3.5" /></svg></>
  return <><span className="ms-title" /><span className="ms-split"><span className="ms-donut" /><span className="ms-legend">{['a', 'b', 'c'].map((k) => <span key={k} className={`ms-key is-${k}`}><i /><b /></span>)}</span></span></>
}

export function PipelineShowcase() {
  const reduce = prefersReducedMotion()
  const [tick, setTick] = useState(2)
  useEffect(() => {
    if (reduce) return undefined
    // TOTAL = done; TOTAL + 1 = hold on "done" one more beat, then loop
    const id = setInterval(() => setTick((a) => (a >= TOTAL + 1 ? 0 : a + 1)), 1600)
    return () => clearInterval(id)
  }, [reduce])
  const active = reduce ? TOTAL : tick
  const done = Math.min(active, TOTAL)
  const complete = active >= TOTAL
  return (
    <div className="ps" role="img" aria-label="Example: AI agents turning a PDF into a slide deck">
      <div className="ps-chip is-top" aria-hidden="true">
        {complete ? <FiCheckCircle className="is-ok" /> : <span className="g-spinner" />}
        <span>{complete ? 'Deck ready to export' : STEPS[active].status}</span>
      </div>
      <div className="g-card ps-card" aria-hidden="true">
        <div className="ps-head">
          <span className="ps-file"><FiFileText /></span>
          <span className="ps-name"><strong>Q3_Board_Review.pdf</strong><span>Agent pipeline · {done}/{TOTAL} complete</span></span>
          <span className={`ps-state${complete ? ' is-done' : ''}`}><span className="g-live" /> {complete ? 'Ready' : 'Building'}</span>
        </div>
        <ol className="ps-steps">
          {STEPS.map((s, i) => {
            const st = i < done ? 'done' : i === active ? 'active' : 'pending'
            return (
              <li key={s.label} className={`ps-step is-${st}`}>
                <span className="ps-step-icon"><s.icon /></span>
                <span className="ps-step-label">{s.label}</span>
                <span className="ps-step-status">{st === 'done' ? <FiCheckCircle /> : st === 'active' ? <span className="g-spinner" /> : <FiClock />}</span>
              </li>
            )
          })}
        </ol>
        <div className="ps-minis">
          {MINIS.map((k, i) => <div key={k} className={`ms ms--${k}${i < Math.min(done, MINIS.length) ? ' is-in' : ''}`}><Mini kind={k} /></div>)}
        </div>
      </div>
      <div className={`ps-chip is-bottom${active >= TOTAL - 1 ? ' is-visible' : ''}`} aria-hidden="true"><FiCheckCircle className="is-ok" /><span>13 slides generated</span></div>
    </div>
  )
}
```

```css
.ps { position: relative; padding: 36px 0 44px; }
.ps-card { padding: 26px; }
.ps-head { display: flex; align-items: center; gap: 14px; padding-bottom: 20px; border-bottom: 1px solid var(--g-line); }
.ps-file { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 12px; flex: none; font-size: 20px; color: var(--g-on-accent); background: var(--g-accent-fill); }
.ps-name { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.ps-name strong { font-size: 17px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ps-name span { font-size: 14px; color: var(--g-ink-3); }
.ps-state { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: var(--g-accent); }
.ps-state.is-done { color: var(--g-pos); }
.ps-steps { list-style: none; margin: 18px 0 0; padding: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
.ps-step { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 4px; border-radius: 12px; background: var(--g-fill-1); transition: background 0.3s, transform 0.3s; }
.ps-step-icon { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px; font-size: 18px; background: var(--g-white); color: var(--g-ink-3); transition: background 0.3s, color 0.3s; }
.ps-step-label { font-size: 12px; font-weight: 500; color: var(--g-ink-2); }
.ps-step-status { display: inline-flex; color: var(--g-ink-4); font-size: 15px; }
.ps-step.is-done { background: var(--g-pos-soft); }
.ps-step.is-done .ps-step-icon { color: var(--g-pos); }
.ps-step.is-done .ps-step-status { color: var(--g-pos); }
.ps-step.is-active { background: var(--g-accent-tint); transform: translateY(-2px); }
.ps-step.is-active .ps-step-icon { background: var(--g-accent); color: var(--g-on-accent); }
.ps-step.is-active .ps-step-status { color: var(--g-accent); }
.ps-minis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 18px; }
.ps-chip { position: absolute; z-index: 2; display: inline-flex; align-items: center; gap: 10px; padding: 11px 16px; border-radius: 14px; white-space: nowrap;
           font-size: 15px; font-weight: 500; background: var(--g-white); border: 1px solid var(--g-line-2); box-shadow: var(--g-shadow-lift); }
.ps-chip .is-ok { color: var(--g-pos); }
.ps-chip.is-top { top: 0; right: -8px; animation: sc-float 4s ease-in-out infinite; }
.ps-chip.is-bottom { bottom: 6px; left: -18px; opacity: 0; transform: translateY(8px); transition: opacity 0.4s, transform 0.4s; }
.ps-chip.is-bottom.is-visible { opacity: 1; transform: none; }

/* Mini wireframe slides: placeholders until .is-in, then they "render" */
.ms { --ms-ink: var(--g-line-2); --ms-accent: var(--g-line-2); --ms-soft: var(--g-fill-2);
      position: relative; overflow: hidden; aspect-ratio: 16 / 9; border-radius: 8px; border: 1px dashed var(--g-line-2);
      padding: 8px; display: flex; flex-direction: column; gap: 6px; opacity: 0.55; transition: all 0.45s ease; }
.ms * { transition: all 0.5s ease; }
.ms.is-in { --ms-ink: var(--g-accent); --ms-accent: var(--g-accent-soft); --ms-soft: var(--g-accent-tint);
            opacity: 1; border-style: solid; background: var(--g-white); box-shadow: 0 1px 2px rgba(var(--g-ink-rgb), 0.05); }
.ms-title { flex: none; height: 5px; width: 55%; border-radius: 3px; background: var(--ms-ink); }
.ms--cover { justify-content: center; gap: 4px; padding-left: 13px; }
.ms--cover::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--ms-soft); }
.ms--cover.is-in::before { background: var(--ms-ink); }
.ms--cover::after { content: ''; position: absolute; right: 9%; top: 50%; width: 22%; aspect-ratio: 1; border-radius: 6px;
                    transform: translateY(-50%) rotate(12deg); background: var(--ms-soft); }
.ms--cover.is-in::after { transform: translateY(-50%) rotate(-8deg); background: var(--ms-accent); }
.ms-kicker { width: 20%; height: 3px; border-radius: 2px; margin-bottom: 2px; background: var(--ms-accent); }
.ms-h { width: 58%; height: 6px; border-radius: 3px; background: var(--ms-ink); }
.ms-h.is-short { width: 40%; }
.ms-meta { display: flex; align-items: center; gap: 4px; margin-top: 4px; }
.ms-meta i { width: 6px; height: 6px; border-radius: 50%; background: var(--ms-accent); }
.ms-meta b { width: 22%; height: 3px; border-radius: 2px; background: var(--ms-soft); }
.ms-list { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; }
.ms-row { display: flex; align-items: center; gap: 5px; }
.ms-row i { flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--ms-accent); }
.ms-row b { height: 4px; border-radius: 2px; background: var(--ms-soft); transform-origin: left; transform: scaleX(0.35); }
.ms.is-in .ms-row b { transform: none; transition-delay: calc(var(--i) * 110ms + 150ms); }
.ms-chart { flex: 1; min-height: 0; width: 100%; overflow: visible; }
.ms-area { fill: var(--ms-soft); opacity: 0.7; }
.ms-line { fill: none; stroke: var(--ms-ink); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 1s ease 0.15s; }
.ms.is-in .ms-line { stroke-dashoffset: 0; }
.ms-pt { fill: var(--g-white); stroke: var(--ms-accent); stroke-width: 2.5; opacity: 0; }
.ms.is-in .ms-pt { opacity: 1; transition-delay: 1s; }
.ms-split { flex: 1; min-height: 0; display: flex; align-items: center; gap: 8px; }
/* CSS-only donut: conic gradient + radial mask; it spins into place */
.ms-donut { flex: none; height: 100%; aspect-ratio: 1; border-radius: 50%;
            background: conic-gradient(var(--ms-ink) 0 46%, var(--ms-accent) 0 74%, var(--ms-soft) 0);
            -webkit-mask: radial-gradient(circle, transparent 40%, #000 41%); mask: radial-gradient(circle, transparent 40%, #000 41%);
            transform: rotate(-120deg) scale(0.85); }
.ms.is-in .ms-donut { transform: none; transition-duration: 0.8s; }
.ms-legend { flex: 1; display: flex; flex-direction: column; gap: 5px; }
.ms-key { display: flex; align-items: center; gap: 4px; }
.ms-key i { flex: none; width: 5px; height: 5px; border-radius: 1.5px; }
.ms-key b { height: 3px; border-radius: 2px; background: var(--ms-soft); }
.ms-key.is-a i { background: var(--ms-ink); }   .ms-key.is-a b { width: 90%; }
.ms-key.is-b i { background: var(--ms-accent); } .ms-key.is-b b { width: 70%; }
.ms-key.is-c i { background: var(--ms-soft); }   .ms-key.is-c b { width: 50%; }
```

The "wireframe" idea generalises: any output (email, report, dashboard, invoice) can be
drawn as 3–6 rounded bars, dots and a tiny chart that switch from placeholder tokens to
accent tokens. It previews the product without screenshots and re-themes for free.

---

## 10. Landing: tilt mockup + floating status chips

The hero mockup tilts up to ±3° toward the pointer and settles back on leave; it fades/scales
in (0.95 → 1, 0.7s, 0.3s delay). A large blurred accent glow (700px, blur 150px, 15%) sits
behind the hero, and a tighter one (`inset: -32px`, blur 60px) behind the mockup. Two chips
bob on the corners at different periods (4s and 5s, second delayed 1s): a spinner
"Searching SharePoint…" and a check "34 requirements extracted".

```jsx
export function TiltCard({ children, max = 3 }) {
  const ref = useRef(null)
  const [t, setT] = useState({ x: 0, y: 0 })
  const onMove = (e) => {
    if (prefersReducedMotion()) return
    const r = ref.current.getBoundingClientRect()
    const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2)
    const dy = (e.clientY - r.top - r.height / 2) / (r.height / 2)
    setT({ x: -dy * max, y: dx * max })
  }
  return (
    <div className="tilt" ref={ref} onMouseMove={onMove} onMouseLeave={() => setT({ x: 0, y: 0 })}>
      <div className="tilt-inner" style={{ transform: `perspective(1000px) rotateX(${t.x}deg) rotateY(${t.y}deg)` }}>{children}</div>
    </div>
  )
}
// <div className="float-chip" style={{ top: -16, right: -16, animationDuration: '4s' }}><span className="g-spinner" /> Searching SharePoint…</div>
```

```css
.tilt { position: relative; }
.tilt::before { content: ''; position: absolute; inset: -32px; border-radius: 28px; background: color-mix(in srgb, var(--g-accent) 15%, transparent); filter: blur(60px); pointer-events: none; }
.tilt-inner { position: relative; transition: transform 0.4s var(--ease-glide); transform-style: preserve-3d; }
.float-chip { position: absolute; z-index: 2; display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 12px;
              font-size: 12px; font-weight: 500; background: rgba(var(--g-light-rgb), 0.8); -webkit-backdrop-filter: var(--g-blur); backdrop-filter: var(--g-blur);
              border: 1px solid rgba(var(--g-light-rgb), 0.4); box-shadow: 0 4px 20px rgba(var(--g-shade-rgb), 0.06); animation: sc-float 4s ease-in-out infinite; }
```

Hero copy pattern (works with the stagger in foundation.css): pinging-dot badge
("AI-powered RFP intelligence"), headline with **one** key word in the accent (solid
`color: var(--g-accent)`; a two-stop accent gradient clipped to text is acceptable on
marketing pages only), lede max 36rem, primary CTA (accent fill, hover lift + scale 1.02,
press 0.98, accent glow shadow) + glass secondary CTA that smooth-scrolls to "How it works".

---

## 11. Landing: agent chain, numbered steps, hairline bento

**Agent chain** (desktop: horizontal row; mobile: vertical list). Glass tiles 120px wide
(icon tile 40px, two-line 11px semibold label) separated by short gradient connectors
(24×2px, accent 60% → 20%) that grow from the left after each tile appears
(`scale 0.8 → 1` with 80ms stagger; connector 200ms later). Parallel agents get an accent
border and an accent icon tile; others turn accent on hover. Hover shows a dark tooltip
under the tile with the agent's one-line job. Mobile: full-width rows with a 2×16px
connector between them.

**Numbered steps** ("From document to draft in four steps"): four columns on a horizontal
rail (2px, accent → accent 40% → line), each with an 80px round glass medallion holding a
32px icon and a 24px number badge (white, accent border and text) on its top-right; the
first step's medallion is filled accent with a 4px accent halo. Columns rise in with a
120ms stagger. Mobile: vertical rail on the left, 40px medallions.

**Hairline bento with intro sweep**: cards share 1px gutters by putting them in a grid with
`gap: 1px` over a `--g-line-2` background and `overflow: hidden; border-radius: 16px`. Each
card has a big gradient number ("01", accent → accent-soft clipped to text), title and body;
a 2px accent underline at the bottom scales in on hover. When the grid first enters the
viewport, the underline **sweeps through every card in order once** (400ms start, 350ms per
card), then hands control to hover.

```jsx
function useIntroSweep(count, inView, start = 400, per = 350) {
  const [active, setActive] = useState(-1)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!inView || done || prefersReducedMotion()) return undefined
    const timers = Array.from({ length: count }, (_, i) => setTimeout(() => setActive(i), start + i * per))
    const end = setTimeout(() => { setActive(-1); setDone(true) }, start + count * per + 300)
    return () => { timers.forEach(clearTimeout); clearTimeout(end) }
  }, [inView, done, count, start, per])
  return active
}
```

```css
.bento { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; background: var(--g-line-2); border-radius: 16px; overflow: hidden; }
.bento > * { position: relative; padding: 32px; background: var(--g-surface-solid); transition: background 0.3s; }
.bento > *:hover { background: var(--g-white); }
.bento .is-wide { grid-column: span 2; }
.bento-num { font-size: 1.9rem; font-weight: 700; letter-spacing: -0.03em; background: linear-gradient(180deg, var(--g-accent), var(--g-accent-soft)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.bento-rule { position: absolute; left: 28px; right: 28px; bottom: 0; height: 2px; background: linear-gradient(90deg, var(--g-accent), transparent); transform: scaleX(0); transform-origin: left; transition: transform 0.5s; }
.bento > *:hover .bento-rule, .bento-rule.is-on { transform: scaleX(1); }
```

**Source → result flow** (two cards and an arrow): input card (accent icon tile, file name,
"47 pages · 128 chunks", type chips) → arrow with a tiny "AI agents" caption → output card
(positive icon tile, "34 requirements mapped", "92% coverage" chip), the output nudged up
14px so the pair reads as progress. Reveal both with a blur-in (`blur(8px) → 0`, y 30 → 0, 0.7s).

**Nav links**: underline grows from 0 to full width (2px accent, 300ms) on hover.

---

## 12. Ambient backgrounds: drifting orbs + film grain

An alternative canvas for marketing/auth pages (the app keeps the calm GlassCanvas): four
large blurred orbs in pale accent tints that drift slowly on long, mismatched loops
(20–35s) so the light never repeats visibly, plus a faint grain overlay that kills
banding in big gradients.

```css
@keyframes orb-a { 0%, 100% { translate: 0 0; } 33% { translate: 40px -30px; } 66% { translate: -20px 20px; } }
@keyframes orb-b { 0%, 100% { translate: 0 0; } 33% { translate: -30px 40px; } 66% { translate: 15px -20px; } }
.orbs { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
.orb { position: absolute; border-radius: 50%; }
.orb-1 { top: -128px; right: -128px; width: 600px; height: 600px; filter: blur(120px); opacity: 0.6; background: color-mix(in srgb, var(--g-accent) 14%, white); animation: orb-a 25s ease-in-out infinite; }
.orb-2 { top: 33%; left: -192px; width: 500px; height: 500px; filter: blur(100px); opacity: 0.5; background: color-mix(in srgb, var(--g-accent) 24%, white); animation: orb-b 30s ease-in-out infinite; }
.orb-3 { bottom: -128px; right: 25%; width: 550px; height: 550px; filter: blur(110px); opacity: 0.55; background: color-mix(in srgb, var(--g-accent) 6%, white); animation: orb-a 35s ease-in-out infinite reverse; }
.orb-4 { top: 66%; right: 33%; width: 400px; height: 400px; filter: blur(80px); opacity: 0.4; background: color-mix(in srgb, var(--g-accent) 14%, white); animation: orb-b 20s ease-in-out infinite; }
/* Film grain: inline SVG fractal noise at 4% */
.grain { position: absolute; inset: 0; opacity: 0.4; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23a)' opacity='.04'/%3E%3C/svg%3E"); }
@media (prefers-reduced-motion: reduce) { .orb { animation: none; } }
```

Simpler variant for app pages: two static blurred accent circles at 8–10% in opposite
corners (`blur-3xl`), no animation.

---

## 13. Isometric stacked-card logo / illustration

Three rounded rectangles skewed into an isometric stack with `matrix(1 -0.28 0 1 0 12)`:
back (deep accent gradient), middle (lighter accent, 92% opacity), front (white → pale tint
"glass" with a thin border) carrying a tiny content sketch (two text bars and three rising
columns). Above 48px draw the text bars; below, only the columns. Light/dark variants swap
which gradient is back vs. middle. Gradient ids from `useId`. The same trick makes floating
glass "slides" for a login side panel: three skewed (`skewY(-12deg)`) translucent cards,
`backdrop-filter: blur(12px)`, 70px offsets, bobbing with `sc-float` 7s at 0 / 0.6 / 1.2s delays.

```jsx
export function IsoStack({ size = 32, title }) {
  const id = useId().replace(/:/g, '')
  const detailed = size >= 48
  return (
    <svg viewBox="2 0.5 58 58" width={size} height={size} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`deep-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--g-accent-lo)" /><stop offset="1" stopColor="var(--g-accent)" /></linearGradient>
        <linearGradient id={`mid-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--g-accent)" /><stop offset="1" stopColor="var(--g-accent-soft)" /></linearGradient>
        <linearGradient id={`glass-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="var(--g-accent-tint)" /></linearGradient>
      </defs>
      <g transform="matrix(1 -0.28 0 1 0 12)">
        <rect x="6" y="4" width="30" height="34" rx="4.5" fill={`url(#deep-${id})`} />
        <rect x="15" y="8" width="30" height="34" rx="4.5" fill={`url(#mid-${id})`} opacity="0.92" />
        <rect x="24" y="12" width="32" height="36" rx="4.5" fill={`url(#glass-${id})`} stroke="var(--g-accent-soft)" strokeWidth={detailed ? 0.8 : 1.2} />
        {detailed && <><rect x="29" y="18" width="12" height="2.6" rx="1.3" fill="var(--g-accent)" /><rect x="29" y="23.5" width="8" height="2.6" rx="1.3" fill="var(--g-accent-soft)" /></>}
        <rect x="31" y="36" width="3.6" height="7" rx="1" fill={`url(#mid-${id})`} />
        <rect x="37" y="31" width="3.6" height="12" rx="1" fill={`url(#mid-${id})`} />
        <rect x="43" y="26" width="3.6" height="17" rx="1" fill={`url(#mid-${id})`} />
      </g>
    </svg>
  )
}
```

---

## 14. Affordance hint nudge

To teach a hidden control (a resize grip, a swipe), nudge it three times after a short
delay, with arrows that flash during the nudge, then stop for good. Remember in
`localStorage` once the user has used it and stop rendering the hint.

```css
@keyframes hint-nudge { 0%, 60%, 100% { transform: translateX(0); } 15% { transform: translateX(-5px); } 30% { transform: translateX(3px); } 45% { transform: translateX(-2px); } }
@keyframes hint-arrows { 0%, 60%, 100% { opacity: 0; } 15%, 45% { opacity: 1; } }
.hint { animation: hint-nudge 2.4s ease-in-out 0.8s 3; }
.hint-arrow { opacity: 0; animation: hint-arrows 2.4s ease-in-out 0.8s 3; }
@media (prefers-reduced-motion: reduce) { .hint, .hint-arrow { animation: none; } }
```

Small entrance set that pairs with it: toast `translateY(8px) scale(.98) → none` 180ms;
dialog backdrop fade 150ms + panel `translateY(8px) scale(.97) → none` 180ms.

---

## 15. Icon vocabulary for agents and states

Use one outline icon family per product (Feather via `react-icons/fi`, or its superset
Lucide via `lucide-react`; both 24px grid, 2px stroke). Icons sit in a rounded tile
(32–40px, radius 10–12px) whose fill and colour carry the state.

| Meaning | Lucide | Feather |
|---|---|---|
| Read / extract a document | `ScanText`, `FileSearch` | `FileText`, `Search` |
| Find insights | `Lightbulb` | `Zap` |
| Requirements / checklist | `ListChecks` | `CheckSquare` |
| Storyline / outline | `ListTree` | `List` |
| Layout / template | `LayoutTemplate` | `Layout` |
| Charts / matrix | `BarChart3`, `Table2`, `Grid3x3` | `BarChart2`, `Grid` |
| Write / draft | `PenLine` | `Edit3` |
| Validate | `ShieldCheck` | `Shield` |
| Clarify / ask user | `MessageSquareQuote` | `MessageSquare` |
| Parallel branch | `GitFork` | `GitBranch` |
| Sources: SharePoint, CRM, local | `Grid2x2`, `Cloud`, `Folder`, `HardDrive` | `Grid`, `Cloud`, `Folder`, `HardDrive` |
| Export | `Download` | `Download` |
| Log | `Terminal` | `Terminal` |
| Done / running / queued | `CheckCircle2` / `LoaderCircle` (spin) / `Clock3` | `CheckCircle` / spinner ring / `Clock` |
| Waiting / failed / cancelled | `Hourglass` / `XCircle` / `Ban` | `Clock` / `XCircle` / `Slash` |
| Elapsed / ETA | `Timer` / `Hourglass` | `Clock` |

State styling for icon tiles: queued = fill-2 + ink-3; running = accent tint + accent;
done = positive soft + positive; waiting/cancelled = warn soft + warn; failed = risk soft +
risk. Running swaps the icon for a spinner in compact tiles.
