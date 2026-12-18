import { useState } from 'react'
import Dialog from './Dialog.jsx'
import { apiRequest } from '../api/client.js'
import { DEPARTMENTS } from '../lib/format.js'
import f from './form.module.css'

function EditEmployeeDialog({ employee, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: employee.name,
    baseSalary: String(employee.baseSalary),
    email: employee.email ?? '',
    phone: employee.phone ?? '',
    department: employee.department ?? '',
    designation: employee.designation ?? '',
    joiningDate: employee.joiningDate ?? '',     
    teamSize: String(employee.teamSize ?? 0),
    projectsCompleted: String(employee.projectsCompleted ?? 0),       
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const today = new Date().toLocaleDateString('en-CA')  

  function update(field) {
    return (event) => {
      setError('')
      setForm({ ...form, [field]: event.target.value })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
       const body = {
        name: form.name.trim(),
        baseSalary: Number(form.baseSalary),
        email: form.email.trim(),
        phone: form.phone.trim(),
        department: form.department,
        designation: form.designation.trim(),
        joiningDate: form.joiningDate,
      }
      if (employee.type === 'manager') body.teamSize = Number(form.teamSize)
      if (employee.type === 'developer') body.projectsCompleted = Number(form.projectsCompleted)

      const updated = await apiRequest(`/employees/${employee.id}`, { method: 'PUT', body })
      onSaved(updated)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Dialog title="Edit employee" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className={f.grid}>
          <label className={`${f.field} ${f.full}`}>
            <span className={f.label}>Full name *</span>
            <input className={f.input} value={form.name} onChange={update('name')} required />
          </label>

          <label className={f.field}>
            <span className={f.label}>Email *</span>
            <input className={f.input} type="email" value={form.email} onChange={update('email')} required />
          </label>

          <label className={f.field}>
            <span className={f.label}>Phone *</span>
            <input
              className={f.input}
              type="tel"
              inputMode="numeric"
              pattern="\d{10}"
              maxLength={10}
              value={form.phone}
              onChange={update('phone')}
              required
            />
          </label>

          <label className={f.field}>
            <span className={f.label}>Department *</span>
            <select className={f.input} value={form.department} onChange={update('department')} required>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </label>

          <label className={f.field}>
            <span className={f.label}>Designation *</span>
            <input className={f.input} value={form.designation} onChange={update('designation')} required />
          </label>

      
          <label className={f.field}>
            <span className={f.label}>Joining date *</span>
            <input className={f.input} type="date" max={today} value={form.joiningDate} onChange={update('joiningDate')} required />
          </label>

          
          <label className={f.field}>
            <span className={f.label}>Base salary (₹) *</span>
            <input className={f.input} type="number" min="0" step="1" value={form.baseSalary} onChange={update('baseSalary')} required />
          </label>
                    {employee.type === 'manager' && (
            <label className={`${f.field} ${f.full}`}>
              <span className={f.label}>Team size *</span>
              <input className={f.input} type="number" min="0" step="1" value={form.teamSize} onChange={update('teamSize')} required />
            </label>
          )}

          {employee.type === 'developer' && (
            <label className={`${f.field} ${f.full}`}>
              <span className={f.label}>Projects completed *</span>
              <input className={f.input} type="number" min="0" step="1" value={form.projectsCompleted} onChange={update('projectsCompleted')} required />
            </label>
          )}
        </div>

        {error && <p className={f.error} role="alert">{error}</p>}

        <div className={f.actions}>
          <button type="button" className={f.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" className={f.primary} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default EditEmployeeDialog