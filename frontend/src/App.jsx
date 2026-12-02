import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/AdminDashboard'
import ChatPage from './pages/ChatPage'
import HomePage from './pages/HomePage'
import NeuralHomePage from './pages/NeuralHomePage'
import GroupPage from './pages/GroupPage'
import LifePage from './pages/LifePage'
import AiBoxPage from './pages/AiBoxPage'
import AiBoxRolePage from './pages/AiBoxRolePage'
import TasksPage from './pages/TasksPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <NeuralHomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hall"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/group"
            element={
              <ProtectedRoute>
                <GroupPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/life"
            element={
              <ProtectedRoute>
                <LifePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/aibox"
            element={
              <ProtectedRoute>
                <AiBoxPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/aibox/:id"
            element={
              <ProtectedRoute>
                <AiBoxRolePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <TasksPage />
              </ProtectedRoute>
            }
          />
          {/* 未知路径回功能大厅，避免空白页 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
