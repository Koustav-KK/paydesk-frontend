import { useEffect, useState } from 'react'
import { Wallet, Briefcase, CalendarDays } from 'lucide-react'
import { apiRequest } from '../api/client.js'
import { ROLE_LABELS, formatRupees, formatDate } from '../lib/format.js'
import StatCard from '../components/StatCard.jsx'
import PayrollHistory from '../components/PayrollHistory.jsx'
import styles from './MyPayPage.module.css'
import Avatar from '../components/Avatar.jsx'
import PhotoControls from '../components/PhotoControls.jsx'


function MyPayPage()
{
    const [me, setMe] = useState(null)
    const [error, setError] = useState('')
    const [photoVersion, setPhotoVersion] = useState(0)
    
    useEffect(() => 
    {apiRequest('/me')
        .then(setMe)
        .catch((err) => setError(err.message))
    }, [])

    if (error) return <p className={styles.error}>{error}</p>
    if (!me) return <p className={styles.message}>Loading your pay...</p>

    const bonus = Number(me.calculatedSalary) - Number(me.baseSalary)
    const firstName = me.name.trim().split(/\s+/)[0]

  return (
    <div>
      <div className={styles.hello}>
        <Avatar employee={me} size={56} version={photoVersion} />
        <div>
          <h1 className={styles.title}>Hi, {firstName}</h1>
          <PhotoControls
            employee={me}
            onChange={(updated) => {
              setMe(updated)
              setPhotoVersion((v) => v + 1)
            }}
          />
        </div>
      </div>
      <p className={styles.subtitle}>Your salary and payslips</p>

      <div className={styles.stats}>
        <StatCard
          icon={Wallet}
          label="Monthly salary"
          value={formatRupees(me.calculatedSalary)}
          note={bonus > 0 ? `${formatRupees(me.baseSalary)} base + ${formatRupees(bonus)} bonus` : 'Base salary'}
        />
        <StatCard
          icon={Briefcase}
          label="Role"
          value={me.designation ?? ROLE_LABELS[me.type]}
          note={me.department ?? null}
        />
        <StatCard
          icon={CalendarDays}
          label="Joined"
          value={formatDate(me.joiningDate)}
          note={`Employee ID ${me.id}`}
        />
      </div>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>My payslips</h2>
        <PayrollHistory employeeId={me.id} employeeName={me.name} />
      </section>
    </div>
  )
}

export default MyPayPage
