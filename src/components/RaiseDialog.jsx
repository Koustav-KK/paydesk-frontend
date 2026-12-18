import { useState } from 'react'
import Dialog from './Dialog.jsx'
import { apiRequest } from '../api/client.js'
import { formatRupees } from '../lib/format.js'
import f from './form.module.css'

function RaiseDialog({employee, onClose, onSaved})
{
  const [type, setType] = useState('percentage')
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const current = Number(employee.baseSalary)
  const amount = Number(value) || 0
  const increase = type === 'fixed' ? amount : (current * amount) / 100
  const newBase = current + increase

  function switchType(next) {
    setType(next)
    setValue('')
    setError('')
  }

  async function handleSubmit(event) {

    event.preventDefault()
    setSaving(true)
    setError('')

    try {
        const updated = await apiRequest(`/employees/${employee.id}/raise`, {
        method: 'PUT',
        body: { type, value: Number(value) },
      })
      onSaved(updated)
        
    } catch (err) {

        setError(err.message)
        setSaving(false)
        }
  }

      return (
    <Dialog title={`Give ${employee.name} a raise`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className={f.segmented}>
          <button
            type="button"
            className={type === 'percentage' ? f.segActive : f.seg}
            onClick={() => switchType('percentage')}
          >
            Percentage (%)
          </button>
          <button
            type="button"
            className={type === 'fixed' ? f.segActive : f.seg}
            onClick={() => switchType('fixed')}
          >
            Fixed amount (₹)
          </button>
        </div>

        <label className={f.field}>
          <span className={f.label}>{type === 'fixed' ? 'Raise amount (₹) *' : 'Raise percentage (%) *'}</span>
          <input
            className={f.input}
            type="number"
            min="0.01"
            step="0.01"
            value={value}
            onChange={(e) => {
              setError('')
              setValue(e.target.value)
            }}
            placeholder={type === 'fixed' ? 'e.g. 5000' : 'e.g. 10'}
            required
          />
        </label>

        <div className={f.preview}>
          <div className={f.previewRow}>
            <span>Current base salary</span>
            <span>{formatRupees(current)}</span>
          </div>
          <div className={f.previewRow}>
            <span>Increase</span>
            <span>+ {formatRupees(increase)}</span>
          </div>
          <div className={f.previewTotal}>
            <span>New base salary</span>
            <span>{formatRupees(newBase)}</span>
          </div>
        </div>

        {error && <p className={f.error} role="alert">{error}</p>}

        <div className={f.actions}>
          <button type="button" className={f.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" className={f.primary} disabled={saving}>
            {saving ? 'Applying…' : 'Apply raise'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default RaiseDialog

