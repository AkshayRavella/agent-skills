# Liquid glass: React patterns

Production-tested implementations. Class names match `foundation.css`. Icons are Feather
(`react-icons/fi`); swap for any outline icon set. No component hardcodes colours; they
use the CSS tokens (or `chartTheme()` where SVG attributes cannot read `var()`), so they
pick up whatever brand theme the project sets in the THEME block. `--g-accent` /
`--g-data` are the brand colour; `--g-ink*` are neutrals.

Contents: app shell · GlassCanvas · Dock · GlassSelect · KPI tile · states and skeleton ·
AI loading · thinking steps · score ring · donut · SVG line chart · peak bars ·
Recharts theme + tooltip + chart card · motion hooks (count-up, typewriter, reveal,
scrolled nav, reduced motion) · floating action button + popup window.

---

## App shell

```jsx
export default function App() {
  return (
    <div className="theme-glass">
      <GlassCanvas />
      <Dock items={navItems} primary={{ to: '/ask', label: 'Ask AI', icon: <SparkIcon /> }} user={user} />
      <main className="main-content">
        <div className="page">
          <Routes>{/* … */}</Routes>
        </div>
      </main>
    </div>
  )
}
```

Login and landing routes render `<GlassCanvas />` without the dock.

---

## GlassCanvas

```jsx
// Fixed backdrop behind glass routes. Glass only reads as glass when there is
// something behind it to refract, so this lays down soft light pools and faint
// contour lines that the blurred surfaces pick up as they scroll over them.
export function GlassCanvas() {
  const contours = Array.from({ length: 22 }, (_, i) => {
    const y = 120 + i * 26
    const a = 60 + i * 5
    return `M -100 ${y} C 260 ${y - a}, 520 ${y + a * 0.9}, 860 ${y - a * 0.3} S 1340 ${y + a * 0.7}, 1700 ${y - a * 0.5}`
  })
  return (
    <div className="glass-canvas" aria-hidden="true">
      <span className="glass-pool glass-pool-a" />
      <span className="glass-pool glass-pool-b" />
      <span className="glass-pool glass-pool-c" />
      <svg className="glass-contours" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice">
        {contours.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity={0.035 + (i % 4) * 0.012} />
        ))}
      </svg>
    </div>
  )
}
```

---

## Dock with gliding liquid lens

