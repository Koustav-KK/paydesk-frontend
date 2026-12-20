import LoginPage from './pages/LoginPage'
import { useAuth } from './auth/AuthContext.jsx'
import { Routes, Route, Navigate } from 'react-router'
import DashboardPage from './pages/DashboardPage'
import EmployeesPage from './pages/EmployeesPage'
import MyPayPage from './pages/MyPayPage'
import NotFoundPage from './pages/NotFoundPage'
import RequireRole from './auth/RequireRole.jsx'
import { homePathFor } from './auth/roles.js'
import AppLayout from './components/AppLayout.jsx'
import EmployeeDetailsPage from './pages/EmployeeDetailsPage'
import NewEmployeePage from './pages/NewEmployeePage'
import ActivityPage from './pages/ActivityPage.jsx'
import PayrollPage from './pages/PayrollPage.jsx'

function App() {
  const { session } = useAuth()

  if (!session) {
    return <LoginPage />
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to={homePathFor(session.role)} replace />} />
        <Route
          path="/dashboard"
          element={
            <RequireRole role="ADMIN">
              <DashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/employees"
          element={
            <RequireRole role="ADMIN">
              <EmployeesPage />
            </RequireRole>
          }
        />
        <Route
          path="/employees/new"
          element={
            <RequireRole role="ADMIN">
              <NewEmployeePage />
            </RequireRole>
          }
        />
        <Route
          path="/employees/:id"
          element={
            <RequireRole role="ADMIN">
              <EmployeeDetailsPage />
            </RequireRole>
          }
        />
        <Route
          path="/activity"
          element={
            <RequireRole role="ADMIN">
              <ActivityPage />
            </RequireRole>
          }
        />
        <Route
          path="/payroll"
          element={
            <RequireRole role="ADMIN">
              <PayrollPage />
            </RequireRole>
          }
        />
        <Route
          path="/my-pay"
          element={
            <RequireRole role="EMPLOYEE">
              <MyPayPage />
            </RequireRole>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
