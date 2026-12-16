const now = new Date()

export const CURRENT_YEAR = now.getFullYear()
export const CURRENT_MONTH = now.getMonth() + 1
export const YEARS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2]
export const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)

