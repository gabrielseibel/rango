import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Equipment } from '../engine/types'

export const EQUIPMENT: { id: Equipment; name: string; emoji: string }[] = [
  { id: 'fogao', name: 'Fogão', emoji: '🔥' },
  { id: 'forno', name: 'Forno', emoji: '♨️' },
  { id: 'airfryer', name: 'Air fryer', emoji: '🍟' },
  { id: 'microondas', name: 'Micro-ondas', emoji: '📡' },
  { id: 'panela_eletrica', name: 'Panela de pressão elétrica', emoji: '🍲' },
  { id: 'liquidificador', name: 'Liquidificador', emoji: '🌀' },
]
export const equipName = (e: Equipment) => EQUIPMENT.find((x) => x.id === e)?.name ?? e

export function Stepper({ value, min, max, onChange, small, label }: { value: number; min: number; max: number; onChange: (v: number) => void; small?: boolean; label: string }) {
  return (
    <div className={`stepper${small ? ' sm' : ''}`} role="group" aria-label={label}>
      <button type="button" aria-label={`Menos ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`Mais ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  )
}

export function Sheet({ onClose, children, label }: { onClose: () => void; children: ReactNode; label: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </>
  )
}

export function Switch({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="switch">
      <span className="stack tight">
        <strong>{label}</strong>
        {hint && <span className="small muted">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export function BudgetBar({ total, budget }: { total: number; budget: number }) {
  const pct = budget > 0 ? Math.min(100, (total / budget) * 100) : 0
  const cls = total > budget ? 'over' : pct > 90 ? 'near' : ''
  return (
    <div className={`bar ${cls}`} role="meter" aria-valuemin={0} aria-valuemax={budget} aria-valuenow={Math.round(total)} aria-label="Gasto estimado em relação ao teto">
      <i style={{ width: `${pct}%` }} />
    </div>
  )
}

let toastTimer: number | undefined
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null)
  const show = (m: string) => {
    setMsg(m)
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => setMsg(null), 2200)
  }
  const node = msg ? <div className="toast" role="status">{msg}</div> : null
  return { show, node }
}

/** Mantém a tela acesa enquanto montado (Wake Lock API). */
export function useWakeLock(active: boolean) {
  const [on, setOn] = useState(false)
  const lock = useRef<WakeLockSentinel | null>(null)
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let cancelled = false
    const acquire = async () => {
      try {
        lock.current = await navigator.wakeLock.request('screen')
        if (cancelled) { lock.current.release(); return }
        setOn(true)
        lock.current.addEventListener('release', () => setOn(false))
      } catch {
        setOn(false)
      }
    }
    acquire()
    const vis = () => document.visibilityState === 'visible' && acquire()
    document.addEventListener('visibilitychange', vis)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', vis)
      lock.current?.release().catch(() => {})
      lock.current = null
    }
  }, [active])
  return { supported: 'wakeLock' in navigator, on }
}

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
export const Icon = {
  calendar: () => (<svg viewBox="0 0 24 24" {...S}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>),
  cart: () => (<svg viewBox="0 0 24 24" {...S}><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" /><circle cx="10" cy="20" r="1.3" /><circle cx="18" cy="20" r="1.3" /></svg>),
  book: () => (<svg viewBox="0 0 24 24" {...S}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M8 7h7" /></svg>),
  plus: () => (<svg viewBox="0 0 24 24" {...S}><path d="M12 5v14M5 12h14" /></svg>),
  gear: () => (<svg viewBox="0 0 24 24" {...S}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>),
  swap: () => (<svg viewBox="0 0 24 24" {...S}><path d="M16 3l4 4-4 4M20 7H8M8 21l-4-4 4-4M4 17h12" /></svg>),
  back: () => (<svg viewBox="0 0 24 24" {...S}><path d="M15 18l-6-6 6-6" /></svg>),
  close: () => (<svg viewBox="0 0 24 24" {...S}><path d="M18 6L6 18M6 6l12 12" /></svg>),
  share: () => (<svg viewBox="0 0 24 24" {...S}><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v14" /></svg>),
  flame: () => (<svg viewBox="0 0 24 24" {...S}><path d="M12 22c4 0 7-2.7 7-7 0-4-3-6.5-4-10-2 2-2.5 4-2.5 5.5C11 9 9.5 7.5 9 6c-2 2.5-4 5.3-4 9 0 4.3 3 7 7 7z" /></svg>),
  lock: () => (<svg viewBox="0 0 24 24" {...S}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>),
}
