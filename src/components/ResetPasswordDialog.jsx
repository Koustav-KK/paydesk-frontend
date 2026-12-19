import { useState } from 'react'
import Dialog from './Dialog.jsx'
import PasswordField from './PasswordField.jsx'
import { apiRequest } from '../api/client.js'
import f from './form.module.css'

function ResetPasswordDialog({ employee, onClose }) {
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  function edit(setter) {
    return (value) => {
      setError('')
      setter(value)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (next.length < 8) return setError('Password must be at least 8 characters.')
    if (next !== confirm) return setError('Passwords do not match.')

    setSaving(true)
    try {
      await apiRequest(`/admin/users/${employee.id}/password`, {
        method: 'POST',
        body: { newPassword: next },
      })
      setDone(true)
    } catch (err) {
      setError(
        err.status === 404 ? `${employee.name} has no login yet. Use "Create login" first.` : err.message
      )
      setSaving(false)
    }
  }

  if (done) {
    return (
      <Dialog title="Password reset" onClose={onClose}>
        <p className={f.success}>
          <strong>{employee.name}</strong>'s password has been reset.
        </p>
        <p className={f.message} style={{ marginTop: 12 }}>
          Share the new password with them privately and ask them to change it after signing in.
        </p>
        <div className={f.actions}>
          <button type="button" className={f.primary} onClick={onClose}>
            Done
          </button>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog title={`Reset password for ${employee.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className={f.stack}>
        <PasswordField
          id="reset-new"
          label="New password *"
          hint="At least 8 characters"
          value={next}
          onChange={edit(setNext)}
        />
        <PasswordField
          id="reset-confirm"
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
            {saving ? 'Resetting…' : 'Reset password'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default ResetPasswordDialog