```jsx
import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiLogOut, FiMoreHorizontal } from 'react-icons/fi'

export function SparkIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5c.5 4.6 2.9 7 7.5 7.5v.1c-4.6.5-7 2.9-7.5 7.5h-.1c-.5-4.6-2.9-7-7.5-7.5V10c4.6-.5 7-2.9 7.5-7.5h.1Z" />
      <path d="M19 15.5c.2 1.8 1.1 2.7 2.9 2.9v.1c-1.8.2-2.7 1.1-2.9 2.9h-.1c-.2-1.8-1.1-2.7-2.9-2.9v-.1c1.8-.2 2.7-1.1 2.9-2.9h.1Z" opacity="0.7" />
    </svg>
  )
}

// Flowing contour lines behind the lower half of the dock
function DockSilk() {
  const lines = Array.from({ length: 18 }, (_, i) => {
    const y = 40 + i * 9
    const a = 18 + i * 1.6
    return `M -20 ${y} C 30 ${y - a}, 60 ${y + a * 0.6}, 110 ${y - a * 0.4} S 170 ${y + a}, 220 ${y - a * 0.2}`
  })
  return (
    <svg className="dock-silk" viewBox="0 0 200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="white" strokeWidth="0.6" strokeOpacity={0.05 + (i / 18) * 0.14} />
      ))}
    </svg>
  )
}

/** items: [{ to, label, title, icon, badge? }] */
export function Dock({ items, primary, user, brandSrc = '/logo.png', onSignOut }) {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [lens, setLens] = useState(null)
  const [settling, setSettling] = useState(false)
  const navRef = useRef(null)
  const menuRef = useRef(null)
  const firstPlacement = useRef(true)

  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onDown = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  // The lens glides to whichever item is active. Measured from the DOM so the
  // same code drives the vertical desktop dock and the horizontal mobile bar.
  const placeLens = useCallback(() => {
    const active = navRef.current?.querySelector('.dock-item.is-active')
    if (!active) { setLens(null); return }
    setLens({ x: active.offsetLeft, y: active.offsetTop, w: active.offsetWidth, h: active.offsetHeight })
  }, [])

  useLayoutEffect(() => {
    placeLens()
    if (firstPlacement.current) { firstPlacement.current = false; return undefined }
    setSettling(true)
    const t = setTimeout(() => setSettling(false), 420)
    return () => clearTimeout(t)
  }, [location.pathname, placeLens])

  useEffect(() => {
    window.addEventListener('resize', placeLens)
    return () => window.removeEventListener('resize', placeLens)
  }, [placeLens])

  const isActive = (path) => location.pathname === path
  const initials = user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2) || '?'

  return (
    <aside className="dock" aria-label="Main navigation">
      <DockSilk />
      <Link to="/" className="dock-brand" title="Home">
        <img src={brandSrc} alt="" width="50" height="50" />
        <span className="sr-only">Home</span>
      </Link>

      <nav className="dock-nav" ref={navRef}>
        {lens && (
          <span
            className={`dock-lens${settling ? ' is-settling' : ''}`}
            style={{ width: lens.w, height: lens.h, transform: `translate(${lens.x}px, ${lens.y}px)` }}
            aria-hidden="true"
          />
        )}
        {items.map((it) => (
          <Link
            key={it.to}
            to={it.to}
            title={it.title}
            aria-current={isActive(it.to) ? 'page' : undefined}
            className={`dock-item${isActive(it.to) ? ' is-active' : ''}`}
          >
            <span className="dock-icon">
              {it.icon}
              {it.badge > 0 && <span className="dock-badge">{it.badge > 99 ? '99+' : it.badge}</span>}
            </span>
            <span className="dock-label">{it.label}</span>
          </Link>
        ))}
      </nav>

      <div className="dock-foot">
        {primary && (
          <Link
            to={primary.to}
            title={primary.label}
            aria-current={isActive(primary.to) ? 'page' : undefined}
            className={`dock-primary${isActive(primary.to) ? ' is-active' : ''}`}
          >
            {primary.icon}
            <span className="dock-label">{primary.label}</span>
          </Link>
        )}
        <div className="dock-me" ref={menuRef}>
          <button
            type="button"
            className="dock-avatar"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title={user?.name}
          >
            <span className="dock-avatar-img">{initials}</span>
            <FiMoreHorizontal className="dock-avatar-more" aria-hidden="true" />
          </button>
          {menuOpen && (
            <div className="dock-menu" role="menu">
              <div className="dock-menu-id">
                <span className="dock-menu-avatar">{initials}</span>
                <div>
                  <div className="dock-menu-name">{user?.name}</div>
                  <div className="dock-menu-role">{user?.roleLabel}</div>
                </div>
              </div>
              <button type="button" role="menuitem" className="dock-menu-item" onClick={onSignOut}>
                <FiLogOut /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
```

---

## GlassSelect (drop-in `<select>` replacement)

