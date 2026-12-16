import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client.js'
import { formatMonth, formatPeriod, formatRupees, formatCompactRupees } from '../lib/format.js'
import styles from './Charts.module.css'

const W = 600
const H = 260
const TOP = 28
const BOTTOM = 32
const PLOT_H = H - TOP - BOTTOM
const COUNT = 6
const BAR_W = 40

function lastMonths(month, year) {
  const list = []
  for (let i = COUNT - 1; i >= 0; i--) {
    const d = new Date(year, month - 1 - i)
    list.push({ month: d.getMonth() + 1, year: d.getFullYear() })
  }
  return list
}

function barPath(x, y, w, h, r) {
  const rr = Math.min(r, h, w / 2)
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`
}

function TrendChart({ month, year }) {
  const key = `${year}-${month}`
  const [result, setResult] = useState({ key: null, points: [], error: '' })
  const [hover, setHover] = useState(null)

  useEffect(() => {
    let ignore = false
    const periods = lastMonths(month, year)

    Promise.all(periods.map((p) => apiRequest(`/dashboard?month=${p.month}&year=${p.year}`)))
      .then((list) => {
        if (ignore) return
        const points = periods.map((p, i) => ({ ...p, total: Number(list[i].totalPayrollExpenditure) }))
        setResult({ key, points, error: '' })
      })
      .catch((err) => {
        if (!ignore) setResult({ key, points: [], error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [key, month, year])

  const loading = result.key !== key
  const points = result.points
  const max = Math.max(...points.map((p) => p.total), 1)
  const slot = W / COUNT
  const active = hover ?? COUNT - 1
  const activePoint = points[active]

    return (
    <section className={styles.card}>
      <h2 className={styles.title}>Payroll trend</h2>
      <p className={styles.subtitle}>Total paid per month, last 6 months</p>

      {result.error && !loading && <p className={styles.error}>{result.error}</p>}

      {points.length > 0 && (
        <>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className={`${styles.svg} ${loading ? styles.dim : ''}`}
            role="img"
            aria-label={`Payroll totals from ${formatPeriod(points[0].month, points[0].year)} to ${formatPeriod(month, year)}`}
            onMouseLeave={() => setHover(null)}
          >
            <line x1="0" x2={W} y1={TOP + PLOT_H} y2={TOP + PLOT_H} className={styles.baseline} />

            {points.map((p, i) => {
              const h = (p.total / max) * PLOT_H
              const x = i * slot + (slot - BAR_W) / 2
              const y = TOP + PLOT_H - h
              const isActive = i === active

              return (
                <g key={`${p.year}-${p.month}`} onMouseEnter={() => setHover(i)}>
                  <rect x={i * slot} y="0" width={slot} height={H} fill="transparent" />
                  {h > 0 && <path d={barPath(x, y, BAR_W, h, 4)} className={isActive ? styles.barActive : styles.bar} />}
                  {isActive && (
                    <text x={x + BAR_W / 2} y={y - 8} textAnchor="middle" className={styles.value}>
                      {formatCompactRupees(p.total)}
                    </text>
                  )}
                  <text x={x + BAR_W / 2} y={H - 10} textAnchor="middle" className={styles.axis}>
                    {formatMonth(p.month).slice(0, 3)}
                  </text>
                </g>
              )
            })}
          </svg>

          {activePoint && (
            <p className={styles.readout}>
              {formatPeriod(activePoint.month, activePoint.year)}: <strong>{formatRupees(activePoint.total)}</strong>
            </p>
          )}
        </>
      )}
    </section>
  )
}

export default TrendChart