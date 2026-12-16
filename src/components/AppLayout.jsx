import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import styles from './AppLayout.module.css'
import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client.js'
import Avatar from './Avatar.jsx'
import { PHOTO_CHANGED } from './PhotoControls.jsx'
import { LayoutDashboard, Users, Wallet, ReceiptText, LogOut, Menu } from 'lucide-react'

const ADMIN_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/payroll', label: 'Payroll', icon: Wallet },
]

const EMPLOYEE_LINKS = [{ to: '/my-pay', label: 'My pay', icon: ReceiptText }]

function AppLayout() 
{
    const { session, logout } = useAuth()
    const [menuOpen, setMenuOpen] = useState(false)
    const navigate = useNavigate()

    const [me, setMe] = useState(null)
    const [meVersion, setMeVersion] = useState(0)

  useEffect(() => {
    if (session.role !== 'EMPLOYEE') return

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

  function handleLogout() {
    navigate('/', { replace: true })
    logout()
  }
    const links = session.role === 'ADMIN' ? ADMIN_LINKS : EMPLOYEE_LINKS 

    return(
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

                        <button className={styles.logout} onClick={handleLogout}>
          <LogOut size={18} />
          Log out
        </button>
            </aside>

            {menuOpen && (
                <div className={styles.backdrop} onClick={() => setMenuOpen(false)} />
            )}
            <div className={styles.main}>
                <header className={styles.topbar}>
                    <button
                        className={styles.menuButton}
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open menu"
                        >
                            ☰
                        </button>

                        <div className={styles.user}>
                                                        {me ? (
                              <Avatar employee={me} size={36} />
                            ) : (
                              <span className={styles.avatar}>{session.username[0].toUpperCase()}</span>
                            )}
                            <div>
                                <div className={styles.userName}>{me?.name ?? session.username}</div>
                                    <div className={styles.userRole}>{session.role}</div>
                                </div>
                             </div>
                </header>

                <main className={styles.content}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default AppLayout