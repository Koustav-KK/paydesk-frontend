import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router'
import { KeyRound, LockKeyhole } from 'lucide-react'
import { apiRequest } from '../api/client.js'
import { ROLE_LABELS, formatRupees, formatDate, formatDateTime, timeAgo } from '../lib/format.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { can } from '../auth/roles.js'
import RoleAccess from '../components/RoleAccess.jsx'
import EditEmployeeDialog from '../components/EditEmployeeDialog.jsx'
import RaiseDialog from '../components/RaiseDialog.jsx'
import RemoveEmployeeDialog from '../components/RemoveEmployeeDialog.jsx'
import CreateLoginDialog from '../components/CreateLoginDialog.jsx'
import ResetPasswordDialog from '../components/ResetPasswordDialog.jsx'
import PayrollHistory from '../components/PayrollHistory.jsx'
import Avatar from '../components/Avatar.jsx'
import PhotoControls from '../components/PhotoControls.jsx'
import styles from './EmployeeDetailsPage.module.css'

function EmployeeDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [tab, setTab] = useState('overview')
  const [photoVersion, setPhotoVersion] = useState(0)
  const [login, setLogin] = useState(null)
  const [roleMessage, setRoleMessage] = useState('')

  const { session } = useAuth()
  const canManage = can(session.role, 'manageEmployees')
  const canLogins = can(session.role, 'manageLogins')
  const canAssign = can(session.role, 'assignRoles')

  useEffect(() => {
    apiRequest(`/employees/${id}`)
      .then(setEmployee)
      .catch((err) =>
        setError(err.status === 404 ? 'This employee does not exist or has been removed.' : err.message)
      )
  }, [id])

  const loadLogin = useCallback(() => {
    if (!canLogins) return
    apiRequest(`/admin/users/employee/${id}`)
      .then(setLogin)
      .catch(() => setLogin(null))
  }, [id, canLogins])

  useEffect(() => {
    loadLogin()
  }, [loadLogin])

  async function changeRole(role) {
    setRoleMessage('')
    await apiRequest(`/admin/users/employee/${id}/role`, { method: 'PUT', body: { role } })
    setRoleMessage(`Saved. ${login.username} must sign in again to get the new access.`)
    loadLogin()
  }

  if (error) {
    return (
      <div>
        <Link to="/employees" className={styles.back}>
          ← Back to employees
        </Link>
        <p className={styles.error}>{error}</p>
      </div>
    )
  }

  if (!employee) {
    return <p className={styles.message}>Loading employee...</p>
  }

  // HR may only reset plain employee logins; admin may reset anyone
  const canReset = canLogins && login?.hasLogin && (session.role === 'ADMIN' || login.role === 'EMPLOYEE')

  const allowance = Number(employee.calculatedSalary) - Number(employee.baseSalary)

  let countLabel = null
  let countValue = null
  let bonusLabel = null
  if (employee.type === 'manager') {
    countLabel = 'Team size'
    countValue = employee.teamSize
    bonusLabel = 'Bonus (team)'
  } else if (employee.type === 'developer') {
    countLabel = 'Projects completed'
    countValue = employee.projectsCompleted
    bonusLabel = 'Bonus (projects)'
  }

  return (
    <div>
      <Link to="/employees" className={styles.back}>
        ← Back to employees
      </Link>

      <div className={styles.headerRow}>
        <h1 className={styles.title}>Employee details</h1>
        <div className={styles.headerActions}>
          {canManage && (
            <>
              <button type="button" className={styles.dangerButton} onClick={() => setDialog('remove')}>
                Remove
              </button>
              <button type="button" className={styles.secondaryButton} onClick={() => setDialog('raise')}>
                ₹ Give raise
              </button>
            </>
          )}
          {canLogins && login && !login.hasLogin && (
            <button type="button" className={styles.secondaryButton} onClick={() => setDialog('login')}>
              <KeyRound size={16} /> Create login
            </button>
          )}
          {canReset && (
            <button type="button" className={styles.secondaryButton} onClick={() => setDialog('reset')}>
              <LockKeyhole size={16} /> Reset password
            </button>
          )}
          {canManage && (
            <button type="button" className={styles.editButton} onClick={() => setDialog('edit')}>
              ✎ Edit
            </button>
          )}
        </div>
      </div>

      <div className={styles.tabs} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'overview'}
          className={`${styles.tab} ${tab === 'overview' ? styles.tabActive : ''}`}
          onClick={() => setTab('overview')}
        >
          Overview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'payroll'}
          className={`${styles.tab} ${tab === 'payroll' ? styles.tabActive : ''}`}
          onClick={() => setTab('payroll')}
        >
          Payroll history
        </button>
      </div>

      {tab === 'overview' && (
        <div className={styles.grid}>
          <section className={styles.card}>
            <div className={styles.profile}>
              <Avatar employee={employee} size={72} version={photoVersion} />
              <div>
                <h2 className={styles.name}>{employee.name}</h2>
                <p className={styles.role}>{employee.designation ?? ROLE_LABELS[employee.type]}</p>
                {canManage && (
                  <PhotoControls
                    employee={employee}
                    onChange={(updated) => {
                      setEmployee(updated)
                      setPhotoVersion((v) => v + 1)
                    }}
                  />
                )}
              </div>
            </div>

            <dl className={styles.details}>
              <dt>Employee ID</dt>
              <dd>{employee.id}</dd>
              <dt>Role</dt>
              <dd>{ROLE_LABELS[employee.type]}</dd>
              <dt>Email</dt>
              <dd>{employee.email ?? '—'}</dd>
              <dt>Phone</dt>
              <dd>{employee.phone ?? '—'}</dd>
              <dt>Department</dt>
              <dd>{employee.department ?? '—'}</dd>
              <dt>Joining date</dt>
              <dd>{formatDate(employee.joiningDate)}</dd>
              {canLogins && (
                <>
                  <dt>Login</dt>
                  <dd>{login === null ? '—' : login.hasLogin ? login.username : 'No login yet'}</dd>
                </>
              )}
              {canLogins && login?.hasLogin && (
                <>
                  <dt>Access</dt>
                  <dd>
                    <RoleAccess
                      username={login.username}
                      role={login.role}
                      canChange={canAssign}
                      onChange={changeRole}
                    />
                    {roleMessage && <p className={styles.roleNote}>{roleMessage}</p>}
                  </dd>
                  <dt>Last login</dt>
                  <dd>{formatDateTime(login.lastLoginAt)}</dd>
                  <dt>Last seen</dt>
                  <dd>{timeAgo(login.lastSeenAt)}</dd>
                </>
              )}
            </dl>
          </section>

          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Salary details</h2>

            <dl className={styles.details}>
              <dt>Base salary</dt>
              <dd>{formatRupees(employee.baseSalary)}</dd>
              {countLabel && (
                <>
                  <dt>{countLabel}</dt>
                  <dd>{countValue}</dd>
                  <dt>{bonusLabel}</dt>
                  <dd>{formatRupees(allowance)}</dd>
                </>
              )}
            </dl>

            <div className={styles.total}>
              <span>Calculated salary</span>
              <strong>{formatRupees(employee.calculatedSalary)}</strong>
            </div>
          </section>
        </div>
      )}

      {tab === 'payroll' && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Payroll history</h2>
          <p className={styles.cardSubtitle}>View payroll history for {employee.name}</p>
          <PayrollHistory employeeId={employee.id} employeeName={employee.name} />
        </section>
      )}

      {dialog === 'edit' && (
        <EditEmployeeDialog
          employee={employee}
          onClose={() => setDialog(null)}
          onSaved={(updated) => {
            setEmployee(updated)
            setDialog(null)
          }}
        />
      )}

      {dialog === 'raise' && (
        <RaiseDialog
          employee={employee}
          onClose={() => setDialog(null)}
          onSaved={(updated) => {
            setEmployee(updated)
            setDialog(null)
          }}
        />
      )}

      {dialog === 'remove' && (
        <RemoveEmployeeDialog
          employee={employee}
          onClose={() => setDialog(null)}
          onRemoved={() => navigate('/employees', { replace: true })}
        />
      )}

      {dialog === 'login' && (
        <CreateLoginDialog
          employee={employee}
          onClose={() => {
            setDialog(null)
            loadLogin()
          }}
        />
      )}

      {dialog === 'reset' && <ResetPasswordDialog employee={employee} onClose={() => setDialog(null)} />}
    </div>
  )
}

export default EmployeeDetailsPage