```jsx
import { useState, useRef, useEffect, useLayoutEffect, useCallback, Children, isValidElement } from 'react'
import { createPortal } from 'react-dom'
import { FiChevronDown, FiCheck } from 'react-icons/fi'

// Collect <option> elements from children (arrays, fragments and conditionals included)
function readOptions(children) {
  const out = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    if (child.type === 'option') {
      const label = Children.toArray(child.props.children).join('')
      out.push({ value: String(child.props.value ?? label), label, disabled: !!child.props.disabled, title: child.props.title })
    } else if (child.props?.children) {
      out.push(...readOptions(child.props.children))
    }
  })
  return out
}

/**
 * Same <option> children and the same onChange({ target: { value } }) contract
 * as a native select, so call sites only swap the tag. The list is a glass
 * popover rendered in a portal: styleable everywhere, never clipped by cards,
 * tables or modals.
 */
export function GlassSelect({ value, onChange, children, className = '', disabled, id, title, style, ...rest }) {
  const options = readOptions(children)
  const current = String(value ?? '')
  const selected = options.find((o) => o.value === current) || options[0]
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(null)
  const triggerRef = useRef(null)
  const listRef = useRef(null)
  const typed = useRef({ text: '', at: 0 })

  const place = useCallback(() => {
    const r = triggerRef.current?.getBoundingClientRect()
    if (!r) return
    const maxH = 300
    const below = window.innerHeight - r.bottom - 12
    const up = below < Math.min(maxH, options.length * 38 + 12) && r.top > below
    setPos({
      left: r.left,
      width: r.width,
      top: up ? undefined : r.bottom + 6,
      bottom: up ? window.innerHeight - r.top + 6 : undefined,
      maxHeight: Math.max(160, Math.min(maxH, (up ? r.top : below) - 12)),
      up,
    })
  }, [options.length])

  useLayoutEffect(() => { if (open) place() }, [open, place])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (triggerRef.current?.contains(e.target) || listRef.current?.contains(e.target)) return
      setOpen(false)
    }
    const onScroll = (e) => { if (!listRef.current?.contains(e.target)) place() }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open, place])

  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView?.({ block: 'nearest' })
  }, [open, active])

  const openList = () => {
    if (disabled) return
    setActive(Math.max(0, options.findIndex((o) => o.value === current)))
    setOpen(true)
  }

  const choose = (opt) => {
    if (!opt || opt.disabled) return
    setOpen(false)
    triggerRef.current?.focus()
    if (opt.value !== current) onChange?.({ target: { value: opt.value }, currentTarget: { value: opt.value } })
  }

  const move = (dir) => {
    let i = active
    for (let n = 0; n < options.length; n++) {
      i = (i + dir + options.length) % options.length
      if (!options[i].disabled) break
    }
    setActive(i)
  }

  const onKeyDown = (e) => {
    if (disabled) return
    if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openList(); return }
    if (!open) return
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); move(1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(options[active]) }
    else if (e.key === 'Tab') setOpen(false)
    else if (e.key.length === 1) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase(), at: now }
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text))
      if (hit >= 0) setActive(hit)
    }
  }

  const listId = id ? `${id}-list` : undefined

  return (
    <>
      <button
        {...rest}
        ref={triggerRef}
        id={id}
        type="button"
        className={`gsel ${className}${open ? ' is-open' : ''}`}
        style={style}
        title={title}
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span className="gsel-value">{selected?.label ?? ''}</span>
        <FiChevronDown className="gsel-arrow" aria-hidden="true" />
      </button>
      {open && pos && createPortal(
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className={`gsel-list${pos.up ? ' is-up' : ''}`}
          style={{ left: pos.left, top: pos.top, bottom: pos.bottom, minWidth: pos.width, maxHeight: pos.maxHeight }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {options.map((o, i) => (
            <li
              key={`${o.value}-${i}`}
              data-index={i}
              role="option"
              aria-selected={o.value === current}
              aria-disabled={o.disabled || undefined}
              title={o.title}
              className={`gsel-option${i === active ? ' is-active' : ''}${o.value === current ? ' is-selected' : ''}${o.disabled ? ' is-disabled' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={(e) => { e.stopPropagation(); choose(o) }}
            >
              <span className="gsel-option-label">{o.label}</span>
              {o.value === current && <FiCheck className="gsel-check" aria-hidden="true" />}
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </>
  )
}
```

---

## KPI tile

```jsx
import { Link } from 'react-router-dom'
import { FiChevronRight } from 'react-icons/fi'

export function KpiCard({ icon, label, value, unit, foot, tone, to, onClick }) {
  const body = (
    <>
      <div className="g-kpi-head">
        <span className="g-chip">{icon}</span>
        <span className="g-kpi-label">{label}</span>
        <FiChevronRight className="g-kpi-go" aria-hidden="true" />
      </div>
      <div className="g-kpi-value">{value}{unit && <span className="g-kpi-unit">{unit}</span>}</div>
      {foot && <div className="g-kpi-foot">{foot}</div>}
    </>
  )
  const cls = `g-card g-kpi${tone ? ` is-${tone}` : ''}`
  return to
    ? <Link to={to} className={cls}>{body}</Link>
    : <button type="button" className={cls} onClick={onClick}>{body}</button>
}
```

Ratio values: `12<span className="g-kpi-slash">/</span>40`.

---

## Page header with greeting and refresh

```jsx
import { FiSun, FiMoon, FiRefreshCw, FiCalendar } from 'react-icons/fi'

