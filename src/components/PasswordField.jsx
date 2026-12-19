import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import f from './form.module.css'

function PasswordField({ id, label, value, onChange, autoComplete = 'new-password', hint }) {
  const [show, setShow] = useState(false)

  return (
    <div className={f.field}>
      <label className={f.label} htmlFor={id}>
        {label}
      </label>
      <div className={f.passwordWrap}>
        <input
          id={id}
          className={`${f.input} ${f.withIcon}`}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
        />
        <button
          type="button"
          className={f.eye}
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {hint && <span className={f.hint}>{hint}</span>}
    </div>
  )
}

export default PasswordField
