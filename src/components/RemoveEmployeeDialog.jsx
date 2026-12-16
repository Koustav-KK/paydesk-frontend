import { useState } from 'react'
import Dialog from './Dialog.jsx'
import { apiRequest } from '../api/client.js'
import f from './form.module.css'

function RemoveEmployeeDialog({employee, onClose, onRemoved})
{
    const [error, setError] = useState('')
    const [removing, setRemoving] = useState(false)

    async function  handleRemove() {

        setRemoving(true)
        setError('')

    try {
        await apiRequest(`/employees/${employee.id}`, { method: 'DELETE' })
        onRemoved()
         } catch (err) {
        setError(err.message)
        setRemoving(false)
        }
}

        return (

            <Dialog title="Remove employee?" onClose={onClose}>
                <p className={f.message}>
                     <strong>{employee.name}</strong> (ID {employee.id}) will be removed from the employee list.
                    Their record and past payroll history stay in the database.
                </p>
                {error && <p className={f.error} role="alert">{error}</p>}

                <div className={f.actions}>
                    <button type="button" className={f.secondary} onClick={onClose}>Cancel</button>
                    <button type="button" className={f.danger} onClick={handleRemove} disabled={removing}>
                        {removing ? 'Removing...' : 'Remove employee'}
                    </button>
                </div>
            </Dialog>
        )
}

export default RemoveEmployeeDialog