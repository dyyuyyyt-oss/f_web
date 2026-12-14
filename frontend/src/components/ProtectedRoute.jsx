import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// 路由守卫：未登录跳转登录页，并用 ?next= 记住原来要去的页面，登录后回到那里；
// requireAdmin 时非管理员跳转回功能大厅
export default function ProtectedRoute({ children, requireAdmin = false, verifySession = false }) {
  const { user, isLoading, sessionStatus } = useAuth()
  const location = useLocation()

  if (verifySession ? sessionStatus === 'checking' : isLoading) {
    return (
      <div className="h-dvh flex items-center justify-center bg-desk-bg font-desk text-sm text-desk-text-faint">
        加载中...
      </div>
    )
  }

  if (!user || (verifySession && sessionStatus !== 'verified')) {
    const next = location.pathname + location.search
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/hall" replace />
  }

  return children
}