function greeting(now) {
  const h = now.getHours()
  if (h < 12) return { text: 'Good morning', icon: <FiSun /> }
  if (h < 18) return { text: 'Good afternoon', icon: <FiSun /> }
  return { text: 'Good evening', icon: <FiMoon /> }
}

export function PageHeader({ title, subtitle, refreshing, onRefresh }) {
  const g = greeting(new Date())
  return (
    <header className="g-head">
      <div>
        <div className="g-kicker">{g.icon} {g.text}</div>
        <h1 className="g-title">{title}</h1>
        {subtitle && <p className="g-sub">{subtitle}</p>}
      </div>
      <div className="g-head-actions">
        <span className="g-pill"><FiCalendar /> {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
        <button type="button" className="g-pill g-pill-btn" onClick={onRefresh} disabled={refreshing}>
          <FiRefreshCw className={refreshing ? 'g-spin' : ''} /> Refresh
        </button>
      </div>
    </header>
  )
}
```

---

## States and page skeleton

```jsx
import { FiAlertTriangle, FiSlash, FiCheckCircle } from 'react-icons/fi'

// Same grid as the loaded page so nothing jumps when data arrives
export function PageSkeleton() {
  return (
    <div className="g-page" aria-busy="true" aria-label="Loading">
      <div className="g-hero">
        <div className="g-skel g-skel-hero" />
        <div className="g-skel g-skel-hero" />
      </div>
      <div className="g-kpis">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="g-skel g-skel-kpi" />)}
      </div>
      <div className="g-skel g-skel-chart" />
    </div>
  )
}

