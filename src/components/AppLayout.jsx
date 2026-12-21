import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import styles from './AppLayout.module.css'
import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client.js'
import Avatar from './Avatar.jsx'
import { PHOTO_CHANGED } from './PhotoControls.jsx'
import ChangePasswordDialog from './ChangePasswordDialog.jsx'
import { can, ROLE_NAMES } from '../auth/roles.js'
import { LayoutDashboard, Users, Wallet, ReceiptText, LogOut, Menu, KeyRound, History } from 'lucide-react'

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: 'viewDashboard' },
  { to: '/employees', label: 'Employees', icon: Users, permission: 'viewEmployees' },
  { to: '/payroll', label: 'Payroll', icon: Wallet, permission: 'runPayroll' },
  { to: '/activity', label: 'Activity', icon: History, permission: 'viewActivity' },
  { to: '/my-pay', label: 'My pay', icon: ReceiptText, permission: 'viewOwnPay' },
]

const PAGE_TITLES = [
  ['/dashboard', 'Dashboard'],
  ['/employees/new', 'Add employee'],
  ['/employees/', 'Employee details'],
  ['/employees', 'Employees'],
  ['/payroll', 'Payroll'],
  ['/my-pay', 'My pay'],
  ['/activity', 'Activity'],
]

function AppLayout() {
  const { session, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const [me, setMe] = useState(null)
  const [meVersion, setMeVersion] = useState(0)

  useEffect(() => {
    if (!can(session.role, 'viewOwnPay')) return

    function load() {
      apiRequest('/me')
        .then((data) => {
          setMe(data)
          setMeVersion((v) => v + 1)
        })
        .catch(() => {})
    }

    load()
    window.addEventListener(PHOTO_CHANGED, load)
    return () => window.removeEventListener(PHOTO_CHANGED, load)
  }, [session.role])

  // Browser tab title follows the current page
  useEffect(() => {
    const page = PAGE_TITLES.find(([prefix]) => location.pathname.startsWith(prefix))
    document.title = page ? `${page[1]} · Paydesk` : 'Paydesk'
  }, [location.pathname])

  // Esc closes the mobile menu
  useEffect(() => {
    if (!menuOpen) return
    function onKey(event) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  function handleLogout() {
    navigate('/', { replace: true })
    logout()
  }
  const links = LINKS.filter((link) => can(session.role, link.permission))

  return (
    <div className={styles.shell}>
      <aside className={`${styles.sidebar} ${menuOpen ? styles.open : ''}`}>
        <div className={styles.brand}>Paydesk</div>

        <nav className={styles.nav}>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <button
            className={styles.logout}
            onClick={() => {
              setMenuOpen(false)
              setPasswordOpen(true)
            }}
          >
            <KeyRound size={18} />
            Change password
          </button>
          <button className={styles.logout} onClick={handleLogout}>
            <LogOut size={18} />
            Log out
          </button>
        </div>
      </aside>

      {menuOpen && <div className={styles.backdrop} onClick={() => setMenuOpen(false)} />}
      <div className={styles.main}>
        <header className={styles.topbar}>
          <button className={styles.menuButton} onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>

          <div className={styles.user}>
            {me ? (
              <Avatar employee={me} size={36} version={meVersion} />
            ) : (
              <span className={styles.avatar}>{session.username[0].toUpperCase()}</span>
            )}
            <div>
              <div className={styles.userName}>{me?.name ?? session.username}</div>
              <div className={styles.userRole}>{ROLE_NAMES[session.role] ?? session.role}</div>
            </div>
          </div>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>

      {passwordOpen && <ChangePasswordDialog onClose={() => setPasswordOpen(false)} />}
    </div>
  )
}

export default AppLayout
