import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { apiRequest } from '../api/client.js'
import styles from './NewEmployeePage.module.css'
import { ROLE_LABELS, DEPARTMENTS, formatRupees } from '../lib/format.js'
import f from '../components/form.module.css'


const EMPTY_FORM = {
  id: '',
  name: '',
  type: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  joiningDate: '',
  baseSalary: '',
  teamSize: '0',
  projectsCompleted: '0',
}

function Field({label, hint, children, full})
{
    return (
        <label className={`${f.field} ${full ? f.full : ''}`}>
            <span className={f.label}>{label}</span>
            {children}
            {hint && <span className={f.hint}>{hint}</span>}
        </label>
    )
}

function NewEmployeePage()
{
    const navigate = useNavigate()
    const [form, setForm] = useState(EMPTY_FORM)
    const[error, setError] = useState('')
    const [saving, setSaving] = useState(false)

     function update(field) {
        return (event) => {
            setError('')
            setForm({ ...form, [field]: event.target.value })
        }
    }

const base = Number(form.baseSalary) || 0
let bonus = 0
if(form.type === 'manager')  bonus = (Number(form.teamSize) || 0) * 500
if(form.type === 'developer')  bonus = (Number(form.projectsCompleted) || 0) * 1000

const today = new Date().toLocaleDateString('en-CA')

async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)

    const payload = {
      id: Number(form.id),
      name: form.name.trim(),
      type: form.type,
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department,
      designation: form.designation.trim(),
      joiningDate: form.joiningDate,
      baseSalary: Number(form.baseSalary),
    }

    if (form.type === 'manager') payload.teamSize = Number(form.teamSize)
    if (form.type === 'developer') payload.projectsCompleted = Number(form.projectsCompleted)
    
        try {
            const created = await apiRequest('/employees', { method: 'POST', body: payload })
      navigate(`/employees/${created.id}`)
        } 
        catch (err) {
            setError(err.message)
            setSaving(false)
        }
}

  return (
    <div>
      <Link to="/employees" className={styles.back}>← Back to employees</Link>
      <h1 className={styles.title}>Add employee</h1>

      <form className={styles.card} onSubmit={handleSubmit}>
        <div className={f.grid}>
          <Field label="Employee ID *">
            <input className={f.input} type="number" min="1" value={form.id} onChange={update('id')} required />
          </Field>

          <Field label="Full name *">
            <input className={f.input} value={form.name} onChange={update('name')} placeholder="Enter full name" required />
          </Field>

          <Field label="Role *">
            <select className={f.input} value={form.type} onChange={update('type')} required>
              <option value="">Select role</option>
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>

          <Field label="Designation *">
            <input className={f.input} value={form.designation} onChange={update('designation')} placeholder="e.g. Software Engineer" required />
          </Field>

                    <Field label="Email *">
            <input className={f.input} type="email" value={form.email} onChange={update('email')} placeholder="name@company.com" required />
          </Field>

          <Field label="Phone *" hint="10 digits, no spaces">
            <input
              className={f.input}
              type="tel"
              inputMode="numeric"
              pattern="\d{10}"
              maxLength={10}
              value={form.phone}
              onChange={update('phone')}
              placeholder="9876543210"
              required
            />
          </Field>

          <Field label="Department *">
            <select className={f.input} value={form.department} onChange={update('department')} required>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </Field>

          <Field label="Joining date *">
            <input className={f.input} type="date" max={today} value={form.joiningDate} onChange={update('joiningDate')} required />
          </Field>

                    <Field label="Base salary (₹) *">
            <input className={f.input} type="number" min="0" step="1" value={form.baseSalary} onChange={update('baseSalary')} placeholder="e.g. 45000" required />
          </Field>

          {form.type === 'manager' && (
            <Field label="Team size *" hint="₹500 per team member">
              <input className={f.input} type="number" min="0" value={form.teamSize} onChange={update('teamSize')} required />
            </Field>
          )}

          {form.type === 'developer' && (
            <Field label="Projects completed *" hint="₹1,000 per project">
              <input className={f.input} type="number" min="0" value={form.projectsCompleted} onChange={update('projectsCompleted')} required />
            </Field>
          )}
        </div>

        <div className={styles.preview}>
          <span>Estimated monthly salary</span>
          <strong>{formatRupees(base + bonus)}</strong>
        </div>

        {error && <p className={f.error} role="alert">{error}</p>}

        <div className={styles.actions}>
          <Link to="/employees" className={styles.cancel}>Cancel</Link>
          <button type="submit" className={styles.save} disabled={saving}>
            {saving ? 'Saving…' : 'Save employee'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default NewEmployeePage