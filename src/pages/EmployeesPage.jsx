import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { apiRequest } from '../api/client.js'
import { ROLE_LABELS, formatRupees } from '../lib/format.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { can } from '../auth/roles.js'
import EditEmployeeDialog from '../components/EditEmployeeDialog.jsx'
import RemoveEmployeeDialog from '../components/RemoveEmployeeDialog.jsx'
import styles from './EmployeesPage.module.css'
import Avatar from '../components/Avatar.jsx'

function EmployeesPage() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [role, setRole] = useState('')
  const [dialog, setDialog] = useState(null)
  const navigate = useNavigate()
  const { session } = useAuth()
  const canManage = can(session.role, 'manageEmployees')

  useEffect(() => {
    apiRequest('/employees')
      .then((data) => setEmployees(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const departments = [...new Set(employees.map((e) => e.department).filter(Boolean))].sort()

  const query = search.trim().toLowerCase()

  const visible = employees.filter(
    (e) =>
      (!query || e.name.toLowerCase().includes(query) || String(e.id).includes(query)) &&
      (!department || e.department === department) &&
      (!role || e.type === role)
  )

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Employees</h1>
          <p className={styles.subtitle}>
            {loading
              ? 'Manage all employees'
              : `${employees.length} active ${employees.length === 1 ? 'employee' : 'employees'}`}
          </p>
        </div>
        {canManage && (
          <Link to="/employees/new" className={styles.addButton}>
            + Add employee
          </Link>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.toolbar}>
          <input
            className={styles.search}
            type="search"
            placeholder="Search by name or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className={styles.select}
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select className={styles.select} value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">All roles</option>
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {loading && <p className={styles.message}>Loading employees...</p>}
        {error && <p className={styles.error}>{error}</p>}

        {!loading && !error && employees.length === 0 && <p className={styles.message}>No employees yet.</p>}

        {!loading && !error && employees.length > 0 && visible.length === 0 && (
          <p className={styles.message}>No employees match your search or filters.</p>
        )}

        {!loading && !error && visible.length > 0 && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className="hide-sm">ID</th>
                  <th>Name</th>
                  <th className="hide-sm">Role</th>
                  <th className="hide-sm">Department</th>
                  <th>Salary</th>
                  <th className={styles.actionsHead}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((emp) => (
                  <tr key={emp.id} className={styles.row} onClick={() => navigate(`/employees/${emp.id}`)}>
                    <td className="hide-sm">{emp.id}</td>
                    <td>
                      <div className={styles.nameCell}>
                        <Avatar employee={emp} size={32} />
                        <Link
                          to={`/employees/${emp.id}`}
                          className={styles.nameLink}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {emp.name}
                        </Link>
                      </div>
                    </td>
                    <td className="hide-sm">{ROLE_LABELS[emp.type] ?? emp.type}</td>
                    <td className="hide-sm">{emp.department ?? '—'}</td>
                    <td>{formatRupees(emp.calculatedSalary)}</td>

                    <td className={styles.actions}>
                      <div className={styles.actionGroup}>
                        <Link
                          to={`/employees/${emp.id}`}
                          className={`${styles.iconButton} hide-sm`}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`View ${emp.name}`}
                          title="View"
                        >
                          <Eye size={16} />
                        </Link>
                        {canManage && (
                          <>
                            <button
                              type="button"
                              className={styles.iconButton}
                              onClick={(e) => {
                                e.stopPropagation()
                                setDialog({ type: 'edit', employee: emp })
                              }}
                              aria-label={`Edit ${emp.name}`}
                              title="Edit"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              className={`${styles.iconButton} ${styles.iconDanger}`}
                              onClick={(e) => {
                                e.stopPropagation()
                                setDialog({ type: 'remove', employee: emp })
                              }}
                              aria-label={`Remove ${emp.name}`}
                              title="Remove"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {dialog?.type === 'edit' && (
        <EditEmployeeDialog
          employee={dialog.employee}
          onClose={() => setDialog(null)}
          onSaved={(updated) => {
            setEmployees(employees.map((e) => (e.id === updated.id ? updated : e)))
            setDialog(null)
          }}
        />
      )}

      {dialog?.type === 'remove' && (
        <RemoveEmployeeDialog
          employee={dialog.employee}
          onClose={() => setDialog(null)}
          onRemoved={() => {
            setEmployees(employees.filter((e) => e.id !== dialog.employee.id))
            setDialog(null)
          }}
        />
      )}
    </div>
  )
}

export default EmployeesPage
