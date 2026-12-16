import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client.js'
import { ROLE_LABELS, formatRupees } from '../lib/format.js'
import styles from './Charts.module.css'

function RoleChart() {
  const [employees, setEmployees] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest('/employees')
      .then(setEmployees)
      .catch((err) => setError(err.message))
  }, [])

  const rows = Object.entries(ROLE_LABELS).map(([type, label]) => {
    const people = (employees ?? []).filter((e) => e.type === type)
    const total = people.reduce((sum, e) => sum + Number(e.calculatedSalary), 0)
    return { type, label, count: people.length, total }
  })
  const max = Math.max(...rows.map((r) => r.total), 1)

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Pay by role</h2>
      <p className={styles.subtitle}>Current monthly salary cost of active employees</p>

      {error && <p className={styles.error}>{error}</p>}
      {!employees && !error && <p className={styles.subtitle}>Loading…</p>}

      {employees && (
        <div className={styles.roles}>
          {rows.map((r) => (
            <div key={r.type} className={styles.roleRow} title={`${r.label}: ${formatRupees(r.total)}`}>
              <div className={styles.roleHead}>
                <span>{r.label} <span className={styles.count}>· {r.count}</span></span>
                <span className={styles.roleValue}>{formatRupees(r.total)}</span>
              </div>
              <div className={styles.track}>
                <div className={styles.fill} style={{ width: `${(r.total / max) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default RoleChart