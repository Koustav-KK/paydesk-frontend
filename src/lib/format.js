export const ROLE_LABELS = {
    employee: 'Staff',
    manager: 'Manager',
    developer: 'Developer',
    intern: 'Intern'
}

export function formatRupees(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })
}

export function formatDate(isoDate) {
    if (!isoDate) return '—'

    return new Date(isoDate + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'HR', 'Finance', 'Sales', 'Operations']


export function formatPeriod(month, year) {
    return new Date(year, month - 1).toLocaleDateString('en-IN', {month: 'long', year:'numeric'})
}

export function formatMonth(month) {
    return new Date(2000, month - 1).toLocaleDateString('en-IN', { month: 'long' })
}

export function formatCompactRupees(amount)
{
    const n = Number(amount)

  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`
  return `₹${n}`
}

export function formatDateTime(iso) {
    if (!iso) return '—'
    return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    })
}

export function timeAgo(iso) {
    if (!iso) return 'Never'
    const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
    if (minutes < 5) return 'Active now'
    if (minutes < 60) return `${minutes} min ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} h ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return days === 1 ? 'Yesterday' : `${days} days ago`
    return formatDateTime(iso)
}