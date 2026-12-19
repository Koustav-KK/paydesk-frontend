import { useState } from 'react'
import Dialog from './Dialog.jsx'
import PasswordField from './PasswordField.jsx'
import { apiRequest } from '../api/client.js'
import f from './form.module.css'
import { useAuth } from '../auth/AuthContext.jsx'

function ChangePasswordDialog({ onClose }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const { logout } = useAuth()

  function edit(setter) {
    return (value) => {
      setError('')
      setter(value)
    }
  }
  async function handleSubmit(event) {
    event.preventDefault()

    if (next.length < 8) return setError('New password must be at least 8 characters.')
    if (next !== confirm) return setError('New passwords do not match.')
    if (next === current) return setError('New password must be different from the current one.')

    setSaving(true)
    try {
      await apiRequest('/me/password', {
        method: 'POST',
        body: { currentPassword: current, newPassword: next },
      })
      setDone(true)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }
  if (done) {
    return (
      <Dialog title="Password changed" onClose={logout}>
        <p className={f.success}>
          Your password has been changed. Please sign in again with your new password.
        </p>
        <div className={f.actions}>
          <button type="button" className={f.primary} onClick={logout}>
            Sign in again
          </button>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog title="Change password" onClose={onClose}>
      <form onSubmit={handleSubmit} className={f.stack}>
        <PasswordField
          id="pw-current"
          label="Current password *"
          autoComplete="current-password"
          value={current}
          onChange={edit(setCurrent)}
        />
        <PasswordField
          id="pw-new"
          label="New password *"
          hint="At least 8 characters"
          value={next}
          onChange={edit(setNext)}
        />
        <PasswordField
          id="pw-confirm"
          label="Confirm new password *"
          value={confirm}
          onChange={edit(setConfirm)}
        />

        {error && (
          <p className={f.error} role="alert">
            {error}
          </p>
        )}

        <div className={f.actions}>
          <button type="button" className={f.secondary} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={f.primary} disabled={saving}>
            {saving ? 'Saving…' : 'Change password'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default ChangePasswordDialog
