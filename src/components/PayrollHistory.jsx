import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { apiRequest, apiDownload } from '../api/client.js'
import { formatRupees, formatMonth } from '../lib/format.js'
import styles from './PayrollHistory.module.css'

function PayrollHistory({ employeeId, employeeName }) {
  const [records, setRecords] = useState(null)
  const [error, setError] = useState('')
  const [downloadError, setDownloadError] = useState('')
  const [downloadingId, setDownloadingId] = useState(null)

  useEffect(() => {
    apiRequest(`/payroll/employee/${employeeId}/history`)
      .then((data) => setRecords([...data].sort((a, b) => b.year - a.year || b.month - a.month)))
      .catch((err) => setError(err.message))
  }, [employeeId])

  async function handleDownload(record) {
    setDownloadError('')
    setDownloadingId(record.id)

    try {
      const blob = await apiDownload(`/payroll/${record.id}/payslip`)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      const slug = employeeName.trim().toLowerCase().replace(/\s+/g, '-')
      link.href = url
      link.download = `payslip-${slug}-${record.year}-${String(record.month).padStart(2, '0')}.pdf`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      setDownloadError(err.message)
    } finally {
      setDownloadingId(null)
    }
  }

  if (error) return <p className={styles.error}>{error}</p>
  if (!records) return <p className={styles.message}>Loading payroll history...</p>
  if (records.length === 0) {
    return <p className={styles.message}>No payroll has been processed for this employee yet.</p>
  }

  return (
    <>
      {downloadError && <p className={styles.error}>{downloadError}</p>}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Month</th>
              <th>Year</th>
              <th>Basic salary</th>
              <th>Bonus</th>
              <th>Net salary</th>
              <th>Status</th>
              <th className={styles.center}>Action</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>{formatMonth(r.month)}</td>
                <td>{r.year}</td>
                <td>{formatRupees(r.baseSalary)}</td>
                <td>{formatRupees(r.calculatedSalary - r.baseSalary)}</td>
                <td className={styles.net}>{formatRupees(r.calculatedSalary)}</td>
                <td><span className={styles.badge}>Paid</span></td>
                <td className={styles.center}>
                  <button
                    type="button"
                    className={styles.download}
                    onClick={() => handleDownload(r)}
                    disabled={downloadingId === r.id}
                    aria-label={`Download payslip for ${formatMonth(r.month)} ${r.year}`}
                    title="Download payslip"
                  >
                    <Download size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default PayrollHistory