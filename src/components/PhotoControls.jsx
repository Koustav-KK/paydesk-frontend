import { useRef, useState } from 'react'
import { Camera } from 'lucide-react'
import { apiRequest } from '../api/client.js'
import styles from './PhotoControls.module.css'

export const PHOTO_CHANGED = 'paydesk:photo-changed'

function PhotoControls({ employee, onChange }) {
  const fileInput = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function done(updated) {
    onChange(updated)
    window.dispatchEvent(new Event(PHOTO_CHANGED))
  }

  async function handleFile(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Choose a JPEG or PNG image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('The image must be 5 MB or smaller.')
      return
    }

    setBusy(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const result = await apiRequest(`/employees/${employee.id}/photo`, { method: 'POST', body: formData })
      done({ ...employee, photoUrl: result.photoUrl })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove() {
    setBusy(true)
    setError('')
    try {
      await apiRequest(`/employees/${employee.id}/photo`, { method: 'DELETE' })
      done({ ...employee, photoUrl: null })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className={styles.actions}>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png" hidden onChange={handleFile} />
        <button type="button" className={styles.link} onClick={() => fileInput.current.click()} disabled={busy}>
          <Camera size={14} /> {busy ? 'Working…' : employee.photoUrl ? 'Change photo' : 'Upload photo'}
        </button>
        {employee.photoUrl && (
          <button type="button" className={`${styles.link} ${styles.danger}`} onClick={handleRemove} disabled={busy}>
            Remove
          </button>
        )}
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </>
  )
}

export default PhotoControls