import { useState } from 'react'
import { Link } from 'react-router'
import { apiRequest } from '../api/client.js'
import { formatRupees, formatMonth, formatPeriod } from '../lib/format.js'
import f from '../components/form.module.css'
import styles from './PayrollPage.module.css'

import { CURRENT_YEAR, CURRENT_MONTH, YEARS, MONTHS } from '../lib/period.js'

function PayrollPage() {
  const [month, setMonth] = useState(CURRENT_MONTH)
  const [year, setYear] = useState(CURRENT_YEAR)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const isFuture = year === CURRENT_YEAR && month > CURRENT_MONTH

  // Switching to the current year must not leave a future month selected
  function changeYear(next) {
    setYear(next)
    if (next === CURRENT_YEAR && month > CURRENT_MONTH) setMonth(CURRENT_MONTH)
  }

  async function handleRun(event) {
    event.preventDefault()
    setRunning(true)
    setError('')
    setResult(null)

    try {
        const records = await apiRequest(`/payroll/process?month=${month}&year=${year}`, { method: 'POST' })
      setResult({ month, year, records })
    } catch (err) {
        setError(err.message)
    } finally{
        setRunning(false)
    }
}

  const total = result ? result.records.reduce((sum, r) => sum + Number(r.calculatedSalary), 0) : 0

  return (
    <div>
      <h1 className={styles.title}>Payroll</h1>
      <p className={styles.subtitle}>Process monthly salaries for all active employees</p>

      <form className={styles.card} onSubmit={handleRun}>
        <div className={styles.controls}>
          <label className={f.field}>
            <span className={f.label}>Month</span>
            <select className={f.input} value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {MONTHS.map((m) => (
                <option key={m} value={m} disabled={year === CURRENT_YEAR && m > CURRENT_MONTH}>
                  {formatMonth(m)}
                </option>
              ))}
            </select>
          </label>

          <label className={f.field}>
            <span className={f.label}>Year</span>
                        <select className={f.input} value={year} onChange={(e) => changeYear(Number(e.target.value))}>
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
              </select>
          </label>

                <button type="submit" className={f.primary} disabled={running || isFuture}>
                  {running ? 'Processing…' : `Run payroll for ${formatPeriod(month, year)}`}  
                </button>

                  </div>
                {isFuture && <p className={styles.hint}>You can't run payroll for a future month.</p>}
               {error && <p className={f.error} role="alert">{error}</p>}
              
      </form>

            {result && (
        <section className={styles.card}>
          {result.records.length === 0 ? (
            <p className={styles.notice}>
              Nothing new to process for {formatPeriod(result.month, result.year)}. 
              Everyone eligible already has a record for this month.
            </p>
          ) : (
            <>
              <div className={styles.summary}>
                <div>
                  <span>Newly processed</span>
                  <strong>{result.records.length}</strong>
                </div>
                <div>
                  <span>Total payout</span>
                  <strong>{formatRupees(total)}</strong>
                </div>
              </div>

              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th className="hide-sm">Basic salary</th>
                      <th className="hide-sm">Bonus</th>
                      <th>Net salary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.records.map((r) => (
                      <tr key={r.id}>
                        <td>{r.employee.id}</td>
                        <td>
                          <Link to={`/employees/${r.employee.id}`} className={styles.nameLink}>
                            {r.employee.name}
                          </Link>
                        </td>
                        <td className="hide-sm">{formatRupees(r.baseSalary)}</td>
                        <td className="hide-sm">{formatRupees(r.calculatedSalary - r.baseSalary)}</td>
                        <td className={styles.net}>{formatRupees(r.calculatedSalary)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  )
}

export default PayrollPage
