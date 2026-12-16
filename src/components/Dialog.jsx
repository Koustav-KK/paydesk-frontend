import { useEffect, useRef } from 'react'
import styles from './Dialog.module.css'

function Dialog({title, onClose, children})

{
    const ref = useRef(null)

    useEffect(() => {
        const dialog = ref.current
        dialog.showModal()
        return () => dialog.close()
    }, [])

    function handleCancel(event) {
        event.preventDefault()
        onClose()
    }

    return (
        <dialog ref={ref} className={styles.dialog} onCancel={handleCancel}>
            <div className={styles.header}>
                <h2 className={styles.title}>{title}</h2>
                <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          ×
          </button>
            </div>
            <div className={styles.body}>{children}</div>
        </dialog>
    )
}

export default Dialog