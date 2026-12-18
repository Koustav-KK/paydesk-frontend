import { useEffect, useState } from 'react'
import { apiDownload } from '../api/client.js'
import styles from './Avatar.module.css'

// Photos already downloaded in this tab: "id:photoUrl" -> object URL.
// Moving between pages reuses them instead of downloading again.
const photoCache = new Map()

function Avatar({ employee, size = 40 }) {
  const photoKey = employee.photoUrl ? `${employee.id}:${employee.photoUrl}` : null
  const [loaded, setLoaded] = useState({ key: null, url: null })

  useEffect(() => {
    if (!photoKey || photoCache.has(photoKey)) return

    let ignore = false

    // ?v= changes whenever a new photo is uploaded (new file name), so the
    // browser's cache never shows an old photo, but reuses the current one
    apiDownload(`/employees/${employee.id}/photo?v=${encodeURIComponent(employee.photoUrl)}`)
      .then((blob) => {
        const url = URL.createObjectURL(blob)
        photoCache.set(photoKey, url)
        if (!ignore) setLoaded({ key: photoKey, url })
      })
      .catch(() => {})

    return () => {
      ignore = true
    }
  }, [photoKey, employee.id, employee.photoUrl])

  const url = photoKey ? photoCache.get(photoKey) ?? (loaded.key === photoKey ? loaded.url : null) : null

  return (
    <div className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {url ? <img src={url} alt="" className={styles.img} /> : employee.name[0].toUpperCase()}
    </div>
  )
}

export default Avatar
