import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, IndianRupee, User, UserCog } from 'lucide-react'
import styles from './RoleAccess.module.css'

const OPTIONS = [
  { value: 'EMPLOYEE', label: 'Employee', hint: 'Self-service', icon: User },
  { value: 'HR', label: 'HR', hint: 'People ops', icon: UserCog },
  { value: 'FINANCE', label: 'Finance', hint: 'Payroll', icon: IndianRupee },
]

function RoleAccess({ username, role, canChange, onChange }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(role)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const boxRef = useRef(null)

  const current = OPTIONS.find((o) => o.value === role) ?? OPTIONS[0]
  const chosen = OPTIONS.find((o) => o.value === selected) ?? current
  const CurrentIcon = current.icon
  // Close on Esc or a click outside the popover
  useEffect(() => {
    if (!open) return
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    function onClick(event) {
      if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClick)
    }
  }, [open])

  function openPopover() {
    setSelected(role)
    setError('')
    setOpen(true)
  }

  async function confirm() {
    setSaving(true)
    setError('')
    try {
      await onChange(selected)
      setOpen(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.wrap} ref={boxRef}>
      <span className={styles.badge}>
        <CurrentIcon size={14} />
        {current.label}
      </span>

      {canChange && (
        <button
          type="button"
          className={styles.change}
          onClick={() => (open ? setOpen(false) : openPopover())}
          aria-expanded={open}
        >
          Change <ChevronDown size={14} />
        </button>
      )}
      {open && (
        <div className={styles.popover} role="dialog" aria-label={`Change access for ${username}`}>
          <p className={styles.heading}>Access for {username}</p>

          <div className={styles.options} role="radiogroup" aria-label="Access role">
            {OPTIONS.map((option) => {
              const Icon = option.icon
              const isSelected = option.value === selected
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`${styles.option} ${isSelected ? styles.optionSelected : ''}`}
                  onClick={() => setSelected(option.value)}
                >
                  <Icon size={16} className={styles.optionIcon} />
                  <span className={styles.optionText}>
                    <span className={styles.optionLabel}>{option.label}</span>
                    <span className={styles.optionHint}>{option.hint}</span>
                  </span>
                  {isSelected && <Check size={16} className={styles.optionCheck} />}
                </button>
              )
            })}
          </div>
          {selected !== role && (
            <p className={styles.warning}>
              {username} will be signed out and get <strong>{chosen.label}</strong> access on next sign-in.
            </p>
          )}

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <div className={styles.actions}>
            <button type="button" className={styles.cancel} onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className={styles.confirm}
              onClick={confirm}
              disabled={saving || selected === role}
            >
              {saving ? 'Saving…' : 'Change role'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default RoleAccess
