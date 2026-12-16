import styles from './StatCard.module.css'

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statIcon}>
        <Icon size={20} />
      </div>
      <div className={styles.statBody}>
        <p className={styles.statLabel}>{label}</p>
        <p className={styles.statValue}>{value}</p>
        {note && <p className={styles.statNote}>{note}</p>}
      </div>
    </div>
  )
}

export default StatCard