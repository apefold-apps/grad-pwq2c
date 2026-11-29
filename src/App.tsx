import { useEffect, useState } from 'react'
import { COIN } from './lib/coin'

function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function App() {
  const now = useNow()
  const hasFreeze = COIN.freezeAt > 0
  const msLeft = hasFreeze ? COIN.freezeAt * 1000 - now : 0
  const over = hasFreeze && msLeft <= 0

  let d = 0, h = 0, m = 0, s = 0
  if (hasFreeze && !over) {
    const total = Math.floor(msLeft / 1000)
    d = Math.floor(total / 86400)
    h = Math.floor((total % 86400) / 3600)
    m = Math.floor((total % 3600) / 60)
    s = total % 60
  }

  const units: [string, number][] = [
    ['days', d],
    ['hours', h],
    ['minutes', m],
    ['seconds', s],
  ]

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center p-6">
      <div className="card w-full max-w-2xl text-center">
        <div className="eyebrow">The fold countdown</div>
        <h1 className="mt-2 text-4xl font-bold">{COIN.name} <span className="text-accent">${COIN.symbol}</span></h1>

        {!hasFreeze && (
          <p className="mt-8 text-muted">The fold's bell time isn't set yet. The countdown starts once it is.</p>
        )}

        {over && (
          <p className="mt-8 text-2xl font-bold text-accent">The fold is closed. The app is frozen.</p>
        )}

        {hasFreeze && !over && (
          <div className="mt-8 grid grid-cols-4 gap-3">
            {units.map(([label, v]) => (
              <div key={label} className="tile">
                <div className="num text-4xl font-bold">{pad(v)}</div>
                <div className="label mt-1">{label}</div>
              </div>
            ))}
          </div>
        )}

        {hasFreeze && (
          <p className="mt-6 text-sm text-muted num">
            Freezes {new Date(COIN.freezeAt * 1000).toUTCString()}
          </p>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted">
          <span>Built on</span>
          <img src="/apefold/wordmark.png" alt="apefold" className="h-4" />
        </div>
      </div>
    </div>
  )
}
