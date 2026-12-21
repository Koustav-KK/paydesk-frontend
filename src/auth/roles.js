const PERMISSIONS = {
  viewDashboard: ['ADMIN', 'FINANCE'],
  viewEmployees: ['ADMIN', 'HR', 'FINANCE'],
  manageEmployees: ['ADMIN', 'HR'],
  runPayroll: ['ADMIN', 'FINANCE'],
  manageLogins: ['ADMIN', 'HR'],
  assignRoles: ['ADMIN'],
  viewActivity: ['ADMIN'],
  viewOwnPay: ['HR', 'FINANCE', 'EMPLOYEE'],
}

export function can(role, permission) {
  return PERMISSIONS[permission]?.includes(role) ?? false
}

const HOME = {
  ADMIN: '/dashboard',
  FINANCE: '/dashboard',
  HR: '/employees',
  EMPLOYEE: '/my-pay',
}

export function homePathFor(role) {
  return HOME[role] ?? '/my-pay'
}

export const ROLE_NAMES = {
  ADMIN: 'Admin',
  HR: 'HR',
  FINANCE: 'Finance',
  EMPLOYEE: 'Employee',
}