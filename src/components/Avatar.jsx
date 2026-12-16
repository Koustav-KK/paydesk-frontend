import { useEffect, useState } from 'react'
import { apiDownload } from '../api/client.js'
import styles from './Avatar.module.css'


function Avatar({ employee, size = 40, version = 0})
{
    const hasPhoto = Boolean(employee.photoUrl)
    const key = `${employee.id}-${version}`
    const [photo, setPhoto] = useState({ key: null, url: null})

    useEffect(() => {
        if (!hasPhoto) return

        let ignore = false
        let url = null

        apiDownload(`/employees/${employee.id}/photo`)
        .then((blob) => {
            if (ignore) return
            url = URL.createObjectURL(blob)
            setPhoto({ key, url})
        })
        .catch(() => {})

        return () => {
            ignore = true
            if (url) URL.revokeObjectURL(url)
        }
    }, [key, hasPhoto, employee.id])

    const showPhoto = hasPhoto && photo.key === key && photo.url
    
    return (
    <div className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {showPhoto ? <img src={photo.url} alt="" className={styles.img} /> : employee.name[0].toUpperCase()}
    </div>
  )
}

export default Avatar