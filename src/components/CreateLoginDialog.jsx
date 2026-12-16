import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Dialog from './Dialog.jsx'
import { apiRequest } from '../api/client.js'
import f from './form.module.css'

function suggestUsername(name) {
  return name.trim().split(/\s+/)[0].toLowerCase()
}

function CreateLoginDialog({ employee, onClose }) {
  const [username, setUsername] = useState(suggestUsername(employee.name))
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [created, setCreated] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await apiRequest('/admin/users', {
        method: 'POST',
        body: { employeeId: employee.id, username: username.trim(), password },
      })
      setCreated(true)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  if (created) {
    return (
      <Dialog title="Login created" onClose={onClose}>
        <p className={f.success}>
          <strong>{employee.name}</strong> can now sign in as <strong>{username.trim()}</strong>.
        </p>
        <p className={f.message} style={{ marginTop: 12 }}>
          Share the temporary password with them privately. They will only see their own pay.
        </p>
        <div className={f.actions}>
          <button type="button" className={f.primary} onClick={onClose}>Done</button>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog title={`Create login for ${employee.name}`} onClose={onClose}>
      <p className={f.message}>
        They will be able to sign in and see only their own pay and payslips.
      </p>

      <form onSubmit={handleSubmit} className={f.stack}>
        <label className={f.field}>
          <span className={f.label}>Username *</span>
          <input
            className={f.input}
            value={username}
            onChange={(e) => {
              setError('')
              setUsername(e.target.value)
            }}
            autoComplete="off"
            required
          />
        </label>

        <div className={f.field}>
          <label className={f.label} htmlFor="login-password">Temporary password *</label>
          <div className={f.passwordWrap}>
            <input
              id="login-password"
              className={`${f.input} ${f.withIcon}`}
              type={showPassword ? 'text' : 'password'}
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setError('')
                setPassword(e.target.value)
              }}
              required
            />
            <button
              type="button"
              className={f.eye}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <span className={f.hint}>At least 8 characters</span>
        </div>

        {error && <p className={f.error} role="alert">{error}</p>}

        <div className={f.actions}>
          <button type="button" className={f.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" className={f.primary} disabled={saving}>
            {saving ? 'Creating…' : 'Create login'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default CreateLoginDialog