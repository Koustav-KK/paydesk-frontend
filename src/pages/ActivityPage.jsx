import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiRequest } from '../api/client.js'
import { formatDateTime } from '../lib/format.js'
import styles from './ActivityPage.module.css'

const ACTIONS = {
  LOGIN_SUCCESS: { label: 'Signed in', tone: 'neutral' },
  LOGIN_FAILED: { label: 'Failed sign-in', tone: 'bad' },
  LOGIN_CREATED: { label: 'Login created', tone: 'good' },
  PASSWORD_CHANGED: { label: 'Password changed', tone: 'neutral' },
  PASSWORD_RESET: { label: 'Password reset', tone: 'neutral' },
  EMPLOYEE_CREATED: { label: 'Employee added', tone: 'good' },
  EMPLOYEE_UPDATED: { label: 'Employee edited', tone: 'neutral' },
  EMPLOYEE_REMOVED: { label: 'Employee removed', tone: 'bad' },
  SALARY_RAISED: { label: 'Salary raised', tone: 'good' },
  PAYROLL_PROCESSED: { label: 'Payroll run', tone: 'neutral' },
  PHOTO_CHANGED: { label: 'Photo changed', tone: 'neutral' },
  ROLE_CHANGED: { label: 'Role changed', tone: 'neutral' },
}

const PAGE_SIZE = 50

function Target({ item }) {
  if (item.targetType === 'EMPLOYEE') {
    return (
      <Link to={`/employees/${item.targetId}`} className={styles.link}>
        Employee #{item.targetId}
      </Link>
    )
  }
  if (item.targetType === 'PAYROLL') return <>Payroll {item.targetId}</>
  if (item.targetType === 'USER') return <>User {item.targetId}</>
  return <span className={styles.muted}>—</span>
}

function ActivityPage() {
  const [items, setItems] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest(`/admin/audit?page=${page}&size=${PAGE_SIZE}`)
      .then((data) => {
        setItems((prev) => (page === 0 ? data.items : [...prev, ...data.items]))
        setTotalPages(data.totalPages)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [page])

  function loadMore() {
    setLoading(true)
    setPage((p) => p + 1)
  }

  return (
    <div>
      <div className={styles.header}>
        <h1 className={styles.title}>Activity</h1>
        <p className={styles.subtitle}>Who did what, and when. Newest first.</p>
      </div>

      <div className={styles.card}>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        {!error && items.length === 0 && !loading && <p className={styles.message}>No activity yet.</p>}

        {items.length > 0 && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>Action</th>
                  <th className="hide-sm">Target</th>
                  <th>Details</th>
                  <th className="hide-sm">IP address</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const action = ACTIONS[item.action] ?? { label: item.action, tone: 'neutral' }
                  return (
                    <tr key={item.id}>
                      <td className={styles.nowrap}>{formatDateTime(item.createdAt)}</td>
                      <td>{item.actor}</td>
                      <td>
                        <span className={`${styles.badge} ${styles[action.tone]}`}>{action.label}</span>
                      </td>
                      <td className="hide-sm">
                        <Target item={item} />
                      </td>
                      <td>{item.details ?? <span className={styles.muted}>—</span>}</td>
                      <td className={`hide-sm ${styles.muted}`}>{item.ipAddress ?? '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {loading && (
          <p className={styles.message} role="status">
            Loading activity…
          </p>
        )}

        {!loading && page + 1 < totalPages && (
          <div className={styles.more}>
            <button type="button" className={styles.moreButton} onClick={loadMore}>
              Load more
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ActivityPage
