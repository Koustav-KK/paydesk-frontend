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
            <RequireRole permission="viewDashboard">
              <DashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="/employees"
          element={
            <RequireRole permission="viewEmployees">
              <EmployeesPage />
            </RequireRole>
          }
        />
        <Route
          path="/employees/new"
          element={
            <RequireRole permission="manageEmployees">
              <NewEmployeePage />
            </RequireRole>
          }
        />
        <Route
          path="/employees/:id"
          element={
            <RequireRole permission="viewEmployees">
              <EmployeeDetailsPage />
            </RequireRole>
          }
        />
        <Route
          path="/payroll"
          element={
            <RequireRole permission="runPayroll">
              <PayrollPage />
            </RequireRole>
          }
        />
        <Route
          path="/activity"
          element={
            <RequireRole permission="viewActivity">
              <ActivityPage />
            </RequireRole>
          }
        />
        <Route
          path="/my-pay"
          element={
            <RequireRole permission="viewOwnPay">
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