export function ErrorState({ message = 'Unable to load this page. Please try again.', onRetry }) {
  return (
    <div className="g-card g-error" role="alert">
      <FiAlertTriangle size={28} />
      <div className="g-error-title">Something went wrong</div>
      <p className="g-sub">{message}</p>
      {onRetry && <button type="button" className="btn btn-secondary" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyState({ children, ok }) {
  return <div className={`g-empty${ok ? ' is-ok' : ''}`}>{ok && <FiCheckCircle />}{children}</div>
}

export function AccessDenied({ audited }) {
  return (
    <div className="g-denied">
      <FiSlash size={40} />
      <div className="g-denied-title">You don't have access to this</div>
      {audited && <p>This attempt has been recorded.</p>}
    </div>
  )
}

// Usage
if (loading && !data) return <PageSkeleton />
if (error) return <ErrorState onRetry={load} />
```

---

## AI loading card and thinking steps

```jsx
import { FiCheck } from 'react-icons/fi'

export function AiLoading({ title = 'Preparing brief', subtitle = 'Analysing the latest data…' }) {
  return (
    <div className="g-ai-loading" role="status" aria-live="polite">
      <div className="g-ai-loading-icon" aria-hidden="true"><SparkIcon size={20} /></div>
      <div>
        <div className="g-ai-loading-title">{title}</div>
        <div className="g-ai-loading-sub">{subtitle}</div>
        <div className="g-ai-dots" aria-hidden="true"><span /><span /><span /></div>
      </div>
    </div>
  )
}

/** steps: [{ label, icon }], current: index of the running step */
export function ThinkingSteps({ steps, current }) {
  const pct = Math.min(100, ((current + 0.5) / steps.length) * 100)
  return (
    <div className="g-steps" role="status" aria-live="polite">
      <div className="g-steps-track"><div className="g-steps-fill" style={{ width: `${pct}%` }} /></div>
      {steps.slice(0, current + 1).map((s, i) => (
        <div key={s.label} className={`g-step${i === current ? ' is-active' : ''}`}>
          <span className="g-step-icon">
            {i < current ? <span className="g-step-check"><FiCheck size={10} /></span> : <span className="g-spinner" />}
          </span>
          {s.label}
        </div>
      ))}
    </div>
  )
}

// Streaming answer: text + caret while tokens arrive
<div className="g-bubble-ai">{text}{streaming && <span className="g-caret" />}</div>
```

---

## Score ring (sweeps from empty on first paint)

```jsx
import { useState, useEffect } from 'react'

export function ScoreRing({ value, size = 168, stroke = 14, color = 'var(--g-data)', label = 'Score' }) {
  const radius = (size - stroke) / 2
  const circ = 2 * Math.PI * radius
  const [shown, setShown] = useState(0)
  // Set the value on the next frame so the CSS transition animates from 0
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(id)
  }, [value])
  const offset = circ - (shown / 100) * circ
  const c = size / 2
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="g-ring" role="img" aria-label={`${label} ${value} out of 100`}>
      <circle cx={c} cy={c} r={radius} fill="none" className="g-ring-track" strokeWidth={stroke} />
      <circle
        cx={c} cy={c} r={radius} fill="none"
        stroke={color} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${c} ${c})`}
        className="g-ring-arc"
      />
      <text x={c} y={c + 8} textAnchor="middle" className="g-ring-num">{Math.round(value)}</text>
      <text x={c} y={c + 32} textAnchor="middle" className="g-ring-suf">/100</text>
    </svg>
  )
}

// Threshold colour: health (higher is better)
const toneFor = (v) => (v >= 70 ? 'var(--g-pos)' : v >= 40 ? 'var(--g-warn)' : 'var(--g-risk)')
```

Small inline variant (lists, table rows): size 40–44, stroke 3.5, number 0.78rem 700 in the centre.

---

## Donut (hand-built, gaps between segments)

```jsx
// data: [{ key, label, value, color }], colours step from the accent through greys: var(--g-data), var(--g-ink-3), var(--g-ink-5)
export function Donut({ data, total, caption = 'total', size = 168, stroke = 20 }) {
  const sum = data.reduce((s, d) => s + d.value, 0) || 1
  const radius = (size - stroke) / 2
  const circ = 2 * Math.PI * radius
  const gap = data.filter((d) => d.value > 0).length > 1 ? 3 : 0
  const c = size / 2
  let offset = 0
  return (
    <div className="g-donut-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${total} ${caption}`}>
        <circle cx={c} cy={c} r={radius} fill="none" className="g-ring-track" strokeWidth={stroke} />
        {data.map((d) => {
          const portion = (d.value / sum) * circ
          const len = Math.max(0, portion - gap)
          const seg = d.value > 0 && (
            <circle
              key={d.key} cx={c} cy={c} r={radius} fill="none"
              stroke={d.color} strokeWidth={stroke}
              strokeDasharray={`${len} ${circ - len}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${c} ${c})`}
              className="g-donut-seg"
            ><title>{`${d.label}: ${d.value}`}</title></circle>
          )
          offset += portion
          return seg
        })}
        <text x={c} y={c + 6} textAnchor="middle" className="g-donut-num">{total}</text>
        <text x={c} y={c + 26} textAnchor="middle" className="g-ring-suf">{caption}</text>
      </svg>
      <ul className="g-donut-legend">
        {data.map((d) => (
          <li key={d.key}>
            <span className="g-key" style={{ background: d.color }} />
            <span>{d.label}</span>
            <strong className="num">{d.value}</strong>
            <span className="g-donut-pct">{Math.round((d.value / sum) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

---

## SVG line chart (draw-in, area fade, crosshair, glass tooltip)

```jsx
import { useState, useRef } from 'react'

// data: [{ x: 'Mon', main: 12, alt: 2 }]  main = ink line + area, alt = status line (optional)
export function LineChart({ data, height = 248, mainLabel = 'Events', altLabel, ariaLabel }) {
  const ref = useRef(null)
  const [hover, setHover] = useState(null)
  const pad = { top: 20, right: 20, bottom: 30, left: 38 }
  const width = 760
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom

  if (!data.length) return <div className="g-empty" style={{ height }}>No data for this period.</div>

  const maxY = Math.max(...data.map((d) => d.main), 4)
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW
  const x = (i) => pad.left + (data.length > 1 ? i * stepX : innerW / 2)
  const y = (v) => pad.top + innerH - (v / maxY) * innerH
  const base = pad.top + innerH
  const path = (key) => data.map((d, i) => `${i ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(' ')
  const line = path('main')
  const area = `${line} L ${x(data.length - 1).toFixed(1)} ${base} L ${pad.left} ${base} Z`
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round((maxY / 4) * i))

  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * width
    setHover(Math.max(0, Math.min(data.length - 1, Math.round((px - pad.left) / (stepX || 1)))))
  }
  const h = hover !== null ? data[hover] : null
  const tipLeft = h ? (x(hover) / width) * 100 : 0

  return (
    <div className="g-chart" ref={ref} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="g-chart-svg" role="img" aria-label={ariaLabel}>
        <defs>
          <linearGradient id="g-area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--g-data)" stopOpacity="0.14" />
            <stop offset="100%" stopColor="var(--g-data)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} className="g-grid" />
            <text x={pad.left - 10} y={y(t) + 4} textAnchor="end" className="g-axis">{t}</text>
          </g>
        ))}
        <path d={area} fill="url(#g-area-fill)" className="g-area" />
        <path d={line} fill="none" stroke="var(--g-data)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="g-line" pathLength="1" />
        {altLabel && <path d={path('alt')} fill="none" stroke="var(--g-risk)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
        {h && <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={base} className="g-crosshair" />}
        {data.map((d, i) => (
          <g key={d.x}>
            <circle cx={x(i)} cy={y(d.main)} r={hover === i ? 6 : 4.5} className="g-pt" />
            {altLabel && d.alt > 0 && <circle cx={x(i)} cy={y(d.alt)} r={hover === i ? 5 : 4} className="g-pt is-risk" />}
            <text x={x(i)} y={height - 8} textAnchor="middle" className={`g-axis${hover === i ? ' is-on' : ''}`}>{d.x}</text>
          </g>
        ))}
      </svg>
      {h && (
        <div className={`g-tip${tipLeft > 70 ? ' is-left' : ''}`} style={{ left: `${tipLeft}%` }}>
          <div className="g-tip-title">{h.x}</div>
          <div className="g-tip-row"><span className="g-key" /> {mainLabel} <strong>{h.main}</strong></div>
          {altLabel && <div className="g-tip-row"><span className="g-key is-risk" /> {altLabel} <strong>{h.alt}</strong></div>}
        </div>
      )}
    </div>
  )
}
```

Fill gaps in time series before charting (days with no rows become zeros) so the x axis is continuous.

---

## Peak week bars

```jsx
// days: [{ key, dow: 'Mon', value }] in Monday→Sunday order
export function PeakBars({ days }) {
  const max = Math.max(...days.map((d) => d.value), 1)
  const peak = days.reduce((m, d) => (d.value > m.value ? d : m), days[0])
  return (
    <div className="g-peak" role="img" aria-label={`Per day, peak on ${peak.dow} with ${peak.value}`}>
      {days.map((d) => {
        const isPeak = d.key === peak.key && d.value > 0
        return (
          <div key={d.key} className={`g-peak-col${isPeak ? ' is-peak' : ''}`} title={`${d.dow}: ${d.value}`}>
            <div className="g-peak-track">
              <div className="g-peak-fill" style={{ height: `${Math.max(8, (d.value / max) * 85)}%` }}>
                {isPeak && <span className="g-peak-val">{d.value}</span>}
              </div>
            </div>
            <span className="g-peak-dow">{d.dow.slice(0, 1)}</span>
          </div>
        )
      })}
    </div>
  )
}
```

Ranking list / funnel: rows of label + value over `<div className="g-bar"><div className="g-bar-fill is-pos" style={{ width: pct + '%' }} /></div>`.

---

## Recharts: theme, glass tooltip, chart card

```js
// chartTheme.js. Recharts writes colours into SVG presentation attributes,
// where var() does not resolve, so read the tokens once at runtime. The hex
// values are only fallbacks (reference theme) for when a token can't be read;
// the live colours always come from the project's THEME block.
const TOKENS = {
  data: ['--g-data', '#121214'],
  ink: ['--g-ink', '#121214'], ink2: ['--g-ink-2', '#3a3a40'], ink3: ['--g-ink-3', '#6c6c73'],
  ink4: ['--g-ink-4', '#9d9da4'], ink5: ['--g-ink-5', '#c9c9ce'],
  risk: ['--g-risk', '#c03a2b'], pos: ['--g-pos', '#2e7a4e'], warn: ['--g-warn', '#a4690f'],
  c1: ['--g-c1', '#2563a8'], c2: ['--g-c2', '#b97814'], c3: ['--g-c3', '#7a4fb5'],
  c4: ['--g-c4', '#1e8a62'], c5: ['--g-c5', '#c4452f'], c6: ['--g-c6', '#1a8fad'],
}
let cached = null
// Call resetChartTheme() after switching theme classes at runtime
export const resetChartTheme = () => { cached = null }
export function chartTheme() {
  if (cached) return cached
  const style = typeof window !== 'undefined' ? getComputedStyle(document.documentElement) : null
  const read = ([name, fallback]) => style?.getPropertyValue(name).trim() || fallback
  const t = Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, read(v)]))
  cached = {
    ...t,
    grid: 'rgba(18, 18, 20, 0.07)',
    surface: '#ffffff',
    accent: t.data,                              // single series: the brand accent
    series: [t.data, t.ink3, t.ink5, t.ink2, t.ink4], // multi-series / donut: accent, then greys
    hues: [t.c1, t.c2, t.c3, t.c4, t.c5, t.c6],  // only if colour is truly needed
  }
  return cached
}
```

```jsx
import { memo, useMemo, useState, useEffect, useRef } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LabelList, AreaChart, Area, ResponsiveContainer } from 'recharts'

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

