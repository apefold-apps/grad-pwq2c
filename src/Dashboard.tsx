import { useEffect, useState } from 'react'
import { PublicKey } from '@solana/web3.js'
import { COIN } from './lib/coin'
import { solBalance, tokenHoldings, balanceOf, type TokenHolding } from './lib/solana'
import { useReadOnlyWallet } from './wallet/WalletProvider'

type Data = { sol: number; tokens: TokenHolding[]; coin: number | null }

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`
const fmt = (n: number, max = 4) => n.toLocaleString('en-US', { maximumFractionDigits: max })

/** The coin's logo: its token image when set, otherwise a silver monogram. */
export function CoinLogo({ size = 40 }: { size?: number }) {
  const style = { width: size, height: size }
  if (COIN.image) {
    return <img src={COIN.image} alt={COIN.name} style={style} className="rounded-full object-cover ring-1 ring-line" />
  }
  return (
    <div
      style={style}
      className="flex items-center justify-center rounded-full ring-1 ring-line bg-raised silver font-display text-lg font-bold"
      aria-label={COIN.name}
    >
      {COIN.symbol.charAt(0) || 'G'}
    </div>
  )
}

export function Dashboard() {
  const w = useReadOnlyWallet()
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!w.address) {
      setData(null)
      setError(null)
      return
    }
    let alive = true
    const pk = new PublicKey(w.address)
    const load = () => {
      setLoading(true)
      Promise.all([
        solBalance(pk),
        tokenHoldings(pk),
        COIN.mint ? balanceOf(pk, COIN.mint) : Promise.resolve(null),
      ])
        .then(([sol, tokens, coin]) => {
          if (!alive) return
          setData({ sol, tokens, coin })
          setError(null)
        })
        .catch(() => alive && setError('Could not load holdings. Try again in a moment.'))
        .finally(() => alive && setLoading(false))
    }
    load()
    const id = setInterval(load, 30_000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [w.address])

  if (!w.connected || !w.address) {
    return (
      <div className="card p-6 sm:p-8 text-center">
        <div className="eyebrow">Your dashboard</div>
        <p className="mt-3 text-muted">Connect a Solana wallet to see your SOL, your tokens and your ${COIN.symbol}. Read-only: nothing to sign.</p>
      </div>
    )
  }

  const stats: [string, string][] = [
    ['SOL', data ? fmt(data.sol) : '—'],
    [`$${COIN.symbol}`, !COIN.mint ? 'Not launched' : data?.coin != null ? fmt(data.coin) : '—'],
    ['Tokens held', data ? String(data.tokens.length) : '—'],
  ]

  return (
    <div className="card p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="eyebrow">Your dashboard</div>
          <div className="num mt-1 text-sm text-muted">{short(w.address)}{w.walletName ? ` · ${w.walletName}` : ''}</div>
        </div>
        {loading && <span className="label">Updating…</span>}
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stats.map(([label, value]) => (
          <div key={label} className="tile p-4">
            <div className="label">{label}</div>
            <div className="num mt-2 text-2xl font-bold">{value}</div>
          </div>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-sell">{error}</p>}

      {data && data.tokens.length > 0 && (
        <div className="mt-6">
          <div className="label mb-2">Holdings</div>
          <ul className="divide-y divide-line">
            {data.tokens.slice(0, 12).map(t => (
              <li key={t.mint} className="flex items-center justify-between py-3 text-sm">
                <span className="num text-muted">{short(t.mint)}</span>
                <span className="num font-semibold">{fmt(t.amount, t.decimals > 6 ? 6 : t.decimals)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data && data.tokens.length === 0 && (
        <p className="mt-6 text-sm text-muted">No tokens in this wallet yet.</p>
      )}
    </div>
  )
}
