import { Navigate } from 'react-router'
import { useAuth } from './AuthContext'
import { can, homePathFor } from './roles'

function RequireRole({ permission, children }) {
  const { session } = useAuth()

  if (!can(session.role, permission)) {
    return <Navigate to={homePathFor(session.role)} replace />
  }
  return children
}

export default RequireRole