function GlassTooltip({ active, payload, series, format }) {
  if (!active || !payload?.length) return null
  const t = chartTheme()
  const row = payload[0].payload
  return (
    <div className="g-tip is-static">
      <div className="g-tip-title">{row.fullName || row.name}</div>
      {series.map((s, i) => (
        <div className="g-tip-row" key={s.key}>
          <span className="g-key is-sq" style={{ background: series.length > 1 ? t.series[i] : t.accent }} />
          {s.label}<strong>{format(row[s.key])}</strong>
        </div>
      ))}
    </div>
  )
}

// Memoised on the data so surrounding re-renders (e.g. streaming text) never re-animate it
export const ColumnChart = memo(function ColumnChart({ rows, series, title, subtitle }) {
  const t = chartTheme()
  const ref = useRef(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const isCompact = w > 0 && w < 520
  const rotate = rows.length > (isCompact ? 4 : 6)
  const showLabels = rows.length <= (isCompact ? 6 : 10) && series.length === 1
  const fmt = (v) => Number(v).toLocaleString()
  return (
    <div ref={ref} className="g-card g-chart-card">
      <div className="g-card-head">
        <div><div className="g-card-title">{title}</div>{subtitle && <div className="g-card-sub">{subtitle}</div>}</div>
      </div>
      <div className="g-plot">
        <ResponsiveContainer width="100%" height={isCompact ? 260 : 240}>
          <BarChart data={rows} margin={{ top: showLabels ? 22 : 10, right: 12, left: 0, bottom: 4 }} barCategoryGap="22%" barGap={3}>
            <CartesianGrid stroke={t.grid} strokeDasharray="3 4" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11.5, fill: t.ink2 }} axisLine={{ stroke: t.grid }} tickLine={false} interval={0}
              angle={rotate ? (isCompact ? -40 : -28) : 0} textAnchor={rotate ? 'end' : 'middle'} height={rotate ? (isCompact ? 70 : 56) : 28} />
            <YAxis tick={{ fontSize: 11, fill: t.ink4 }} tickFormatter={(v) => compact.format(v)} axisLine={false} tickLine={false} width={isCompact ? 42 : 48} />
            <Tooltip cursor={{ fill: 'rgba(18, 18, 20, 0.04)' }} content={<GlassTooltip series={series} format={fmt} />} />
            {series.map((s, i) => (
              <Bar key={s.key} dataKey={s.key} name={s.label} fill={series.length > 1 ? t.series[i] : t.accent}
                maxBarSize={34} radius={[5, 5, 0, 0]} animationDuration={700}>
                {showLabels && <LabelList dataKey={s.key} position="top" formatter={(v) => compact.format(v)} />}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
})

// Area variant: same frame, plus
<defs>
  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stopColor={t.accent} stopOpacity={0.22} />
    <stop offset="100%" stopColor={t.accent} stopOpacity={0} />
  </linearGradient>
</defs>
<Area type="monotone" dataKey="s0" stroke={t.accent} strokeWidth={2} fill={`url(#${gradientId})`}
  dot={{ r: 4, fill: t.surface, stroke: t.accent, strokeWidth: 2 }}
  activeDot={{ r: 6, fill: t.accent, stroke: t.surface, strokeWidth: 2 }} animationDuration={800} />

// Donut: <Pie innerRadius="62%" outerRadius="92%" paddingAngle={1.5} cornerRadius={4} stroke={t.surface} strokeWidth={2} animationDuration={700} />
// Horizontal bars: layout="vertical", radius [0,5,5,0], maxBarSize 22, row height 36 (44 expanded), labels on the right
// Stacked: stackId="a", 1.5px white stroke, only the last series rounded
```

Unique gradient ids per instance: `useMemo(() => 'area-' + Math.random().toString(36).slice(2, 8), [])`.

View switcher: `<div className="g-views" role="radiogroup">` of icon buttons; render the plot as
`<div className="g-plot" key={view}>` so each switch replays the swap animation.

---

## Motion hooks

```js
import { useState, useEffect } from 'react'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Count up to a number with ease-out cubic over 1.1s
export function useCountUp(target, run = true, duration = 1100) {
  const [value, setValue] = useState(run ? 0 : target)
  useEffect(() => {
    if (!run) { setValue(0); return undefined }
    if (prefersReducedMotion()) { setValue(target); return undefined }
    let raf
    const start = performance.now()
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration)
      setValue(Math.round(target * (1 - (1 - t) ** 3)))
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, run, duration])
  return value
}

// Typewriter: two characters every 28ms
export function useTyped(text, run = true) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run) { setN(0); return undefined }
    if (prefersReducedMotion()) { setN(text.length); return undefined }
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + 2)), 28)
    return () => clearInterval(id)
  }, [text, run])
  return text.slice(0, n)
}

