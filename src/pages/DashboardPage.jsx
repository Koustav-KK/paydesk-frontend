import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Users, Wallet, Trophy, FileCheck } from 'lucide-react'
import { apiRequest } from '../api/client.js'
import { formatRupees, formatMonth, formatPeriod } from '../lib/format.js'
import { CURRENT_YEAR, CURRENT_MONTH, YEARS, MONTHS } from '../lib/period.js'
import f from '../components/form.module.css'
import styles from './DashboardPage.module.css'
import TrendChart from '../components/TrendChart.jsx'
import RoleChart from '../components/RoleChart.jsx'
import StatCard from '../components/StatCard.jsx'

function DashboardPage() {
  const [month, setMonth] = useState(CURRENT_MONTH)
  const [year, setYear] = useState(CURRENT_YEAR)
  const [result, setResult] = useState({ key: null, stats: null, error: '' })

  const key = `${year}-${month}`

  // Switching to the current year must not leave a future month selected
  function changeYear(next) {
    setYear(next)
    if (next === CURRENT_YEAR && month > CURRENT_MONTH) setMonth(CURRENT_MONTH)
  }

  useEffect(() => {
    let ignore = false

    apiRequest(`/dashboard?month=${month}&year=${year}`)
      .then((stats) => {
        if (!ignore) setResult({ key, stats, error: '' })
      })
      .catch((err) => {
        if (!ignore) setResult({ key, stats: null, error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [key, month, year])

  const loading = result.key !== key
  const stats = loading ? null : result.stats
  const period = formatPeriod(month, year)
  const isFuture = year === CURRENT_YEAR && month > CURRENT_MONTH

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Payroll overview for {period}</p>
        </div>

        <div className={styles.filters}>
          <select className={f.input} value={month} onChange={(e) => setMonth(Number(e.target.value))} aria-label="Month">
            {MONTHS.map((m) => (
              <option key={m} value={m} disabled={year === CURRENT_YEAR && m > CURRENT_MONTH}>
                {formatMonth(m)}
              </option>
            ))}
          </select>
          <select className={f.input} value={year} onChange={(e) => changeYear(Number(e.target.value))} aria-label="Year">
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {result.error && !loading && <p className={f.error} role="alert">{result.error}</p>}

      <div className={styles.stats}>
        <StatCard icon={Users} label="Active employees" value={stats ? stats.totalEmployees : '—'} />
        <StatCard
          icon={Wallet}
          label={`Payroll for ${period}`}
          value={stats ? formatRupees(stats.totalPayrollExpenditure) : '—'}
        />
        <StatCard
          icon={Trophy}
          label="Highest paid"
          value={stats?.highestPaidEmployee ?? '—'}
          note={stats?.highestPaidEmployee ? formatRupees(stats.highestSalary) : null}
        />
        <StatCard
          icon={FileCheck}
          label="Employees paid"
          value={stats ? stats.payrollRecordsProcessed : '—'}
          note="Includes people removed since"
        />
      </div>

            <div className={styles.charts}>
        <TrendChart month={month} year={year} />
        <RoleChart />
      </div>

      {stats && stats.payrollRecordsProcessed === 0 && !isFuture && (
        <p className={styles.notice}>
          No payroll has been processed for {period} yet. <Link to="/payroll">Run payroll →</Link>
        </p>
      )}
    </div>
  )
}

export default DashboardPage