import { useEffect, useState } from 'react'
import { COIN } from './lib/coin'
import { ConnectButton } from './wallet/ConnectButton'
import { CoinLogo, Dashboard } from './Dashboard'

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

const bgStyles = `
@keyframes drift-a {
  0%   { transform: translate(-10%, -8%) scale(1); }
  50%  { transform: translate(12%, 10%) scale(1.25); }
  100% { transform: translate(-10%, -8%) scale(1); }
}
@keyframes drift-b {
  0%   { transform: translate(10%, 12%) scale(1.1); }
  50%  { transform: translate(-14%, -6%) scale(0.9); }
  100% { transform: translate(10%, 12%) scale(1.1); }
}
@keyframes sheen {
  0%   { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}
.animated-bg { position: fixed; inset: 0; overflow: hidden; z-index: 0; pointer-events: none; background: #0b0b0c; }
.animated-bg .blob {
  position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.55;
  will-change: transform;
}
.animated-bg .blob-a {
  width: 60vmax; height: 60vmax; left: -10vmax; top: -15vmax;
  background: radial-gradient(circle, rgb(211 215 222 / 0.35), transparent 65%);
  animation: drift-a 26s ease-in-out infinite;
}
.animated-bg .blob-b {
  width: 55vmax; height: 55vmax; right: -12vmax; bottom: -18vmax;
  background: radial-gradient(circle, rgb(120 130 150 / 0.32), transparent 65%);
  animation: drift-b 32s ease-in-out infinite;
}
.animated-bg .sheen {
  position: absolute; inset: 0; opacity: 0.06;
  background: linear-gradient(110deg, transparent 30%, #ffffff 50%, transparent 70%);
  background-size: 200% 100%;
  animation: sheen 18s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .animated-bg .blob, .animated-bg .sheen { animation: none; }
}
`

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
    <div className="relative min-h-screen text-text px-6 py-8 sm:px-10 sm:py-10">
      <style>{bgStyles}</style>
      <div className="animated-bg" aria-hidden="true">
        <div className="blob blob-a" />
        <div className="blob blob-b" />
        <div className="sheen" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-3xl flex flex-col gap-6">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <CoinLogo size={40} />
            <div className="min-w-0">
              <div className="font-display text-lg font-bold leading-tight truncate">
                {COIN.name} <span className="text-accent">${COIN.symbol}</span>
              </div>
              <div className="label">The fold</div>
            </div>
          </div>
          <ConnectButton />
        </header>

        <section className="card p-8 sm:p-12 text-center">
          <div className="eyebrow">The fold countdown</div>

          {!hasFreeze && (
            <p className="mt-8 text-muted">The fold's bell time isn't set yet. The countdown starts once it is.</p>
          )}

          {over && (
            <p className="mt-8 text-2xl font-bold text-accent">The fold is closed. The app is frozen.</p>
          )}

          {hasFreeze && !over && (
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {units.map(([label, v]) => (
                <div key={label} className="tile p-4">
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
        </section>

        <Dashboard />

        <footer className="flex items-center justify-center gap-2 text-sm text-muted pb-2">
          <span>Built on</span>
          <img src="/apefold/wordmark.png" alt="apefold" className="h-4" />
        </footer>
      </div>
    </div>
  )
}