// Fade [data-reveal] children in once as they scroll into view.
// Without IntersectionObserver (tests, old browsers) everything is simply shown.
export function useReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const items = root.querySelectorAll('[data-reveal]')
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
      items.forEach((el) => el.classList.add('is-in'))
      return undefined
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
      })
    }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' })
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [rootRef])
}
// <article data-reveal style={{ '--d': `${i * 90}ms` }}>

// Floating nav pill turns opaque once the page scrolls
export function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [threshold])
  return scrolled
}

// Scripted demo loop (landing hero): phases at fixed offsets, then next item
const PHASES = [0, 900, 1700, 2500, 3500, 4300]
const CYCLE = 9800
export function usePhases(itemsLength) {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState(() => (prefersReducedMotion() ? PHASES.length : 0))
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    setPhase(0)
    const timers = PHASES.map((at, i) => setTimeout(() => setPhase(i + 1), at + 200))
    timers.push(setTimeout(() => setIndex((i) => (i + 1) % itemsLength), CYCLE))
    return () => timers.forEach(clearTimeout)
  }, [index, itemsLength])
  return { index, at: (p) => phase >= p }
}
```

Staggered list items in demos: `style={{ '--i': i }}` with
`transition: opacity .45s ease calc(var(--i) * 90ms), transform .6s var(--ease-liquid) calc(var(--i) * 90ms)`
and an `.is-in` class toggled by the phase.

---

## Floating action button + popup window

```jsx
import { useState, useEffect } from 'react'

export function AssistantFab({ children }) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false) // keep the conversation alive after first open

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open])

  return (
    <>
      {!open && (
        <button className="g-fab" onClick={() => { setMounted(true); setOpen(true) }} aria-label="Open assistant">
          <span className="g-fab-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="g-fab-spark" aria-hidden="true">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" /></svg>
            </span>
          </span>
          <span className="g-fab-label">Ask AI</span>
        </button>
      )}
      {mounted && (
        <div className="g-window theme-glass" role="dialog" aria-modal="true" aria-label="Assistant" style={{ display: open ? 'flex' : 'none' }}>
          {children({ close: () => setOpen(false) })}
        </div>
      )}
    </>
  )
}
```

Chat empty state: a 84px round avatar over `<span className="g-halo" />`, heading 1.7rem 700
(-0.035em), sub 0.92rem ink-3 max 46ch, then a 2-column grid (max 640px) of `.g-suggest` buttons
each with a `.g-chip` icon. Follow-up chips after an answer use `.g-followup`.
