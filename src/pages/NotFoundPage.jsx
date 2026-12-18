import { Link } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import { homePathFor } from '../auth/roles.js'
import styles from './NotFoundPage.module.css'

function NotFoundPage() {
  const { session } = useAuth()

  return (
    <div className={styles.wrap}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.text}>The page you are looking for does not exist or was moved.</p>
      <Link to={homePathFor(session.role)} className={styles.home}>
        Go to home
      </Link>
    </div>
  )
}

export default NotFoundPage
